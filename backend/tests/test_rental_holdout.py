from datetime import date
import hashlib
import pandas as pd
import pytest

from backend.rental_holdout import cohort, score
from backend.tests.test_rental_registry import fixture, packed


def sample():
    obj = fixture()
    obj['month'] = '2026-12'
    data = packed(obj)
    return data, {'month': '2026-12', 'licence': 'CC BY 4.0', 'sha256': hashlib.sha256(data).hexdigest()}


def test_december_is_separate_and_decodes_without_fitting():
    data, manifest = sample()
    result = cohort(data, manifest, date(2026, 12, 22))
    assert len(result) == 1
    assert result.iloc[0].lease_start == pd.Timestamp('2026-12-20')


def test_holdout_rejects_mutated_source_or_wrong_month():
    data, manifest = sample()
    with pytest.raises(ValueError, match='checksum'):
        cohort(data, {**manifest, 'sha256': '0'*64})
    with pytest.raises(ValueError, match='month'):
        cohort(data, {**manifest, 'month': '2026-11'})


def test_future_dates_are_not_silently_dropped():
    data, manifest = sample()
    with pytest.raises(ValueError, match='Future'):
        cohort(data, manifest, date(2026, 12, 19))


def test_small_cohort_does_not_reach_inference():
    with pytest.raises(ValueError, match='200'):
        score(pd.DataFrame(), {})
