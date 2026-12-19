"""Data contracts. Prices in AED; area in individual-unit square feet."""
import hashlib
import re
from pathlib import Path
import numpy as np
import pandas as pd
from backend.schema import EMIRATES, FEATURES


def slug(value):
    aliases={"Jumeirah Village Circle (JVC)":"jvc", "Jumeirah Lake Towers (JLT)":"jlt", "Dubai Hills Estate":"dubai-hills", "Dubai Silicon Oasis (DSO)":"dubai-silicon-oasis", "Al Reem Island":"al-reem", "Saadiyat Island":"saadiyat", "Al Hamra Village":"al-hamra", "Al Marjan Island":"al-marjan"}
    return aliases.get(str(value), re.sub(r"[^a-z0-9]+", "-", str(value).lower()).strip("-"))


def legacy_frame(path:Path):
    raw=pd.read_csv(path)
    df=pd.DataFrame({"record_id":[f"legacy-{i}" for i in range(len(raw))],"event_date":raw.post_date,"emirate":raw.city.map(EMIRATES),"community":raw.area_name.map(slug),"property_type":raw.type,"bedrooms":raw.beds,"bathrooms":raw.baths,"price":raw.price,"area_sqft":np.nan,"group_id":raw.address.astype(str)})
    # Building address grouping is deliberately conservative: repeated units and buildings
    # do not cross evaluation boundaries. Ambiguous building area is NEVER substituted.
    return df


def validate_frame(df, require_area=True):
    required=["record_id","group_id","event_date","price"]+FEATURES
    missing=set(required)-set(df.columns)
    if missing:
        raise ValueError(f"Missing canonical columns: {sorted(missing)}")
    df=df.copy()
    df["event_date"]=pd.to_datetime(df.event_date, errors="coerce", utc=True)
    for col in ["price","bedrooms","bathrooms","area_sqft"]:
        df[col]=pd.to_numeric(df[col], errors="coerce")
    valid=df.event_date.notna() & (df.event_date <= pd.Timestamp.now(tz="UTC")) & df.price.between(1,1e9) & np.isfinite(df.price) & df.bedrooms.between(0,12) & (df.bedrooms%1==0) & df.bathrooms.between(1,15) & (df.bathrooms%1==0)
    valid &= df.emirate.isin(EMIRATES.values()) & df.property_type.isin(["Apartment","Villa","Townhouse","Penthouse"])
    valid &= df.community.notna() & df.community.astype(str).str.strip().ne("") & df.group_id.notna() & df.group_id.astype(str).str.strip().ne("") & df.record_id.notna()
    if require_area:
        valid &= df.area_sqft.between(100,50000) & np.isfinite(df.area_sqft)
    before=len(df)
    df=df[valid].sort_values("event_date")
    valid_rows=len(df)
    duplicate_cols=["group_id","community","property_type","bedrooms","bathrooms","price"]+(["area_sqft"] if require_area else [])
    df=df.drop_duplicates("record_id",keep="last").drop_duplicates(duplicate_cols,keep="last")
    return df.reset_index(drop=True),{"input_rows":before,"invalid_rows":before-valid_rows,"duplicate_rows_removed":valid_rows-len(df),"retained_rows":len(df)}


def chronological_split(df):
    dates=sorted(df.event_date.dt.normalize().unique())
    if len(dates)<10:
        raise ValueError("At least ten distinct observation dates are required")
    # Quantile boundaries chosen on rows but rounded to whole dates: a day never spans sets.
    d1=df.event_date.quantile(.60).normalize()
    d2=df.event_date.quantile(.80).normalize()
    train=df[df.event_date<d1].copy()
    calibration=df[(df.event_date>=d1)&(df.event_date<d2)].copy()
    test=df[df.event_date>=d2].copy()
    # Keep the latest evaluation window; purge all earlier observations of its groups.
    calibration=calibration[~calibration.group_id.isin(test.group_id)]
    train=train[~train.group_id.isin(pd.concat([calibration.group_id,test.group_id]))]
    if min(len(train),len(calibration),len(test))<50:
        raise ValueError("Insufficient distinct groups after chronological leakage controls (50 per split required)")
    return train,calibration,test


def fingerprint(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()
