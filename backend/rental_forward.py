"""Post-freeze lease-start audit, without fitting or production promotion.

This is not point-in-time validation: source registration timestamps and stable
contract/property identities are absent. Preserve the original December holdout.
"""
import argparse
from datetime import date, datetime, timezone
import hashlib
import json
from pathlib import Path
from urllib.request import urlopen

import joblib
import pandas as pd

from backend.rental_registry import decode, eligible, MAX_COMPRESSED
from backend.rental_holdout import score, measured

BOUNDARY = '2026-12-22'
ARTIFACT_SHA = 'bdaa21abcfb79ed40743a33bb766d6aace19d6b67e24ce343f17b906c58d7d2c'
SELECTION_SHA = '00aace4f5785053b5678d50ae8cb942451c2fb129232110c1a353c02151058c1'
# The original Windows report used CRLF; Git stores the same document as LF.
SELECTION_LF_SHA = '7bd13fcd8a5760a04f2f66a01759d2747ffa927ede8e9538a63b7a46a412fe7f'
URL = 'https://datadubai.ae/data/dld/m/r/2026-12.json.gz'
ROOT = Path('data/imports/datadubai-rental-forward')


def digest(value):
    return hashlib.sha256(value).hexdigest()


def selection_matches(value):
    return digest(value.replace(b'\r\n', b'\n')) == SELECTION_LF_SHA


def cohort(payload, manifest, today=None):
    if (manifest.get('month') != '2026-12' or manifest.get('licence') != 'CC BY 4.0'
            or manifest.get('url') != URL):
        raise ValueError('Unreviewed forward source')
    if digest(payload) != manifest.get('sha256'):
        raise ValueError('Forward checksum mismatch')
    frame = decode(payload, '2026-12')
    if len(frame) != manifest.get('rows'):
        raise ValueError('Forward row count mismatch')
    if frame.empty or (frame.lease_start > pd.Timestamp(today or date.today())).any():
        raise ValueError('Empty or future-dated forward source')
    if frame.lease_start.max().date().isoformat() != manifest.get('maximumLeaseStart'):
        raise ValueError('Forward source date mismatch')
    return eligible(frame[frame.lease_start > pd.Timestamp(BOUNDARY)], today)


def acquire():
    with urlopen(URL, timeout=30) as response:
        payload = response.read(MAX_COMPRESSED + 1)
    frame = decode(payload, '2026-12')
    manifest = {'url': URL, 'month': '2026-12', 'licence': 'CC BY 4.0',
        'sha256': digest(payload), 'rows': len(frame), 'bytes': len(payload),
        'maximumLeaseStart': frame.lease_start.max().date().isoformat(),
        'retrievedAt': datetime.now(timezone.utc).isoformat()}
    cohort(payload, manifest)  # Validate before persisting any new snapshot.
    ROOT.mkdir(parents=True, exist_ok=True)
    snapshot = ROOT / (manifest['sha256'] + '.json.gz')
    snapshot.write_bytes(payload)
    (ROOT / 'acquisition.json').write_text(json.dumps(manifest, indent=2), encoding='utf8')
    print(json.dumps(manifest, indent=2))


def frozen_inputs(artifact_bytes, selection_bytes):
    if digest(artifact_bytes) != ARTIFACT_SHA or not selection_matches(selection_bytes):
        raise ValueError('Frozen model or segment selection changed')
    prior = json.loads(selection_bytes)
    if prior.get('artifactSha256') != ARTIFACT_SHA or prior.get('releaseApproved') is not False:
        raise ValueError('Frozen selection provenance mismatch')
    return {(s['area'], s['bedrooms'], int(s['renewal']))
            for s in prior['segments'] if s['candidatePass']}


def segment_diagnostics(scored, selected):
    output = []
    for key in sorted(selected):
        part = scored[(scored.area == key[0]) & (scored.bedrooms == key[1]) & (scored.renewal == key[2])]
        # Retain every preselected segment, including zero observations. Do not
        # silently drop small cohorts or select survivors using these outcomes.
        output.append({'area': key[0], 'bedrooms': int(key[1]), 'renewal': int(key[2]),
            'rows': len(part), 'status': 'measured' if len(part) >= 200 else 'insufficient_observations',
            'metrics': measured(part) if len(part) >= 200 else None, 'approved': False})
    return output


def main():
    manifest = json.loads((ROOT / 'acquisition.json').read_text(encoding='utf8'))
    payload = (ROOT / (manifest['sha256'] + '.json.gz')).read_bytes()
    frame = cohort(payload, manifest)
    artifact = Path('artifacts/rental-registry/model.joblib')
    prior_bytes = Path('reports/rental_registry_evaluation.json').read_bytes()
    selected = frozen_inputs(artifact.read_bytes(), prior_bytes)
    bundle = joblib.load(artifact)  # Trusted local artifact, verified before load.
    scored = score(frame, bundle)  # Requires 200 observations; never fits.
    chosen = scored[[tuple(r) in selected for r in scored[['area', 'bedrooms', 'renewal']].itertuples(index=False, name=None)]]
    categories = bundle['pipeline'].named_steps['features'].named_transformers_['categories'].categories_
    unknown = ~frame.area.isin(categories[0]) | ~frame.project.isin(categories[1])
    segments = segment_diagnostics(scored, selected)
    report = {'status': 'post_freeze_lease_start_audit', 'releaseApproved': False,
        'boundaryExclusive': BOUNDARY, 'source': manifest,
        'sourcePage': 'https://datadubai.ae/transactions/rent/',
        'terms': 'https://datadubai.ae/terms/',
        'attribution': 'Data Dubai (datadubai.ae), from Dubai Land Department open data',
        'artifactSha256': ARTIFACT_SHA, 'selectionReportSha256': SELECTION_SHA,
        'dateFrom': frame.lease_start.min().date().isoformat(),
        'dateThrough': frame.lease_start.max().date().isoformat(),
        'eligibleRows': len(frame), 'unknownCategoryRows': int(unknown.sum()),
        'metrics': measured(scored), 'preselectedSegments': len(selected),
        'preselectedRows': len(chosen),
        'preselectedMetrics': measured(chosen) if len(chosen) >= 200 else None,
        'segmentsWith200Rows': sum(s['rows'] >= 200 for s in segments),
        'segments': segments,
        'limitations': [
            'Lease starts after the model freeze; no fitting, recalibration or new segment selection.',
            'Dates are lease starts, not registration or publication dates; not point-in-time validation.',
            'No stable contract/property IDs; date-disjoint is not property-disjoint.',
            'Short incomplete-month cohort; not evidence of seasonal robustness.',
            'Unknown categories remain in overall evaluation; no serving coverage is inferred.',
            'Pooled metrics do not approve individual segments. Public predictions remain disabled.']}
    Path('reports/rental_forward_evaluation.json').write_text(json.dumps(report, indent=2, allow_nan=False)+'\n', encoding='utf8')
    summary = {k: v for k, v in report.items() if k != 'segments'}
    Path('lib/generated/rental-forward.json').write_text(json.dumps(summary, indent=2, allow_nan=False)+'\n', encoding='utf8')
    print(json.dumps(summary, indent=2, allow_nan=False))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--acquire', action='store_true')
    args = parser.parse_args()
    acquire() if args.acquire else main()
