from copy import deepcopy
from datetime import date
import pytest
from backend.rental_revision import compare
from backend.tests.test_rental_registry import fixture, packed


def audit(old, new):
    return compare(packed(old), packed(new), '2026-11', date(2026, 12, 30))


def test_dictionary_reindexing_and_row_order_do_not_change_content():
    old = fixture()
    old['rows'].append([*old['rows'][0]])
    old['rows'][1][0] = 21
    old['n'] = 2
    new = deepcopy(old)
    new['dict']['p'].insert(0, 'Other')
    new['rows'].reverse()
    for row in new['rows']: row[2] = 1
    result = audit(old, new)
    assert result['beforeSha256'] != result['afterSha256']
    assert result['contentChanged'] is False
    assert result['unchangedRowOccurrences'] == 2


def test_duplicate_occurrences_are_preserved_not_deduplicated():
    old = fixture(); new = deepcopy(old)
    new['rows'].append(deepcopy(new['rows'][0])); new['n'] = 2
    result = audit(old, new)
    assert result['addedRowOccurrences'] == 1
    assert result['unchangedRowOccurrences'] == 1
    assert result['removedRowOccurrences'] == 0
    assert result['addedAtOrBeforePreviousLatestDay'] == 1
    assert result['releaseApproved'] is False


def test_edit_is_unlinked_removal_and_addition_not_new_identity():
    old = fixture(); new = deepcopy(old)
    new['rows'][0][10] = 60000
    result = audit(old, new)
    assert result['removedRowOccurrences'] == result['addedRowOccurrences'] == 1
    assert result['unchangedRowOccurrences'] == 0


def test_later_day_addition_and_missing_numbers_are_stable():
    old = fixture(); old['rows'][0][9] = None
    new = deepcopy(old)
    extra = deepcopy(new['rows'][0]); extra[0] = 21; extra[9] = 500
    new['rows'].append(extra); new['n'] = 2
    result = audit(old, new)
    assert result['unchangedRowOccurrences'] == 1
    assert result['addedAfterPreviousLatestDay'] == 1
    assert result['beforeEligibleRows'] == 0
    assert result['afterEligibleRows'] == 1


def test_empty_future_and_unlicensed_sources_rejected():
    old = fixture()
    empty = deepcopy(old); empty['rows'] = []; empty['n'] = 0
    with pytest.raises(ValueError, match='Empty'): audit(old, empty)
    with pytest.raises(ValueError, match='future'):
        compare(packed(old), packed(old), '2026-11', date(2026, 11, 19))
    invalid = deepcopy(old); invalid['license'] = 'All rights reserved'
    with pytest.raises(ValueError, match='Licence'): audit(old, invalid)
