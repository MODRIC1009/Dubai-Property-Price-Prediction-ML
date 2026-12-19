"""Evaluate a frozen local challenger against newly published future outcomes.

No automatic model promotion, no training on the future cohort, no API credentials.
"""
import hashlib
import json
import re
import tempfile
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import urlopen
import joblib
import numpy as np
import pandas as pd
from backend.train import metrics

REPO='https://huggingface.co/datasets/dubairealestatedata/dubai-real-estate-sales-transactions'
BOUNDARY='2026-12-14'

def get(url, limit=2000000):
    with urlopen(url,timeout=60) as response:
        data=response.read(limit+1)
    if len(data)>limit: raise ValueError('Source exceeded allowed size')
    return data

def eligible(raw):
    return raw[(raw.usage_label=='Residential')&(raw.property_type_label=='Unit')&(raw.property_sub_type=='Flat')&raw.rooms_bucket.between(0,4)&raw.area_sqm.between(20,1000)&raw.price_aed.between(10000,100000000)&(raw.instance_date>BOUNDARY)].drop_duplicates('transaction_id').copy()

def main():
    output=Path('reports/forward_monitor.json')
    report={'checkedAt':datetime.now(timezone.utc).isoformat(),'boundary':BOUNDARY,'releaseApproved':False}
    try:
        revision=json.loads(get('https://huggingface.co/api/datasets/dubairealestatedata/dubai-real-estate-sales-transactions'))['sha']
        if not re.fullmatch('[a-f0-9]{40}',revision): raise ValueError('Invalid source revision')
        base=f'{REPO}/resolve/{revision}'
        manifest=json.loads(get(base+'/export-manifest.json'))
        report.update(revision=revision,dataThrough=manifest['coverage']['to'])
        if report['dataThrough'] <= BOUNDARY:
            report['status']='awaiting_future_cohort'
        else:
            # Changed terms require review. Do not silently accept a new licence.
            original=Path('data/imports/dld-free/LICENSE.md').read_bytes()
            if get(base+'/LICENSE.md') != original: raise ValueError('Licence changed; review required')
            artifact=Path('artifacts/challenger/model.joblib')
            card=json.loads(Path('reports/challenger_evaluation.json').read_text())
            if hashlib.sha256(artifact.read_bytes()).hexdigest()!=card['artifactSha256']: raise ValueError('Local artifact integrity failure')
            bundle=joblib.load(artifact)  # only our locally trained, checksum-verified file
            with tempfile.TemporaryDirectory() as folder:
                csv=Path(folder)/'future.csv';digest=hashlib.sha256();size=0
                with urlopen(base+'/dld_sales_transactions.csv',timeout=120) as response,csv.open('wb') as target:
                    while block:=response.read(1048576):
                        size+=len(block)
                        if size>400000000: raise ValueError('Dataset exceeds free-run size limit')
                        target.write(block);digest.update(block)
                if digest.hexdigest()!=manifest['outputs']['dld_sales_transactions.csv']['sha256']: raise ValueError('Publisher checksum mismatch')
                future=eligible(pd.read_csv(csv,low_memory=False))
            if (future.instance_date > datetime.now(timezone.utc).date().isoformat()).any(): raise ValueError('Future-dated outcomes')
            report['observations']=len(future)
            if len(future)<200:
                report['status']='insufficient_future_cohort'
            else:
                future['project']=future.project_name.fillna(future.building_name).fillna('[undisclosed]')
                cats=bundle['encoder'].transform(future[['area_name_en','project','reg_type_label']]);unknown=np.any(cats<0,axis=1);cats[cats<0]=np.nan
                x=np.column_stack([cats,np.log(future.area_sqm),future.rooms_bucket,(pd.to_datetime(future.instance_date)-pd.Timestamp('2023-01-01')).dt.days/365.25])
                logs=bundle['model'].predict(x)+np.log(future.area_sqm);q=bundle['radius']
                baseline=np.array([bundle['baseline'].get(tuple(r),bundle['fallback']) for r in future[['area_name_en','reg_type_label','rooms_bucket']].itertuples(index=False,name=None)])*future.area_sqm
                m=metrics(future.price_aed,np.exp(logs),np.exp(logs-q),np.exp(logs+q),baseline)
                report.update(status='evaluated_requires_review',metrics=m,unseenCategoryRate=float(unknown.mean()),sourceSha256=digest.hexdigest())
                report['candidatePass']=bool(m['mae']<m['baseline_mae'] and m['median_ape']<=.2 and .85<=m['interval_coverage']<=.97 and m['median_relative_interval_width']<=1 and unknown.mean()<=.1)
                report['limitations']=['Repeated-property identity unavailable; this is a temporal evaluation.','Segment-specific review and serving feature integration still required.','Repeated monitoring is descriptive; do not tune on this future cohort and keep calling it unseen.']
        output.write_text(json.dumps(report,indent=2,allow_nan=False),encoding='utf8')
        print(json.dumps(report,indent=2,allow_nan=False))
    except Exception as error:
        report.update(status='source_or_validation_failure',error=type(error).__name__)
        output.write_text(json.dumps(report,indent=2),encoding='utf8')
        raise

if __name__=='__main__': main()
