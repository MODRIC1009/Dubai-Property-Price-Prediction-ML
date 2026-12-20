# Data and release readiness — 20 December 2026

## Work completed

The forward evaluator now rejects malformed/future dates, publisher-date inconsistencies, conflicting contract IDs, fractional bedrooms and missing geography. Previously seen transaction IDs are excluded even if their reported dates change. Known IDs come from the frozen acquisition, not from the new cohort. Segment diagnostics remain unapproved. Overall performance or unseen-category drift failures produce a failed workflow with an uploaded report; they cannot enable serving.

Added a reproducible rental experiment from an explicitly free CC BY 4.0 dataset. The publisher's paid full feed was not acquired. Annualized contractual rent is derived from monthly rent, with a consistency check against contract amount and duration. It is not treated as an asking rent or official annual-rent valuation.

22 TypeScript tests and 31 Python tests passed. Six specified small-text foreground/background pairs meet 4.5:1 calculated contrast. Stacked research notices no longer inherit the icon-and-paragraph flex layout. These checks are not a complete accessibility certification.

## Rental sample evidence

Source: [Happy Endpoint free rental sample](https://huggingface.co/datasets/happyendpoint/dubai-rental-contracts-2021-2026), revision `2fb61a0f5559c5d85061f0494e56bad9c4813d45`. Attribution: Happy Endpoint — Free Dubai Rental Contracts Dataset (500 Contracts, 2021–2026). Licence: CC BY 4.0. Acquisition records are saved locally with checksums; raw rows are excluded from deployment.

- Input: 500 contracts; eligible residential records: 302.
- Training through 2024: 208; 2025 calibration: 47; 2026 test: 47.
- MAE: AED 18,586.14 versus baseline AED 16,873.32.
- Median APE: 19.01%; interval coverage: 93.62%; median relative width: 140.02%.
- Failed release criteria: baseline improvement, minimum test size of 200, and maximum relative interval width of 100%.

Reproduce with `python scripts/acquire_rental_sample.py` followed by `python -m backend.train_rental_sample`. Results are in `reports/rental_feasibility.json`; no rental model is enabled for public inference.

## Source checks and concrete dependencies

1. The pinned sales publisher was checked again on 20 December. Latest revision and data-through date remain unchanged: 2026-12-14. The monitor correctly reports `awaiting_future_cohort`.
2. [DLD's official portal](https://dubailand.gov.ae/en/open-data/real-estate-data/) provides transaction and rent CSV controls with CAPTCHA verification. The browser displayed the form on 19 December, but no verification was completed. On 20 December, native browser accessibility capture failed twice after inventory recovery. No alternate endpoint or CAPTCHA bypass was used.
3. The `lemoninabag/Rentals` repository contains raw and predicted-value CSVs but no dataset card or licence file. Its rows were not downloaded or used for training.
4. [EstateIQ's Abu Dhabi exports](https://estateiq.ae/data) advertise free CC BY district and rental aggregates. Automated retrieval previously returned HTTP 403; imported figures remain unavailable. Asking-rent aggregates would not establish individual contract-rent model accuracy.
5. No suitable, licensed individual-property training feed is verified for the other emirates. Existing community coverage must not be described as price-model coverage.

## What is needed to unblock the ML release

- Permitted DLD sales exports containing previously unseen registrations after 2026-12-14, with transaction IDs, amount, registration type, area/project, bedroom count and explicitly identified size fields. A minimum of 200 eligible fresh observations is required for the overall numerical check; supported segments need their own review.
- A substantially larger permitted rental export, with registration date, annual amount, property size, room count, usage, property type and number of units. Multi-property contracts must not be treated as individual homes. Training, calibration and future testing must remain separate.
- Source-specific documentation and comparable data for any additional emirate where predictions will be advertised.
- Actual device, screen-reader and user-acceptance observations. Automated checks cannot stand in for real-user sign-off.

All current services remain on the existing free configuration. No paid data, paid testing platform, CAPTCHA service or upgrade was added. These are evidence and access dependencies, not requirements that can be removed by changing a completion label.
