# Free-only scope and dependency audit — 28 December 2026

User decision: drop any implementation that requires payment. No trial credits,
paid upgrades, payment-method activation or paid overages are authorised. A free
alternative must fit its licence and actual usage limits, not merely have a free
trial. This audit does not classify unavailable data as inherently paid.

## Verified current services

- Vercel team `team_wBE6FR9rquc6dZst0ZgyWiau`: authenticated team lookup returned
  billing plan `hobby`. Retain existing portfolio deployment and vercel.app URL.
- Neon organisation `org-nameless-queen-97106136`: authenticated organisation
  lookup returned plan `free`. No upgrade or additional service enabled.
- GitHub workflows use standard `ubuntu-latest` runners, read-only repository
  permissions and seven-day artifact retention. Main CI now has the same
  public-repository guard as monitoring, a ten-minute API-job limit, and
  cancellation of superseded validation runs. A private fork must run checks
  locally; the hosted jobs skip rather than consume private-repository allowance.
- Application/environment/dependency review found no required paid AI, GPU,
  premium map, subscription-data or transactional-email integration.

Sources checked: [Vercel Hobby](https://vercel.com/docs/plans/hobby),
[Neon plans and quota behaviour](https://neon.com/docs/introduction/plans),
[GitHub Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions).
These are current plan observations, not a guarantee that providers will always
offer these terms or unlimited service. No billing history or unrelated account
subscriptions were audited.

## Scope decisions

| Capability | Paid implementation dropped | Free implementation or honest status |
| --- | --- | --- |
| Public hosting/database | Pro/Launch/Scale upgrades, paid overages, uptime SLA | Existing Hobby/Free deployment; preserve fallback catalogue; tolerate limits or run locally. |
| Domain | Purchased domain and renewal | Existing vercel.app address. |
| Data acquisition | Subscription listing/registry feeds and paid API access | Reusable public datasets already connected; public internet sources only; outreach is prohibited by the 29 December user decision. No purchased feed is a completion dependency. |
| Question answering | Paid hosted LLMs and token-billed APIs | Deployed authored evidence guide with local retrieval and explicit no-answer state. A generative assistant is not delivered. |
| ML training/inference | Cloud GPU rentals and paid inference endpoints | Local CPU experiments, portable browser research inference and free bounded monitoring. Public valuations remain disabled pending evidence. |
| Maps/proximity | Premium routing, traffic and amenity-rating APIs | OpenStreetMap/Leaflet and straight-line matching already delivered. Traffic times and quantitative school scores are not delivered or inferred. |
| QA | Paid device farms and contracted audits | Existing automated browser/axe tests, available physical devices and voluntary user tests. No human assessment fabricated. |
| Accounts/notifications | Paid identity, email and SMS services | Browser-local shortlist already delivered. No cross-device account sync or notification service claimed. |
| Further modelling | Paid listing/photo corpora or enrichment | Learned recommendations, image analysis and anomaly detection need suitable free evidence before implementation; they are not inherently paid and are not marked complete. |

## Remaining requirements are not cured by removing paid options

1. Sharjah, Fujairah and Umm Al Quwain still lack verified reusable market
   datasets in Atlas. Historical all-emirate housing-policy counts do not replace
   market data. Searches found free official routes, not verified imports.
2. Model acceptance needs verified identities/input semantics and enough fresh
   observations per segment. Paying for a model API would not establish those
   facts. Current frozen monitors and unavailable serving state remain intact.
3. Actual phone, screen-reader and independent-person acceptance can be free.
   They remain unverified; browser emulation and axe scans do not substitute.

The cost audit and removal of paid implementation paths can be completed now.
The broader flagship acceptance cannot truthfully be declared complete solely
from this budget decision. No user approval to waive non-cost acceptance
requirements is inferred. See FLAGSHIP_ACCEPTANCE.md for those requirements and
EVIDENCE_GUIDE_2026-12-28.md for the latest deployed feature/test evidence.

## Quota policy

Never upgrade automatically or rotate accounts to evade quotas. If free hosting
is exhausted, wait for reset or run locally. If Neon compute/network is exhausted,
retain the shipped catalogue fallback; do not enable paid capacity. Source
failures retain labelled snapshots, and insufficient evidence keeps valuations
unavailable. The project does not promise commercial-scale capacity or an SLA.

## Verification and merge

The guarded public-repository workflow passed in
[CI run 52264147323](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/runs/52264147323).
[PR 15](https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/pull/15)
merged as `73724a89e59b97cc73267a73991d522694d9430c`. No application runtime
files changed, so no replacement deployment was required. No private repository
was created or billed to test the skip condition. The existing live release and
model gates remain unchanged.
