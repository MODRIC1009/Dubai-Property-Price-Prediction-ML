"""Free CPU-only apartment benchmark with a portable, auditable tree model.

Targets registered transaction amounts, not an official current valuation.
Feature mappings fit training rows only. Calendar holdouts are untouched.
"""
import json
import hashlib
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error
from backend.train import conformal_radius, metrics

SOURCE=Path('data/imports/dld-free/dld_sales_transactions.csv')
OUT=Path('artifacts/transactions')
SMOOTH=30

def mapping(frame, key):
    g=frame.groupby(key).log_psf.agg(['sum','count'])
    global_mean=float(frame.log_psf.mean())
    return {str(k):float((r['sum']+SMOOTH*global_mean)/(r['count']+SMOOTH)) for k,r in g.iterrows()}

def features(frame, train, leave_one_out=False):
    global_mean=float(train.log_psf.mean())
    result=[np.log(frame.area_sqm.to_numpy()*10.7639),frame.rooms_bucket.to_numpy(),(pd.to_datetime(frame.instance_date)-pd.Timestamp('2023-01-01')).dt.days.to_numpy()/365.25,(frame.reg_type_label=='Off-Plan').astype(int).to_numpy()]
    for key in ['area_name_en','project_key']:
        if leave_one_out:
            grouped=train.groupby(key).log_psf.agg(['sum','count'])
            a=frame[key].map(grouped['sum']).to_numpy()-frame.log_psf.to_numpy()
            b=frame[key].map(grouped['count']).to_numpy()-1
            result.append((a+SMOOTH*global_mean)/(b+SMOOTH))
        else:
            result.append(frame[key].map(mapping(train,key)).fillna(global_mean).to_numpy())
    return np.array(result).T.astype(float)

