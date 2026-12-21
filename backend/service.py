"""Trusted, locally managed artifacts only. Never load user-uploaded pickle files."""
import hashlib
import json
from datetime import date
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from backend.schema import FEATURES, ValuationRequest


def unavailable(message="No approved, current model supports this property."):
    return {"status": "unavailable", "message": message}


def release_errors(card, today=None, features=FEATURES):
    today = today or date.today()
    errors = []
    if card.get("approved_for_serving") is not True:
        errors.append("Model has not been approved for serving")
    if card.get("source", {}).get("reuse_approved") is not True:
        errors.append("Data reuse rights not verified")
    if not card.get("source", {}).get("license_url"):
        errors.append("Data licence reference missing")
    if card.get("area_verified") is not True:
        errors.append("Individual unit area semantics not verified")
    if card.get("target") not in {"registered_sale_price", "annual_contract_rent"}:
        errors.append("Unsupported public valuation target")
    if card.get("features") != features:
        errors.append("Feature contract mismatch")
    try:
        age = (today-date.fromisoformat(card["data_through"])).days
        if age < 0 or age > 180:
            errors.append("Data is future-dated or older than 180 days")
    except (KeyError, ValueError, TypeError):
        errors.append("Missing data date")
    metrics = card.get("metrics", {})
    required = ["mae", "baseline_mae", "interval_coverage", "median_ape", "median_relative_interval_width"]
    if any(not isinstance(metrics.get(k), (int, float)) or not np.isfinite(metrics[k]) for k in required):
        errors.append("Evaluation metrics missing or non-finite")
    else:
        if not metrics["mae"] < metrics["baseline_mae"]:
            errors.append("Model does not improve baseline MAE")
        if not .85 <= metrics["interval_coverage"] <= .97:
            errors.append("Observed 90% interval coverage outside release band")
        if metrics["median_ape"] > .20:
            errors.append("Median relative error exceeds provisional release limit")
        if metrics["median_relative_interval_width"] > 1:
            errors.append("Intervals too wide for public release")
    if card.get("split_counts", {}).get("test", 0) < 200:
        errors.append("Insufficient held-out observations")
    if not card.get("segments"):
        errors.append("No validated serving segments")
    approval = card.get("approval") or {}
    if not isinstance(approval, dict) or not approval.get("reviewer") or not approval.get("reviewed_at"):
        errors.append("Release review not recorded")
    return errors


class ModelService:
    def __init__(self, model_dir: Path, enabled=False):
        self.model_dir = model_dir
        self.enabled = enabled
        self.card = None
        self.bundle = None
        self.errors = ["Model serving disabled"]
        if not enabled:
            return
        try:
            self.card = json.loads((model_dir/"model-card.json").read_text(encoding="utf-8"))
            self.errors = self.release_errors()
            if self.errors:
                return
            path = model_dir/"model.joblib"
            digest = hashlib.sha256(path.read_bytes()).hexdigest()
            if digest != self.card.get("artifact_sha256"):
                self.errors = ["Artifact checksum mismatch"]
                return
            self.bundle = joblib.load(path)
        except Exception:
            self.errors = ["Model artifact unavailable or invalid"]

    def release_errors(self):
        return release_errors(self.card)

    def readiness(self):
        """Recheck time-dependent evidence for health checks as well as predictions."""
        if not self.bundle or not self.card:
            return False, self.errors or ["Model artifact unavailable"]
        try:
            errors = self.release_errors()
        except (TypeError, ValueError, KeyError, AttributeError):
            errors = ["Model card is invalid"]
        return not errors, errors

    def predict(self, request: ValuationRequest):
        ready, _ = self.readiness()
        if not ready:
            return unavailable("Model coverage has expired or no longer satisfies release criteria.")
        try:
            return self._predict(request)
        except Exception:
            # A failed artifact/inference never falls back to an unapproved estimate.
            self.errors = ["Model inference failed; reload a verified artifact before serving"]
            self.bundle = None
            return unavailable("The valuation service could not validate an estimate. Please try again later.")

    def _predict(self, request: ValuationRequest):
        target = "registered_sale_price" if request.purpose == "sale" else "annual_contract_rent"
        if self.card["target"] != target:
            return unavailable("This model does not support the requested valuation purpose.")
        key = f"{request.emirate}|{request.community}|{request.propertyType}|{request.bedrooms}"
        segment = self.card["segments"].get(key)
        if not segment or segment.get("approved") is not True or segment.get("candidate_pass") is not True:
            return unavailable("This community, property type and bedroom segment has insufficient validated evidence.")
        if not segment["area_min"] <= request.areaSqft <= segment["area_max"]:
            return unavailable("The unit size is outside this segment's validated range.")
        if not segment["bathrooms_min"] <= request.bathrooms <= segment["bathrooms_max"]:
            return unavailable("The bathroom count is outside this segment's validated range.")
        row = pd.DataFrame([dict(emirate=request.emirate, community=request.community, property_type=request.propertyType, bedrooms=request.bedrooms, bathrooms=request.bathrooms, area_sqft=request.areaSqft)])
        log_estimate = float(self.bundle["pipeline"].predict(row[FEATURES])[0])
        q = self.bundle["conformal_radius"]
        estimate, lower, upper = np.expm1([log_estimate, log_estimate-q, log_estimate+q])
        if not np.isfinite([estimate, lower, upper]).all() or estimate <= 0:
            return unavailable("Model output could not be validated.")
        comparables = self.bundle["comparables"]
        subset = comparables[(comparables.emirate == request.emirate) & (comparables.community == request.community) & (comparables.property_type == request.propertyType) & (comparables.bedrooms == request.bedrooms)].copy()
        subset["distance"] = abs(np.log(subset.area_sqft/request.areaSqft))
        subset = subset[subset.distance <= np.log(1.3)].sort_values(["distance", "event_date"], ascending=[True, False]).head(5)
        if len(subset) < 3:
            return unavailable("Fewer than three sufficiently similar records support this request.")
        return {"status":"available", "message":"Model estimate, not an official valuation. Nominal interval coverage is measured on held-out records and can change with market conditions.", "estimate":round(float(estimate)), "lower":round(max(0,float(lower))), "upper":round(float(upper)), "modelVersion":self.card["model_version"], "dataThrough":self.card["data_through"], "coverage":.9, "target":target, "comparables":[{"id":str(r.record_id),"date":str(r.event_date)[:10],"price":float(r.price),"areaSqft":float(r.area_sqft),"bedrooms":int(r.bedrooms),"community":r.community} for r in subset.itertuples()]}
