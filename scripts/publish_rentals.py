"""Publish attributed aggregate evidence, never synthetic individual rent labels."""
import csv
import json
from pathlib import Path

def main():
    root = Path('data/imports/rent-aggregates')
    rows = []
    for r in csv.DictReader((root/'community_bedrooms.csv').open(encoding='utf8')):
        n = int(r['n_rents'] or 0)
        rent = float(r['rent_median'] or 0)
        if n >= 30 and 1000 <= rent <= 10000000:
            rows.append({'community': r['community'], 'segment': r['label'], 'contracts': n, 'annualRent': rent, 'url': r['url'] or 'https://datadubai.ae/sources/'})
    snapshot = {'dataThrough': '2026-12-11', 'revision': '377fc99ac956d2d6544c1dfd4ac33950fdc36e0c', 'rows': rows}
    Path('lib/generated/rental-benchmarks.json').write_text(json.dumps(snapshot, indent=2), encoding='utf8')
    print(f'Published {len(rows)} rental segments with at least 30 contracts.')

if __name__ == '__main__':
    main()
