"""Pure validation and evaluation for future outcomes; never promotes a model."""
from datetime import date
import re
import numpy as np
import pandas as pd
from backend.train import metrics

BOUNDARY = '2026-12-14'
REQUIRED = {
    'transaction_id', 'instance_date', 'usage_label', 'property_type_label',
    'property_sub_type', 'rooms_bucket', 'area_sqm', 'price_aed',
    'area_name_en', 'project_name', 'building_name', 'reg_type_label',
}

def validate_manifest(manifest, today=None):
    today = today or date.today()
    through = manifest['coverage']['to']
    if not isinstance(through, str) or not re.fullmatch(r'\d{4}-\d{2}-\d{2}', through):
        raise ValueError('Source date must be an ISO calendar date')
    parsed = date.fromisoformat(through)
    if parsed > today:
        raise ValueError('Publisher reports future-dated outcomes')
    if through < BOUNDARY:
        raise ValueError('Publisher coverage regressed behind the frozen snapshot')
    item = manifest['outputs']['dld_sales_transactions.csv']
    if not re.fullmatch(r'[a-f0-9]{64}', item['sha256']):
        raise ValueError('Invalid publisher checksum')
    if not isinstance(item['bytes'], int) or not 0 < item['bytes'] <= 400000000:
        raise ValueError('Dataset exceeds the free-run size limit')
    return through

def eligible(raw, known_ids=(), today=None, data_through=None):
    """Reject corrupt source rows; exclude known IDs even if their dates changed."""
    today = today or date.today()
    if not REQUIRED.issubset(raw.columns):
        raise ValueError('Source schema changed')
    if raw.transaction_id.isna().any() or raw.transaction_id.astype(str).str.strip().eq('').any():
        raise ValueError('Missing transaction identity')
    dates = raw.instance_date.astype('string')
    if dates.isna().any() or not dates.str.fullmatch(r'\d{4}-\d{2}-\d{2}').all():
        raise ValueError('Invalid outcome date format')
    pd.to_datetime(dates, format='%Y-%m-%d', errors='raise')
    if (dates > today.isoformat()).any() or (data_through and (dates > data_through).any()):
        raise ValueError('Outcome date exceeds the observation boundary')
    d = raw.loc[(dates > BOUNDARY) & ~raw.transaction_id.astype(str).isin(set(map(str, known_ids)))].copy()
    # Identical duplicated deliveries are harmless. Conflicting identities are not.
    d = d.drop_duplicates()
    if d.transaction_id.duplicated().any():
        raise ValueError('Conflicting duplicate transaction identities')
    for key in ['rooms_bucket', 'area_sqm', 'price_aed']:
        d[key] = pd.to_numeric(d[key], errors='raise')
    supported = (
        d.usage_label.eq('Residential') & d.property_type_label.eq('Unit') &
        d.property_sub_type.eq('Flat') & d.rooms_bucket.between(0, 4) &
        d.rooms_bucket.mod(1).eq(0) & d.area_sqm.between(20, 1000) &
        d.price_aed.between(10000, 100000000) & d.reg_type_label.isin(['Ready', 'Off-Plan']) &
        d.area_name_en.notna() & d.area_name_en.astype(str).str.strip().ne('')
    )
    return d.loc[supported].sort_values(['instance_date', 'transaction_id']).reset_index(drop=True)

def metric_failures(result, unseen_rate):
    required = ['mae', 'baseline_mae', 'median_ape', 'interval_coverage', 'median_relative_interval_width']
    if any(not isinstance(result.get(k), (int, float)) or not np.isfinite(result[k]) for k in required):
        return ['non_finite_metrics']
    failures = []
    if result['mae'] >= result['baseline_mae']: failures.append('baseline_not_improved')
    if result['median_ape'] > .2: failures.append('relative_error')
    if not .85 <= result['interval_coverage'] <= .97: failures.append('interval_coverage')
    if result['median_relative_interval_width'] > 1: failures.append('interval_width')
    if not np.isfinite(unseen_rate) or not 0 <= unseen_rate <= .1: failures.append('unseen_category_drift')
    return failures

def evaluate(bundle, future):
    if bundle.get('boundary') != BOUNDARY:
        raise ValueError('Frozen model boundary mismatch')
    if len(future) < 200:
        return {'status': 'insufficient_future_cohort', 'observations': len(future), 'releaseApproved': False}
    d = future.copy()
    d['project'] = d.project_name.fillna(d.building_name).fillna('[undisclosed]')
    cats = bundle['encoder'].transform(d[['area_name_en', 'project', 'reg_type_label']])
    unknown = np.any(cats < 0, axis=1)
    cats[cats < 0] = np.nan
    x = np.column_stack([cats, np.log(d.area_sqm), d.rooms_bucket,
                         (pd.to_datetime(d.instance_date) - pd.Timestamp('2023-01-01')).dt.days / 365.25])
    logs = bundle['model'].predict(x) + np.log(d.area_sqm)
    q = bundle['radius']
    if not np.isfinite(logs).all() or not np.isfinite(q) or q < 0:
        raise ValueError('Invalid model predictions or calibration radius')
    baseline = np.array([bundle['baseline'].get(tuple(r), bundle['fallback']) for r in
                        d[['area_name_en', 'reg_type_label', 'rooms_bucket']].itertuples(index=False, name=None)]) * d.area_sqm
    with np.errstate(over='raise', invalid='raise'):
        d['prediction'] = np.exp(logs)
        d['lower'] = np.exp(logs-q)
        d['upper'] = np.exp(logs+q)
    d['baseline'] = baseline
    d['unseen'] = unknown
    def score(part):
        return metrics(part.price_aed, part.prediction, part.lower, part.upper, part.baseline)
    m = score(d)
    failures = metric_failures(m, float(unknown.mean()))
    segments = []
    for (area, registration), part in d.groupby(['area_name_en', 'reg_type_label']):
        row = {'area': str(area), 'registration': str(registration), 'observations': len(part), 'approved': False}
        if len(part) >= 200:
            sm = score(part)
            row.update(metrics=sm, failures=metric_failures(sm, float(part.unseen.mean())))
        else:
            row['failures'] = ['insufficient_segment_observations']
        segments.append(row)
    return {'status': 'performance_alert' if failures else 'evaluated_requires_review',
            'observations': len(d), 'from': str(d.instance_date.min()), 'to': str(d.instance_date.max()),
            'metrics': m, 'unseenCategoryRate': float(unknown.mean()), 'failures': failures,
            'candidatePass': not failures, 'segments': segments, 'releaseApproved': False,
            'limitations': ['Temporal evaluation only: verified property identity is unavailable.',
                            'Segment results are diagnostics, not automatic serving approvals.',
                            'Do not tune on these outcomes and continue calling them unseen.']}
