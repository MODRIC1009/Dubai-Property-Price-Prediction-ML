# Community images and investment stress analysis

## Delivered changes

- Shared community imagery for directory/home/shortlist/matching cards and community hero sections. All 26 communities have a visual and per-image source, creator and licence. Fifteen use photographs of the local area or its landmarks; Al Marjan uses an explicitly labelled aerial illustration; ten use explicitly labelled regional context. Exact photos for those ten have not been verified and are not claimed.
- Wikimedia Commons metadata is stored as a curated typed JSON catalogue. Only CC BY, CC BY-SA, CC0 and public-domain images were selected. Images remain under their stated licences, independently of the app. CSS fits images to their containers; credit links provide the original image and licence. Thumbnail URLs come from the official imageinfo API. No scraped property-listing images or paid stock subscriptions.
- Cards lazy-load images; hero images load eagerly. The UI preserves source/credit access if an image fails. Wikimedia receives normal image-request metadata; referrer is suppressed. Images are historic context, not evidence of a property's current condition or availability.
- Client-only investment stress controls adjust annual rent, mortgage interest and vacancy. Shows actual bounded inputs, first-year cash flow, delta from base and break-even annual rent. A 3x3 sensitivity table and CSV export compare rent +/-10% and interest +/-1 percentage point at base vacancy.
- Rate changes are hypothetical constant rates from origination, not simulations of existing variable-rate loans. Break-even excludes acquisition costs, tax and return on capital. No probability, forecast, affordability or lending approval is inferred.

## Budget and source limitations

No new dependency, paid API, hosted AI, account, database table or background job is required. Calculation occurs locally. Wikimedia is an external free image host, not an uptime guarantee. Search could not verify exact images for ten communities; regional photos are visibly identified. The earlier tool approval quota failure recovered through the normal approval process after its reset; no upgrade or bypass was used.

## Verification

Type checking and 36 domain tests passed. New tests cover zero-shock parity, scenario monotonicity, cash purchases, independently checked break-even cash flow, bounds, impossible break-even and photo provenance coverage. Existing browser tests were extended for slider/export/reset and image-failure attribution behavior. All 15 initially selected source images loaded and were visually reviewed. The added Ajman Corniche photo and the lazy-loaded Dubai Marina card were then checked on production. A minor separator typo found during final visual review is corrected in the follow-up.

- PR 24 merged as `cc0b14e53daf4ee6c6e7708ad639959ce020482d` (implementation `c008aeed8160ff196f2ce63c44df21aff29a97e9`).
- CI https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/runs/52738757303 passed: 36 domain tests, 53 browser checks (one inapplicable desktop drawer check skipped), backend checks and 52-page build.
- Deployment `dpl_Gy5gPzWjW16xY46hA4EQMrMCn4RX` reached READY with the primary public alias.
- All 19 production smoke routes passed with database required; eight live desktop/mobile tests passed for accessibility, stress controls, CSV export/reset and image-failure attribution.
- Vercel plan remains Hobby. No paid service, account, new production dependency or outreach was added.
- An additional screenshot command was temporarily blocked by automatic approval usage limits. After the stated reset, the same normal approval process succeeded; no upgrade or bypass occurred.
