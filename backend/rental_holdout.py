"""Evaluate the frozen rental artifact on a separately acquired December cohort.

No fitting, recalibration, threshold tuning, or automatic serving approval.
Lease-start chronology is not proof of point-in-time source availability.
"""
from datetime import date
import argparse
import hashlib
import json
import urllib.request
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from backend.rental_registry import decode, eligible
from backend.schema import RENTAL_FEATURES
from backend.train import metrics


def acquire():
    url = 'https://datadubai.ae/data/dld/m/r/2026-12.json.gz'
    with urllib.request.urlopen(url, timeout=30) as response:
        payload = response.read(20_000_001)
    frame = decode(payload, '2026-12')
    source = Path('data/imports/datadubai-rental-holdout')
    source.mkdir(parents=True, exist_ok=True)
    # Preserve the first evaluated cohort; revised months require a new experiment.
    if (source / 'acquisition.json').exists():
        existing = json.loads((source / 'acquisition.json').read_text(encoding='utf8'))
        if existing['sha256'] != hashlib.sha256(payload).hexdigest():
            raise ValueError('Publisher revised the month; preserve the frozen holdout')
    manifest = {'url': url, 'licence': 'CC BY 4.0',
        'source': 'https://datadubai.ae/transactions/rent/', 'terms': 'https://datadubai.ae/terms/',
        'sha256': hashlib.sha256(payload).hexdigest(), 'rows': len(frame),
        'bytes': len(payload), 'month': '2026-12',
        'maximumLeaseStart': frame.lease_start.max().date().isoformat()}
    (source / '2026-12.json.gz').write_bytes(payload)
    (source / 'acquisition.json').write_text(json.dumps(manifest, indent=2), encoding='utf8')


def cohort(payload, manifest, today=None):
    if manifest.get('month') != '2026-12' or manifest.get('licence') != 'CC BY 4.0':
        raise ValueError('Unreviewed holdout month or licence')
    if hashlib.sha256(payload).hexdigest() != manifest.get('sha256'):
        raise ValueError('Holdout checksum mismatch')
    frame = decode(payload, '2026-12')
    if (frame.lease_start > pd.Timestamp(today or date.today())).any():
        raise ValueError('Future-dated lease in holdout file')
    return eligible(frame, today)


def score(frame, bundle):
    if len(frame) < 200:
        raise ValueError('At least 200 holdout observations required')
    if bundle.get('features') != RENTAL_FEATURES or bundle.get('target') != 'log_annual_rent_per_sqft':
        raise ValueError('Frozen artifact contract mismatch')
    logs = bundle['pipeline'].predict(frame[RENTAL_FEATURES]) + np.log(frame.sqft.to_numpy())
    radius = float(bundle['conformal_radius'])
    if not np.isfinite(radius) or radius < 0:
        raise ValueError('Invalid frozen calibration')
    keys = ['area', 'bedrooms', 'renewal']
    baseline = np.array([bundle['baseline_medians'].get(tuple(r), bundle['baseline_fallback'])
        for r in frame[keys].itertuples(index=False, name=None)]) * frame.sqft.to_numpy()
    out = frame[keys].copy()
    out['actual'] = frame.annual_aed.to_numpy()
    out['prediction'] = np.exp(logs)
    out['lower'] = np.exp(logs-radius)
    out['upper'] = np.exp(logs+radius)
    out['baseline'] = baseline
    if not np.isfinite(out[['actual', 'prediction', 'lower', 'upper', 'baseline']]).all().all():
        raise ValueError('Non-finite evaluation output')
    return out


def measured(frame):
    return metrics(frame.actual, frame.prediction, frame.lower, frame.upper, frame.baseline)


def main():
    source = Path('data/imports/datadubai-rental-holdout')
    manifest = json.loads((source / 'acquisition.json').read_text(encoding='utf8'))
    prior_bytes = Path('reports/rental_registry_evaluation.json').read_bytes()
    prior = json.loads(prior_bytes)
    artifact = Path('artifacts/rental-registry/model.joblib')
    digest = hashlib.sha256(artifact.read_bytes()).hexdigest()
    if digest != prior['artifactSha256']:
        raise ValueError('Frozen model checksum mismatch')
    bundle = joblib.load(artifact)  # Only the trusted local, checksum-verified artifact.
    frame = cohort((source / '2026-12.json.gz').read_bytes(), manifest)
    scored = score(frame, bundle)
    # Membership is fixed by the preceding January-November report, not this test.
    selected = {(s['area'], s['bedrooms'], int(s['renewal'])) for s in prior['segments'] if s['candidatePass']}
    chosen = scored[[tuple(r) in selected for r in scored[['area', 'bedrooms', 'renewal']].itertuples(index=False, name=None)]]
    categories = bundle['pipeline'].named_steps['features'].named_transformers_['categories'].categories_
    unknown = ~frame.area.isin(categories[0]) | ~frame.project.isin(categories[1])
    report = {'status': 'retrospective_holdout_only', 'releaseApproved': False,
        'source': manifest, 'attribution': prior['attribution'],
        'artifactSha256': digest, 'selectionReportSha256': hashlib.sha256(prior_bytes).hexdigest(),
        'dateFrom': frame.lease_start.min().date().isoformat(),
        'dateThrough': frame.lease_start.max().date().isoformat(),
        'eligibleRows': len(frame), 'unknownCategoryRows': int(unknown.sum()),
        'metrics': measured(scored), 'preselectedSegments': len(selected),
        'preselectedRows': len(chosen),
        'preselectedMetrics': measured(chosen) if len(chosen) >= 200 else None,
        'limitations': ['December is incomplete; results do not represent a complete month.',
            'No fitting, recalibration or selection using December errors.',
            'Lease start is not registration date; source availability at historical prediction time remains unverified.',
            'No stable unit or contract identity; this is not property-disjoint evaluation.',
            'The artifact was frozen after some December events occurred; this is not a prospective live trial.',
            'No segment or public valuation is approved by this report.']}
    Path('reports/rental_holdout_evaluation.json').write_text(json.dumps(report, indent=2, allow_nan=False), encoding='utf8')
    print(json.dumps(report, indent=2, allow_nan=False))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--acquire', action='store_true')
    args = parser.parse_args()
    acquire() if args.acquire else main()
