"""Publish only derived model parameters, metrics and aggregates; no raw rows."""
import json
from pathlib import Path
import pandas as pd

out=Path('lib/generated');out.mkdir(exist_ok=True)
artifact=Path('artifacts/transactions')
for source,target in [('portable.json','transaction-model.json'),('parity.json','transaction-parity.json'),('evaluation.json','transaction-evaluation.json')]:
    (out/target).write_bytes((artifact/source).read_bytes())
d=pd.read_csv('data/imports/dld-free/dld_sales_transactions.csv',low_memory=False)
d=d[(d.usage_label=='Residential')&(d.property_type_label=='Unit')&(d.property_sub_type=='Flat')&(d.instance_date>='2023-01-01')&(d.instance_date<'2026-12-01')&d.area_sqm.between(20,1000)&d.price_aed.between(10000,100000000)].drop_duplicates('transaction_id')
d['month']=d.instance_date.str[:7]+'-01'
series={'id':'dubai-apartment-sales-value','emirate':'dubai','metric':'registered_sales_value','unit':'AED_million','sourceId':'dred-dld-snapshot','sourceUrl':'https://huggingface.co/datasets/dubairealestatedata/dubai-real-estate-sales-transactions/tree/1d8e648348368bb4deef29c239db151243445a5c','title':'Residential apartment sales value','scope':'Residential Flat/Unit sales in a third-party DLD-derived snapshot, 20–1,000 square metres and AED 10,000–100m. Ready and off-plan combined; excludes partial December 2026','frequency':'monthly','reviewedAt':'2026-12-19','notes':'Dubai Real Estate Data (dubairealestatedata.com), based on Dubai Land Department open data. Derived monthly sums, rounded to AED million, under the Dubai Open Data Licence. Not a direct government feed, comprehensive market total or price index. Source flags based on full-year price quantiles are not used.','observations':[{'period':month,'value':round(float(group.price_aed.sum())/1e6,2)} for month,group in d.groupby('month')]}
(out/'dubai-market.json').write_text(json.dumps(series,indent=2),encoding='utf8')
print(json.dumps({'marketMonths':len(series['observations']),'aggregateRows':len(d),'modelBytes':(out/'transaction-model.json').stat().st_size}))
