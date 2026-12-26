"""Licensed monthly Ejari research ingestion. Never enables public valuations.

The publisher exposes lease-start dates, not registration dates or stable unit
identifiers. Consequently this experiment cannot establish point-in-time or
property-disjoint performance, even when numerical thresholds pass.
"""
import argparse
from datetime import date, datetime, timezone
import gzip
import hashlib
import io
import json
from pathlib import Path
import urllib.request

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import Ridge
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from backend.train import conformal_radius, metrics

ROOT = Path('data/imports/datadubai-contracts')
BASE = 'https://datadubai.ae/data/dld/m/r/'
COLS = ['day', 'months', 'project', 'project_number', 'area', 'community',
        'rooms', 'ptype', 'usage', 'sqft', 'annual_aed', 'renewal', 'units']
DICTIONARIES = {'project': 'p', 'area': 'a', 'community': 'c',
                'rooms': 'r', 'ptype': 'k', 'usage': 'u'}
MAX_COMPRESSED = 20_000_000
MAX_EXPANDED = 100_000_000
MONTHS = [f'{year}-{number:02d}' for year in (2024, 2025, 2026)
          for number in range(1, 13 if year < 2026 else 12)]


def decode(payload, month):
    if len(payload) > MAX_COMPRESSED:
        raise ValueError('Compressed file too large')
    with gzip.GzipFile(fileobj=io.BytesIO(payload)) as stream:
        # A single read(limit) can preallocate the full 100 MB even for a tiny
        # month or test fixture. Read bounded chunks while retaining the cap.
        chunks, total = [], 0
        while chunk := stream.read(min(1_048_576, MAX_EXPANDED + 1 - total)):
            total += len(chunk)
            if total > MAX_EXPANDED:
                raise ValueError('Expanded file too large')
            chunks.append(chunk)
        raw = b''.join(chunks)
    obj = json.loads(raw)
    if obj.get('month') != month or obj.get('cols') != COLS:
        raise ValueError('Monthly schema mismatch')
    if not str(obj.get('license', '')).startswith('CC BY 4.0'):
        raise ValueError('Licence review required')
    rows = obj.get('rows')
    if not isinstance(rows, list) or len(rows) != obj.get('n'):
        raise ValueError('Row count mismatch')
    if any(not isinstance(r, list) or len(r) != len(COLS) for r in rows):
        raise ValueError('Row width mismatch')
    frame = pd.DataFrame(rows, columns=COLS)
    for col, key in DICTIONARIES.items():
        values = obj['dict'][key]
        if not isinstance(values, list) or any(not isinstance(v, str) for v in values):
            raise ValueError('Invalid dictionary')
        def lookup(index):
            if type(index) is not int or index < -1 or index >= len(values):
                raise ValueError('Invalid dictionary index')
            return '' if index == -1 else values[index]
        frame[col] = frame[col].map(lookup)
    for col in set(COLS) - set(DICTIONARIES):
        frame[col] = pd.to_numeric(frame[col], errors='raise')
        if not np.isfinite(frame[col].dropna()).all():
            raise ValueError('Non-finite numeric field')
    if frame.day.isna().any():
        raise ValueError('Missing lease day')
    if not frame.day.mod(1).eq(0).all():
        raise ValueError('Fractional lease day')
    frame['lease_start'] = pd.to_datetime(month + '-' + frame.day.astype(int).astype(str), format='%Y-%m-%d', errors='raise')
    if (frame.lease_start.dt.strftime('%Y-%m') != month).any():
        raise ValueError('Lease date outside file month')
    return frame


def eligible(frame, today=None):
    d = frame.copy()
    rooms = d.rooms.replace({'Studio': '0'})
    d['bedrooms'] = pd.to_numeric(rooms.str.replace(' B/R', '', regex=False), errors='coerce')
    mask = (d.usage.eq('Residential') & d.ptype.eq('Flat') & d.units.eq(1)
            & d.area.ne('') & d.bedrooms.between(0, 4) & d.bedrooms.mod(1).eq(0)
            & d.sqft.between(215, 10764) & d.annual_aed.between(5000, 1000000)
            & d.months.between(1, 36) & d.renewal.isin([0, 1])
            & d.lease_start.le(pd.Timestamp(today or date.today())))
    d = d[mask].copy()
    d['log_area'] = np.log(d.sqft)
    return d


def acquire():
    ROOT.mkdir(parents=True, exist_ok=True)
    manifest = {'source': 'https://datadubai.ae/transactions/rent/',
                'terms': 'https://datadubai.ae/terms/', 'licence': 'CC BY 4.0',
                'attribution': 'Data Dubai (datadubai.ae), from Dubai Land Department open data',
                'retrievedAt': datetime.now(timezone.utc).isoformat(), 'files': {}}
    # Fixed complete-month cohort, declared before inspecting model outcomes.
    for year in (2024, 2025, 2026):
        for number in range(1, 13 if year < 2026 else 12):
            month = f'{year}-{number:02d}'
            path = ROOT / f'{month}.json.gz'
            if not path.exists():
                with urllib.request.urlopen(BASE + path.name, timeout=30) as response:
                    payload = response.read(MAX_COMPRESSED + 1)
                decode(payload, month)
                path.write_bytes(payload)
            payload = path.read_bytes()
            frame = decode(payload, month)
            manifest['files'][path.name] = {'url': BASE + path.name,
                'sha256': hashlib.sha256(payload).hexdigest(), 'bytes': len(payload), 'rows': len(frame)}
            print(f'{month}: {len(frame)} rows', flush=True)
    (ROOT / 'acquisition.json').write_text(json.dumps(manifest, indent=2), encoding='utf8')


