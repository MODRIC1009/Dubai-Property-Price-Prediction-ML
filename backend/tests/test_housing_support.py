import pytest
from scripts.publish_housing_support import NAMES, snapshot


def records():
    return [dict(year=y, value=0, decision_type='loan', emirate_en=n) for n in NAMES for y in (2020,2021,2022)]


def publish(rows, **changes):
    meta={'license':'CC BY 4.0','publisher':'Ministry of Energy & Infrastructure',
          'records_count':len(rows),'data_processed':'2026-12-01T00:00:00Z',**changes}
    return snapshot(rows, {'metas':{'default':meta}})


def test_all_seven_emirates_and_explicit_zero_are_preserved():
    result=publish(records())
    assert len(result['rows'])==7
    assert all(o['decisions']==0 for r in result['rows'] for o in r['observations'])
    assert result['priceData'] is False and result['propertyPredictions'] is False


def test_missing_row_is_not_filled_with_zero():
    with pytest.raises(ValueError, match='Incomplete'):publish(records()[:-1])


def test_duplicate_row_is_rejected():
    rows=records()
    with pytest.raises(ValueError, match='Duplicate'):publish(rows+[rows[0]])


@pytest.mark.parametrize('change',[{'value':-1},{'value':1.5},{'value':float('nan')},
    {'year':2026},{'decision_type':'grant'},{'emirate_en':'unknown'}])
def test_unreviewed_values_are_rejected(change):
    rows=records(); rows[0].update(change)
    with pytest.raises(ValueError):publish(rows)


def test_licence_change_requires_review():
    with pytest.raises(ValueError, match='licence'):publish(records(),license='All rights reserved')
