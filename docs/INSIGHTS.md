# Reproducing the Atlas experiments

[Interactive results](https://uae-property-atlas.vercel.app/insights) · [Aggregate metrics](../lib/generated/experiments.json) · [Source terms and methods](RESEARCH.md)

## Four models, two questions

| Model | Later sales MAE (AED) | Later sales in excluded areas MAE (AED) |
| --- | ---: | ---: |
| Segmented median | 338,178 | **687,977** |
| Ridge | 339,096 | 716,058 |
| Extra Trees | **318,471** | 728,124 |
| Histogram gradient boosting | 337,824 | 718,394 |

The first study fits on 395,492 transactions from January 2023 through December 2025 and tests 49,854 from July through 14 December 2026. The second removes every fifth area in the sorted training vocabulary, starting at index zero. It fits on 326,135 rows and evaluates 6,896 later transactions only from excluded areas. Encoding and median references are fitted separately within each training population. Unseen areas and projects use global fallbacks. Area boundaries can be adjacent. This deterministic split does not establish independence between nearby buildings.

The best historical model by mean absolute error changes with geography. The dates were inspected previously. This is a retrospective stress test. No candidate is promoted. The separate [frozen rental evaluation](RENTAL_REVISION_2026-12-30.md) uses later contract dates. Overlapping source revisions cannot be treated as independent new samples.

## Reproduction

Use the Python environment described in the [README](../README.md). Obtain the exact permitted snapshot using `python scripts/acquire_free_data.py`. Keep the raw CSV local. Run from the repository root.

```sh
python -m backend.insights
python -m pip install mlflow-skinny==3.19.0 sqlalchemy==2.1.10 alembic
python -m backend.track_insights
```

The first command validates the source digest and rebuilds the aggregate tables. The second installs optional tracking dependencies for research only. The last records eight runs in `artifacts/tracking/atlas.db` with the script, digest, sample sizes and errors. Repeated executions append runs. With the full MLflow package installed locally, use `mlflow ui --backend-store-uri sqlite:///artifacts/tracking/atlas.db --host 127.0.0.1` to explore them. No hosted tracking account is needed.

## Interpretation

- The Ridge explanation uses exact interventional linear SHAP. For each transformed input, multiply its coefficient by the difference from its training mean. Contributions add on the log-price scale. Exponentiating each gives a multiplicative factor. District and project encodings may be correlated.
- The heatmap reports median registered AED per square foot by cadastral area and calendar year across eligible sales. Cells with fewer than 30 records are suppressed. The final year is partial. A change in the mix of transactions can shift the median.
- Community groups use average-link agglomerative clustering on Jaccard distance between sets of tags and property types. The ordering of catalogue entries resolves ties.
- Portfolio cash flow sums first-year net operating income less debt service. Cash-on-cash return divides total flow by combined initial cash. The local PDF records the assumptions behind each position.
- Monitoring shows dated snapshots. Repeat the evaluation with fresh permitted data and review results before updating the published evidence. The dashboard has no write access to serving flags.