def experiment():
    manifest = json.loads((ROOT / 'acquisition.json').read_text(encoding='utf8'))
    if manifest['licence'] != 'CC BY 4.0':
        raise ValueError('Unreviewed licence')
    if set(manifest['files']) != {month + '.json.gz' for month in MONTHS}:
        raise ValueError('Experiment requires every declared month')
    frames = []
    input_count = 0
    for name, evidence in sorted(manifest['files'].items()):
        if Path(name).name != name or not name.endswith('.json.gz'):
            raise ValueError('Invalid local filename')
        payload = (ROOT / name).read_bytes()
        if hashlib.sha256(payload).hexdigest() != evidence['sha256']:
            raise ValueError('Source checksum mismatch')
        frame = decode(payload, name[:7])
        input_count += len(frame)
        frames.append(eligible(frame))
    d = pd.concat(frames, ignore_index=True)
    fit = d[d.lease_start < '2025-07-01']
    cal = d[(d.lease_start >= '2025-07-01') & (d.lease_start < '2026-01-01')]
    test = d[d.lease_start >= '2026-01-01']
    if min(len(fit), len(cal), len(test)) < 200:
        raise ValueError('Insufficient split observations')
    numeric = ['log_area', 'bedrooms', 'renewal']
    categorical = ['area', 'project']
    model = Pipeline([('features', ColumnTransformer([
        ('numeric', StandardScaler(), numeric),
        ('categories', OneHotEncoder(handle_unknown='ignore'), categorical)])),
        ('regressor', Ridge(alpha=10))])
    model.fit(fit[numeric + categorical], np.log(fit.annual_aed / fit.sqft))
    cal_logs = model.predict(cal[numeric + categorical]) + np.log(cal.sqft)
    radius = conformal_radius(abs(np.log(cal.annual_aed) - cal_logs))
    logs = model.predict(test[numeric + categorical]) + np.log(test.sqft)
    keys = ['area', 'bedrooms', 'renewal']
    medians = fit.assign(rate=fit.annual_aed / fit.sqft).groupby(keys).rate.median()
    fallback = float((fit.annual_aed / fit.sqft).median())
    baseline = np.array([medians.get(tuple(r), fallback) for r in test[keys].itertuples(index=False, name=None)]) * test.sqft
    measured = metrics(test.annual_aed, np.exp(logs), np.exp(logs-radius), np.exp(logs+radius), baseline)
    diagnostics = test[keys].copy()
    diagnostics['actual'] = test.annual_aed.to_numpy()
    diagnostics['prediction'] = np.exp(logs)
    diagnostics['lower'] = np.exp(logs-radius)
    diagnostics['upper'] = np.exp(logs+radius)
    diagnostics['baseline'] = np.asarray(baseline)
    segments = []
    for key, group in diagnostics.groupby(keys, sort=True):
        stats = metrics(group.actual, group.prediction, group.lower, group.upper, group.baseline) if len(group) >= 200 else None
        passes = stats is not None and (stats['mae'] < stats['baseline_mae']
            and stats['median_ape'] <= .20 and .85 <= stats['interval_coverage'] <= .97
            and stats['median_relative_interval_width'] <= 1)
        segments.append({'area': key[0], 'bedrooms': int(key[1]), 'renewal': bool(key[2]),
                         'testCount': len(group), 'metrics': stats,
                         'candidatePass': bool(passes), 'approved': False})
    artifact = Path('artifacts/rental-registry/model.joblib')
    artifact.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({'pipeline': model, 'features': numeric + categorical,
                 'conformal_radius': radius, 'baseline_medians': medians,
                 'baseline_fallback': fallback, 'target': 'log_annual_rent_per_sqft',
                 'research_only': True}, artifact)
    report = {'status': 'research_only', 'releaseApproved': False,
        'source': manifest['source'], 'licence': manifest['licence'], 'attribution': manifest['attribution'],
        'files': manifest['files'], 'counts': {'input': input_count, 'eligible': len(d),
        'training': len(fit), 'calibration': len(cal), 'test': len(test)},
        'split': {'training': '2024-01 to 2025-06', 'calibration': '2025-07 to 2025-12', 'test': '2026-01 to 2026-11'},
        'model': 'Ridge alpha=10; log annual rent per sqft; no test-based parameter selection',
        'metrics': measured, 'segments': segments,
        'segmentSummary': {'total': len(segments),
            'atLeast200TestRows': sum(s['testCount'] >= 200 for s in segments),
            'numericalCriteriaPass': sum(s['candidatePass'] for s in segments), 'approved': 0},
        'artifactSha256': hashlib.sha256(artifact.read_bytes()).hexdigest(),
        'limitations': [
            'Dates are lease starts, not registration timestamps; historical availability is unknown.',
            'No contract or property IDs; identical rows may represent different contracts and are retained.',
            'No property-disjoint validation or independently verified interior-area semantics.',
            'Only Dubai residential single-unit flats with zero to four bedrooms are included.',
            'Current revisions can change earlier months; this report pins local source checksums.',
            'No public model or serving approval is created by this experiment.']}
    Path('reports/rental_registry_evaluation.json').write_text(json.dumps(report, indent=2, allow_nan=False), encoding='utf8')
    print(json.dumps({k: v for k, v in report.items() if k not in {'files', 'segments'}}, indent=2, allow_nan=False))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--acquire', action='store_true')
    args = parser.parse_args()
    acquire() if args.acquire else experiment()
