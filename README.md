# UAE Property Atlas

Explore **26 communities across all seven emirates**, compare the cost of owning property and see how well machine learning models explain historical Dubai sales and rents.

[**Open Atlas**](https://uae-property-atlas.vercel.app) · [Property insights](https://uae-property-atlas.vercel.app/insights) · [Investment calculator](https://uae-property-atlas.vercel.app/calculator) · [ML research lab](https://uae-property-atlas.vercel.app/research) · [Run locally](#run-locally)

[![Web and Python checks](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/workflows/ci.yml)

[![Property Insights showing annual median sale prices and sample counts for Dubai apartment transactions](docs/images/atlas-insights.png)](https://uae-property-atlas.vercel.app/insights#prices)

## Try it in three steps

1. **Compare neighbourhoods.** Start with [Dubai Marina and Yas Island](https://uae-property-atlas.vercel.app/compare?ids=dubai-marina,yas-island). To build your own comparison, open the [map](https://uae-property-atlas.vercel.app/explore), search by English or Arabic name and select up to three communities. Save favourites in your browser.
2. **Inspect the sales behind a price.** Search for **Business Bay** in the [Dubai heatmap](https://uae-property-atlas.vercel.app/insights#prices). Each cell shows the median sale price in AED per square foot and the number of qualifying sales. Atlas hides cells with fewer than 30 records.
3. **Test an investment.** Enter a purchase price, rent and loan terms in the [calculator](https://uae-property-atlas.vercel.app/calculator). Add the property to your portfolio, change the assumptions and add another. Download an itemised PDF before leaving the page.

Atlas uses dated public records and assumptions you supply. It offers no live listings, current automated appraisals or production forecasts.

## What you can explore

| Tool | What it does |
| --- | --- |
| [Community matching](https://uae-property-atlas.vercel.app/match) | Ranks communities against your preferences, shows the matches and optionally filters by straight-line distance. |
| [Community groups](https://uae-property-atlas.vercel.app/insights#groups) | Finds the three most similar communities and groups the catalogue by shared lifestyle tags and property types. Change the group count to see how the clusters shift. |
| [Market intelligence](https://uae-property-atlas.vercel.app/market) | Shows regional statistics, dates and sources. The [evidence guide](https://uae-property-atlas.vercel.app/guide) explains which questions each dataset can answer. |
| [Ownership calculator](https://uae-property-atlas.vercel.app/calculator) | Models mortgage payments, operating costs, net yield, break-even occupancy and rent versus buy. Print a scenario or export it as JSON. |
| [Investment stress test](https://uae-property-atlas.vercel.app/calculator) | Changes rent, vacancy and interest assumptions, calculates break-even rent and exports a nine-scenario sensitivity table as CSV. |
| [Portfolio simulator](https://uae-property-atlas.vercel.app/calculator#portfolio) | Combines up to six properties. Portfolio cash-on-cash return divides total first-year cash flow by total initial cash, so each investment carries its actual weight. |
| [Research lab](https://uae-property-atlas.vercel.app/research) | Explains a historical Ridge estimate with linear SHAP, displays its uncertainty interval and compares it with observed model performance. |

## What the models learned

**The lowest-error model changed when entire areas were excluded from training.** Extra Trees led on later Dubai sales. On later sales in 14 withheld areas, the segmented median had the lowest mean absolute error (MAE).

The sales study covers **511,739 eligible apartment transactions**. Both comparisons trained on records from January 2023 through December 2025 and tested on records from July through 14 December 2026. The geographic experiment also removed the selected areas before fitting the models and calculating reference prices.

| Method | Later sales MAE · 49,854 sales | Withheld areas MAE · 6,896 sales |
| --- | ---: | ---: |
| Segmented median | AED 338,178 | **AED 687,977** |
| Ridge regression | AED 339,096 | AED 716,058 |
| Extra Trees | **AED 318,471** | AED 728,124 |
| Histogram gradient boosting | AED 337,824 | AED 718,394 |

[![Model comparison dashboard with a switch between later sales and later sales in unseen areas](docs/images/atlas-benchmarks.png)](https://uae-property-atlas.vercel.app/insights#models)

These tests reuse a previously studied period. They show how performance varies across evaluation settings. An independent sales evaluation still requires newer eligible transactions. [View the experiment design](docs/INSIGHTS.md) or [inspect the recorded metrics](lib/generated/experiments.json).

### Explaining a single estimate

The browser runs **Ridge regression** using parameters exported from Python. Linear SHAP breaks the estimate into six factors covering floor area, bedrooms, time, registration type, district history and project history. Contributions add on the log-price scale. The interface displays them as multipliers so users can reconstruct the estimate.

The nominal 90% interval covered **91.18%** of historical test prices. Its median width was about **96% of the estimate**, so even a well-calibrated interval can leave substantial uncertainty for an individual property. [Sales methodology and limits](docs/RESEARCH.md)

### Rental contracts and market activity

- **[Rental study](docs/RENTAL_REGISTRY_2026-12-21.md)** — Across 470,288 historical test contracts, annual rent MAE was AED 12,931 against AED 18,946 for the baseline, a 31.75% reduction.
- **[Rental monitoring](https://uae-property-atlas.vercel.app/insights#drift)** — The frozen model was evaluated on 4,327 eligible later records through 29 December 2026. None of the 206 monitored segments reached 200 observations. The [source revision audit](docs/RENTAL_REVISION_2026-12-30.md) explains why the snapshots overlap.
- **[Sales activity backtest](https://uae-property-atlas.vercel.app/research/activity)** — Four methods were compared over 47 complete months. Using the previous month's total sales value produced the lowest error across the 12 evaluation months.

## Geographic coverage

The **26 community guides** use familiar neighbourhood names. The **68 areas in the Dubai heatmap** use registered land-area names. Their boundaries and labels can differ. The heatmap ends on 14 December 2026, and changes in the mix of properties sold can move the annual median.

| Emirate | Guides | Public evidence available in Atlas |
| --- | ---: | --- |
| Dubai | 8 | [Apartment sales](https://uae-property-atlas.vercel.app/insights#prices), [rental contracts](https://uae-property-atlas.vercel.app/rentals) and monthly sales activity |
| Abu Dhabi | 5 | [District sales benchmarks](https://uae-property-atlas.vercel.app/market/abu-dhabi) and community guides including Al Ain |
| Sharjah | 3 | [Market news brief](https://uae-property-atlas.vercel.app/market/sharjah) |
| Ajman | 3 | [Sales statistics](https://uae-property-atlas.vercel.app/market/ajman) |
| Ras Al Khaimah | 3 | [Official monthly sales aggregates](https://uae-property-atlas.vercel.app/market) |
| Fujairah | 2 | [Construction activity brief](https://uae-property-atlas.vercel.app/market/fujairah) |
| Umm Al Quwain | 2 | [Historical housing support](https://uae-property-atlas.vercel.app/market/housing-support) |

Housing-support counts cover all seven emirates and measure administrative activity. Only the Dubai sales and rental studies support the property-level experiments shown here.

## Run locally

### Web application

Use **Node.js 24**. The bundled catalogue, calculator and historical research work without a database account or Python service.

```sh
git clone https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML.git
cd Dubai-Property-Price-Prediction-ML
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). For optional integrations, copy [.env.example](.env.example) to `.env.local`. Keep `DATABASE_URL` server-side and use a read-only role. Set `ATLAS_API_URL` only when connecting the separate API.

<details>
<summary><strong>Python research environment and optional FastAPI service</strong></summary>

Use **Python 3.14** from the repository root.

```sh
python -m venv .venv
```

Activate the environment with `.\.venv\Scripts\Activate.ps1` in PowerShell or `source .venv/bin/activate` on macOS or Linux.

```sh
python -m pip install -r backend/requirements.lock.txt
python -m uvicorn backend.main:app --reload
```

Open the [API documentation](http://127.0.0.1:8000/docs). The API starts without model files. Valuation endpoints remain disabled until a reviewed model satisfies the [release criteria](docs/OPERATIONS.md).

</details>

<details>
<summary><strong>Reproduce the benchmarks and track eight runs in MLflow</strong></summary>

In an activated Python environment, run the monthly activity backtest using the bundled series.

```sh
python -m backend.activity_backtest
```

To rebuild the sales heatmap and both model comparisons, review the [source terms](docs/RESEARCH.md) first. The acquisition script downloads the pinned dataset and verifies its checksum. The experiment script regenerates the aggregate JSON files in `lib/generated/`.

```sh
python scripts/acquire_free_data.py
python -m backend.insights
```

Optional local tracking records four methods across two evaluation settings. Each run stores the sample sizes, source digest, errors and experiment code. The SQLite database stays in `artifacts/tracking/atlas.db`.

```sh
python -m pip install mlflow-skinny==3.19.0 sqlalchemy==2.1.10 alembic
python -m backend.track_insights
```

See the [experiment guide](docs/INSIGHTS.md) for the tracking interface and the [data acquisition guide](docs/DATA_ACQUISITION.md) for other permitted datasets.

</details>

<details>
<summary><strong>Run the automated checks</strong></summary>

Stop the development server before building. The browser suite starts its own production server on port 3100.

```sh
npm run check
npm run build
npx playwright install chromium
npm run test:browser
```

With the Python environment active, run `python -m pytest backend/tests -q`.

[GitHub Actions](.github/workflows/ci.yml) checks types, financial calculations, model parity, API behaviour, desktop and mobile workflows, PDF generation and automated accessibility rules. Separate [monitoring workflows](.github/workflows/) check service health and model evidence.

</details>

## Architecture

```mermaid
flowchart TD
    Sources[Public data and source manifests] --> Verify[Validate schema, dates and checksums]
    Verify --> Python[Python and scikit-learn experiments]
    Python --> Tracking[Local MLflow runs]
    Python --> Results[Aggregate reports and portable model parameters]
    Results --> Web[Next.js and TypeScript]
    Database[(Read-only PostgreSQL / PostGIS)] --> Web
    Fallback[Bundled catalogue] --> Web
    Web --> Browser[React, Leaflet and browser calculations]
    Browser --> Exports[PDF, CSV and JSON exports]
    Web -. Optional connection .-> API[FastAPI with model release checks]
```

| Code | Responsibility |
| --- | --- |
| [app/](app/) · [components/](components/) | Pages, web endpoints, maps and interactive reports |
| [lib/](lib/) · [lib/generated/](lib/generated/) | Finance, matching, clustering, validation and portable research data |
| [backend/](backend/) · [scripts/](scripts/) | Ingestion, model training, evaluation, monitoring and FastAPI |
| [database/](database/) | PostGIS migrations, source registry and market tables |
| [tests/](tests/) · [backend/tests/](backend/tests/) | Browser, domain, pipeline and API tests |
| [reports/](reports/) · [docs/](docs/README.md) | Evaluation results, provenance, deployment and operations |

## Data, attribution and hosting

Dubai sales research uses a snapshot from **Dubai Real Estate Data** based on Dubai Land Department open data. Rental monitoring uses **Data Dubai** records derived from Dubai Land Department data. The [public-source review](docs/PUBLIC_SOURCE_REVIEW_2026-12-29.md) documents regional coverage and reuse terms. Raw source downloads and executable model files stay outside Git.

Maps use OpenStreetMap. Community guides include 15 local or landmark photographs, one labelled illustration and 10 labelled regional views. The [image catalogue](lib/community-photos.json) records credits and licences. Third-party material retains its original terms.

The personal research deployment uses Vercel Hobby and Neon Free within provider quotas. See [free operation](docs/FREE_OPERATION.md) and [database setup](docs/DATABASE.md) for details.

**Built by [Nihal Lopez](https://github.com/MODRIC1009)**
