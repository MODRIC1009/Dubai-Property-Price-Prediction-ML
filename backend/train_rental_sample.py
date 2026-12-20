"""Reproducible rental feasibility study using the free 500-contract sample.

Annualized contractual rent is not the same as an asking rent or an official
individual-property valuation. This study never enables production inference.
"""
import hashlib
import json
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import Ridge
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from backend.train import conformal_radius, metrics

SOURCE = Path('data/imports/rental-sample/dubai_rental_contracts_2021_2026.csv')

def prepare(raw):
    d=raw.copy()
    required=['transaction_hash_id','transaction_date','property_category','property_type','district_name_en','contract_status','monthly_rent_aed','amount_aed','contract_months','built_up_area_sqm','bedrooms']
    if not set(required).issubset(d.columns):raise ValueError('Rental schema mismatch')
    d=d[required].drop_duplicates()
    if d.transaction_hash_id.isna().any() or d.transaction_hash_id.duplicated().any():raise ValueError('Ambiguous contract identity')
    d['transaction_date']=pd.to_datetime(d.transaction_date,format='%Y-%m-%d',errors='raise')
    for key in ['monthly_rent_aed','amount_aed','contract_months','built_up_area_sqm','bedrooms']:
        d[key]=pd.to_numeric(d[key],errors='coerce')
    ok=(d.property_category.eq('residential') & d.property_type.isin(['apartment','villa','townhouse']) &
        d.bedrooms.between(0,6) & d.bedrooms.mod(1).eq(0) & d.built_up_area_sqm.between(20,1500) &
        d.contract_months.between(1,120) & d.monthly_rent_aed.between(100,1000000) &
        d.amount_aed.gt(0) & d.contract_status.isin(['new','renewal']) & d.district_name_en.notna() &
        d.transaction_date.le(pd.Timestamp.today().normalize()))
    d=d[ok].copy()
    # Check the publisher's derivation before treating it as a supervised target.
    derived=d.amount_aed/d.contract_months
    d=d[abs(d.monthly_rent_aed-derived)<=np.maximum(1,derived*.01)].copy()
    d['annualized_rent']=d.monthly_rent_aed*12
    d['log_area']=np.log(d.built_up_area_sqm)
    return d.sort_values(['transaction_date','transaction_hash_id']).reset_index(drop=True)

def main():
    acquisition=json.loads(SOURCE.with_name('acquisition.json').read_text())
    digest=hashlib.sha256(SOURCE.read_bytes()).hexdigest()
    if digest!=acquisition['files'][SOURCE.name]['sha256']:raise ValueError('Rental sample checksum mismatch')
    if acquisition['licence']!='CC BY 4.0':raise ValueError('Licence review required')
    raw=pd.read_csv(SOURCE);d=prepare(raw)
    fit=d[d.transaction_date<'2025-01-01']
    cal=d[(d.transaction_date>='2025-01-01')&(d.transaction_date<'2026-01-01')]
    test=d[d.transaction_date>='2026-01-01']
    report={'source':acquisition['source'],'revision':acquisition['revision'],'sourceSha256':digest,'attribution':acquisition['attribution'],'licence':acquisition['licence'],'target':'annualized contractual rent (monthly rent multiplied by 12)','dataThrough':d.transaction_date.max().date().isoformat(),'counts':{'input':len(raw),'eligible':len(d),'training':len(fit),'calibration':len(cal),'test':len(test)},'releaseApproved':False,'limitations':['Only 500 monthly-stratified contracts across all property categories, not the full market.','Publisher states built-up area semantics; not independently verified.','Contract IDs are not stable property identities: this is a temporal split, not property-disjoint.','No bathrooms, condition, view or service-charge features.','No rental predictions are enabled by this study.']}
    if min(len(fit),len(cal),len(test))<2:
        report['status']='insufficient_data_for_experiment'
    else:
        numeric=['log_area','bedrooms'];categorical=['district_name_en','property_type','contract_status']
        model=Pipeline([('features',ColumnTransformer([('numeric',StandardScaler(),numeric),('categories',OneHotEncoder(handle_unknown='ignore'),categorical)])),('regressor',Ridge(alpha=10))])
        model.fit(fit[numeric+categorical],np.log(fit.annualized_rent/fit.built_up_area_sqm))
        cal_logs=model.predict(cal[numeric+categorical])+np.log(cal.built_up_area_sqm)
        q=conformal_radius(abs(np.log(cal.annualized_rent)-cal_logs))
        logs=model.predict(test[numeric+categorical])+np.log(test.built_up_area_sqm)
        keys=['district_name_en','property_type','bedrooms','contract_status']
        med=fit.assign(psm=fit.annualized_rent/fit.built_up_area_sqm).groupby(keys).psm.median()
        fallback=float((fit.annualized_rent/fit.built_up_area_sqm).median())
        baseline=np.array([med.get(tuple(r),fallback) for r in test[keys].itertuples(index=False,name=None)])*test.built_up_area_sqm
        report.update(status='research_only',metrics=metrics(test.annualized_rent,np.exp(logs),np.exp(logs-q),np.exp(logs+q),baseline),minimumTestObservations=200,sufficientTestSize=len(test)>=200)
    Path('reports/rental_feasibility.json').write_text(json.dumps(report,indent=2,allow_nan=False),encoding='utf8')
    print(json.dumps(report,indent=2,allow_nan=False))

if __name__=='__main__':main()
