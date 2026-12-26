# Verified public housing-policy data across seven emirates

Source: Ministry of Energy & Infrastructure, via the official Ajman Data catalogue.
Dataset: https://data.ajman.ae/explore/dataset/2020-2022-housing-support-decision-issued-by-emirate/
Metadata explicitly identifies the publisher and CC BY 4.0 licence. No account,
paid subscription or access request was used.

## Coverage and meaning

All seven emirates have one record for each of 2020, 2021 and 2022: **21 records**.
The metric is the number of housing-support decisions with `decision_type=loan`.
It is not a count of all mortgages, property sales, completed homes, or a money
amount. The dataset does not provide sale prices, rent prices or property features.
Its December 2026 processing timestamp does not change the observation years.

| Emirate | 2020 | 2021 | 2022 |
| --- | ---: | ---: | ---: |
| Abu Dhabi | 27 | 2 | 1 |
| Dubai | 235 | 108 | 16 |
| Sharjah | 346 | 0 | 373 |
| Ajman | 426 | 385 | 584 |
| Ras Al Khaimah | 554 | 361 | 1375 |
| Fujairah | 367 | 1 | 1042 |
| Umm Al Quwain | 87 | 9 | 238 |

Zero is an explicit source observation, not an imputed missing value. Changes
between years do not establish market-price or housing-demand trends.

## Implementation

- `/market/housing-support`: attributed table and a separate sales/rental coverage matrix.
- `/api/housing-support`: the versioned counts, scope flags and source checksums.
- `scripts/publish_housing_support.py --acquire`: bounded public downloads and validation.
- `lib/generated/housing-support.json`: published snapshot; raw files remain ignored locally.
- Ten tests cover complete seven-emirate coverage, explicit zero, missing/duplicate rows,
  unsupported years/types/geographies, fractional/negative/non-finite counts and licence changes.

The publisher rejects incomplete observations instead of filling gaps. It maps
only the documented source emirate spellings to directory IDs. Public API fields
include `priceData: false`, `propertyPredictions: false` and the historical-policy
category. Ajman's stale access-request label was corrected separately.

## Completion boundary

Verified historical public housing data now covers all seven emirates in this
feature. Connected property-market data still covers four at differing levels:
Dubai, Abu Dhabi, Ajman and RAK. Sharjah, Fujairah and UAQ do not gain sales/rental
valuation coverage from housing-support counts. No production model approval or
independent user-test result is created by this release.

## Production verification - 26 December 2026

- PR #9 merged; implementation `eea17b20535f130b27f908ce11add8cc67f92dd3`, merge `bb871fbcafc43220b860727d357adb7cee5523f9`.
- Implementation CI run `51934346728` passed: 88 Python tests, 28 TypeScript tests and a 48-page build. Main CI run `51934490122` also passed.
- Local full-suite verification encountered memory exhaustion; successful cloud CI supplies full-suite validation. Ten new housing tests passed locally.
- Deployment `dpl_hrGdXBdPmXo83DMKSfYhd96WQ2HD` reached READY with the production domain assigned.
- Production smoke checks passed for 15 pages with the database required, including housing snapshot assertions for seven emirates, 21 records and 6,537 decisions.
- API health passed at `2026-12-26T10:29:43.930Z`; both production models remain unavailable as intended.
- No paid plan, data source or inference provider was introduced. These checks are not independent user acceptance or real-device certification.
