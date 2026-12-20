"""Publish attributed EstateIQ aggregates from manually downloaded free CSVs."""
import csv
import hashlib
import json
import math
from datetime import date
from pathlib import Path


def number(value, integer=False):
    n = float(value)
    if not math.isfinite(n) or n <= 0 or (integer and not n.is_integer()):
        raise ValueError('Invalid positive aggregate')
    return int(n) if integer else n


def snapshot(prices, rentals, today=None):
    today = today or date.today()
    seen = set()
    sale_rows, rent_rows = [], []
    dates = set()
    for r in prices:
        d = date.fromisoformat(r['generated'])
        if d > today or not r['district'].strip() or r['district'] in seen:
            raise ValueError('Invalid district or source date')
        if 'EstateIQ' not in r['source'] or 'ADREC' not in r['source']:
            raise ValueError('Unexpected source attribution')
        seen.add(r['district']); dates.add(d.isoformat())
        sale_rows.append(dict(district=r['district'], period=r['period'],
                             sales=number(r['registered_sales'], True),
                             medianPrice=number(r['median_price_aed']),
                             medianPricePerSqft=number(r['median_price_per_sqft_aed'])))
    seen = set()
    for r in rentals:
        d = date.fromisoformat(r['rent_snapshot_date'])
        key = (r['district'], r['home_type'], r['bedrooms'])
        if d > today or key in seen or any(not s.strip() for s in key):
            raise ValueError('Invalid rental segment or source date')
        if 'EstateIQ' not in r['source']:
            raise ValueError('Unexpected source attribution')
        seen.add(key); dates.add(d.isoformat())
        rent_rows.append(dict(district=r['district'], propertyType=r['home_type'], bedrooms=r['bedrooms'],
                             annualAskingRent=number(r['median_asking_rent_aed_per_year']),
                             medianRegisteredSale=number(r['median_registered_sale_price_aed']),
                             listings=number(r['rent_listings'], True),
                             sales12m=number(r['registered_sales_12m'], True)))
    if len(dates) != 1 or not sale_rows or not rent_rows:
        raise ValueError('Empty or inconsistent source snapshots')
    return dict(source='EstateIQ (estateiq.ae), registered sales from ADREC',
                sourceUrl='https://estateiq.ae/data', license='CC BY 4.0',
                licenseUrl='https://creativecommons.org/licenses/by/4.0/',
                generated=next(iter(dates)), sales=sale_rows, rentals=rent_rows,
                methodologyUrl='https://estateiq.ae/methodology',
                notes='District aggregates. Rents are asking rents, not registered contracts. No property predictions or calculated yields.')


if __name__ == '__main__':
    root = Path('data/imports/official')
    paths = [root/'abu-dhabi-district-prices.csv', root/'abu-dhabi-rental-yields.csv']
    rows = []
    for p in paths:
        if p.stat().st_size > 2_000_000:
            raise ValueError('Aggregate file exceeds size limit')
        with p.open(encoding='utf-8-sig', newline='') as f:
            rows.append(list(csv.DictReader(f)))
    data = snapshot(*rows)
    data['sourceFiles'] = {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in paths}
    Path('lib/generated/abu-dhabi-benchmarks.json').write_text(json.dumps(data, indent=2, ensure_ascii=False, allow_nan=False)+'\n', encoding='utf8')
    print(f"Published {len(data['sales'])} districts and {len(data['rentals'])} rental segments")
