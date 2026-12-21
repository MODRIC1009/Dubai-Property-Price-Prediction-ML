# Rental serving contract and acceptance

This release adds the API adapter needed by the registry rental model. It does
not approve that model or enable public estimates. No paid service is required.

## Contract

`POST /v1/rental-valuation` accepts Dubai registered single-unit flat inputs:

```json
{
  "emirate": "dubai",
  "registeredArea": "Marsa Dubai",
  "project": "",
  "bedrooms": 2,
  "registeredAreaSqft": 1000,
  "contractType": "new"
}
```

The example illustrates syntax, not an approved area/project combination.
Marketing community names are not translated into cadastral names. Bathrooms,
other emirates, fractional bedrooms and untrained request fields are rejected.
Project/area combinations and sizes must be present in a reviewed serving
segment; unknown categories never silently fall back to an average.

The adapter uses `exp(log_rate + log(size))`, matching the training target
`log(annual_rent / square_feet)`. It does not reuse the generic sale model's
`expm1(total_log_price)` transformation. New/renewal status is explicit.

## Release requirements

- Serving is disabled by default, separately from the existing valuation route.
- Existing licence, area-semantics, date, accuracy, sample and reviewer checks
  remain in force with the rental-specific feature list.
- An independent evaluation must be approved and historical source availability
  verified. The current retrospective study cannot establish this.
- The target and population must match the rental contract. The artifact must
  be checksum-verified and explicitly released; `research_only: true` is rejected
  by both readiness and inference.
- Segment approval and project membership must be independently reviewed.
- No current research artifact or model card is copied to production.

`GET /v1/rental-model-card` exposes availability and blockers; `/health` adds
`rental_valuation_available`. Daily health checks verify these agree and that the
state matches `ATLAS_EXPECT_RENTAL_MODEL` (currently `unavailable`).

## Verification

65 Python tests and 28 TypeScript tests passed. New tests cover inverse
transformation, interval arithmetic, unsupported/incorrectly paired geography,
out-of-range size, missing independent evidence, research-only artifacts, invalid
calibration, strict request validation, disabled routes and rental monitor alerts.

## External acceptance record

The user agreed to arrange a phone check and a second-person test. Results have
not yet been received; neither is recorded as passed. Test tasks: filter a
community, save two properties/communities and compare them, run a finance
scenario, inspect rental/research evidence, and operate the navigation. Report
device, browser, task results, any errors, and screen-reader results if tested.
No tester's identity or private financial information is needed.

## Additional emirate data

Ajman's official portal lists Real Estate Units Sales as CC BY 4.0:
https://data.ajman.ae/explore/dataset/real-estate-units-sales/
and its terms permit reuse with credit:
https://data.ajman.ae/terms/terms-and-conditions/
During this review the current dataset/API pages redirected to asset pages with
a sign-in/access-request notice. No restricted data was acquired, access request
submitted or Ajman valuation coverage claimed. Public search snippets alone are
not a verified training dataset. Broader-emirate coverage remains outstanding.
