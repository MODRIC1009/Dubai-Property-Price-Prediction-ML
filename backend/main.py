import json
import logging
import os
import time
import uuid
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from pathlib import Path
from threading import Lock

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from backend.schema import ValuationRequest, RentalValuationRequest
from backend.service import ModelService
from backend.rental_service import RentalModelService

logger = logging.getLogger("atlas.api")


@asynccontextmanager
async def lifespan(app):
    app.state.model = ModelService(Path(os.getenv("ATLAS_MODEL_DIR", "artifacts/current")), os.getenv("ATLAS_ENABLE_VALUATION") == "true")
    app.state.rental = RentalModelService(Path(os.getenv('ATLAS_RENTAL_MODEL_DIR', 'artifacts/rental-current')), os.getenv('ATLAS_ENABLE_RENTAL_VALUATION') == 'true')
    yield


app = FastAPI(title="UAE Property Atlas API", version="0.1.0", lifespan=lifespan, description="Evidence-gated property valuation. Model availability is explicit; unapproved models do not serve predictions.")
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("ATLAS_ALLOWED_ORIGINS", "http://localhost:3000").split(","), allow_methods=["GET","POST"], allow_headers=["Content-Type"])
requests = defaultdict(deque)
rate_lock = Lock()


@app.middleware("http")
async def observe(request: Request, call_next):
    start = time.monotonic()
    request_id = str(uuid.uuid4())
    # One process protection. Public multi-instance deployments must also use an edge limit.
    client = request.client.host if request.client else "unknown"
    with rate_lock:
        if len(requests) > 10000:
            for key in list(requests):
                if not requests[key] or requests[key][-1] < start-60:
                    del requests[key]
        bucket = requests[client]
        while bucket and bucket[0] < start-60:
            bucket.popleft()
        if len(bucket) >= 60:
            return JSONResponse({"message":"Please slow down and try again."}, status_code=429, headers={"Retry-After":"60"})
        bucket.append(start)
    response = await call_next(request)
    response.headers["X-Request-ID"] = request_id
    response.headers["X-Content-Type-Options"] = "nosniff"
    # No request payload, IP, personal information or property address is logged.
    logger.info(json.dumps({"request_id":request_id,"path":request.url.path,"status":response.status_code,"duration_ms":round((time.monotonic()-start)*1000)}))
    return response


@app.get("/health")
def health():
    ready, _ = app.state.model.readiness()
    rental_ready, _ = app.state.rental.readiness()
    return {"status":"ok", "version":"0.1.0", "valuation_available":ready, 'rental_valuation_available': rental_ready}


@app.get("/v1/model-card")
def model_card():
    service=app.state.model
    ready, errors = service.readiness()
    if not ready:
        return {"status":"unavailable", "release_blockers":errors}
    return {"status":"available", "model_version":service.card["model_version"], "target":service.card["target"], "data_through":service.card["data_through"], "metrics":service.card["metrics"]}


@app.post("/v1/valuation")
def valuation(request:ValuationRequest):
    return app.state.model.predict(request)


@app.get('/v1/rental-model-card')
def rental_model_card():
    service = app.state.rental
    ready, errors = service.readiness()
    if not ready:
        return {'status': 'unavailable', 'release_blockers': errors}
    return {'status': 'available', 'model_version': service.card['model_version'],
            'target': service.card['target'], 'data_through': service.card['data_through'],
            'metrics': service.card['metrics']}


@app.post('/v1/rental-valuation')
def rental_valuation(request: RentalValuationRequest):
    return app.state.rental.predict(request)
