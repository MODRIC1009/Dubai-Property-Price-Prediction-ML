import json
import pandas as pd
from pathlib import Path
from hashlib import sha256
p=Path('data/imports/dld-free/dld_sales_transactions.csv')
m=json.loads(p.with_name('export-manifest.json').read_text())
assert sha256(p.read_bytes()).hexdigest()==m['outputs'][p.name]['sha256']
d=pd.read_csv(p,low_memory=False)
assert len(d)==m['row_count']
s=d[(d.usage_label=='Residential')&(d.property_type_label=='Unit')&(d.instance_date>='2023-01-01')].copy()
print(json.dumps({'rows':len(d),'unique_ids':int(d.transaction_id.nunique()),'recent_residential_units':len(s),'date_range':[s.instance_date.min(),s.instance_date.max()],'areas':int(s.area_name_en.nunique()),'bedrooms_missing':int(s.rooms_bucket.isna().sum()),'subtypes':s.property_sub_type.value_counts().head(10).to_dict(),'registrations':s.reg_type_label.value_counts().to_dict(),'years':s.instance_date.str[:4].value_counts().to_dict()},indent=2))
