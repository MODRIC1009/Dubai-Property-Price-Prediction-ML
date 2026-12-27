# Evidence guide — 28 December 2026

Added `/guide` to the public navigation. Users can enter a question, use an
example prompt, read relevant authored explanations, follow links to the
underlying product/research pages, or clear the current question. Exact community
names retrieve catalogue descriptions. Unknown questions receive an explicit
no-answer state. English topic retrieval and exact English/Arabic community
names are supported; general Arabic question understanding is not claimed.

Retrieval runs in the browser without a model download, API key, external AI
provider or network request containing the question. Questions are not saved in
browser storage. Responses are bounded to four authored cards; they do not
invent prices, forecasts, citations or market coverage. This closes a useful
guided-discovery feature, not the broader proposed generative assistant.

The implementation includes labelled input, live result announcements, keyboard
controls, wrapping on small screens and tests for unsupported questions, missing
coverage, disabled valuations, catalogue retrieval and clearing results.

## Fresh model evidence

On 28 December local time, both monitors succeeded with authorised network
access after the restricted sandbox blocked sockets. Rental source hash remained
`2e8fc4d9bdf3bef331a280610dd4343b41b292a9e77ad9da8bcde5b70a2c341c`:
59,654 source rows, 2,535 eligible post-freeze rows through 25 December, and zero
selected segments with 200 new rows. Sales still ended on 14 December at revision
`1d8e648348368bb4deef29c239db151243445a5c`. Neither monitor approved release.

## Validation

Production compilation and TypeScript passed (49 generated pages). Initial
sandboxed test launches failed at `uv_os_get_passwd` with ENOMEM before executing
tests; those attempts are not passing results. Final successful evidence follows.

Local unrestricted verification: 31 TypeScript/domain tests passed. Five focused
browser cases passed across desktop/mobile (guide axe scans, responsive layout,
question/abstention/reset journey, mobile navigation); the desktop drawer case
was correctly skipped. These are automated checks, not human acceptance.

## Released and verified

- [PR 14](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/pull/14)
  merged as `30e183e117c5a20d548e28729096deab6a43a227`.
- Implementation `1aff5e95c01435b828ec5512d93802a6862f8948` passed
  [CI run 52181943782](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/runs/52181943782):
  109 Python tests, 31 domain tests, 41 browser tests and production build.
  One desktop drawer case skipped as inapplicable.
- Production deployment `dpl_3uMakBmDxVoNrXirG2fS41crs5qE` reached READY and
  received the primary alias. [Live guide](https://uae-property-atlas.vercel.app/guide).
  Source upload contained 74 allowlisted application files, without raw research
  records, model binaries or environment files.
- Live desktop/mobile checks passed five applicable cases. Database-required
  smoke checks passed all 16 routes, filtering, source contracts, invalid input
  rejection, unavailable valuation and unknown-community 404 behaviour.
- Existing free deployment configuration was retained. API model-serving settings
  were not changed. Missing market feeds, model acceptance and human/device
  acceptance remain unresolved; this release does not claim flagship completion.
