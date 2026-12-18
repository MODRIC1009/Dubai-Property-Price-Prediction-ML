# Historical research evaluation

This is a historical asking-price experiment, not a current valuation model. The unverified building-area field was excluded. All supported residential property types and emirates in the raw data were retained where other fields passed validation. Original listing redistribution rights remain unverified; artifacts and raw records are not deployed.

The evaluation uses chronological train/calibration/test windows and purges earlier overlapping address groups. Address is a conservative building proxy, not confirmed unit identity. Only 2,769 training observations survive the strict group holdout; this is deliberately a harder unseen-group task than the original experiment, and the scores are not directly comparable. No top-1% target trimming was applied.

- Input: 41,381 rows.
- Invalid: 1,297.
- Duplicate observations removed: 6,826.
- Retained: 33,258.
- Train: 2,769; calibration: 1,525; test: 7,289.
- MAE: AED 1,705,922; local/global-median baseline MAE: AED 2,034,069.
- Median absolute percentage error: 29.20%.
- R-squared: 0.327.
- Nominal 90% interval observed coverage: 83.29%.
- Median interval width / central prediction: 166.63%.
- Within 20% of asking price: 36.52%.

Result: NOT APPROVED. Data is stale, rights and area are unverified, median error exceeds the provisional threshold, interval coverage is low, and intervals are too wide. No claim of improved present-day UAE valuation accuracy is made.

See research_evaluation.json for exact metrics and windows. Full model and conformal calibration artifacts remain in ignored artifacts/research/.
