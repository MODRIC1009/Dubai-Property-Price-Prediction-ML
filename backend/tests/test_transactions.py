import numpy as np
import pandas as pd
from backend.train_transactions import features, mapping

def frame():
    return pd.DataFrame({'area_sqm':[60.,100.,80.],'rooms_bucket':[1,2,1],'instance_date':['2024-01-01','2024-02-01','2024-03-01'],'reg_type_label':['Ready','Ready','Off-Plan'],'area_name_en':['A','A','B'],'project_key':['A | P','A | P','B | Q'],'log_psf':[6.,7.,8.]})

def test_prediction_features_do_not_read_held_out_prices():
    train=frame();held=frame().iloc[:1].copy()
    before=features(held,train)
    held['log_psf']=1000.
    np.testing.assert_array_equal(features(held,train),before)

def test_unknown_area_and_project_use_training_prior():
    train=frame();held=frame().iloc[:1].copy()
    held['area_name_en']='unknown';held['project_key']='unknown'
    row=features(held,train)[0]
    assert row[4]==train.log_psf.mean()
    assert row[5]==train.log_psf.mean()
    assert 'unknown' not in mapping(train,'area_name_en')
