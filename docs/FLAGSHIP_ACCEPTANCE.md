# Flagship acceptance evidence — 19 December 2026

The four requested workstreams are acceptance requirements, not labels to mark complete because code exists. This release remains a public research beta. No paid service, API, dataset or upgrade was added.

Latest local rental evidence: [RENTAL_REGISTRY_2026-12-21.md](RENTAL_REGISTRY_2026-12-21.md).
The free individual-contract acquisition blocker is resolved for Dubai research:
2,838,966 raw rows, 470,288 test observations, and MAE 31.75% below baseline.
The 500-row study below is historical. Public rental serving still requires
segment validation, verified input semantics and release integration. Other
emirates remain separate data requirements. See RELEASE_2026-12-21.md for the
deployed Abu Dhabi benchmark and monitoring improvements.

20 December update: see [DATA_READINESS_2026-12-20.md](DATA_READINESS_2026-12-20.md). Added the licensed rental feasibility experiment, stronger future-cohort validation and performance alerts, six measured contrast pairs, and 53 passing automated tests. The rental experiment fails release thresholds; the sales publisher still has no new future cohort. These results do not complete production ML acceptance.

| Workstream | Delivered | Still required for acceptance |
| --- | --- | --- |
| Production valuations | Frozen categorical gradient-boosting challenger; honest baseline comparison; calibration; reproducible training; checksum-verified local artifact; future-cohort evaluator | New outcomes beyond 2026-12-14, segment review, verified serving feature/area contract, production integration and approval |
| Rental and other-emirate evidence | 298 Dubai community/bedroom aggregate rental segments, minimum 30 rent contracts, source dates and CC BY attribution; all-seven-emirate directory and existing RAK aggregates | Individual rental training/evaluation records and licensed comparable evidence across the remaining emirates. Aggregate medians are not property predictions. Abu Dhabi CSV provider returns HTTP 403 |
| Refresh and monitoring | Server-side rental source refresh every six-hour cache interval on request, schema/licence/date/URL validation, versioned fallback; daily public health checks; weekly frozen-model forward evaluation workflow with seven-day report retention | Observe scheduled runs after merge; fresh outcomes are unavailable today. There is no automatic production model promotion |
| Interface and accessibility QA | Desktop/narrow browser checks, rental filtering, labelled tables and search status, mobile focus trap/Escape/return-focus, inactive-menu inert state, active-page semantics; automated domain/API tests | Real-device, screen-reader and external user acceptance testing; do not claim accessibility certification |

## Model evidence

- Training source is fixed to SHA-256 `429460d17df7d29f07a88b8cf96f91ed84377fd8accb2cfa26918c6d6258f729`.
- Candidate configuration selected using July–December 2025 validation, never 2026 test error.
- Refit uses data through December 2025; January–June 2026 is calibration; historical test is July–14 December 2026 (49,854 records).
- Challenger MAE: AED 318,348.27; segmented-median baseline MAE: AED 338,177.33 (5.86% reduction). Median APE: 11.13%; R²: 0.826; 90% interval coverage: 89.49%; median relative interval width: 83.75%.
- This test period was previously inspected. Improvement is research evidence, not a new untouched test or production approval.
- The source has no verified persistent property identity. Evaluation is temporal, not property-disjoint. Area is registered procedure area; not a surveyed interior-area guarantee.
- `python -m backend.monitor` checked the live source: its latest data is still 2026-12-14; status `awaiting_future_cohort`.

## Free operation

Existing Vercel Hobby and Neon Free remain unchanged. Public GitHub standard runners execute bounded workflows. No paid secrets or external inference service are needed. The rental refresh downloads only metadata, README and one aggregate CSV, each bounded at 2 MB with an 8-second request timeout. Failures preserve the shipped snapshot and expose degraded status.

The weekly model job has a 20-minute maximum, uses public data, reproduces the frozen experiment, and downloads a new sales CSV only if the publisher reports newer outcomes. It caps that file at 400 MB. Reports are artifacts, not silent edits to production. Raw records and model binaries are excluded from web deployment. Retention is seven days to limit storage.

## Verification commands

```text
npm run check
npm run build
python -m pytest backend/tests -q
node scripts/check-rental-source.mjs
python -m backend.challenger
python -m backend.monitor
node tests/smoke.mjs
```

The implementation has passed 21 TypeScript tests and 12 Python tests, production compilation and 12-page local and production HTTP smoke tests. Browser observations are in QA_2026-12-19.md; a passing build is not a substitute for user acceptance.

## Deployed release evidence

- Merged PR: https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/pull/2
- Implementation: `e8ba348cdc1e5acb042304b9cedd0421a89d8512`; merge: `244be8dcb3398506967485b55796a4353316fc80`.
- Main-branch CI passed: https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/runs/50492683211
- Web deployment `dpl_GmTDKN9jiopXxrqWe4G3WBsMy6Dw` and API deployment `dpl_7oa456aM1t8Jx4ByHXfU2skdNaVG` reached READY and have their production domains assigned.
- Production smoke test passed with `ATLAS_REQUIRE_DATABASE=true`. `/api/rentals` returned 298 segments, `storage=refreshed_source`, `degraded=false`, checked 2026-12-19 at 13:25 UTC. API health returned `status=ok`, `valuation_available=false`.
- First cloud monitor run passed: https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/runs/50492837540. It verified the publisher checksum, reproduced the historical metrics and uploaded both evidence artifacts. Result: `awaiting_future_cohort`, source through 2026-12-14, release approval false. Weekly scheduling is configured; this first run was manually dispatched to verify the complete workflow.
