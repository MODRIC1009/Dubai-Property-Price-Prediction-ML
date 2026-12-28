# Zero-cost operation

Reverified 28 December 2026 through authenticated service tools: Vercel team
reports **Hobby** and Neon organisation org-nameless-queen-97106136 reports
**free**. No paid data, API subscription, custom domain, GPU service or paid
inference is required by this application. The [free-only scope audit](FREE_SCOPE_AUDIT_2026-12-28.md)
excludes paid implementation paths and separates them from unresolved evidence.

- Hosting: Vercel Hobby, for this personal non-commercial portfolio/research project. Keep the provided vercel.app address. Do not enable upgrades or paid add-ons. Usage caps may interrupt service; they do not provide unlimited availability. See https://vercel.com/docs/plans/hobby.
- Database: Neon Free, with a small catalogue and aggregates. The full transaction CSV stays local and is not uploaded into the free database. Keep scale-to-zero and low compute settings. See https://neon.com/docs/introduction/plans.
- Training: local CPU using the existing Python environment. No cloud GPU or paid model API.
- Research inference: model arithmetic in the visitor's browser. No inference billing, no input collection or external AI provider.
- Data: pinned, freely downloadable third-party DLD-derived snapshot with its current Dubai Open Data Licence and attribution. Source identity and limitations remain visible. Raw datasets are ignored by Git.
- Maps: Leaflet/OpenStreetMap with attribution. Do not bulk-download tiles or add offline tile scraping. The list remains available if tiles cannot load.
- Monitoring: a three-minute-limited daily HTTP smoke workflow for public GitHub repositories only. Schedules take effect after the workflow reaches the default branch. No paid uptime vendor. GitHub may delay or suspend inactive schedules; it is not an SLA.
- Saved lists: browser localStorage, avoiding authentication/email-provider fees.
- Frozen rental monitoring: a five-minute weekly public-runner job uses a 131 KB
  JSON model and at most two bounded monthly downloads. No retraining, paid
  inference or executable model artifact is required. See RENTAL_MONITOR_2026-12-27.md.

No zero-cost deployment can promise unlimited traffic or permanent free provider terms. If quotas are exhausted, wait for the reset or run the application locally; do not enable paid overages. Review plan names and terms before future releases or commercialization.

## Reproduce the free research

The new categorical challenger beats its historical baseline, but that period was previously inspected. It still needs fresh evaluation. Run `python -m backend.challenger` after acquiring the pinned source, then `python -m backend.monitor`. The weekly public-runner workflow retains evidence artifacts for seven days and never promotes a model.

The `/rentals` route refreshes a licensed public aggregate CSV on demand through a six-hour server cache. It validates licence, revision, schema, dates, sample counts and links, then falls back to an attributed snapshot on failure. There are no API keys or paid data dependencies. Details are in FLAGSHIP_ACCEPTANCE.md.

```
python scripts/acquire_free_data.py
python scripts/profile_free_data.py
python -m backend.train_transactions
python scripts/publish_research.py
npm run check
npm run build
```

The revision is pinned. Updating it requires reviewing the licence, dictionary, hashes and evaluation again. The acquisition script verifies the publisher's checksum. The source is https://huggingface.co/datasets/dubairealestatedata/dubai-real-estate-sales-transactions/tree/1d8e648348368bb4deef29c239db151243445a5c. Credit: Dubai Real Estate Data (dubairealestatedata.com), based on Dubai Land Department open data.

Research results must not be promoted to current valuations solely because a subset of test segments passed. Overall MAE did not beat the baseline, and selecting segments after inspecting the test set requires a fresh future evaluation before release.
