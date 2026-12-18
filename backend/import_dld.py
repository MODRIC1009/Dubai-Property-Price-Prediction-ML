"""Convert a user-obtained, permitted DLD sales CSV to the canonical contract.
Explicit column mapping avoids guessing between transaction size and unit area.
No automated CAPTCHA bypass, private endpoints, or personal fields are used.
"""
import argparse
import json
from pathlib import Path
import pandas as pd
from backend.data import slug, validate_frame


def convert(source, mapping_path, output):
    mapping=json.loads(Path(mapping_path).read_text(encoding="utf-8"))
    if mapping.get("area_semantics_verified") is not True:
        raise ValueError("Verify individual-unit area semantics before import")
    df=pd.read_csv(source)
    columns=mapping["columns"]
    missing=set(columns.values())-set(df.columns)
    if missing:raise ValueError(f"Source columns missing: {sorted(missing)}")
    df=df[df[mapping["transaction_type_column"]].isin(mapping["sale_values"])]
    df=df[df[mapping["usage_column"]].isin(mapping["residential_values"])]
    out=pd.DataFrame({name:df[col] for name,col in columns.items()})
    out["event_date"]=pd.to_datetime(out.event_date,format=mapping["date_format"],errors="coerce").dt.strftime("%Y-%m-%d")
    out["community"]=out.community.map(slug)
    out["property_type"]=out.property_type.map(mapping["property_type_values"])
    out["bedrooms"]=out.bedrooms.replace(mapping.get("bedroom_values",{}))
    if mapping["area_unit"]=="sqm":out["area_sqft"]=pd.to_numeric(out.area_sqft,errors="coerce")*10.7639104167
    elif mapping["area_unit"]!="sqft":raise ValueError("Area unit must be sqm or sqft")
    out["emirate"]="dubai"
    # The configured group_id must be a stable unit ID or documented conservative group.
    clean,audit=validate_frame(out)
    clean["event_date"]=clean.event_date.dt.strftime("%Y-%m-%d")
    target=Path(output);target.parent.mkdir(parents=True,exist_ok=True)
    clean.to_csv(target,index=False)
    target.with_suffix(".audit.json").write_text(json.dumps(audit,indent=2),encoding="utf-8")
    print(json.dumps(audit,indent=2))


if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("--source",required=True);p.add_argument("--mapping",required=True);p.add_argument("--output",required=True)
    a=p.parse_args();convert(a.source,a.mapping,a.output)
