from copy import deepcopy
from datetime import date
from pathlib import Path
import json
import numpy as np
import pandas as pd
import pytest

from backend.rental_forward import ARTIFACT_SHA, SELECTION_SHA
from backend.rental_monitor import months_to_check, threshold_failures, evaluate
from backend.rental_portable import score_portable, validate, load_model
from backend.tests.test_rental_registry import fixture, packed


def model():
    return {'researchOnly': True, 'target': 'log_annual_rent_per_sqft',
        'artifactSha256': ARTIFACT_SHA, 'selectionReportSha256': SELECTION_SHA,
        'intercept': 1., 'radius': .2, 'baselineFallback': 50.,
        'numeric': {'features': ['log_area', 'bedrooms', 'renewal'],
            'mean': [5., 1., 0.], 'scale': [2., 1., 1.], 'weights': [.5, .2, -.1]},
        'areaWeights': {'Area': .3}, 'projectWeights': {'Building': .4},
        'baselineMedians': [{'area': 'Area', 'bedrooms': 2, 'renewal': 0, 'rate': 100.}]}


def test_portable_formula_matches_independent_manual_calculation():
    frame = pd.DataFrame([{'area': 'Area', 'project': 'Building', 'log_area': 6.,
        'bedrooms': 2, 'renewal': 0, 'sqft': np.exp(6), 'annual_aed': 50000.}] * 200)
    result = score_portable(frame, model())
    expected = np.exp(1 + (6-5)/2*.5 + (2-1)*.2 + .3 + .4 + 6)
    np.testing.assert_allclose(result.prediction, expected)
    np.testing.assert_allclose(result.lower, expected*np.exp(-.2))
    np.testing.assert_allclose(result.upper, expected*np.exp(.2))
    np.testing.assert_allclose(result.baseline, 100*np.exp(6))
    frame['area'] = 'Unfamiliar'
    frame['project'] = 'Unfamiliar'
    unknown = score_portable(frame, model())
    np.testing.assert_allclose(unknown.prediction, expected*np.exp(-.7))
    np.testing.assert_allclose(unknown.baseline, 50*np.exp(6))


@pytest.mark.parametrize('mutation', ['scale', 'nan', 'approval', 'dimensions'])
def test_invalid_portable_contract_rejected(mutation):
    value = deepcopy(model())
    if mutation == 'scale': value['numeric']['scale'][0] = 0
    if mutation == 'nan': value['areaWeights']['Area'] = float('nan')
    if mutation == 'approval': value['researchOnly'] = False
    if mutation == 'dimensions': value['numeric']['weights'] = [1]
    with pytest.raises(ValueError): validate(value)


def test_shipped_json_is_integrity_checked(tmp_path, monkeypatch):
    from backend import rental_portable
    assert load_model()['researchOnly'] is True
    path = tmp_path / 'model.json'
    path.write_text(json.dumps(model()))
    path.with_suffix('.sha256').write_text('0'*64)
    monkeypatch.setattr(rental_portable, 'MODEL_PATH', path)
    with pytest.raises(ValueError, match='checksum'): load_model()


def test_month_window_is_bounded_and_excludes_pre_freeze_months():
    assert months_to_check(date(2026, 12, 27)) == ['2026-12']
    assert months_to_check(date(2027, 1, 1)) == ['2026-12', '2027-01']
    assert months_to_check(date(2027, 2, 1)) == ['2027-01', '2027-02']


def test_small_cohort_remains_unapproved_and_future_dates_fail():
    obj = fixture(); obj['month'] = '2026-12'; obj['rows'][0][0] = 25
    result = evaluate(packed(obj), '2026-12', model(), {('Area', 0, 0)}, date(2026, 12, 27))
    assert result['status'] == 'insufficient_observations'
    assert result['releaseApproved'] is False and result['metrics'] is None
    with pytest.raises(ValueError, match='future'):
        evaluate(packed(obj), '2026-12', model(), set(), date(2026, 12, 24))


def test_frozen_thresholds_flag_underperformance():
    good = {'mae': 10, 'baseline_mae': 20, 'median_ape': .1,
        'interval_coverage': .90, 'median_relative_interval_width': .6}
    assert threshold_failures(good) == []
    assert threshold_failures({**good, 'mae': 20, 'median_ape': .21,
        'interval_coverage': .84, 'median_relative_interval_width': 1.01}) == [
            'baseline_comparison', 'median_percentage_error', 'interval_coverage', 'interval_width']


def test_frozen_selection_accepts_only_original_document_with_either_line_ending():
    from backend.rental_forward import selection_matches
    original = Path('reports/rental_registry_evaluation.json').read_bytes()
    lf = original.replace(b'\r\n', b'\n')
    assert selection_matches(lf)
    assert selection_matches(lf.replace(b'\n', b'\r\n'))
    assert not selection_matches(lf + b' ')


@pytest.mark.parametrize('key', ['mae', 'baseline_mae', 'median_ape',
    'interval_coverage', 'median_relative_interval_width'])
@pytest.mark.parametrize('invalid', [float('nan'), float('inf'), float('-inf'), None, True, '0.1', -0.1])
def test_invalid_metrics_fail_closed(key, invalid):
    good = {'mae': 10, 'baseline_mae': 20, 'median_ape': .1,
        'interval_coverage': .90, 'median_relative_interval_width': .6}
    with pytest.raises(ValueError, match='Invalid rental metric'):
        threshold_failures({**good, key: invalid})


def test_missing_metric_and_impossible_coverage_fail_closed():
    good = {'mae': 10, 'baseline_mae': 20, 'median_ape': .1,
        'interval_coverage': .90, 'median_relative_interval_width': .6}
    for key in good:
        with pytest.raises(ValueError, match='Invalid rental metric'):
            threshold_failures({k: v for k, v in good.items() if k != key})
    with pytest.raises(ValueError, match='range'):
        threshold_failures({**good, 'interval_coverage': 1.1})
    assert threshold_failures({**good, 'mae': 0, 'median_ape': 0,
        'median_relative_interval_width': 0}) == []


def test_invalid_evaluation_replaces_stale_report_with_failure(tmp_path, monkeypatch):
    from io import BytesIO
    from backend import rental_monitor
    original = Path('reports/rental_registry_evaluation.json').read_bytes()
    monkeypatch.chdir(tmp_path)
    reports = tmp_path / 'reports'
    reports.mkdir()
    (reports / 'rental_registry_evaluation.json').write_bytes(original)
    output = reports / 'rental_monitor.json'
    output.write_text('{"status":"research_monitor_complete"}')
    monkeypatch.setattr(rental_monitor, 'load_model', model)
    monkeypatch.setattr(rental_monitor, 'months_to_check', lambda today: ['2026-12'])
    monkeypatch.setattr(rental_monitor, 'urlopen', lambda *a, **kw: BytesIO(b'fixture'))
    def invalid_evaluation(*args):
        threshold_failures({'mae': float('nan')})
    monkeypatch.setattr(rental_monitor, 'evaluate', invalid_evaluation)
    with pytest.raises(SystemExit, match='requires review'):
        rental_monitor.main()
    report = json.loads(output.read_text())
    assert report['status'] == 'source_or_validation_failure'
    assert report['releaseApproved'] is False
    assert report['error'] == 'ValueError'
    assert report['validationDetail'] == 'Invalid rental metric: mae'
    assert report['months'] == []
