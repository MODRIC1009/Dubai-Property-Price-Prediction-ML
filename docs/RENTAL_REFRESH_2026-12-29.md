# Frozen rental evaluation refresh — 29 December 2026

The free publisher supplied a newer December snapshot through 28 December.
This is a cumulative refresh of the same post-freeze cohort, not an independent
second experiment. The prior evaluation remains available in Git history and
the earlier content-addressed raw archive remains local.

- Source: 63,624 rows, 388,860 compressed bytes.
- SHA-256: `ea566b3246087c33aa4c5382bbc5ce32de1a0b0e73a1dd350e6818cd580a186b`.
- Acquisition: 28 December 21:30 UTC (29 December in Asia/Dubai).
- Eligible lease starts: 4,326, from 23–28 December, after the unchanged exclusive
  22 December boundary. Previously 2,535 observations through 25 December.
- Model MAE: AED 11,598.24; frozen baseline MAE: AED 16,097.76.
- Median absolute percentage error: 12.54%; observed 90% interval coverage: 89.46%.
- Preselected segments: 206; largest new segment: 105 rows; none reaches 200.
- Unknown area/project rows: 265, retained in overall evaluation.
- Pooled previously selected rows: 2,424; MAE AED 10,174.28 versus AED 16,812.99.
  Pooled performance does not approve individual segments.

The original checksum-verified model, baseline, calibration, segment selection,
and thresholds were unchanged. The portable monitor and original local model
agreed on every overall metric within absolute tolerance 1e-8 and relative
tolerance 1e-12 using the same source checksum and eligible count.

Sales monitoring still reports data through 14 December, awaiting a future
cohort. Rental serving remains disabled: stable identities, source/input semantics
and sufficient segment evidence remain unresolved. No paid service was added.

The public research summary was regenerated from the archived source using
`python -m backend.rental_forward --acquire` followed by
`python -m backend.rental_forward`. Full segment diagnostics stay in
`reports/rental_forward_evaluation.json`; raw lease records are not deployed.

## Published verification

- [PR 17](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/pull/17)
  merged as `621ac1163afc279ab7e42cc101852a547a040b53`.
- Implementation `821660b004a79e8e9415e9fd20c179a02d408e7b` passed
  [CI run 52390112828](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/runs/52390112828).
  Web evidence: 31 domain tests and 43 browser cases passed, one inapplicable
  desktop drawer case skipped. The backend job also passed.
- Production deployment `dpl_6vzLWr4gq2mDAKvu7d7dSYfYvorY` reached READY and
  received the primary alias. The upload contained 76 allowlisted files.
- Live research HTML confirms 4,326 observations and the 28 December endpoint.
  Desktop/mobile research accessibility checks both passed. All 17
  database-required production smoke routes and validation contracts passed.
- The two data-request emails remain unsent. No outbound contact permission or
  independent user/device acceptance is inferred from this release.
