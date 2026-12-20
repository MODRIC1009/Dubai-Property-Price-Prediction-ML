import pandas as pd
import numpy as np
import pytest
from datetime import date
from sklearn.preprocessing import OrdinalEncoder
from backend.forward_evaluation import eligible, evaluate, metric_failures, validate_manifest

BASE = dict(usage_label='Residential',property_type_label='Unit',property_sub_type='Flat',rooms_bucket=2,area_sqm=100,price_aed=1000000,area_name_en='Test area',project_name='Test project',building_name=None,reg_type_label='Ready')

def rows(n=1):
    # Synthetic fixtures test software behaviour only; never published as market evidence.
    return pd.DataFrame([{**BASE,'transaction_id':str(i),'instance_date':'2026-12-15'} for i in range(n)])

def test_forward_cohort_excludes_known_dates_and_ineligible_targets():
    base=BASE
    frame=pd.DataFrame([{**base,'transaction_id':'old','instance_date':'2026-12-14'}, {**base,'transaction_id':'new','instance_date':'2026-12-15'}, {**base,'transaction_id':'new','instance_date':'2026-12-15'}, {**base,'transaction_id':'office','instance_date':'2026-12-16','property_sub_type':'Office'}])
    assert eligible(frame).transaction_id.tolist()==['new']

def test_revised_known_id_is_not_a_new_holdout_observation():
    assert eligible(rows(),known_ids=['0']).empty

def test_conflicting_duplicates_fail_but_identical_delivery_deduplicates():
    d=rows()
    assert len(eligible(pd.concat([d,d])))==1
    changed=d.copy();changed['price_aed']=2000000
    with pytest.raises(ValueError,match='Conflicting'):
        eligible(pd.concat([d,changed]))

@pytest.mark.parametrize('invalid',['2026-13-01','2026-12-32','bad','2027-01-01',None])
def test_outcome_dates_are_validated(invalid):
    d=rows();d['instance_date']=invalid
    with pytest.raises((ValueError,TypeError)):
        eligible(d,today=date(2026,12,19))

def test_manifest_and_row_boundaries_must_agree():
    with pytest.raises(ValueError,match='boundary'):
        eligible(rows(),data_through='2026-12-14')
    manifest={'coverage':{'to':'2026-12-15'},'outputs':{'dld_sales_transactions.csv':{'sha256':'a'*64,'bytes':1000}}}
    assert validate_manifest(manifest,date(2026,12,19))=='2026-12-15'
    manifest['outputs']['dld_sales_transactions.csv']['bytes']=400000001
    with pytest.raises(ValueError):validate_manifest(manifest,date(2026,12,19))

def test_fractional_bedrooms_and_missing_geography_are_not_supported():
    d=rows(2).astype({'rooms_bucket':float});d.loc[0,'rooms_bucket']=2.5;d.loc[1,'area_name_en']=''
    assert eligible(d).empty

def test_threshold_failures_report_drift_and_calibration():
    good=dict(mae=1.,baseline_mae=2.,median_ape=.1,interval_coverage=.9,median_relative_interval_width=.5)
    assert metric_failures(good,.05)==[]
    assert metric_failures(good,.11)==['unseen_category_drift']
    assert 'baseline_not_improved' in metric_failures({**good,'mae':2.},0.)
    assert 'interval_coverage' in metric_failures({**good,'interval_coverage':1.},0.)
    assert metric_failures({**good,'mae':float('nan')},0.)==['non_finite_metrics']

class ConstantLogPricePerMetre:
    def predict(self,x):return np.full(len(x),np.log(10000.))

def bundle():
    d=rows();d['project']=d.project_name
    encoder=OrdinalEncoder(handle_unknown='use_encoded_value',unknown_value=-1).fit(d[['area_name_en','project','reg_type_label']])
    return dict(boundary='2026-12-14',encoder=encoder,model=ConstantLogPricePerMetre(),radius=.2,baseline={},fallback=11000.)

def test_forward_evaluation_executes_full_prediction_path_without_approval():
    d=rows(200);d['price_aed']=np.linspace(800000,1200000,200)
    result=evaluate(bundle(),d)
    assert result['status']=='evaluated_requires_review'
    assert result['releaseApproved'] is False
    assert result['observations']==200
    assert result['segments'][0]['approved'] is False
    assert result['metrics']['mae']<result['metrics']['baseline_mae']
    assert result['candidatePass'] is True
    failed=evaluate({**bundle(),'radius':1.},d)
    assert failed['status']=='performance_alert'
    assert 'interval_coverage' in failed['failures']

def test_sparse_future_data_and_artifact_mismatch_cannot_pass():
    assert evaluate(bundle(),rows(199))['status']=='insufficient_future_cohort'
    with pytest.raises(ValueError,match='boundary'):
        evaluate({**bundle(),'boundary':'2025-01-01'},rows(200))
