# Browser acceptance and accessibility regression checks

The new Playwright suite checks 15 routes at desktop (1440px) and mobile (375px)
widths with Chromium and axe-core WCAG A/AA rules, including applicable 2.1/2.2
rules. It checks runtime errors and document overflow as well as accessibility.
It also exercises saving two communities, persistence after reload, comparison,
invalid calculator inputs and reset, keyboard skip navigation and mobile drawer
focus trapping/Escape restoration. The desktop drawer case is intentionally
skipped because the drawer does not exist at that width: 37 applicable cases.

Initial live-site checks exposed low-contrast text across shared styles, a small
source-link target and a chart without keyboard scrolling. Fixes use darker
foregrounds, a 24px minimum link height and a focusable labelled chart region.
The calculator test was corrected to distinguish application alerts from the
framework route announcer; the calculator already rejected invalid inputs.

Local browser checks also exposed research-page hydration failure when the
server used Indian number grouping and the browser used US grouping. All
previously implicit numeric locales in the affected client components now use
explicit en-AE formatting. The local test server uses en_IN and the browser en-US
to retain this regression check. Full axe results, including incomplete/manual
review items, are attached to the HTML report; failing tests retain screenshots
and traces. No axe rules or elements are excluded to suppress violations.

## Running

```text
npm ci
npx playwright install --with-deps chromium
npm run build
npm run test:browser
```

Set ATLAS_BROWSER_URL to a deployment URL to check production instead of starting
a local server. On this Windows workspace the downloaded browser lives under
`.local/pw-browsers`; set PLAYWRIGHT_BROWSERS_PATH to that directory.

CI runs the suite after the production build, with one worker, no retries, a
12-minute browser limit and 20-minute web-job limit. Evidence is retained seven
days. Dependencies are free open-source software; no paid browser service is used.

Automated checks do not certify accessibility or replace screen-reader, real
device or independent user acceptance. The requested phone/second-person results
are still pending. This release does not approve production ML valuations.

## Release evidence

- PR #10: https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/pull/10
- Implementation: `02c3f3417aed29c9e22a1ebac9657acb44f98045`; merge: `0ce911ab64cfbceefaee81774d16f47c5c208b61`.
- CI run `51977320063` passed: 37 browser cases, one expected desktop drawer skip, 28 TypeScript tests, 88 Python tests and 48 generated pages.
- HTML accessibility reports and failure evidence are retained by the browser-acceptance artifact for seven days.
- The Windows build passed; later local browser/report execution hit memory pressure, so full cloud CI is the complete regression evidence.
- Main-branch CI run `51977560464` also passed after merge.
- Vercel deployment `dpl_ApKXm8baXKuNMpUzeqh3gndySRKU` reached READY with the primary production domain assigned.
- Production Playwright run reported 37 passed and one expected skip in 2.0 minutes. Database-required smoke checks passed all 15 routes, input validation, catalogue filtering and unsupported-valuation handling.
