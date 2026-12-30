# UAE Property Atlas

**Explore UAE communities, compare ownership scenarios and examine real estate evidence through reproducible machine learning research.**

[Live application](https://uae-property-atlas.vercel.app) ? [Community explorer](https://uae-property-atlas.vercel.app/explore) ? [Investment calculator](https://uae-property-atlas.vercel.app/calculator) ? [Research lab](https://uae-property-atlas.vercel.app/research)

[![Validate Property Atlas](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/workflows/ci.yml/badge.svg)](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/workflows/ci.yml)

UAE Property Atlas brings community discovery, financial scenario modelling and source-linked market research into one public application. It helps users explore where to live, understand the assumptions behind an investment and assess the strength of the available evidence. The application operates without paid data feeds or hosted AI inference.

## Explore the data

[Open Property Insights](https://uae-property-atlas.vercel.app/insights) · [Reproduce the experiments](docs/INSIGHTS.md) · [Build a portfolio](https://uae-property-atlas.vercel.app/calculator#portfolio)

![Atlas dashboard showing Dubai apartment prices by district and year](docs/images/atlas-insights.png)

Search the heatmap for a registered area, compare its annual median prices and check the transaction counts behind them. The community explorer in Insights also groups all 26 communities by their shared lifestyle tags and housing types.

## Capabilities

| Area | What users can do |
| --- | --- |
| Community discovery | Explore 26 curated communities across all seven emirates using an interactive map, English/Arabic name search and lifestyle filters. |
| Comparison and shortlisting | Compare up to three communities and save a shortlist locally in the browser. |
| Explainable matching | Rank communities against preferences and optional straight-line proximity criteria, with visible reasons for each match. |
| Ownership analysis | Model mortgage amortisation, operating costs, cash flow, net yield, cash-on-cash return and rent-versus-buy scenarios. |
| Investment stress testing | Adjust rent, interest rate and vacancy assumptions; inspect break-even rent and a nine-scenario sensitivity table; export results as CSV. |
| Portfolio simulation | Combine up to six properties and download an itemised PDF with financing assumptions and first-year cash flow. |
| Explainable ML | Inspect linear SHAP contributions for a Ridge estimate, compare models across geography and review rental monitoring snapshots. |
| Market evidence | Read dated, source-linked statistics and briefs with explicit definitions, geographic coverage and limitations. |
| ML research | Inspect historical sales and rental experiments, baseline comparisons, uncertainty intervals and forward-evaluation audits. |
| Sharing and export | Export financial assumptions as JSON, print scenarios and download stress-test results. |

Community guides include attributed imagery: 15 local or landmark photographs, one labelled illustration and 10 clearly labelled regional-context images. Image type, source and licence remain visible; regional imagery is not presented as a photograph of the exact community.

## Geographic and data coverage

All seven emirates are represented in the community directory. Market evidence varies by source and must not be interpreted as uniform transaction coverage.

| Emirate | Community directory | Additional public evidence |
| --- | --- | --- |
| Abu Dhabi | Included, with Al Ain | Structured market evidence |
| Dubai | Included | Structured market evidence and historical transaction/rental research |
| Sharjah | Included | Source-linked market news brief |
| Ajman | Included | Structured market evidence |
| Umm Al Quwain | Included | Historical housing-policy statistics |
| Ras Al Khaimah | Included | Structured market evidence, including official monthly sales aggregates |
| Fujairah | Included | Source-linked construction brief |

Historical housing-support statistics cover all seven emirates. These are administrative policy counts, not prices or available properties. The application does not offer live property listings, current automated valuations or production forecasts. Financial outputs are scenarios based on editable assumptions; proximity is straight-line distance, not travel time.

## Machine learning and evidence standards

**How much does location matter?** Extra Trees had the lowest mean absolute error on 49,854 later sales. When entire districts were withheld from training, the median baseline beat all three fitted models on 6,896 later sales. This gap motivates separate geographic validation before using estimates in unfamiliar areas.

![Historical model comparison including the median baseline and three fitted models](docs/images/atlas-benchmarks.png)

The [experiment guide](docs/INSIGHTS.md) includes both evaluation tables, local MLflow tracking, the exact SHAP calculation and the limits of the evidence.

The research workflow separates source verification, data validation, chronological evaluation, calibration and release review. It records dataset checksums, compares models with simple baselines and publishes limitations alongside results. Historical research artifacts do not automatically qualify for public valuation.

The published Dubai apartment-sales benchmark uses **511,739 eligible transactions**, with **49,854 held-out test transactions**. The Ridge model achieved **12.35% median absolute percentage error** and **91.18% empirical coverage** for its nominal 90% interval. Its MAE of **AED 339,096** was slightly worse than the baseline's **AED 338,178**; the median interval width was approximately **96% of the prediction**. These findings support a research sandbox, not a current valuation service. See the [research methodology](docs/RESEARCH.md) for the population, dates, features and limitations.

Further work includes rental-contract research with frozen forward monitoring and revision audits, plus a retrospective activity benchmark covering 47 complete months. The activity benchmark reports all 12 evaluation months; the last-month baseline outperformed the alternatives. Browser research calculations use portable derived parameters with Python/TypeScript parity checks, without a paid prediction endpoint.

## Architecture

```mermaid
flowchart LR
    User[Browser] --> Web[Next.js application]
    Web --> Catalogue[Server-side catalogue access]
    Catalogue --> DB[(Read-only PostgreSQL / PostGIS)]
    Catalogue --> Fallback[Versioned fallback data]
    User --> Local[Local matching, finance and research calculations]
    Sources[Permitted public sources] --> Validate[Validation and provenance]
    Validate --> Research[Python training, calibration and evaluation]
    Research --> Reports[Audits and portable research parameters]
    Reports --> Web
    Research --> Review[Model release gates]
    Review --> API[Optional FastAPI service]
```

The catalogue can run from bundled fallback data without database credentials. The optional Python service remains explicit about unavailable models; current research artifacts are not approved for production valuations. Shortlists and financial calculations run in the browser.

| Layer | Technologies |
| --- | --- |
| Application | Next.js, React, TypeScript, Zod |
| Mapping | Leaflet and OpenStreetMap |
| Data storage | PostgreSQL / PostGIS with read-only application access |
| Research and API | Python, FastAPI, pandas, NumPy, scikit-learn, joblib |
| Verification | TypeScript domain tests, pytest, Playwright and automated accessibility checks |
| Hosting and CI | Vercel Hobby, Neon Free and GitHub Actions |

## Run locally

### Web application

Use **Node.js 24**. From the repository root:

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No paid service or database account is required for the bundled catalogue and browser tools.

For optional integrations, copy `.env.example` to `.env.local` and configure only the services you need. `DATABASE_URL` is server-only and should use a read-only database role. Never commit credentials or place them in `NEXT_PUBLIC_*` variables.

### Optional Python service

The project is verified with **Python 3.14**:

```sh
python -m venv .venv
```

Activate the environment with `.venv\Scripts\Activate.ps1` on PowerShell or `source .venv/bin/activate` on macOS/Linux, then run:

```sh
python -m pip install -r backend/requirements.lock.txt
python -m uvicorn backend.main:app --reload
```

API documentation is available at [localhost:8000/docs](http://localhost:8000/docs). Set the server-side `ATLAS_API_URL` when connecting the web application to this service. Keep model-serving flags disabled for unapproved research artifacts.

## Verification and reproducibility

```sh
npm run check
npm run build
npx playwright install chromium
npm run test:browser
python -m pytest backend/tests -q
```

Browser checks exercise desktop and mobile layouts against the production build. Automated accessibility checks are included; they are not a claim of independent accessibility certification. GitHub Actions runs the web and Python validation workflows.

Reproduce the bundled historical activity benchmark with:

```sh
python -m backend.activity_backtest
```

For a separately acquired, permitted canonical dataset:

```sh
python -m backend.train --data data/canonical/sales.csv --manifest path/to/verified-manifest.json --output artifacts/candidate
```

Raw source datasets and executable model artifacts are intentionally excluded from Git. Canonical training requires a verified manifest, the correct target and verified area units. Source acquisition, dataset-specific research pipelines and release criteria are documented in [data acquisition](docs/DATA_ACQUISITION.md), [operations](docs/OPERATIONS.md) and [research methodology](docs/RESEARCH.md).

## Repository structure

| Path | Responsibility |
| --- | --- |
| `app/` | Application routes and web API endpoints |
| `components/` | Reusable interface components |
| `lib/` | Finance, matching, validation, catalogue and portable research logic/data |
| `backend/` | Source ingestion, model training, evaluation, FastAPI and Python tests |
| `database/` | Catalogue, provenance and market-data migrations |
| `scripts/` | Acquisition, deployment and verification utilities |
| `tests/` | Domain and browser acceptance tests |
| `reports/` | Current research evaluations and data audits |
| `docs/` | Methodology, source reviews, operations and technical evidence |
| `.github/workflows/` | Automated validation and maintenance workflows |

## Documentation

- [Technical documentation index](docs/README.md)
- [Operations and model release gates](docs/OPERATIONS.md)
- [Database architecture](docs/DATABASE.md)
- [Free operation and resource limits](docs/FREE_OPERATION.md)
- [Public-source review](docs/PUBLIC_SOURCE_REVIEW_2026-12-29.md)
- [Community imagery and stress-test methodology](docs/COMMUNITY_IMAGES_STRESS_2026-12-30.md)

## Free operation and attribution

The public deployment is a personal, non-commercial portfolio and research application designed for free service tiers. Free operation depends on provider quotas and terms; it is not unlimited hosting. Local operation is available without hosted services, and no paid listing feed, hosted LLM, premium routing service or purchased domain is required.

Third-party data, map tiles and images retain their respective licences and attribution requirements. Public accessibility alone does not establish permission to redistribute a dataset. Image provenance is recorded in `lib/community-photos.json` and displayed in the interface. Publishing this repository does not grant additional rights to third-party material.

## Author

**Nihal Lopez**
