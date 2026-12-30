# UAE Property Atlas

A public real estate decision-support application for the UAE: community exploration, transparent comparisons, preference matching and ownership-cost scenarios, backed by an evidence-gated Python ML service.

**Version 1.0 ? final free release.** Community decision support, attributed market evidence and reproducible ML research. Current valuations, production forecasts and comprehensive seven-emirate price feeds are excluded, not pending features. See [the final release scope](docs/FINAL_RELEASE_V1.md).

## Working features

- 26 curated community guides across all seven emirates, including Al Ain under Abu Dhabi.
- Source-linked market dashboard with official RAK monthly sales aggregates, date filters, accessible data tables and explicit coverage gaps.
- PostgreSQL/PostGIS catalogue and source registry, read-only application access and versioned fallback data.
- Interactive OpenStreetMap map, Arabic/English name search, emirate and lifestyle filters.
- Three-community comparisons and browser-local saved shortlists.
- Explainable preference matching with optional straight-line proximity filters.
- Mortgage amortisation, net operating yield, cash-on-cash return, break-even occupancy and rent-versus-buy wealth scenarios.
- Scenario JSON export and print styles. Inputs are illustrative and editable, never implied current market rates.
- Validated web APIs, optional FastAPI service, model freshness/rights/performance gates and explicit unavailable responses.
- Reproducible historical training with temporal evaluation, conservative group purging, baselines, conformal intervals, segment reports and feature importance.
- Free-data ML research lab: 511,739 filtered apartment transactions, chronological model comparison, separate calibration and held-out evaluation, and browser-side inference checked against Python.
- Dubai monthly apartment sales aggregates for 47 complete months, with provenance and scope stated separately from the RAK official report.

## Free operation and current research

The [historical activity audit](https://uae-property-atlas.vercel.app/research/activity)
compares four fixed one-month forecasting methods on 47 monthly Dubai sales-value
observations. All twelve evaluation months and errors are shown. The last-month
baseline beats the alternatives; this is retrospective aggregate research, not
a property-price index or a released future forecast. Reproduce it with
`python -m backend.activity_backtest`.

**Free-only scope:** paid APIs, data subscriptions, hosted AI/GPU services,
premium routing, purchased domains and service upgrades are excluded. The
[28 December cost audit](docs/FREE_SCOPE_AUDIT_2026-12-28.md) records retained
alternatives and the non-cost evidence gaps that remain. The deployed
[evidence guide](https://uae-property-atlas.vercel.app/guide) runs locally without
paid inference.

Vercel Hobby and Neon Free were verified on 19 December 2026. No paid inference service, data subscription or custom domain is required. See [zero-cost operations](docs/FREE_OPERATION.md) for limits and reproduction commands. This is a personal non-commercial portfolio/research deployment.

The new Ridge benchmark has 12.35% median percentage error and 91.18% empirical coverage for its nominal 90% interval on 49,854 held-out transactions. Its MAE (AED 339,096) is slightly worse than the simple baseline (AED 338,178). It is published as research, not activated for current valuations. These metrics are from a different population and split than the original Bayut experiment; they are not a like-for-like improvement claim.

## Start

Node 24 and Python 3.14 were used for local verification.

```sh
npm ci
npm run dev
python -m venv .venv
# Activate the virtual environment, then:
pip install -r backend/requirements.lock.txt
python -m uvicorn backend.main:app --reload
```

The website is at localhost:3000; FastAPI docs are at localhost:8000/docs. Copy `.env.example` to `.env.local` for the optional web-to-API connection. Keep model serving disabled until a release is reviewed.

```sh
npm run check
npm run build
python -m pytest backend/tests -q
python -m backend.train --legacy data/raw/bayut_selling_properties.csv --output artifacts/research
```

## Architecture

```mermaid
flowchart LR
    User --> Web[Next.js public app]
    Web --> Directory[Versioned geographic directory]
    Web --> Finance[Deterministic scenario engine]
    Web --> API[FastAPI model service]
    Source[Authorized source CSV] --> Validation[Validation and deduplication]
    Validation --> Training[Temporal training and calibration]
    Training --> Gate[Release review]
    Gate --> API
```

## Repository

| Path | Responsibility |
| --- | --- |
| `app/`, `components/` | Public UI and web endpoints |
| `lib/` | Geography, finance, ranking and validation contracts |
| `backend/` | Python ingestion, training, serving and tests |
| `database/` | PostGIS migrations for catalogue, sources, market series and future approved observations |
| `docs/` | Source templates, operations and deployment instructions |
| `reports/` | Original research plus new audit reports |
| `notebooks/`, `model.pkl` | Preserved original experiment, not public inference |

## Original-model audit

The old model used an unverified building-area field as unit size, offered types absent from its training data, and evaluated a historical listing dataset using a random split with repeated observations. It is not a validated current-market model. The original raw listings end on 25 April 2024. New research excludes ambiguous area rather than guessing its units.

See [operations](docs/OPERATIONS.md), [delivery status](docs/DELIVERY_STATUS.md), and the application's `/methodology` page for explicit scope and limitations. UI artwork is original CSS illustration, not property photography. Map attribution is retained.

## Release boundaries

No paid data was purchased, no data-access application was submitted, no original listings or models are included in the web deployment, and no unsupported prediction is presented as a current valuation. Data licences are source-specific; the original dataset's redistribution permission is unverified. Code publication does not grant rights to third-party data.

## Author

Nihal Lopez. Original project documentation is preserved in [legacy/README_original.md](legacy/README_original.md).
