from datetime import date
import pytest
from scripts.publish_abu_dhabi import snapshot


def inputs():
    return [dict(district='Test district', generated='2026-12-20', period='Sep–Nov 2026',
                 source='EstateIQ, ADREC registered sales', registered_sales='40',
                 median_price_aed='1000000', median_price_per_sqft_aed='1000')], [
        dict(district='Test district', home_type='apartments', bedrooms='1-bedroom',
             rent_snapshot_date='2026-12-20', source='EstateIQ', median_asking_rent_aed_per_year='60000',
             median_registered_sale_price_aed='900000', rent_listings='30', registered_sales_12m='35')]


def test_asking_rent_is_preserved_without_inventing_yield():
    data = snapshot(*inputs(), today=date(2026, 12, 20))
    assert data['rentals'][0]['annualAskingRent'] == 60000
    assert data['sales'][0]['sales'] == 40
    assert 'yield' not in data['rentals'][0]
    assert data['license'] == 'CC BY 4.0'


@pytest.mark.parametrize('value', ['nan', 'inf', '-1', '0'])
def test_invalid_aggregates_rejected(value):
    sales, rentals = inputs(); sales[0]['median_price_aed'] = value
    with pytest.raises(ValueError): snapshot(sales, rentals, date(2026, 12, 20))


def test_duplicate_segments_and_future_dates_rejected():
    sales, rentals = inputs()
    with pytest.raises(ValueError): snapshot(sales, rentals * 2, date(2026, 12, 20))
    with pytest.raises(ValueError): snapshot(sales, rentals, date(2026, 12, 19))
