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
