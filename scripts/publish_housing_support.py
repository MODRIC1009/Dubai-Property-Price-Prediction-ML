"""Validate and publish historical federal housing-policy counts, not prices."""
import argparse
from datetime import date
import hashlib
import json
import math
from pathlib import Path
import urllib.request

DATASET = '2020-2022-housing-support-decision-issued-by-emirate'
BASE = 'https://data.ajman.ae/api/explore/v2.1/catalog/datasets/' + DATASET
NAMES = {'Abudhabi': ('abu-dhabi', 'Abu Dhabi'), 'Dubai': ('dubai', 'Dubai'),
    'Alsharjah': ('sharjah', 'Sharjah'), 'Ajman': ('ajman', 'Ajman'),
    'Ras alkhaimah': ('ras-al-khaimah', 'Ras Al Khaimah'),
    'Alfujairah': ('fujairah', 'Fujairah'), 'Umm Alquwain': ('umm-al-quwain', 'Umm Al Quwain')}


def snapshot(records, metadata, today=None):
    meta = metadata['metas']['default']
    if meta.get('license') != 'CC BY 4.0' or meta.get('publisher') != 'Ministry of Energy & Infrastructure':
        raise ValueError('Unreviewed publisher or licence')
    if len(records) != meta.get('records_count'):
        raise ValueError('Record count mismatch')
    values = {}
    for record in records:
        year, value = record['year'], record['value']
        if any(isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) or v != int(v) for v in (year, value)):
            raise ValueError('Non-integral or non-finite value')
        if year not in (2020, 2021, 2022) or value < 0 or record['decision_type'] != 'loan':
            raise ValueError('Unsupported year, value or decision type')
        if record['emirate_en'] not in NAMES:
            raise ValueError('Unknown emirate')
        slug, name = NAMES[record['emirate_en']]
        key = (slug, int(year))
        if key in values:
            raise ValueError('Duplicate emirate/year')
        values[key] = int(value)
    expected = {(slug, y) for slug, _ in NAMES.values() for y in (2020, 2021, 2022)}
    if set(values) != expected:
        raise ValueError('Incomplete seven-emirate coverage; missing is not zero')
    return {'source': f'https://data.ajman.ae/explore/dataset/{DATASET}/',
        'license': 'CC BY 4.0', 'publisher': meta['publisher'],
        'attribution': 'Ministry of Energy & Infrastructure, via Ajman Data',
        'retrieved': (today or date.today()).isoformat(), 'sourceProcessed': meta['data_processed'],
        'dataCategory': 'historical_housing_policy', 'metric': 'housing_support_loan_decisions',
        'unit': 'decisions', 'years': [2020, 2021, 2022], 'sourceRows': len(records),
        'propertyPredictions': False, 'priceData': False,
        'rows': [{'emirate': slug, 'name': name, 'observations': [{'year': y, 'decisions': values[slug, y]} for y in (2020, 2021, 2022)]} for slug, name in NAMES.values()]}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--acquire', action='store_true')
    args = parser.parse_args()
    root = Path('data/imports/housing-support')
    if args.acquire:
        fetched = {}
        for name, suffix in [('metadata.json', ''), ('records.json', '/exports/json')]:
            with urllib.request.urlopen(BASE+suffix, timeout=25) as response:
                payload = response.read(1_000_001)
            if len(payload) > 1_000_000:
                raise ValueError('Download too large')
            fetched[name] = payload
        snapshot(json.loads(fetched['records.json']), json.loads(fetched['metadata.json']))
        root.mkdir(parents=True, exist_ok=True)
        for name, payload in fetched.items():
            (root/name).write_bytes(payload)
    report = snapshot(json.loads((root/'records.json').read_bytes()), json.loads((root/'metadata.json').read_bytes()))
    report['sourceSha256'] = hashlib.sha256((root/'records.json').read_bytes()).hexdigest()
    report['metadataSha256'] = hashlib.sha256((root/'metadata.json').read_bytes()).hexdigest()
    Path('lib/generated/housing-support.json').write_text(json.dumps(report, indent=2)+'\n', encoding='utf8')
    print(f"Published {report['sourceRows']} verified counts across {len(report['rows'])} emirates; historical policy data only")
