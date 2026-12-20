from datetime import date

import pandas as pd
import pytest

from backend.official_export import REQUIRED, audit


def fixture():
    row = {key: '' for key in REQUIRED}
    row.update(TRANSACTION_NUMBER='102-12-2026', INSTANCE_DATE='2026-12-15 12:00:00',
               GROUP_EN='Sales', PROP_TYPE_EN='Unit', PROP_SB_TYPE_EN='Flat',
               AREA_EN='Unverified marketing area')
    reference = pd.DataFrame({'transaction_id': ['1-102-2026-12'], 'area_name_en': ['Cadastral area']})
    return pd.DataFrame([row]), reference


def test_missing_usage_is_not_inferred_from_flat():
    raw, reference = fixture()
    report = audit(raw, reference, date(2026, 12, 20))
    assert report['flatCandidatesWithMissingUsage'] == 1
    assert report['flatCandidatesWithUnmatchedAreaName'] == 1
    assert report['hypothesizedIdentityMatches'] == 1
    assert 'identity_mapping_not_verified' in report['failures']
    assert 'missing_residential_usage' in report['failures']
    assert report['releaseApproved'] is False


def test_old_and_non_sale_records_are_not_future_candidates():
    raw, reference = fixture()
    old = raw.copy(); old['INSTANCE_DATE'] = '2026-12-14 12:00:00'
    mortgage = raw.copy(); mortgage['GROUP_EN'] = 'Mortgage'
    report = audit(pd.concat([old, mortgage], ignore_index=True), reference, date(2026, 12, 20))
    assert report['futureSales'] == 0
    assert report['futureFlatCandidates'] == 0


def test_future_dated_source_is_rejected():
    raw, reference = fixture()
    with pytest.raises(ValueError, match='future outcome'):
        audit(raw, reference, date(2026, 12, 14))


def test_missing_required_column_is_rejected():
    raw, reference = fixture()
    with pytest.raises(ValueError, match='schema'):
        audit(raw.drop(columns='USAGE_EN'), reference)
