# Delivery status — 18 December 2026

**30 December 2026: superseded for release scope by [Final version 1.0](FINAL_RELEASE_V1.md).** Earlier beta labels and outstanding flagship proposals below are historical. Excluded capabilities are not pending version 1.0 deliverables. Verification limitations remain disclosed.

## Public application

30 December: [rental source revision audit](RENTAL_REVISION_2026-12-30.md) adds reproducible snapshot comparison and evaluates one newly published eligible row. The latest dated research audit has 4,327 post-freeze observations through 29 December; zero selected segments meet 200 observations. All 161 Python tests and full CI passed. The live website retains its explicitly dated prior snapshot; no model approval is inferred.

29 December: [rental metric validation fix](RENTAL_METRIC_VALIDATION_2026-12-29.md) rejects invalid metrics before reporting thresholds and replaces stale results with an explicit failure report. All 156 Python tests and cloud CI passed; the live rental monitoring workflow reproduced the current cohort and retained releaseApproved=false.

29 December: [Fujairah construction brief](FUJAIRAH_BRIEF_2026-12-29.md) adds selected official 2025 permit facts verified against the rendered FSC report. Permit activity is separate from prices, completed homes and reusable market datasets. No valuation gate changes.

29 December: [Sharjah public market brief](SHARJAH_BRIEF_2026-12-29.md) adds
source-linked reported activity as a dated factual summary. This is separate
from the four-emirate structured market datasets and is not a valuation feed.

29 December sourcing decision: use free publicly accessible internet sources
only. No request emails or contact forms; the earlier draft-email task is
cancelled. Public-source research continues without changing data-quality or
model-release requirements. See PUBLIC_SOURCE_REVIEW_2026-12-29.md.

29 December: [rental evidence refresh](RENTAL_REFRESH_2026-12-29.md) evaluates
4,326 post-freeze leases through 28 December with the unchanged model. MAE is
AED 11,598 versus AED 16,098 for the frozen baseline. No selected segment reaches
200 observations; no production model approval is inferred. Earlier entries
retain the counts and evidence observed at their release dates.

28 December time-series implementation: [activity backtest](ACTIVITY_BACKTEST_2026-12-28.md)
adds a reproducible rolling one-month comparison using the existing 47-month
Dubai aggregate series. This delivers retrospective activity forecasting research,
not an adjusted house-price index or approved future forecast. Baseline and
all evaluated months are retained; no model is promoted.

28 December budget decision: [free-only scope audit](FREE_SCOPE_AUDIT_2026-12-28.md)
excludes all paid implementation paths. Current hosting and database plans were
reverified as Hobby/Free. CI now skips private repositories to avoid private
runner usage. Missing data, model evidence and human acceptance are not presumed
paid requirements and are not silently waived by this budget decision.

28 December implementation: `/guide` adds local question-based retrieval of
authored coverage, research and tool explanations plus community guides. It
requires no AI provider, credentials or paid inference. This is a bounded
evidence navigator, not a generative conversational adviser. Release validation
is recorded in EVIDENCE_GUIDE_2026-12-28.md. The fresh source check still found
rental data through 25 December and sales through 14 December; no model approved.

27 December: [frozen rental monitoring](RENTAL_MONITOR_2026-12-27.md) adds
non-executable JSON inference with full-cohort parity and bounded weekly research
checks. Monitoring never enables serving. CI passed 109 Python tests, 28
TypeScript tests and 37 browser cases. The cloud monitor successfully evaluated
the live source and retained its report; evidence is in the linked release note.

26 December model update: [post-freeze rental audit](RENTAL_FORWARD_2026-12-26.md)
evaluates 2,535 contracts starting 23-25 December with the frozen model and prior
segment selection. MAE is AED 12,083 versus AED 16,609 for the baseline. No
individual segment reaches 200 new observations, so no production approval is
inferred. The sales source still ends on 14 December.

Current acceptance, 26 December: CI passed 88 Python tests, 28 TypeScript tests
and a 48-page build. [Browser acceptance](BROWSER_ACCEPTANCE_2026-12-26.md) adds
37 passing desktop/mobile cases in CI, including accessibility scans, layout,
runtime errors and core interaction journeys. Production checks passed across 15 pages with the database
required. API health passed with both models unavailable. All seven emirates
have official historical housing-support counts, distinct from market prices.

Still required for full flagship acceptance: suitable licensed sales/rental data
for Sharjah, Fujairah and Umm Al Quwain; verified model identity/input semantics
and release validation; approved inference and outcome monitoring; real-device,
screen-reader and independent user acceptance evidence. The user agreed to
arrange phone and second-person checks; no results were received. Broader
proposed features listed below remain outside the delivered beta. Older dated
entries retain their original evidence rather than current test counts.

26 December: [seven-emirate housing-support evidence](HOUSING_SUPPORT_2026-12-26.md)
adds verified CC BY 4.0 policy counts for 2020–2022. This is historical public
housing data for every emirate, explicitly distinct from current sales/rental
coverage or approved valuations.

22 December coverage update: [official Ajman unit sales](AJMAN_2026-12-22.md)
adds 29 reported quarters of licensed aggregate evidence and a dedicated market
page. The public API worked without login; this supersedes the earlier inferred
access blocker. The data is aggregate, not individual valuation coverage.

22 December validation update: [December rental holdout](RENTAL_HOLDOUT_2026-12-22.md)
evaluated the unchanged model on 24,475 eligible contracts excluded from earlier
training, calibration and testing. MAE was AED 12,928 versus AED 18,678 for the
baseline. This is a separate retrospective cohort, not a prospective live trial
or approval of every selected segment.

