import pandas as pd
from backend.monitor import eligible

def test_forward_cohort_excludes_known_dates_and_ineligible_targets():
    base=dict(usage_label='Residential',property_type_label='Unit',property_sub_type='Flat',rooms_bucket=2,area_sqm=100,price_aed=1000000)
    frame=pd.DataFrame([{**base,'transaction_id':'old','instance_date':'2026-12-14'}, {**base,'transaction_id':'new','instance_date':'2026-12-15'}, {**base,'transaction_id':'new','instance_date':'2026-12-15'}, {**base,'transaction_id':'office','instance_date':'2026-12-16','property_sub_type':'Office'}])
    assert eligible(frame).transaction_id.tolist()==['new']
