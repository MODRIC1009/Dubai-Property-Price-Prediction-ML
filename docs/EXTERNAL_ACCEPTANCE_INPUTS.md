# Evidence needed to close the remaining acceptance requirements

**29 December instruction:** no request emails or outreach forms may be sent.
Use free public sources only. The request text below is historical reference for
the data fields needed, not an authorised action or a pending approval request.
The two Gmail drafts remain unsent and are cancelled as an outreach task.

No request below has been sent, and no test result is implied. All requests are
for free access only. Existing historical housing-policy data covers all seven
emirates; it cannot substitute for the missing market data or model evidence.

The [27 December independent search](SOURCE_SEARCH_2026-12-27.md) identifies
verified source routes and distinguishes candidates from acquired datasets.
Sharjah's official statistical-data service lists no fee; a response and suitable
reuse terms are still needed. No correspondence has been sent.

## Ready-to-use data request

Recipients by remit: Sharjah Real Estate Registration Department; Fujairah
Statistics Centre or the relevant municipal property authority; Umm Al Quwain
municipality/property authority. Use each authority's verified official contact
channel. No recipient email address is assumed here.

Subject: Free public real-estate data for an attributed UAE research project

I maintain UAE Property Atlas, a free public portfolio and research project:
https://uae-property-atlas.vercel.app. I am seeking existing openly licensed data
for your emirate. Please do not provision a paid subscription or incur charges.

For public market reporting, a dated CSV/JSON/XLSX of district-level sale or rental
counts and values would be useful, with the metric definitions, observation
period, publication date, update cadence and distinctions between registered
transactions, asking prices and administrative procedures.

For separate ML evaluation, we would need anonymous transaction/contract IDs,
opaque stable property IDs, event and registration/publication timestamps,
registered sale amount or annual contractual rent, registered floor area with
unit and measurement definition, property type, bedrooms, district/project IDs,
new-versus-renewal or ready-versus-off-plan flags, and revision history where
available. No owner/tenant names, phone numbers, identity documents or precise
private addresses are requested.

Please identify the licence or written permission covering machine-learning
research, publication of attributed aggregates and derived model results, and
any limits on redistribution of source records. A data dictionary or existing
public download link is preferable. Missing fields will be reported as missing,
not invented. If no suitable free dataset is available, please simply confirm.

## Publisher clarification for existing Dubai rental data

The current source labels size as sqft and dates as lease starts. Clarification
is still needed about the registered-area measurement, any transformation from
the original DLD area field, availability of stable anonymous property/contract
identifiers, registration timestamps, publication lags and historical revisions.
These facts must be established before point-in-time or property-disjoint
performance can be claimed. A publisher response is evidence to review, not
automatic model approval.

## Phone and independent-user test record

Each actual tester should record their own results. Use a non-identifying tester
label. Two reports are needed: the user's real phone and an independent person.
Do not fill these fields from browser emulation or the automated CI tests.

- Tester label and whether independent:
- Date, device model, OS and browser/version:
- Filter communities to one emirate and find a named community: pass/fail + issue.
- Save two communities, reload and open the shortlist: pass/fail + issue.
- Compare saved communities: pass/fail + issue.
- Change a calculator input, try an invalid value, then reset: pass/fail + issue.
- Find the rental audit and explain whether it is an approved valuation: result.
- Open and close mobile navigation; check clipped text or unwanted page scrolling:
- If actually tested, screen reader and keyboard used, pages/tasks and findings:
- Blocking issues and reproduction steps:

Mark untested items explicitly. Screen-reader validation still needs an actual
assistive-technology assessment; automated axe scans do not certify it. Reported
issues must be fixed and retested before the corresponding requirement closes.

## Model evidence that must accumulate

The new weekly rental workflow will collect research evidence as sources publish
new observations. On the latest audited cohort, zero of 206 preselected segments
reached 200 new observations. The sales source still ended on 14 December 2026
at the last recorded check. Waiting for source publication cannot be replaced by
synthetic rows, retuning on the holdout, lowering thresholds or treating pooled
performance as individual-segment approval.
