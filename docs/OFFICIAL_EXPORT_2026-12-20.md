# Official DLD export audit — 20 December 2026

The official portal export is now downloaded locally. CAPTCHA verification was
completed with the user's specific approval. No paid source or service was used.
Raw records remain excluded from Git and deployment.

Source: https://dubailand.gov.ae/en/open-data/real-estate-data/

The displayed query range was 15–20 December, but the downloaded file also
contains records from 14 December. Use row dates, never the selected UI dates,
to enforce the frozen model boundary.

The file has 2,756 records, 1,731 sales, and 1,588 sales strictly after 14 December.
There are 1,054 Unit/Flat candidates in that newer cohort. All 1,054 have blank
usage labels; 681 have area names that do not match the reference names even
after case normalization. Candidate counts are not accepted model observations.

The proposed transaction-number rearrangement has zero matches against the
frozen snapshot. This does not establish that the rearrangement is correct or
incorrect: a verified overlapping sample or documented identity contract is
needed. The official export also uses marketing area labels in places where the
training source uses cadastral names. Do not replace unknown names with guesses.

The [portal terms](https://dubailand.gov.ae/en/terms-conditions/) restrict general
website materials to personal noncommercial use. An applicable dataset-specific
open-data permission must be established before redistributing this direct export
or incorporating it into the public product. The separate mirror's licence must
not silently be assigned to this download.

Reproduce the audit:

```powershell
.venv\Scripts\python.exe -m backend.official_export data/imports/official/transactions-2026-12-20.csv
.venv\Scripts\python.exe -m pytest backend/tests/test_official_export.py -q
```

Evidence: `reports/official_export_audit.json`, including source SHA-256 and counts.
No model was fitted, evaluated, tuned or promoted using this export. A residential
filter is prepared in the portal; its renewed CAPTCHA approval is pending.
Next requirements are verified usage, identity and area mappings, dataset terms,
then frozen-model forward evaluation and segment review.

## Residential-filter retry, 21 December

The verification and download were completed with the Residential selector
visibly selected and the same 15–20 December date range. The resulting file,
`data/imports/official/transactions-2026-12-21.csv`, is byte-for-byte identical
to the unfiltered export: 2,756 rows, all with blank `USAGE_EN`, SHA-256
`6bf328336a0b6dd1d8dae41c8464fd326d0d3b2806d6442204924482364c04c1`.
The UI filter therefore does not establish residential scope for these exported
records. CAPTCHA access is no longer the immediate blocker; verified source
semantics, identity/area mapping and reuse permission remain unresolved.