def main():
    OUT.mkdir(parents=True,exist_ok=True)
    raw=pd.read_csv(SOURCE,low_memory=False)
    d=raw[(raw.usage_label=='Residential')&(raw.property_type_label=='Unit')&(raw.property_sub_type=='Flat')&(raw.instance_date>='2023-01-01')&(raw.instance_date<='2026-12-14')&raw.rooms_bucket.between(0,4)&raw.area_sqm.between(20,1000)&raw.price_aed.between(10000,100000000)].copy()
    # Do not use publisher's whole-year target-derived outlier flags for filtering.
    d=d.drop_duplicates('transaction_id').sort_values(['instance_date','transaction_id'])
    d['project_key']=d.area_name_en+' | '+d.project_name.fillna(d.building_name).fillna('[undisclosed]')
    d['log_psf']=np.log(d.price_aed/(d.area_sqm*10.7639))
    train=d[d.instance_date<'2025-07-01'];valid=d[(d.instance_date>='2025-07-01')&(d.instance_date<'2026-01-01')]
    cal=d[(d.instance_date>='2026-01-01')&(d.instance_date<'2026-07-01')];test=d[d.instance_date>='2026-07-01']
    x=features(train,train,True); xv=features(valid,train); y=np.log(train.price_aed.to_numpy()); yv=valid.price_aed.to_numpy()
    candidates={'ridge':Ridge(alpha=10),'hist_gradient_boosting':HistGradientBoostingRegressor(max_iter=180,max_leaf_nodes=25,min_samples_leaf=40,l2_regularization=10,learning_rate=.08,early_stopping=False,random_state=42)}
    scores={}
    for name,model in candidates.items():
        model.fit(x,y);scores[name]=float(mean_absolute_error(yv,np.exp(model.predict(xv))))
        print(name,scores[name],flush=True)
    selected=min(scores,key=scores.get)
    # Refit only on training and model-selection periods; calibration remains separate.
    fit=pd.concat([train,valid]);model=candidates[selected];model.fit(features(fit,fit,True),np.log(fit.price_aed))
    lc=model.predict(features(cal,fit));q=conformal_radius(abs(np.log(cal.price_aed)-lc))
    logs=model.predict(features(test,fit));pred=np.exp(logs);lower=np.exp(logs-q);upper=np.exp(logs+q)
    med=fit.groupby(['area_name_en','reg_type_label','rooms_bucket']).log_psf.median()
    global_median=float(fit.log_psf.median())
    baseline=np.exp([med.get(tuple(row),global_median) for row in test[['area_name_en','reg_type_label','rooms_bucket']].itertuples(index=False,name=None)])*test.area_sqm.to_numpy()*10.7639
    report=metrics(test.price_aed,pred,lower,upper,baseline)
    evidence=[];t=test.copy();t['pred']=pred;t['lo']=lower;t['hi']=upper;t['baseline']=baseline
    for (area,reg),part in t.groupby(['area_name_en','reg_type_label']):
        if len(part)<200:continue
        m=metrics(part.price_aed,part.pred,part.lo,part.hi,part.baseline)
        evidence.append({'area':area,'registration':reg,'n':len(part),'metrics':m,'passes':bool(m['median_ape']<=.2 and m['mae']<m['baseline_mae'] and .85<=m['interval_coverage']<=.97 and m['median_relative_interval_width']<=1)})
    audit={'inputRows':len(raw),'retainedRows':len(d),'training':len(train),'validation':len(valid),'calibration':len(cal),'test':len(test)}
    report_out={'version':'dld-apartments-2026-12-18','source':'https://huggingface.co/datasets/dubairealestatedata/dubai-real-estate-sales-transactions','revision':'1d8e648348368bb4deef29c239db151243445a5c','sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(),'target':'registered apartment transaction amount','dataThrough':str(d.instance_date.max()),'validationMAE':scores,'selected':selected,'audit':audit,'metrics':report,'segments':evidence,'limitations':['Third-party mirror of DLD records; not a direct government feed.','No verified unit identity: a unit may transact in multiple periods. Temporal evaluation is not a property-disjoint test.','No bathrooms, condition, floor, view or service-charge features.','Registered procedure area is not independently surveyed interior area.','2026 snapshot; future market shifts can invalidate calibration.','Population restricted to residential Flat/Unit records with 0-4 bedrooms and 20-1000 square metres.','Model selection uses 2025 validation only; 2026 calibration and test periods are not used to select a candidate.']}
    (OUT/'evaluation.json').write_text(json.dumps(report_out,indent=2,allow_nan=False),encoding='utf8')
    # Export arithmetic only; browser consumers never deserialize Python objects.
    portable={'report':report_out,'featureOrder':['log_area_sqft','bedrooms','years_since_2023','off_plan','area_log_psf','project_log_psf'],'globalMean':float(fit.log_psf.mean()),'areaMap':mapping(fit,'area_name_en'),'projectMap':mapping(fit,'project_key'),'radius':q,'date':'2026-12-14'}
    if selected=='hist_gradient_boosting':
        portable['intercept']=float(model._baseline_prediction[0,0]);portable['trees']=[[[float(n['value']),int(n['feature_idx']),float(n['num_threshold']),int(n['left']),int(n['right']),bool(n['is_leaf']),bool(n['missing_go_to_left'])] for n in stage[0].nodes] for stage in model._predictors]
    else:
        portable['intercept']=float(model.intercept_);portable['coefficients']=model.coef_.tolist()
    (OUT/'portable.json').write_text(json.dumps(portable,separators=(',',':'),allow_nan=False),encoding='utf8')
    vectors=features(test.head(20),fit)
    (OUT/'parity.json').write_text(json.dumps([{'features':row.tolist(),'logPrediction':float(value)} for row,value in zip(vectors,model.predict(vectors))]),encoding='utf8')
    print(json.dumps({'audit':audit,'metrics':report,'passingSegments':sum(s['passes'] for s in evidence),'modelBytes':(OUT/'portable.json').stat().st_size},indent=2),flush=True)

if __name__=='__main__':main()
