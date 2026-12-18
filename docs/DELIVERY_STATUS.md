# Delivery status — 18 December 2026

## Public application

https://uae-property-atlas.vercel.app

Production Next.js deployment verified with HTTP checks for nine application routes, directory filtering, a valid-but-unsupported valuation request, invalid input rejection and unknown-community 404 behaviour. Source deployments contain an explicit allowlist of application files; raw data, notebooks, original models, environment files and private research artifacts are excluded.

## Implemented

- Responsive public interface with sidebar navigation, mobile navigation styles, loading and error states, keyboard focus styles and a skip link.
- 26 curated community guides across seven emirates, Arabic and English names, search, filters and an OpenStreetMap map.
- Three-way comparison and local-browser saved shortlists.
- Transparent rules-based matching by preferences, property type, emirate and optional straight-line distance.
- Editable mortgage, investment cash-flow, occupancy, net-yield and rent-versus-buy scenarios with JSON export and print styles.
- Validated Next.js endpoints for geography, finance, health and an optional valuation proxy.
- FastAPI service with schemas, OpenAPI documentation, structured request metadata, a basic process-local rate limiter and fail-closed model loading.
- Chronological ML training pipeline with group purging, explicit target/area contracts, duplicate controls, conformal calibration, a baseline, segment metrics and permutation importance.
- Configurable official-CSV import adapter with audit output. It intentionally requires verified column mappings and source permissions.
- PostgreSQL/PostGIS production and validation branches, seeded catalogue/source register, read-only runtime role and automatic versioned-data fallback. Production credential transfer is awaiting explicit authorization after automatic approval review blocked it.
- Official RAK sales-activity dashboard with nine monthly observations, date filtering, source attribution and accessible tables. This is not a property price index.
- Docker configuration, dependency lockfiles and GitHub CI configuration.
- Original notebook, data and model files preserved. Original Streamlit source archived in legacy/; app.py now displays research rather than unsafe valuations.

## Verification completed

- TypeScript checking passed.
- 16 TypeScript domain tests passed.
- 8 Python pipeline/API tests passed.
- Next.js production build passed, generating 40 static pages including framework pages.
- Local and deployed HTTP smoke tests passed.
- npm install reported zero dependency vulnerabilities at installation time.
- Historical experiment executed on the real existing dataset; metrics recorded in reports/research_evaluation.json and .md.

## Verification limitations

- Browser/computer-use inspection failed because the browser host was unavailable and the native browser binding timed out. Visual appearance, client interaction and mobile layout have not been verified in an actual browser session. Build and HTTP tests do not replace those checks.
- Docker builds were not executed: the local Docker daemon was not running.
- CI configuration is supplied; local tests do not imply a GitHub Actions run passed.

## Remaining external dependencies and product work

This is a functional beta, not the complete proposed flagship.

1. Acquire recent, reusable property-level sale and rental data; document licence terms. The DLD web page exposes CAPTCHA-protected search/download controls; no challenge was bypassed. Abu Dhabi API and Ajman data access require an application/access process. No such messages or applications were submitted.
2. Resolve property identity, unit-size definitions and authorized enrichment. Some official exports may lack bathrooms or stable unit IDs. Do not fabricate them; either join authorized sources or revise and re-evaluate the feature contract.
3. Train and approve current models for each supported segment. The historical research model fails release thresholds and cannot provide current valuations.
4. Build genuine time-series market indices/forecasts only after longitudinal data is available. No simulated market trends are shown.
5. Authorize storing the read-only database credential in Vercel to connect the deployed app. The production warehouse and validation branch are provisioned and seeded. Scheduled property-level ingestion still requires an authorized source.
6. Obtain appropriate routing and amenity data before adding traffic-aware commutes or quantitative school/amenity scores.
7. Add outcome-based monitoring, external uptime alerts and distributed rate limiting before costly public inference.
8. Conduct browser/mobile/accessibility and user acceptance testing. No interviews or real-user validation have been claimed.
9. A conversational assistant, learned recommendations, listing anomaly models and image analysis are not implemented. They are subsequent features, not hidden mock endpoints.

## Release decision

Publish the useful geographic and scenario tools, preserve the ML work as reproducible research, and keep financial predictions unavailable until evidence supports them. The app explains these boundaries on its public methodology page.
