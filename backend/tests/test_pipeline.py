from datetime import date
from pathlib import Path
import numpy as np
import pandas as pd
import pytest
from fastapi.testclient import TestClient
from backend.main import app, requests
from backend.data import validate_frame, chronological_split, slug
from backend.train import conformal_radius
from backend.schema import FEATURES
from backend.service import release_errors, ModelService


def frame(n=1000):
    return pd.DataFrame([dict(record_id=str(i),group_id=f"unit-{i}",event_date=(pd.Timestamp("2025-01-01")+pd.Timedelta(days=i//3)).isoformat(),price=500000+i*500,bedrooms=2,bathrooms=2,area_sqft=1000,emirate="dubai",community="dubai-marina",property_type="Apartment") for i in range(n)])


def test_temporal_split_has_no_date_or_group_overlap():
    df,_=validate_frame(frame())
    df.loc[0,"group_id"]=df.iloc[-1].group_id
    a,b,c=chronological_split(df)
    assert a.event_date.max()<b.event_date.min()<c.event_date.min()
    assert b.event_date.max()<c.event_date.min()
    assert not set(a.group_id)&set(b.group_id)
    assert not set(a.group_id)&set(c.group_id)
    assert not set(b.group_id)&set(c.group_id)


def test_data_contract_rejects_invalid_values_and_duplicates():
    df=frame(100).astype({"area_sqft":float,"bedrooms":float})
    df.loc[0,"price"]=0
    df.loc[1,"area_sqft"]=np.inf
    df.loc[2,"emirate"]="Al Napoca"
    df.loc[3,"bedrooms"]=1.5
    df.loc[4,"event_date"]="2999-01-01"
    df=pd.concat([df,df.iloc[[10]]],ignore_index=True)
    cleaned,audit=validate_frame(df)
    assert len(cleaned)==95
    assert audit["invalid_rows"]==5
    assert audit["duplicate_rows_removed"]==1


def test_area_is_required_for_canonical_data():
    df=frame();df["area_sqft"]=np.nan
    assert len(validate_frame(df)[0])==0
    assert len(validate_frame(df,require_area=False)[0])==1000


def test_conformal_uses_finite_sample_order_statistic():
    assert conformal_radius(np.arange(1,101))==91
    with pytest.raises(ValueError):conformal_radius([])
    with pytest.raises(ValueError):conformal_radius([np.nan])


def test_geography_aliases():
    assert slug("Jumeirah Village Circle (JVC)")=="jvc"
    assert slug("Dubai Marina")=="dubai-marina"


def passing_card():
    return {"approved_for_serving":True,"approval":{"reviewer":"test","reviewed_at":"2026-12-18"},"source":{"reuse_approved":True,"license_url":"https://example.org/license"},"area_verified":True,"features":FEATURES,"target":"registered_sale_price","data_through":"2026-12-01","metrics":{"mae":10,"baseline_mae":20,"interval_coverage":.9,"median_ape":.1,"median_relative_interval_width":.5},"split_counts":{"test":250},"segments":{"test":{}}}


def test_release_gate_requires_verified_recent_model():
    c=passing_card()
    assert release_errors(c,date(2026,12,18))==[]
    c["source"]["reuse_approved"]=False
    assert "Data reuse rights not verified" in release_errors(c,date(2026,12,18))
    c=passing_card();c["data_through"]="2024-04-25"
    assert any("180 days" in e for e in release_errors(c,date(2026,12,18)))
    c=passing_card();c["metrics"]["mae"]=float("nan")
    assert any("non-finite" in e for e in release_errors(c,date(2026,12,18)))


def test_absent_artifact_does_not_crash(tmp_path):
    service=ModelService(tmp_path,enabled=True)
    assert service.bundle is None
    assert service.errors

def test_missing_approval_fails_closed():
    for approval in [None, '', 'invalid', []]:
        card = passing_card()
        card['approval'] = approval
        assert 'Release review not recorded' in release_errors(card, date(2026,12,18))


def test_api_declines_unapproved_models_and_validates_input(monkeypatch):
    monkeypatch.setenv("ATLAS_ENABLE_VALUATION","false")
    requests.clear()
    with TestClient(app) as client:
        assert client.get("/health").json()["valuation_available"] is False
        body={"emirate":"dubai","community":"dubai-marina","propertyType":"Apartment","bedrooms":0,"bathrooms":1,"areaSqft":500,"purpose":"sale"}
        response=client.post("/v1/valuation",json=body)
        assert response.status_code==200
        assert response.json()["status"]=="unavailable"
        assert "estimate" not in response.json()
        assert client.post("/v1/valuation",json={**body,"areaSqft":-10}).status_code==422
        assert "x-request-id" in response.headers
