# Separate December rental evaluation

The unchanged rental model was evaluated on a December source file excluded
from its January 2024–June 2025 training, July–December 2025 calibration and
January–November 2026 test sets. No model fitting, recalibration or threshold
tuning occurred. Segment selection was pinned to the preceding evaluation
report before calculating December errors.

Source: Data Dubai (datadubai.ae), from Dubai Land Department open data, CC BY 4.0.
Documented downloads: https://datadubai.ae/transactions/rent/

| Measure | Entire eligible December cohort | Previously selected segments, pooled |
| --- | ---: | ---: |
| Contracts | 24,475 | 14,142 |
| Model MAE | AED 12,928 | AED 10,403 |
| Training-only baseline MAE | AED 18,678 | AED 16,416 |
| Median absolute percentage error | 12.34% | 11.25% |
| Coverage of nominal 90% intervals | 88.73% | 92.21% |
| Median relative interval width | 66.01% | 66.01% |

The 48,144 raw rows cover lease starts from 1–21 December. Of the eligible
cohort, 1,778 rows contain a previously unseen area or project category; these
were retained in the overall evaluation, not removed to improve the result.
The previously selected set contains 206 area/bedroom/renewal segments.
Pooled performance is not approval of every individual segment.

## Reproduce

```text
python -m backend.rental_holdout --acquire
python -m backend.rental_holdout
python -m pytest backend/tests/test_rental_holdout.py -q
```

Source and model checksums are in `reports/rental_holdout_evaluation.json`.
The source file is local and ignored by Git; the existing acquisition command
will not overwrite it with a revised publisher snapshot. A future revision
requires a separately recorded experiment. Reproduction against the current
publisher bytes may therefore differ from the pinned snapshot.

## What this completes

This completes a separate-month test of the frozen rental model and the pooled
performance check of the prior segment selection. It adds four automated tests
for month separation, changed source bytes, future dates and insufficient data.

## What it cannot establish

The artifact was frozen after some December leases started. Lease start is not
registration/publication time, so this is not a prospective live trial. There
are no persistent property or contract identifiers for property-disjoint
evaluation. December is incomplete. The report does not approve any model or
extend coverage to another emirate. Independent user/device test results have
not been supplied. The original all-UAE production-valuation scope remains
unfulfilled; adding a successful research result does not change that scope.
