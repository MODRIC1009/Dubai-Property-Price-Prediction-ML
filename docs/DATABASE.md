# Database operations

Neon project: `late-queen-21300187` (UAE Property Atlas), PostgreSQL 17, AWS US East. This region is not UAE data residency. No personal user data or raw property listings are stored in this project.

Production branch: `br-icy-shadow-awimmk6g`; validation branch: `br-late-cell-awc7rz7k`; database: `atlas`.

Production connectivity verified on 18 December 2026 through the public application's database-required smoke test. The runtime role can SELECT communities and cannot INSERT. The credential is configured as an encrypted production Vercel environment variable following explicit user approval.

Migrations 001 and 002 were applied to the validation branch first, seeded and checked, then applied to production. The research release seed contains 26 community records, eight source records and 56 aggregate market observations (nine RAK and 47 Dubai months). Unit-level observations and approved models remain empty; raw transactions stay local to respect free storage limits.

Run `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/database-seed.mjs` to generate reviewed seed SQL as a JSON array. Use the database owner's connection only for reviewed migrations. The public application uses `atlas_web_reader`, a SELECT-only role. Store its pooled connection URL in the server-only encrypted `DATABASE_URL` deployment variable, never in source or a NEXT_PUBLIC variable.

The deployed app uses versioned catalogue/report snapshots when DATABASE_URL is absent. On query failures it reports degraded fallback status. `/api/data-status` exposes connection status and counts, never credentials. `/api/market` reports its storage origin. Community detail guides are built from the versioned catalogue; the directory API reads PostgreSQL when connected.

Before updating a report, validate its scope, unit and dates against the linked source. Aggregate sales totals are not price indices and must not be used as property-level training labels. Source reuse approval defaults to false and cannot be inferred from public availability.

For production smoke checks set ATLAS_SMOKE_URL to the public domain and ATLAS_REQUIRE_DATABASE=true, then run `node tests/smoke.mjs`. This requires the production environment variable to have been configured and a new deployment completed.
