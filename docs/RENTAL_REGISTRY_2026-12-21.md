# Free rental registry experiment

The documented monthly files at https://datadubai.ae/transactions/rent/ provide
individual Ejari rows. The page explicitly identifies the monthly downloads as
CC BY 4.0, and https://datadubai.ae/terms/ permits copying and adaptation with
attribution. Credit: **Data Dubai (datadubai.ae), from Dubai Land Department open
data**. This is a third-party mirror, not a government-operated service.

## Acquisition

Acquired 35 complete months, January 2024 through November 2026: **2,838,966 raw
rows**, **17,893,775 compressed bytes**. No paid API, account or subscription was
used. Raw files remain in ignored local storage under
`data/imports/datadubai-contracts/`; `acquisition.json` records URL, hash, byte
count, row count and retrieval time. The evaluation report also records every
file hash, so another download can be compared against this experiment.

```text
python -m backend.rental_registry --acquire
python -m backend.rental_registry
python -m pytest backend/tests/test_rental_registry.py -q
```

The importer checks the licence marker, exact column contract, month, row count,
dictionary indices, numeric values and calendar dates. Downloads are capped at
20 MB compressed and 100 MB expanded per month. Missing size is not imputed.
An evaluation verifies the checksums and requires all 35 declared months.

## Experiment declared before reading its results

- Population: residential, single-unit flats; zero to four bedrooms; 215–10,764
  square feet; AED 5,000–1,000,000 annual contract rent; duration 1–36 months.
- Training: January 2024–June 2025. Calibration: July–December 2025.
- Test: January–November 2026, selected chronologically using lease start.
- Fixed model: Ridge, alpha 10, predicting log annual rent per square foot using
  area, project, size, bedroom count and new/renewal status. No test-based tuning.
- Baseline: training-only median rent per square foot by area, bedrooms and
  new/renewal status, with a training-only global fallback.
- Intervals: absolute log-error calibration, nominal 90% coverage.

## Interpretation limits

Lease starts are **not registration timestamps**. This is a retrospective
chronological study, not proof of what information was available on a historical
prediction date. The files do not expose contract or property IDs. Equal rows
can represent separate contracts and are retained; property-disjoint testing
cannot be established. Published size is not independently verified as interior
unit area. Earlier months can be revised by the provider.

The larger corpus resolves the previous 500-row sample constraint for Dubai
rental research. It does not provide other-emirate coverage or automatically
approve production predictions. Results are recorded in
`reports/rental_registry_evaluation.json`; `releaseApproved` remains false.

## Measured result

1,475,783 rows met the declared eligibility rules: 741,684 training, 263,811
calibration and 470,288 test observations. Test MAE was **AED 12,931.27**, versus
**AED 18,946.21** for the baseline (31.75% lower). Median absolute percentage
error was **12.63%**, R-squared **0.736**, observed interval coverage **88.27%**,
and median interval width relative to the estimate **66.01%**. The fraction
within 20% of the recorded rent was **71.49%**.

These overall numerical results meet the existing provisional accuracy,
coverage, width and sample-size limits. Segment validation, source/serving
semantics and release review remain outstanding. This study has not been wired
to the production valuation API.

Seven importer tests passed; the full Python suite passed 51 tests. The existing
production application was not changed by this research addition.

Area/bedroom/new-versus-renewal diagnostics cover 1,094 segments. Of these, 417
have at least 200 test observations and 206 pass all provisional numerical
criteria. **Zero segments are approved for serving.** Selecting passing
segments after viewing this test is not independent confirmation of their
performance; a subsequent evaluation is still required.

The fitted research pipeline, calibration radius and training-only baseline are
saved locally in `artifacts/rental-registry/model.joblib`, excluded from Git and
deployment. Its SHA-256 is recorded in the evaluation report. The experiment
was rerun with unchanged parameters to save the artifact and segment diagnostics;
this is the same test cohort, not a second independent validation.

## Publication status

The research page now includes the larger evaluation, a labelled metrics table,
segment counts and source attribution. Only a compact evidence summary ships
to the browser; raw leases and model binaries remain excluded. Generate that
summary with `python scripts/publish_rental_registry.py`.

The earlier sales-download command was blocked by the approval-review usage
allowance. After the stated reset time, the same free download succeeded:
8,939 December records through 21 December. Its schema lacks transaction IDs,
so it does not establish identity against the frozen sales corpus. See
`reports/datadubai_sales_audit.json`. No credits or paid upgrades were purchased.
Public property valuations remain unavailable.

## Deployed release evidence

- PR 5 merged: https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/pull/5
- Implementation: `35da7b5be77ceaa8c0bf809fe1cfc3cdc565928f`; merge: `259790754b1c2f77b4b8787d44bd9f77f5614f3d`.
- Production web deployment: `dpl_4wBwgiUMd8i5q255bJSK84ZG1yBV`, READY with production domains assigned.
- Public research page: https://uae-property-atlas.vercel.app/research
- Local verification: 51 Python tests, 26 TypeScript tests, type checking and a 44-page production build passed.
- Main CI passed: https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/runs/50884985615
- Thirteen-page production smoke passed with the database required. Invalid input returned 400, missing community returned 404, and unsupported valuations returned unavailable without an estimate.
- Live research HTML contained the new study, 470,288 test contracts, the non-approval notice and the detailed report link.
- API monitor passed at 2026-12-21 19:52 UTC: service healthy, model unavailable. No API redeployment or paid infrastructure change was needed.

This completes publication of this research update. It does not complete the
remaining production valuation, wider-emirate data and independent user/device
acceptance requirements in `FLAGSHIP_ACCEPTANCE.md`.
