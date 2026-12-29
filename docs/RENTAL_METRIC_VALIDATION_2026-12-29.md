# Rental monitoring metric validation ? 29 December 2026

## Correctness fix

Rental threshold checks previously relied on comparisons without first validating metric types, finiteness and domains. A NaN error metric could evade its comparison, and JSON serialization could subsequently fail outside the report-writing error boundary. A prior on-disk report could then survive without a fresh validation-failure status.

The monitor now rejects missing, boolean, string, non-finite and negative required metrics, and coverage outside [0, 1], with a ValueError inside the existing validation boundary. That writes a fresh JSON-safe failure report, keeps releaseApproved false and exits nonzero. Valid numeric results and the frozen performance thresholds are unchanged.

Regression tests cover all five required metrics, NaN/infinities, invalid types, missing keys and invalid ranges. An orchestration test verifies that invalid evaluation replaces a stale success report with a non-approved failure report. Fixtures are synthetic software tests, not market evidence.

## Public source recheck

The free sales publisher metadata was checked directly: revision `1d8e648348368bb4deef29c239db151243445a5c`, coverage through 14 December 2026. No new sales holdout outcomes are available in that source. No large dataset was downloaded and no model promoted.

Further public search did not establish a reusable Umm Al Quwain market dataset. Oman records and company financial reports are not substitutes for emirate property transactions. No outreach or paid API was used. Acquisition-register next actions now consistently reflect the user's public-internet-only restriction.

## Verification

Focused rental monitor tests passed: 47. Full-suite and cloud release evidence follows after execution. This change affects scheduled research monitoring; it does not require an application or API deployment.
