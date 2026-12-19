"""Frozen challenger specification; never automatically approves a production model."""
import json
import hashlib
import joblib
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.preprocessing import OrdinalEncoder
from backend.train import conformal_radius, metrics

def run():
    source=Path('data/imports/dld-free/dld_sales_transactions.csv')
    digest=hashlib.sha256(source.read_bytes()).hexdigest()
    if digest != '429460d17df7d29f07a88b8cf96f91ed84377fd8accb2cfa26918c6d6258f729':
        raise ValueError('Challenger training requires the original frozen snapshot')
    raw=pd.read_csv(source,low_memory=False)
    d=raw[(raw.usage_label=='Residential')&(raw.property_type_label=='Unit')&(raw.property_sub_type=='Flat')&raw.rooms_bucket.between(0,4)&raw.area_sqm.between(20,1000)&raw.price_aed.between(10000,100000000)&(raw.instance_date>='2023-01-01')&(raw.instance_date<='2026-12-14')].drop_duplicates('transaction_id').copy()
    d['project']=d.project_name.fillna(d.building_name).fillna('[undisclosed]')
    cats=['area_name_en','project','reg_type_label'];numeric=['area_sqm','rooms_bucket']
    train=d[d.instance_date<'2025-07-01'];valid=d[(d.instance_date>='2025-07-01')&(d.instance_date<'2026-01-01')]
    def encode(fit, rows):
        encoder=OrdinalEncoder(handle_unknown='use_encoded_value',unknown_value=-1,max_categories=250)
        encoder.fit(fit[cats]);x=encoder.transform(rows[cats]);x[x<0]=np.nan
        return np.column_stack([x,np.log(rows.area_sqm),rows.rooms_bucket,(pd.to_datetime(rows.instance_date)-pd.Timestamp('2023-01-01')).dt.days/365.25])
    x=encode(train,train);xv=encode(train,valid)
    specs=[{'max_leaf_nodes':31,'max_iter':250,'l2_regularization':20},{'max_leaf_nodes':63,'max_iter':300,'l2_regularization':40}]
    scores=[]
    for spec in specs:
        model=HistGradientBoostingRegressor(**spec,categorical_features=[0,1,2],min_samples_leaf=50,learning_rate=.06,early_stopping=False,random_state=42)
        model.fit(x,np.log(train.price_aed/train.area_sqm));pred=np.exp(model.predict(xv))*valid.area_sqm
        score=float(np.mean(abs(pred-valid.price_aed)));scores.append(score);print({'spec':spec,'validationMAE':score},flush=True)
    spec=specs[int(np.argmin(scores))];fit=d[d.instance_date<'2026-01-01'];cal=d[(d.instance_date>='2026-01-01')&(d.instance_date<'2026-07-01')];test=d[d.instance_date>='2026-07-01']
    model=HistGradientBoostingRegressor(**spec,categorical_features=[0,1,2],min_samples_leaf=50,learning_rate=.06,early_stopping=False,random_state=42)
    model.fit(encode(fit,fit),np.log(fit.price_aed/fit.area_sqm))
    q=conformal_radius(abs(np.log(cal.price_aed/cal.area_sqm)-model.predict(encode(fit,cal))))
    log=model.predict(encode(fit,test))+np.log(test.area_sqm);pred=np.exp(log)
    med=fit.assign(psm=fit.price_aed/fit.area_sqm).groupby(['area_name_en','reg_type_label','rooms_bucket']).psm.median();fallback=float((fit.price_aed/fit.area_sqm).median())
    baseline=np.array([med.get(tuple(r),fallback) for r in test[['area_name_en','reg_type_label','rooms_bucket']].itertuples(index=False,name=None)])*test.area_sqm
    encoder=OrdinalEncoder(handle_unknown='use_encoded_value',unknown_value=-1,max_categories=250).fit(fit[cats])
    destination=Path('artifacts/challenger');destination.mkdir(parents=True,exist_ok=True)
    joblib.dump({'model':model,'encoder':encoder,'radius':q,'baseline':med,'fallback':fallback,'boundary':'2026-12-14','source_sha256':digest},destination/'model.joblib')
    out={'specification':spec,'validationMAE':scores,'metrics':metrics(test.price_aed,pred,np.exp(log-q),np.exp(log+q),baseline),'test_n':len(test),'releaseApproved':False,'forwardHoldoutAfter':'2026-12-14','sourceSha256':digest,'artifactSha256':hashlib.sha256((destination/'model.joblib').read_bytes()).hexdigest(),'reason':'This calendar test period was observed in prior research; a fresh forward cohort is required before release. No test-based model selection.'}
    Path('reports/challenger_evaluation.json').write_text(json.dumps(out,indent=2),encoding='utf8');print(json.dumps(out,indent=2),flush=True)
if __name__=='__main__':run()
