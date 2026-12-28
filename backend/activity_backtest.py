"""Retrospective one-month activity forecasts; never property valuations."""
import hashlib
import json
import math
from datetime import date
from pathlib import Path
from statistics import mean

SOURCE = Path('lib/generated/dubai-market.json')
METHODS = ('last_month', 'seasonal_naive', 'trailing_mean_3', 'linear_trend_12')


def validate(source):
    if source.get('metric') != 'registered_sales_value' or source.get('unit') != 'AED_million':
        raise ValueError('Expected registered sales value in AED million')
    rows = source['observations']
    if len(rows) < 36:
        raise ValueError('At least 36 complete monthly observations required')
    previous = None
    for row in rows:
        period = date.fromisoformat(row['period'])
        ordinal = period.year * 12 + period.month
        value = row['value']
        if period.day != 1 or (previous is not None and ordinal != previous + 1):
            raise ValueError('Months must be ordered, unique and contiguous')
        if isinstance(value, bool) or not isinstance(value, (int, float)) or not math.isfinite(value) or value <= 0:
            raise ValueError('Sales value must be finite and positive')
        previous = ordinal
    return rows


def predict(history):
    if len(history) < 12:
        raise ValueError('Forecast requires twelve previous observations')
    window = history[-12:]
    centre = mean(window)
    slope = sum((i - 5.5) * (y - centre) for i, y in enumerate(window)) / sum((i - 5.5) ** 2 for i in range(12))
    return dict(zip(METHODS, (history[-1], history[-12], mean(history[-3:]), max(0.0, centre + slope * 6.5))))


def evaluate(source):
    rows = validate(source)
    values = [row['value'] for row in rows]
    start = len(rows) - 12
    trials = [{'period': rows[i]['period'], 'historyThrough': rows[i-1]['period'],
               'actual': values[i], 'predictions': predict(values[:i])} for i in range(start, len(rows))]
    metrics = {}
    for method in METHODS:
        errors = [r['predictions'][method] - r['actual'] for r in trials]
        metrics[method] = {'mae': mean(abs(e) for e in errors),
                           'rmse': math.sqrt(mean(e * e for e in errors)),
                           'wape': sum(abs(e) for e in errors) / sum(r['actual'] for r in trials)}
    canonical = json.dumps(source, sort_keys=True, separators=(',', ':'), ensure_ascii=True).encode()
    return {'schemaVersion': 1, 'releaseApproved': False, 'metric': source['metric'], 'unit': source['unit'],
            'sourceUrl': source['sourceUrl'], 'sourceCanonicalSha256': hashlib.sha256(canonical).hexdigest(),
            'scope': source['scope'], 'sourceRows': len(rows), 'dataThrough': rows[-1]['period'],
            'horizonMonths': 1, 'evaluationMonths': 12, 'initialHistoryMonths': start,
            'baseline': 'last_month', 'metrics': metrics, 'trials': trials,
            'limitations': [
                'Retrospective rolling-origin comparison on an already inspected snapshot; not a prospective trial.',
                'Each forecast uses earlier months only. The fixed methods are compared without tuning or selecting a production winner.',
                'Monthly source availability and revisions are not reconstructed; this is not a point-in-time backtest.',
                'Aggregate sales value changes with transaction volume and property mix. It is not a house-price index.',
                'Twelve evaluation months are insufficient to establish robust seasonal performance or calibrated prediction intervals.',
                'No forecast beyond the source period, property valuation or production approval is published.']}


def main():
    report = evaluate(json.loads(SOURCE.read_text(encoding='utf-8-sig')))
    encoded = json.dumps(report, indent=2, allow_nan=False) + '\n'
    Path('reports/activity_backtest.json').write_text(encoded, encoding='utf8')
    Path('lib/generated/activity-backtest.json').write_text(encoded, encoding='utf8')
    print(json.dumps({k: report[k] for k in ('sourceRows', 'evaluationMonths', 'metrics', 'releaseApproved')}, indent=2))


if __name__ == '__main__':
    main()
