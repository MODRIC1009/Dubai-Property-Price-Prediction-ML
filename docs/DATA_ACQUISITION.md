# Data acquisition register

| Source | Verified capability | Unresolved dependency | Next action |
| --- | --- | --- | --- |
| DLD Real Estate Data | Public page advertises sales, rents and project tables with CSV controls | CAPTCHA/download workflow, history, licence, exact schema and joins | Obtain permitted exports; inspect mappings and metadata |
| ADREC | Market reports/dashboard and API enquiry page | Approved API scope, granular fields, history, price and permissions | Account owner applies for the relevant data access |
| Ajman Data | Real estate registration asset listed | Sign-in/access request, target and granularity | Obtain access and inspect asset schema |
| Sharjah registration department | Official authority identified | No usable bulk property-price feed verified | Request authorized data or a licensed partner feed |
| RAK Municipality | Aggregate transaction reports | Unit-level targets and features not established | Use aggregate reporting only until licensed records exist |
| Fujairah Statistics Centre | Contextual housing/population resources | Property-level price/rent data | Obtain an appropriate authorized feed |
| Umm Al Quwain | Official government portal identified | Property-level training feed not verified | Obtain an appropriate authorized feed |

Official links are maintained in lib/atlas.ts and shown in the public methodology page. Source identification does not confer access or redistribution rights. The existing Bayut CSV has no source licence in this repository. Do not publish the original records or trained historical artifact as a licensed current valuation product.

The importer does not scrape private APIs or solve CAPTCHAs. No external correspondence is sent automatically. A user-supplied export must include its source and permitted use, and it must satisfy the canonical contract before training.
