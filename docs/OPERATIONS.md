# Operations

## Current architecture

The Next.js public app is deployable independently. Its community catalogue is a versioned geographic directory, not a live property inventory. Shortlists use localStorage. Finance and matching are deterministic browser computations. The web also exposes validated JSON endpoints for integration.

FastAPI is a separately runnable model service. It starts without an artifact and returns an explicit unavailable response. Its public activation requires both `ATLAS_ENABLE_VALUATION=true` and a reviewed model card. A configured URL alone cannot enable predictions.

The production catalogue and market aggregates use the connected read-only Neon
database. It contains no approved property-level model or observation inventory.
See DATABASE.md and the latest release notes for connection verification.

The rental registry adapter has its own disabled-by-default activation flag,
`ATLAS_ENABLE_RENTAL_VALUATION`, and artifact directory,
`ATLAS_RENTAL_MODEL_DIR`. See RENTAL_API_2026-12-22.md for its distinct input
contract and independent-evaluation requirements. Existing research artifacts
remain ineligible; changing a flag alone does not approve them.

## Local run

```powershell
npm ci
npm run dev
# A separate terminal, from repository root:
.venv/Scripts/python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

Web: http://localhost:3000. API docs: http://127.0.0.1:8000/docs.
Set server-side `ATLAS_API_URL` in `.env.local` when connecting the web to FastAPI. Never put credentials in NEXT_PUBLIC variables. The example has no credentials.

For containers, `docker compose up --build` uses two services. Docker files are supplied; a running Docker engine is needed to verify container builds. Container configuration is not proof of a deployed service.

## Validation

```powershell
npm run check
npm run build
.venv/Scripts/python.exe -m pytest backend/tests -q
```

On this Windows sandbox, tsx's user-info lookup requires running `npm test` outside the restricted shell. This is an environment issue before tests execute, not a test failure. GitHub CI runs the same checks on Linux.

## Train and audit

```powershell
.venv/Scripts/python.exe -m backend.train --legacy data/raw/bayut_selling_properties.csv --output artifacts/research
.venv/Scripts/python.exe -m backend.import_dld --source data/imports/sales.csv --mapping docs/dld-mapping.json --output data/canonical/sales.csv
.venv/Scripts/python.exe -m backend.train --data data/canonical/sales.csv --manifest docs/source-manifest.json --output artifacts/candidate
```

Mapping and manifest examples intentionally fail closed. Inspect columns and rights before replacing them. No raw dataset is uploaded with the web deployment. `artifacts/` and newly imported records are gitignored. Original files already tracked in the old repository remain in its existing history; this upgrade does not rewrite that history.

## Model release

1. Verify individual-unit area, stable/conservative groups, price target, authorized provenance and dates.
2. Review temporal evaluation, purging and segment diagnostics. Global improvement is insufficient.
3. Release criteria currently require at least 200 held-out observations, improvement over baseline MAE, median percentage error <=20%, observed coverage in [85%,97%] for nominal 90% intervals, and median interval width <=100% of the estimate. These are provisional engineering thresholds, not industry certification.
4. Review each segment independently, including samples, bounds and interval behaviour. Mark only passing segments approved. Record reviewer and date and set `approved_for_serving` in a reviewed copy of the card. The artifact checksum must match.
5. Deploy the immutable artifact and reviewed card to `ATLAS_MODEL_DIR`. Retain previous artifacts. Test the API against supported, unsupported, stale, and extreme requests.
6. Activate the backend, then activate the web proxy. Smoke-test the exact deployed model version. Recheck data age on every request; the service declines after 180 days.

Never load an untrusted pickle/joblib artifact. Only the trusted release process supplies model files. Checksum verification is integrity checking, not proof that a malicious artifact is safe.

## Monitoring and rollback

- `/api/health` reports web availability and whether a proxy is configured; `/health` reports whether the Python model actually loaded.
- FastAPI logs request ID, route, status and latency without request bodies or addresses.
- Its process-local 60 requests/minute limiter is only a basic guard. An edge/distributed limit is required before expensive multi-instance model serving.
- Monitor error rate, latency, ingestion freshness, unknown categories and supported-segment request counts. Once outcomes arrive, measure residual drift and interval coverage.
- Roll back the web to the last verified Vercel deployment. Disable the model environment switch immediately if predictions are suspect, then restore the previous approved artifact.
- No external uptime monitor, log drain or alert receiver has been configured by this repository alone.

## Data backups

Retain immutable raw snapshots with SHA-256, source manifest and extraction time in private object storage when authorized feeds are available. Postgres should use managed backups and tested restoration before being made authoritative. These are deployment requirements; no backing database or storage bucket is silently provisioned.
