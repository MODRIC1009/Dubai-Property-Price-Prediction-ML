from datetime import date
import pandas as pd
import pytest

from backend.rental_forward import cohort, digest, frozen_inputs, segment_diagnostics, URL
from backend.tests.test_rental_registry import fixture, packed


def sample(days=(21, 22, 23, 25)):
    obj = fixture()
    obj['month'] = '2026-12'
    row = obj['rows'][0]
    obj['rows'] = [[day, *row[1:]] for day in days]
    obj['n'] = len(days)
    payload = packed(obj)
    return payload, {'url': URL, 'month': '2026-12', 'licence': 'CC BY 4.0',
        'sha256': digest(payload), 'rows': len(days), 'maximumLeaseStart': f'2026-12-{max(days):02d}'}


def test_boundary_excludes_freeze_day_and_prior_holdout():
    payload, manifest = sample()
    result = cohort(payload, manifest, date(2026, 12, 26))
    assert result.lease_start.dt.day.tolist() == [23, 25]


@pytest.mark.parametrize('field,value', [('month', '2026-11'), ('licence', 'unknown'),
    ('url', 'https://example.com/data'), ('sha256', '0'*64), ('rows', 8),
    ('maximumLeaseStart', '2026-12-24')])
def test_provenance_mismatch_is_rejected(field, value):
    payload, manifest = sample()
    with pytest.raises(ValueError):
        cohort(payload, {**manifest, field: value}, date(2026, 12, 26))


def test_future_records_fail_instead_of_being_filtered():
    payload, manifest = sample()
    with pytest.raises(ValueError, match='future'):
        cohort(payload, manifest, date(2026, 12, 24))


def test_modified_artifact_or_selection_cannot_be_loaded():
    with pytest.raises(ValueError, match='Frozen'):
        frozen_inputs(b'changed model', b'{}')


def test_small_and_absent_preselected_segments_remain_unapproved():
    frame = pd.DataFrame([{'area': 'A', 'bedrooms': 1, 'renewal': 0}])
    result = segment_diagnostics(frame, {('A', 1, 0), ('B', 2, 1)})
    assert [r['rows'] for r in result] == [1, 0]
    assert all(r['metrics'] is None and r['approved'] is False for r in result)


def test_chunked_decompression_still_rejects_oversized_payload(monkeypatch):
    from backend import rental_registry
    monkeypatch.setattr(rental_registry, 'MAX_EXPANDED', 16)
    payload, _ = sample()
    with pytest.raises(ValueError, match='Expanded file too large'):
        rental_registry.decode(payload, '2026-12')
