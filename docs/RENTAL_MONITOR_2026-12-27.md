# Free frozen rental monitoring

The rental research model can now be evaluated in CI without uploading or loading
a pickle/joblib artifact. `data/models/rental-registry-frozen.json` contains only
the original linear coefficients, scaler values, category weights, conformal
radius and baseline rates. It contains no raw leases. It is research-only and
excluded from both application deployment allowlists.

`scripts/export_rental_monitor.py` verifies the trusted local artifact and segment
selection hashes before exporting. Parity was checked across all 2,535 fresh audit
rows for predictions, lower/upper intervals and baseline outputs. Maximum absolute
difference: AED 8.731149137020111e-10. Evidence is in
`reports/rental_portable_parity.json`. The portable JSON SHA-256 is
`8a8e43cc35d6d0341d2711ba35d480ad684b2db8faacc99b6a671a2e897c7acf`.

## Operation

`.github/workflows/rental-monitor.yml` runs weekly on Tuesdays at 06:19 UTC,
on relevant main-branch changes, and on manual workflow dispatch. It uses a
standard public GitHub runner only, a five-minute job limit, one numerical thread,
read-only repository permissions and seven-day report retention. There is no paid
compute, API key, retraining or automatic production promotion.

The job checks the current and preceding calendar months, excluding months before
the freeze. Each download is limited to 20 MB compressed, 100 MB expanded and a
30-second request timeout. Schema, licence and dates are validated. A missing
month (404) is recorded as awaiting_source. Other acquisition/validation failures
fail the job and retain a report. Source revisions have new checksums; raw files
are not uploaded as workflow artifacts.

Only lease starts after 22 December 2026 are evaluated. Metrics retain the frozen
baseline comparison, 20% median percentage-error cap, 85-97% interval coverage
range and 100% relative-width cap. Overall or sufficiently sampled preselected
segment failures produce performance_alert and a failing job. Small segments are
retained as insufficient evidence, not discarded. Every result remains unapproved.

Successive runs overlap and may contain revised source records: they are not
independent experiments and should not be pooled as extra observations. Missing
registration timestamps and stable identities remain unresolved. This is research
monitoring, not production outcome monitoring or proof of point-in-time accuracy.
Workflow reports do not silently overwrite the versioned public research page.

## Verification

- All 108 Python tests passed locally, including independent formula calculation,
  unknown-category behavior, frozen integrity, bounds, dates and alert thresholds.
- A live local run on 27 December completed on the December source through the
  25th: 2,535 eligible leases, no overall threshold failure, zero individually
  sampled segments with 200 rows. Status: insufficient_segment_evidence.
- Research audit deployment `dpl_5K2MhRjovMcFwfn5eonyj6wb5Dht` is READY, and its
  updated page passed desktop and mobile browser/accessibility checks. PR #11
  merged as `f264a32ac2378b598c22668f5ceb2c2cb66ed9eb`; implementation CI run
  `51980190899` passed 99 Python, 28 TypeScript and 37 browser cases plus the build.

Run `python -m backend.rental_monitor` to reproduce. Inspect the retained
`rental-monitor-evidence` artifact for monthly metrics and every selected segment.

The first cloud run correctly rejected the selection-report byte hash: its
original Windows file used CRLF, while Git stored LF. Both represent the same
frozen document. Validation now pins the independently verified LF SHA-256
`7bd13fcd8a5760a04f2f66a01759d2747ffa927ede8e9538a63b7a46a412fe7f`
after normalizing only CRLF to LF. Any other byte change still fails. Reports
record both the actual input hash and canonical hash; model weights and thresholds
are unchanged. A regression test covers Windows/Linux line endings and mutation.

## Observed cloud acceptance

- PR #12 introduced monitoring; PR #13 corrected line-ending integrity.
- Final implementation: `9a66eee4311c28089a010ee83c152cfff30671cb`; merge: `b103bbdfab34b9db0cb29094a0267c590fc77577`.
- CI run `52099949518` passed, including 109 Python tests, 28 TypeScript tests, 37 browser cases and the production build.
- Cloud monitor run [52100246301](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/runs/52100246301) completed successfully and retained its report.
- The cloud job evaluated 2,535 leases through 25 December, reproduced MAE AED 12,082.63 versus baseline AED 16,609.20, and reported `insufficient_segment_evidence` with zero segments reaching 200 rows. This was an executed evaluation, not only a workflow configuration check.
- The public deployment passed 15 database-required smoke checks, API health and two research-page browser/accessibility checks on 27 December. Sales and rental serving remain unavailable as intended.
