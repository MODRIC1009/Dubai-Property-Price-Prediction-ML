# Rental source revision audit ? 30 December 2026

`python -m backend.rental_revision --before OLD.json.gz --after NEW.json.gz --month 2026-12 --output report.json` compares two local, validated monthly source snapshots. It reports aggregate content differences only, preserving identical-row multiplicity and resolving dictionary codes before comparison. It tolerates row order changes and consistently represents missing numeric values. Output cannot overwrite an input file.

No stable property or contract identity is inferred. Changed content appears as an unlinked removal plus addition. Later lease-start dates do not prove when a record became publicly available. Source files remain local; no property rows are published by the comparison tool.

## Observed revision

Primary source: https://datadubai.ae/data/dld/m/r/2026-12.json.gz
Attribution: Data Dubai (datadubai.ae), from Dubai Land Department open data; CC BY 4.0, https://datadubai.ae/terms/.

- Previous SHA-256: `ea566b3246087c33aa4c5382bbc5ce32de1a0b0e73a1dd350e6818cd580a186b`.
- New SHA-256: `8773bfc5b52313026e548d2d4891795af8a725eb1bcaac46d2062931eb0cee5e`.
- 63,624 to 63,625 source rows; latest lease start moves from 28 to 29 December.
- 63,624 unchanged row occurrences, one addition, zero removals. The addition is after the prior latest lease day and passes the residential eligibility filter.
- Whole-month eligible counts are 32,183 and 32,184. These are NOT post-freeze holdout counts.
- New post-freeze cohort: 4,327 rows; unchanged frozen model MAE AED 11,606.89 versus baseline AED 16,103.21; interval coverage 89.44%.
- All 206 preselected segments retained; largest 105 rows; zero meet the required 200. Status remains insufficient_segment_evidence, releaseApproved=false.

Evidence: `reports/rental_revision_2026-12-30.json` and `reports/rental_monitor_2026-12-30.json`. The revised raw source is archived locally under its checksum. Existing frozen artifacts, selection, thresholds and published web snapshot remain unchanged; this is a dated research audit, not a new production valuation release.

## Verification

Five new regression tests verify dictionary/order invariance, duplicate multiplicity, unlinked changed content, missing values, later additions, and source/date validation. All 161 Python tests pass locally. No new dependencies, paid services or outreach. Full CI passed: https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/runs/52605769869. PR 21 merged as `2bc6172ca6dc42362cc78facdb2297dc95368020` (implementation `4ef3674bc151a9f4a95722e2b2b49e42457eb200`). No application runtime files changed, so no replacement web/API deployment is required.
