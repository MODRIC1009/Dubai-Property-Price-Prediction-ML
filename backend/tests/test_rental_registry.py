import gzip
import json
import unittest
from datetime import date

from backend.rental_registry import COLS, decode, eligible


def fixture():
    return {'month': '2026-11', 'cols': COLS, 'license': 'CC BY 4.0',
            'dict': {'p': ['Building'], 'a': ['Area'], 'c': ['Community'],
                     'r': ['Studio'], 'k': ['Flat'], 'u': ['Residential']},
            'n': 1, 'rows': [[20, 12, 0, 123, 0, 0, 0, 0, 0, 500, 50000, 0, 1]]}


def packed(obj):
    return gzip.compress(json.dumps(obj).encode())


class RentalRegistryTests(unittest.TestCase):
    def test_decodes_dictionaries_and_preserves_target(self):
        frame = decode(packed(fixture()), '2026-11')
        result = eligible(frame, date(2026, 12, 1))
        self.assertEqual(len(result), 1)
        self.assertEqual(result.iloc[0].bedrooms, 0)
        self.assertEqual(result.iloc[0].annual_aed, 50000)
        self.assertEqual(result.iloc[0].area, 'Area')

    def test_bad_dictionary_index_is_not_silently_missing(self):
        obj = fixture()
        obj['rows'][0][4] = -2
        with self.assertRaises(ValueError):
            decode(packed(obj), '2026-11')

    def test_schema_licence_and_count_changes_fail(self):
        for key, value in [('license', 'All rights reserved'), ('n', 2), ('month', '2026-10'), ('cols', COLS[::-1])]:
            obj = fixture()
            obj[key] = value
            with self.assertRaises(ValueError):
                decode(packed(obj), '2026-11')

    def test_invalid_day_fails(self):
        obj = fixture()
        obj['rows'][0][0] = 31
        with self.assertRaises(ValueError):
            decode(packed(obj), '2026-11')

    def test_multi_unit_and_future_leases_are_excluded(self):
        obj = fixture()
        obj['rows'][0][-1] = 2
        self.assertTrue(eligible(decode(packed(obj), '2026-11')).empty)
        self.assertTrue(eligible(decode(packed(fixture()), '2026-11'), date(2026, 11, 1)).empty)

    def test_nonfinite_numeric_fails(self):
        obj = fixture()
        obj['rows'][0][9] = float('inf')
        with self.assertRaises(ValueError):
            decode(packed(obj), '2026-11')

    def test_missing_area_is_excluded_without_imputation(self):
        obj = fixture()
        obj['rows'][0][9] = None
        self.assertTrue(eligible(decode(packed(obj), '2026-11')).empty)


if __name__ == '__main__':
    unittest.main()
