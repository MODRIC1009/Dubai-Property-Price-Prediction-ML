import copy
import json
from pathlib import Path

import pytest

from backend.activity_backtest import evaluate, predict, validate


def source():
    return json.loads(Path('lib/generated/dubai-market.json').read_text(encoding='utf-8-sig'))


def test_exact_linear_and_constant_cases():
    assert predict([10.0] * 24) == dict.fromkeys(('last_month', 'seasonal_naive', 'trailing_mean_3', 'linear_trend_12'), 10.0)
    forecasts = predict(list(range(1, 25)))
    assert forecasts == {'last_month': 24, 'seasonal_naive': 13, 'trailing_mean_3': 23, 'linear_trend_12': 25}


def test_future_observations_cannot_change_earlier_predictions():
    original = source()
    modified = copy.deepcopy(original)
    modified['observations'][-1]['value'] *= 10
    before, after = evaluate(original), evaluate(modified)
    assert [r['predictions'] for r in before['trials']] == [r['predictions'] for r in after['trials']]
    assert before['trials'][-1]['actual'] != after['trials'][-1]['actual']


@pytest.mark.parametrize('bad', [0, -1, float('nan'), float('inf'), True, '100'])
def test_invalid_values_rejected(bad):
    data = source()
    data['observations'][0]['value'] = bad
    with pytest.raises(ValueError):
        validate(data)


def test_missing_or_duplicate_months_rejected():
    data = source()
    data['observations'][1]['period'] = data['observations'][0]['period']
    with pytest.raises(ValueError):
        validate(data)
    data = source()
    del data['observations'][10]
    with pytest.raises(ValueError):
        validate(data)


def test_published_report_reproduces_and_keeps_release_disabled():
    result = evaluate(source())
    assert result == json.loads(Path('lib/generated/activity-backtest.json').read_text())
    assert result['releaseApproved'] is False
    assert result['evaluationMonths'] == 12
    assert all(r['historyThrough'] < r['period'] for r in result['trials'])
