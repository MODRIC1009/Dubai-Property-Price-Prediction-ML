import pandas as pd
import pytest
from backend.train_rental_sample import prepare

def row():
    return dict(transaction_hash_id='fixture',transaction_date='2026-01-01',property_category='residential',property_type='apartment',district_name_en='Fixture',contract_status='new',monthly_rent_aed=2000.,amount_aed=26000.,contract_months=13.,built_up_area_sqm=60.,bedrooms=1.)

def test_rental_target_is_annualized_not_total_contract_amount():
    clean=prepare(pd.DataFrame([row()]))
    assert clean.annualized_rent.iloc[0]==24000

@pytest.mark.parametrize('change',[{'contract_months':0},{'monthly_rent_aed':9000},{'property_category':'commercial'},{'bedrooms':1.5},{'built_up_area_sqm':4}])
def test_invalid_or_unsupported_rental_records_are_excluded(change):
    assert prepare(pd.DataFrame([{**row(),**change}])).empty

def test_conflicting_contract_rows_are_rejected():
    with pytest.raises(ValueError,match='identity'):
        prepare(pd.DataFrame([row(),{**row(),'amount_aed':50000}]))
