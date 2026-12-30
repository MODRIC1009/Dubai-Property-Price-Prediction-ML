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

Type checking and 36 domain tests passed. New tests cover zero-shock parity, scenario monotonicity, cash purchases, independently checked break-even cash flow, bounds, impossible break-even and photo provenance coverage. Existing browser tests were extended for slider/export/reset and image-failure attribution behavior. All 15 initially selected source images loaded and were visually reviewed; the subsequently added Ajman Corniche image requires final live verification. Full CI and production results will be appended after release.
