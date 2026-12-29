# Data acquisition register

Current instruction, 29 December: public-source research only. No request emails
or contact-form submissions. The [earlier drafts](DATA_CONTACTS_2026-12-28.md)
remain unsent and must not be treated as pending outreach approval.

Source investigation: [27 December independent source search](SOURCE_SEARCH_2026-12-27.md)
records official free routes, excluded sources, access failures and a Dubai
crosswalk candidate. No new market feed was approved or imported by that search.

| Source | Verified capability | Unresolved dependency | Next action |
| --- | --- | --- | --- |
| DLD Real Estate Data | Official transaction CSV acquired 20 December: 2,756 records through that date; see OFFICIAL_EXPORT_2026-12-20.md | Blank usage fields, marketing/cadastral area mapping, identity contract and direct-export terms | Verify the source contract before forward evaluation; raw export remains local |
| ADREC | Market reports/dashboard and API enquiry page | Approved API scope, granular fields, history, price and permissions | Use existing verified public benchmarks; inspect further public downloads only |
| Ajman Data | Public API acquired without login: 6,075 licensed quarterly unit-sales aggregate rows; see AJMAN_2026-12-22.md | Individual property targets, floor area and event identity absent | Publish the verified aggregate snapshot; do not treat it as unit-level valuation data |
| Sharjah registration department | Official authority identified | No usable bulk property-price feed verified | Inspect free public downloads and reuse terms; retain the separate dated public brief |
| RAK Municipality | Aggregate transaction reports | Unit-level targets and features not established | Use aggregate reporting only until licensed records exist |
| Fujairah Statistics Centre | Official 2025 construction-permit brief, plus contextual housing/population resources | Property-level price/rent data | Inspect free public downloads and reuse terms; do not send outreach |
| Umm Al Quwain | Official government portal identified | Property-level training feed not verified | Inspect free public downloads and reuse terms; do not send outreach |

Official links are maintained in lib/atlas.ts and shown in the public methodology page. Source identification does not confer access or redistribution rights. The existing Bayut CSV has no source licence in this repository. Do not publish the original records or trained historical artifact as a licensed current valuation product.

The importer does not scrape private APIs or solve CAPTCHAs. No external correspondence is sent automatically. A user-supplied export must include its source and permitted use, and it must satisfy the canonical contract before training.
