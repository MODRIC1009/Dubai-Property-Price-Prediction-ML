"""Publish licensed quarterly aggregates, never individual property labels."""
from collections import Counter, defaultdict
from datetime import date
import argparse
import hashlib
import json
import math
from pathlib import Path
import re
import urllib.request

SOURCE = 'https://data.ajman.ae/explore/dataset/real-estate-units-sales/'


def label(row, name):
    en, ar = row[name + '_english'].strip(), row[name + '_arabic'].strip()
    # Some source rows have their two language values swapped. Use the supplied
    # Latin label only when the swap is explicit; never transliterate or guess.
    if re.search('[\u0600-\u06ff]', en) and re.search('[A-Za-z]', ar) and not re.search('[\u0600-\u06ff]', ar):
        return ar
    return en


def snapshot(rows, metadata, today=None):
    today = today or date.today()
    meta = metadata['metas']['default']
    if meta.get('license') != 'CC BY 4.0' or meta.get('publisher') != 'Department of Land and Real Estate Regulation':
        raise ValueError('Unreviewed source or licence')
    if len(rows) != meta.get('records_count'):
        raise ValueError('Dataset count mismatch')
    records = []
    swapped = 0
    for row in rows:
        names = [label(row, k) for k in ('project_name', 'sector', 'district', 'unit_type')]
        if any(not n for n in names):
            raise ValueError('Missing geography/type label')
        swapped += any(names[i] != row[k + '_english'].strip() for i, k in enumerate(('project_name', 'sector', 'district', 'unit_type')))
        year, quarter, count = [row[k] for k in ('year', 'quarter', 'sales_count')]
        amount, maximum = row['total_sales_values_in_aed'], row['max_sales_values_in_aed']
        values = [year, quarter, count, amount, maximum]
        if any(isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) for v in values):
            raise ValueError('Invalid numeric value')
        if any(v != int(v) for v in (year, quarter, count)) or year < 2000 or not 1 <= quarter <= 4 or count <= 0:
            raise ValueError('Invalid period or count')
        if date(int(year), (int(quarter)-1)*3+1, 1) > today:
            raise ValueError('Future period')
        if amount <= 0 or maximum <= 0 or maximum > amount + .01 or amount > count*maximum + .01:
            raise ValueError('Inconsistent sales amounts')
        project, sector, district, kind = names
        if kind.casefold() == 'studio':
            kind = 'Studio'
        key = (project, sector, district, kind, str(row['rooms_count']).strip(), int(year), int(quarter))
        records.append((key, int(count), float(amount)))
    frequencies = Counter(key for key, _, _ in records)
    kept = [(key, count, amount) for key, count, amount in records if frequencies[key] == 1]
    totals = defaultdict(lambda: [0, 0.0, 0])
    for key, count, amount in kept:
        project, sector, district, kind, rooms, year, quarter = key
        group = (f'{year}-Q{quarter}', district, kind)
        totals[group][0] += count
        totals[group][1] += amount
        totals[group][2] += 1
    published = [dict(period=p, district=d, propertyType=t, sales=v[0],
                      totalValue=round(v[1], 2), meanValue=round(v[1]/v[0], 2), sourceGroups=v[2])
                 for (p, d, t), v in sorted(totals.items())]
    periods = sorted({r['period'] for r in published})
    if not periods:
        raise ValueError('No unambiguous rows')
    years = range(int(periods[0][:4]), int(periods[-1][:4])+1)
    missing = [f'{y}-Q{q}' for y in years for q in range(1, 5)
               if periods[0] <= f'{y}-Q{q}' <= periods[-1] and f'{y}-Q{q}' not in periods]
    return {'source': SOURCE, 'license': 'CC BY 4.0',
        'attribution': 'Ajman Department of Land and Real Estate Regulation / Ajman Data',
        'retrieved': today.isoformat(), 'dataProcessed': meta['data_processed'],
        'propertyPredictions': False, 'periods': periods, 'missingPeriods': missing,
        'sourceRows': len(rows), 'retainedSourceRows': len(kept),
        'ambiguousRowsExcluded': len(records)-len(kept), 'swappedLanguageRows': swapped,
        'rows': published}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--acquire', action='store_true')
    args = parser.parse_args()
    root = Path('data/imports/ajman')
    if args.acquire:
        base = 'https://data.ajman.ae/api/explore/v2.1/catalog/datasets/real-estate-units-sales'
        fetched = {}
        for name, url in [('metadata.json', base), ('sales.json', base+'/exports/json')]:
            with urllib.request.urlopen(url, timeout=40) as response:
                payload = response.read(12_000_001)
            if len(payload) > 12_000_000:
                raise ValueError('Download exceeds limit')
            fetched[name] = payload
        snapshot(json.loads(fetched['sales.json']), json.loads(fetched['metadata.json']))
        root.mkdir(parents=True, exist_ok=True)
        for name, payload in fetched.items():
            (root/name).write_bytes(payload)
    data = snapshot(json.loads((root/'sales.json').read_text(encoding='utf8')),
                    json.loads((root/'metadata.json').read_text(encoding='utf8')))
    data['sourceSha256'] = hashlib.sha256((root/'sales.json').read_bytes()).hexdigest()
    data['metadataSha256'] = hashlib.sha256((root/'metadata.json').read_bytes()).hexdigest()
    Path('lib/generated/ajman-sales.json').write_text(json.dumps(data, indent=2, ensure_ascii=False, allow_nan=False)+'\n', encoding='utf8')
    print(json.dumps({k:v for k,v in data.items() if k!='rows'}, indent=2))
