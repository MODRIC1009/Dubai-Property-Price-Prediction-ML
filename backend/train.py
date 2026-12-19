"""Run: python -m backend.train --legacy data/raw/bayut_selling_properties.csv
Canonical: python -m backend.train --data data/canonical/sales.csv --manifest path.json
Artifacts are research-only until separately reviewed. The test set never trains the model.
"""
import argparse
import json
import math
from datetime import datetime, timezone
from pathlib import Path
import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from backend.data import legacy_frame, validate_frame, chronological_split, fingerprint
from backend.schema import FEATURES, CATEGORICAL


def conformal_radius(residuals, coverage=.9):
    values=np.sort(np.asarray(residuals))
    if not len(values) or not np.isfinite(values).all():
        raise ValueError("Finite calibration residuals required")
    rank=min(len(values),math.ceil((len(values)+1)*coverage))
    return float(values[rank-1])


def metrics(y,pred,lower,upper,baseline):
    y=np.asarray(y)
    return {"mae":float(mean_absolute_error(y,pred)),"r2":float(r2_score(y,pred)),"median_ape":float(np.median(abs(y-pred)/y)),"baseline_mae":float(mean_absolute_error(y,baseline)),"interval_coverage":float(np.mean((y>=lower)&(y<=upper))),"median_relative_interval_width":float(np.median((upper-lower)/pred)),"within_20_percent":float(np.mean(abs(y-pred)/y<=.2))}


def train(args):
    legacy=bool(args.legacy)
    path=Path(args.legacy or args.data)
    manifest={"name":"Original Bayut listing dataset", "reuse_approved":False, "license_url":None, "target":"historical_asking_price", "area_verified":False}
    if not legacy:
        if not args.manifest:
            raise ValueError("Canonical data requires a source manifest")
        manifest=json.loads(Path(args.manifest).read_text(encoding="utf-8"))
        if manifest.get("area_verified") is not True:
            raise ValueError("Canonical unit area must be independently verified")
        if manifest.get("target") not in {"registered_sale_price","annual_contract_rent"}:
            raise ValueError("Train separate datasets for registered sales or annual rental contracts")
    raw=legacy_frame(path) if legacy else pd.read_csv(path)
    df,audit=validate_frame(raw,require_area=not legacy)
    train_df,cal,test=chronological_split(df)
    numeric=["bedrooms","bathrooms"]+([] if legacy else ["area_sqft"])
    features=numeric+CATEGORICAL
    transform=ColumnTransformer([("numeric",SimpleImputer(strategy="median"),numeric),("categories",OneHotEncoder(handle_unknown="ignore"),CATEGORICAL)])
    model=Pipeline([("transform",transform),("regressor",RandomForestRegressor(n_estimators=160,min_samples_leaf=5,max_depth=22,n_jobs=-1,random_state=42))])
    model.fit(train_df[features],np.log1p(train_df.price))
    q=conformal_radius(abs(np.log1p(cal.price)-model.predict(cal[features])))
    logs=model.predict(test[features]); pred=np.expm1(logs);lower=np.maximum(0,np.expm1(logs-q));upper=np.expm1(logs+q)
    keys=["emirate","community","property_type","bedrooms"]
    medians=train_df.groupby(keys).price.median()
    baseline=np.array([medians.get(tuple(row),float(train_df.price.median())) for row in test[keys].itertuples(index=False,name=None)])
    report=metrics(test.price,pred,lower,upper,baseline)
    segments={}
    evaluated=test.copy();evaluated["prediction"]=pred;evaluated["lower"]=lower;evaluated["upper"]=upper;evaluated["baseline"]=baseline
    for key,part in evaluated.groupby(keys):
        matching=train_df.copy()
        for col,value in zip(keys,key): matching=matching[matching[col]==value]
        if len(part)<30 or len(matching)<50:continue
        m=metrics(part.price,part.prediction,part.lower,part.upper,part.baseline)
        segments["|".join(map(str,key))]={"approved":False,"candidate_pass":bool(m["mae"]<m["baseline_mae"] and m["median_ape"]<=.2 and .85<=m["interval_coverage"]<=.97 and m["median_relative_interval_width"]<=1),"test_n":len(part),"train_n":len(matching),"metrics":m,"area_min":None if legacy else float(matching.area_sqft.min()),"area_max":None if legacy else float(matching.area_sqft.max()),"bathrooms_min":int(matching.bathrooms.min()),"bathrooms_max":int(matching.bathrooms.max())}
    # Feature importance is evaluated on the test set for reporting only, never tuning.
    sample=test.sample(min(800,len(test)),random_state=42)
    importance=permutation_importance(model,sample[features],np.log1p(sample.price),n_repeats=3,random_state=42,scoring="neg_mean_absolute_error",n_jobs=1)
    output=Path(args.output);output.mkdir(parents=True,exist_ok=True)
    safe_comps=df[["record_id","event_date","emirate","community","property_type","bedrooms","bathrooms","area_sqft","price"]].copy()
    safe_comps["event_date"]=safe_comps.event_date.dt.strftime("%Y-%m-%d")
    joblib.dump({"pipeline":model,"conformal_radius":q,"comparables":safe_comps},output/"model.joblib",compress=3)
    card={"model_version":f"atlas-rf-{datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')}","approved_for_serving":False,"approval":None,"target":manifest["target"],"source":manifest,"dataset_sha256":fingerprint(path),"artifact_sha256":fingerprint(output/"model.joblib"),"area_verified":not legacy,"features":features,"data_through":df.event_date.max().date().isoformat(),"training_through":train_df.event_date.max().date().isoformat(),"calibration_through":cal.event_date.max().date().isoformat(),"test_from":test.event_date.min().date().isoformat(),"split_counts":{"train":len(train_df),"calibration":len(cal),"test":len(test)},"split_method":"chronological 60/20/20 by date with earlier overlapping groups purged", "audit":audit,"metrics":report,"nominal_interval_coverage":.9,"conformal_radius_log_scale":q,"segments":segments,"permutation_importance_log_mae":dict(zip(features,map(float,importance.importances_mean))),"limitations":["Nominal marginal interval coverage relies on distributional assumptions; market drift can invalidate it.","Broad community-level labels do not capture individual property condition.","No test-set refitting or automatic release."]+(["Historical asking prices, not completed sales.","Unverified area excluded entirely.","Address grouping is a conservative building proxy, not verified property identity.","Original data reuse rights remain unverified."] if legacy else [])}
    (output/"model-card.json").write_text(json.dumps(card,indent=2,allow_nan=False),encoding="utf-8")
    print(json.dumps({"artifact_directory":str(output),"audit":audit,"split_counts":card["split_counts"],"metrics":report,"public_serving":False},indent=2))


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    source=parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--legacy");source.add_argument("--data")
    parser.add_argument("--manifest");parser.add_argument("--output",default="artifacts/research")
    train(parser.parse_args())
