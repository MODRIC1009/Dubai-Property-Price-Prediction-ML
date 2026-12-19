# Transaction research release

Source: Dubai Real Estate Data (dubairealestatedata.com), based on Dubai Land Department open data. Pinned Hugging Face revision `1d8e648348368bb4deef29c239db151243445a5c`; current licence is Dubai Open Data Licence, not the obsolete CC BY label seen in cached search results. See the pinned LICENSE.md for the terms. No government endorsement is claimed.

CSV SHA-256: `429460d17df7d29f07a88b8cf96f91ed84377fd8accb2cfa26918c6d6258f729`. Publisher manifest count and checksum were verified: 1,397,311 source records with unique transaction IDs. Raw files remain local and ignored by Git.

Population: Residential usage AND Unit type AND Flat subtype, 0–4 bedrooms, 20–1,000 m², AED 10,000–100m, January 2023–14 December 2026. Fixed engineering bounds are stated explicitly; no test-derived quantile trimming. Publisher whole-year PSF flags are not used to filter the model population. Retained rows: 511,739.

Training January 2023–June 2025: 300,797 rows. Candidate selection July–December 2025: 94,695. Ridge validation MAE AED 423,102 versus histogram boosting AED 441,607. Refit Ridge on both periods. Calibration January–June 2026: 66,393 rows. Test July–14 December 2026: 49,854 rows. Model parameters remain fixed after refit; calibration supplies the interval radius only.

Features: log registered sqft, bedrooms, elapsed years, registration type and smoothed historical log-price-per-sqft encodings for area and project. Encodings are fit on training rows only; training encodings leave out the row's own target. Inference never consumes the requested property's sale price. Missing/unknown projects fall back to the training global mean. The registered area is not a verified interior survey. Building condition, floor, view and bathrooms are absent.

Test results: MAE AED 339,095.95; baseline MAE AED 338,178.48; R² 0.7197; median APE 12.35%; within 20% error 67.77%; nominal 90% interval coverage 91.18%. Median interval width is 96.09% of prediction, which is substantial. A unit can appear in different periods because the snapshot has no stable verified unit identity; this is not property-disjoint evaluation.

Release decision: research sandbox only. Eleven area/registration segments pass candidate thresholds, but those are post-test diagnostics, not authorization to cherry-pick a public release. Overall MAE misses the baseline criterion. Further modeling needs new forward evaluation, not repeated tuning against this test set.

The portable artifact contains derived encodings and arithmetic parameters, not raw transactions or Python executable objects. Twenty test feature vectors verify TypeScript prediction parity against sklearn to 1e-10 in log-price. User inputs remain in the browser. No paid model endpoint is called.

Market series uses the same fixed price/area and residential-flat filters but does not require bedrooms, because aggregate activity does not need that feature. It covers 47 complete months through November 2026 (509,239 transactions), combines ready/off-plan and excludes partial December. It is a filtered snapshot sales total, not a comprehensive DLD total or price index.
