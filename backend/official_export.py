"""Audit a manually downloaded DLD CSV without inventing missing model inputs.

The portal and the mirrored training dataset use different identity/name schemas.
This audit deliberately does not feed an unverified mapping into evaluation.
"""
import argparse
import hashlib
import json
from datetime import date, datetime, timezone
from pathlib import Path

import pandas as pd

from backend.forward_evaluation import BOUNDARY

REQUIRED = {
    'TRANSACTION_NUMBER', 'INSTANCE_DATE', 'GROUP_EN', 'USAGE_EN',
    'AREA_EN', 'PROP_TYPE_EN', 'PROP_SB_TYPE_EN', 'TRANS_VALUE',
    'PROCEDURE_AREA', 'ACTUAL_AREA', 'ROOMS_EN', 'IS_OFFPLAN_EN', 'PROJECT_EN',
}


def audit(raw, reference, today=None):
    today = today or date.today()
    if not REQUIRED.issubset(raw.columns):
        raise ValueError('Official export schema is incomplete')
    if raw.empty:
        raise ValueError('Official export is empty')
    timestamps = pd.to_datetime(raw.INSTANCE_DATE, format='%Y-%m-%d %H:%M:%S', errors='raise')
    if timestamps.isna().any() or (timestamps.dt.date > today).any():
        raise ValueError('Invalid or future outcome date')
    if raw.TRANSACTION_NUMBER.isna().any():
        raise ValueError('Missing official transaction identity')
    sales = raw.loc[raw.GROUP_EN.eq('Sales')].copy()
    sales['date'] = timestamps.loc[sales.index].dt.strftime('%Y-%m-%d')
    future = sales.loc[sales.date.gt(BOUNDARY)].copy()
    flats = future.loc[future.PROP_TYPE_EN.eq('Unit') & future.PROP_SB_TYPE_EN.eq('Flat')]
    blank_usage = flats.USAGE_EN.astype('string').fillna('').str.strip().eq('')
    known_areas = set(reference.area_name_en.dropna().astype(str).str.strip().str.casefold())
    unmatched = ~flats.AREA_EN.astype('string').fillna('').str.strip().str.casefold().isin(known_areas)
    # This is a hypothesis to audit, not a canonical identity contract.
    parts = sales.TRANSACTION_NUMBER.astype(str).str.extract(r'^(\d+)-(\d+)-(\d{4})$')
    candidate_ids = '1-' + parts[0] + '-' + parts[2] + '-' + parts[1]
    known_ids = set(reference.transaction_id.astype(str))
    matches = candidate_ids.isin(known_ids)
    failures = ['identity_mapping_not_verified', 'official_area_mapping_not_verified',
                'source_terms_require_review']
    if blank_usage.any():
        failures.append('missing_residential_usage')
    if sales.TRANSACTION_NUMBER.duplicated().any():
        failures.append('duplicate_sales_identity')
    if len(flats) < 200:
        failures.append('insufficient_future_flat_candidates')
    return {
        'status': 'source_contract_requires_review', 'releaseApproved': False,
        'boundary': BOUNDARY, 'rows': len(raw), 'sales': len(sales),
        'from': timestamps.min().date().isoformat(), 'to': timestamps.max().date().isoformat(),
        'futureSales': len(future), 'futureFlatCandidates': len(flats),
        'flatCandidatesWithMissingUsage': int(blank_usage.sum()),
        'flatCandidatesWithUnmatchedAreaName': int(unmatched.sum()),
        'hypothesizedIdentityMatches': int(matches.sum()),
        'duplicateSalesIdentities': int(sales.TRANSACTION_NUMBER.duplicated().sum()),
        'failures': failures,
        'limitations': [
            'Candidate counts are not accepted evaluation observations.',
            'Do not infer Residential usage from Flat subtype.',
            'Do not equate marketing area names with cadastral names without evidence.',
            'Transaction identity transformation requires independent verification.',
            'No model was trained, evaluated, tuned, or promoted by this audit.',
        ],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('csv', type=Path)
    parser.add_argument('--reference', type=Path,
                        default=Path('data/imports/dld-free/dld_sales_transactions.csv'))
    parser.add_argument('--output', type=Path, default=Path('reports/official_export_audit.json'))
    args = parser.parse_args()
    if args.csv.stat().st_size > 400_000_000:
        raise ValueError('Export exceeds the free-run size limit')
    payload = args.csv.read_bytes()
    report = audit(pd.read_csv(args.csv, low_memory=False),
                   pd.read_csv(args.reference, usecols=['transaction_id', 'area_name_en']))
    report.update(checkedAt=datetime.now(timezone.utc).isoformat(),
                  source='https://dubailand.gov.ae/en/open-data/real-estate-data/',
                  sourceSha256=hashlib.sha256(payload).hexdigest(), bytes=len(payload))
    args.output.write_text(json.dumps(report, indent=2, allow_nan=False) + '\n', encoding='utf8')
    print(json.dumps(report, indent=2, allow_nan=False))


if __name__ == '__main__':
    main()
