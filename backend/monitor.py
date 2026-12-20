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
import pandas as pd
from backend.forward_evaluation import BOUNDARY, eligible, evaluate, validate_manifest

REPO='https://huggingface.co/datasets/dubairealestatedata/dubai-real-estate-sales-transactions'

def get(url, limit=2000000):
    with urlopen(url,timeout=60) as response:
        data=response.read(limit+1)
    if len(data)>limit: raise ValueError('Source exceeded allowed size')
    return data

def main():
    output=Path('reports/forward_monitor.json')
    report={'checkedAt':datetime.now(timezone.utc).isoformat(),'boundary':BOUNDARY,'releaseApproved':False}
    try:
        revision=json.loads(get('https://huggingface.co/api/datasets/dubairealestatedata/dubai-real-estate-sales-transactions'))['sha']
        if not re.fullmatch('[a-f0-9]{40}',revision): raise ValueError('Invalid source revision')
        base=f'{REPO}/resolve/{revision}'
        manifest=json.loads(get(base+'/export-manifest.json'))
        report.update(revision=revision,dataThrough=validate_manifest(manifest))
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
                known=pd.read_csv('data/imports/dld-free/dld_sales_transactions.csv',usecols=['transaction_id']).transaction_id
                future=eligible(pd.read_csv(csv,low_memory=False),known_ids=known,data_through=report['dataThrough'])
            report.update(evaluate(bundle,future),sourceSha256=digest.hexdigest())
        output.write_text(json.dumps(report,indent=2,allow_nan=False),encoding='utf8')
        print(json.dumps(report,indent=2,allow_nan=False))
    except Exception as error:
        report.update(status='source_or_validation_failure',error=type(error).__name__)
        output.write_text(json.dumps(report,indent=2),encoding='utf8')
        raise
    if report['status'] == 'performance_alert':
        raise SystemExit('Forward performance thresholds failed; inspect the uploaded report. No model promoted.')

if __name__=='__main__': main()
