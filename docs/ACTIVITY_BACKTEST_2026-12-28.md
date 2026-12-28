# Historical activity forecasting — 28 December 2026

The time-series backlog now has a free, reproducible historical study at
`/research/activity`, linked from the research lab. It uses existing licensed
monthly Dubai apartment sales-value aggregates; no new provider is required.

47 complete source months span January 2023–November 2026. Each of the last
twelve months (December 2025–November 2026) is predicted from its preceding
history. The initial history is 35 months. Fixed candidates are last month,
same month last year, three-month mean and twelve-month ordinary least-squares
trend with a zero floor. There is no tuning, selected production winner,
post-source-period forecast or unsupported confidence interval.

| Method | MAE (AED million) | RMSE (AED million) | WAPE |
| --- | ---: | ---: | ---: |
| Last month baseline | 2589.98 | 3616.48 | 13.61% |
| Same month last year | 9996.30 | 11328.59 | 52.54% |
| Three-month mean | 2719.42 | 3732.62 | 14.29% |
| Twelve-month trend | 4157.83 | 5135.84 | 21.85% |

The simplest baseline wins this comparison. All monthly observations and
predictions are published in accessible tables. This does not establish future
performance: the snapshot was already inspected, original release dates and
revisions are absent, and the evaluation has only twelve months. Aggregate sales
value responds to volume and property mix, so this is not a house-price index.

Reproduce with `python -m backend.activity_backtest`. The standard-library-only
module validates the monthly contract and records a canonical source checksum.
Reports are `reports/activity_backtest.json` and
`lib/generated/activity-backtest.json`. Tests cover exact constant/linear cases,
future-outcome exclusion, invalid values, missing/duplicate months and published
report reproduction. Ten focused Python tests passed before integration.

Fresh source monitors on 28 December 09:50 UTC still found rental data through
25 December with zero selected segments reaching 200 new observations, and sales
through 14 December. No release gates changed. Missing emirate data and real-user
acceptance remain unresolved. This implements a research portion of the backlog,
not full flagship acceptance.

## Release evidence

- Implementation: `aab43ae7fd1b976686d4677978ab9aa188bd3ac3`.
- [PR 16](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/pull/16)
  merged as `ca7e29f9e40aeb21b26a68e3149380c1e66d1a0c`.
- [CI run 52270707796](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/runs/52270707796)
  succeeded: 119 Python tests, 31 domain tests, 43 browser cases, one inapplicable
  desktop drawer skip, and a 50-page production build.
- Vercel deployment `dpl_B5kaVXhQQ2U4fXhVxmRH1fok1h1K` reached READY and
  received the primary production alias. The source allowlist contained 76 files.
- Live research and activity pages passed four desktop/mobile accessibility,
  layout and runtime-error checks. All 17 database-required production smoke
  routes and data/validation contracts passed.
- No paid service, new data subscription or model-serving activation was added.
  This release completes the retrospective time-series study only; it does not
  certify missing market datasets or actual human acceptance.
