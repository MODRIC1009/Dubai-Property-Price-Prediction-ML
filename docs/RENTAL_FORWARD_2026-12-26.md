# Post-freeze rental lease-start evaluation

The unchanged rental model now has an additional temporal audit on 2,535 eligible
contracts beginning 23-25 December 2026. Boundary: strictly after 22 December,
when the preceding rental holdout implementation was committed as
`5bf1a2decb389db385582cff516ac10126d9c38c`. No fitting, recalibration or new segment
selection uses this cohort. This closes acquisition and evaluation of a later
rental cohort, not production release acceptance.

## Source and immutable inputs

- Data: https://datadubai.ae/data/dld/m/r/2026-12.json.gz
- Licence: CC BY 4.0, confirmed by the payload and https://datadubai.ae/terms/.
- Attribution: Data Dubai (datadubai.ae), from Dubai Land Department open data.
- Retrieved: 26 December 2026. Month snapshot: 59,654 rows, 363,752 compressed bytes.
- Source SHA-256: `2e8fc4d9bdf3bef331a280610dd4343b41b292a9e77ad9da8bcde5b70a2c341c`.
- Artifact SHA-256: `bdaa21abcfb79ed40743a33bb766d6aace19d6b67e24ce343f17b906c58d7d2c`.
- Segment selection report SHA-256: `00aace4f5785053b5678d50ae8cb942451c2fb129232110c1a353c02151058c1`.

The original December 1-21 holdout is preserved. New source snapshots are stored
under their content hashes in an ignored directory. Raw leases and the model
artifact are not deployed or committed.

## Results

| Measure | Overall | Previously selected segments pooled |
| --- | ---: | ---: |
| Eligible contracts | 2,535 | 1,411 |
| Model MAE, AED | 12,082.63 | 10,624.23 |
| Frozen baseline MAE, AED | 16,609.20 | 17,488.59 |
| Median absolute percentage error | 13.13% | 11.97% |
| 90% interval coverage | 89.15% | 90.64% |

All 206 previously selected segments remain in the diagnostic report, including
those with zero observations. **None reaches 200 new observations.** No segment
is approved. Overall evaluation includes 150 rows with an unfamiliar area or
project; these do not establish serving coverage. Pooling cannot substitute for
individual segment evidence.

The publisher identifies dates as lease starts, not registration dates. Stable
contract/property IDs are absent. Consequently this is not point-in-time or
property-disjoint validation, nor a seasonal robustness study. Public inference
remains disabled. The sales source was separately checked on 26 December and
still ends on 14 December: its frozen monitor remains awaiting_future_cohort.

## Reproduce

```text
python -m backend.rental_forward --acquire
python -m backend.rental_forward
python -m pytest backend/tests/test_rental_forward.py backend/tests/test_rental_registry.py backend/tests/test_rental_holdout.py -q
```

The acquisition command creates a separate content-addressed archive; the scoring
command verifies both model and selection hashes before loading the trusted local
artifact. If memory is constrained, set OPENBLAS_NUM_THREADS=1 and OMP_NUM_THREADS=1.
The importer now decompresses in bounded chunks instead of reserving a 100 MB
read buffer for even a tiny payload. The existing expansion limit is unchanged
and tested. Initial focused verification: 22 tests passed.

Public summary: `/research`, generated from `lib/generated/rental-forward.json`.
Full metrics and all segment counts: `reports/rental_forward_evaluation.json`.