22 December: the [separate rental serving contract](RENTAL_API_2026-12-22.md)
and API monitoring are deployed with predictions disabled. 65 Python and 28
TypeScript tests passed; live endpoint checks passed. Independent model
validation and user/device test results are still required.

21 December rental research update: [the larger rental registry experiment](RENTAL_REGISTRY_2026-12-21.md)
acquired 2,838,966 licensed free contract rows and evaluated 470,288 eligible
test observations. MAE improved 31.75% against its baseline. This replaces the
500-row sample as the strongest rental research evidence, but does not approve
public valuations. The research page now includes the larger study; deployment
evidence is recorded in the rental registry release note.

Latest update: [21 December release evidence](RELEASE_2026-12-21.md) records the
Abu Dhabi benchmark addition, official export audit, API readiness fixes, 70
passing tests and current evidence limitations. Historical entries below describe
their original releases and should not be read as current test counts.

Latest implementation, 19 December: the new challenger improves historical MAE by 5.86% but needs fresh forward evaluation and serving-contract review. Added 298 Dubai rental benchmark segments with validated six-hour request-triggered refresh, a weekly forward-monitor workflow, a public challenger audit, and mobile keyboard-navigation improvements. Verification now includes 21 TypeScript tests, 12 Python tests and a 42-page production build. The browser research model remains the earlier model; public valuations stay disabled. See [FLAGSHIP_ACCEPTANCE.md](FLAGSHIP_ACCEPTANCE.md) for the four requested requirements and remaining blockers. Earlier release history follows below.

Update 19 December 2026: Vercel Hobby and Neon Free verified. Added a pinned, checksum-verified free DLD-derived snapshot (1,397,311 rows), apartment research benchmark (511,739 filtered rows), browser-side inference with Python parity checks, and 47 months of Dubai filtered sales aggregates. See RESEARCH.md and FREE_OPERATION.md. This remains a research platform: overall model MAE did not beat the baseline, so current valuations stay disabled.

https://uae-property-atlas.vercel.app

Production Next.js deployment verified with HTTP checks for ten application routes, directory filtering, a valid-but-unsupported valuation request, invalid input rejection and unknown-community 404 behaviour. Market API checks confirm the RAK report total and an empty result for unsupported emirates. Source deployments contain an explicit allowlist of application files; raw data, notebooks, original models, environment files and private research artifacts are excluded.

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
- PostgreSQL/PostGIS production and validation branches, seeded catalogue/source register, read-only runtime role and automatic versioned-data fallback. The production application is connected using an encrypted server-side credential after explicit user authorization. A database-required deployed smoke test passed.
- Official RAK sales-activity dashboard with nine monthly observations, date filtering, source attribution and accessible tables. This is not a property price index.
- Docker configuration, dependency lockfiles and GitHub CI configuration.
- Original notebook, data and model files preserved. Original Streamlit source archived in legacy/; app.py now displays research rather than unsafe valuations.

## Verification completed

- TypeScript checking passed.
- 18 TypeScript domain and portable-model tests passed.
- 10 Python pipeline/API/transaction-feature tests passed.
- Next.js production build passed, generating 40 static pages including framework pages.
- Local and deployed HTTP smoke tests passed.
- GitHub Actions web and API jobs passed for implementation commit 5f6b8fd (run 50326497907).
- npm install reported zero dependency vulnerabilities at installation time.
- Historical experiment executed on the real existing dataset; metrics recorded in reports/research_evaluation.json and .md.

## Verification limitations

- Native Brave checks passed for desktop rendering, saving and opening a shortlist, executing browser-side research inference, and opening/closing compact navigation with a narrow viewport. The narrow research form and metric layout were visually inspected. This is not full device-farm, screen-reader or user-acceptance certification.
- Docker builds were not executed: the local Docker daemon was not running.
- CI passed for the implementation commit; subsequent documentation-only commits may have separate runs.

## Remaining external dependencies and product work

This is a functional beta, not the complete proposed flagship.

1. Dubai rental research, Abu Dhabi benchmarks, Ajman sales aggregates and RAK activity aggregates are connected. Obtain suitable licensed sales/rental evidence for Sharjah, Fujairah and Umm Al Quwain. Historical housing counts do not substitute for those datasets.
2. Resolve property identity, unit-size definitions and authorized enrichment. Some official exports may lack bathrooms or stable unit IDs. Do not fabricate them; either join authorized sources or revise and re-evaluate the feature contract.
3. Sales awaits a verified future cohort and serving-contract review. Rental research beats its baseline and has a separate December retrospective holdout, but identity, input semantics, source availability and independent segment validation remain unresolved. Do not lower thresholds or cherry-pick test segments to claim completion.
4. Historical activity forecasting research now compares four methods on 47 real monthly observations. Adjusted house-price indices and approved future forecasts remain undelivered; the activity backtest is not a substitute for either.
5. Add scheduled property-level ingestion after obtaining an authorized source. The production warehouse is connected and seeded with geographic and aggregate report data, but contains no property-level observations or approved models.
6. Obtain appropriate routing and amenity data before adding traffic-aware commutes or quantitative school/amenity scores.
7. Daily public-repository health and weekly frozen-sales evaluation workflows are merged. Research inference is browser-side, with no paid endpoint. Outcome-based model monitoring awaits an approved model and future observed outcomes.
8. Conduct browser/mobile/accessibility and user acceptance testing. No interviews or real-user validation have been claimed.
9. A conversational assistant, learned recommendations, listing anomaly models and image analysis are not implemented. They are subsequent features, not hidden mock endpoints.

## Release decision

Publish the useful geographic and scenario tools, preserve the ML work as reproducible research, and keep financial predictions unavailable until evidence supports them. The app explains these boundaries on its public methodology page.
