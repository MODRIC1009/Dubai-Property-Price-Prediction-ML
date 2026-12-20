import { pathToFileURL } from "node:url";
import fs from "node:fs/promises";

export async function checkApi(
  base,
  expected = "unavailable",
  fetcher = fetch,
) {
  if (!["available", "unavailable"].includes(expected))
    throw new Error("Invalid expected model state");
  async function json(path) {
    const r = await fetcher(new URL(path, base), {
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });
    if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`);
    return r.json();
  }
  const [health, card] = await Promise.all([
    json("/health"),
    json("/v1/model-card"),
  ]);
  if (health.status !== "ok" || typeof health.valuation_available !== "boolean")
    throw new Error("Invalid API health response");
  const state = health.valuation_available ? "available" : "unavailable";
  if (card.status !== state)
    throw new Error("Health and model-card availability disagree");
  if (state !== expected)
    throw new Error(`Expected ${expected} model, received ${state}`);
  if (
    state === "available" &&
    (!card.model_version || !card.data_through || !card.metrics)
  )
    throw new Error("Missing public model evidence");
  if (
    state === "unavailable" &&
    (!Array.isArray(card.release_blockers) || !card.release_blockers.length)
  )
    throw new Error("Missing unavailability explanation");
  return {
    status: "pass",
    service: "healthy",
    model: state,
    checkedAt: new Date().toISOString(),
  };
}

async function main() {
  let report;
  try {
    report = await checkApi(
      process.env.ATLAS_API_HEALTH_URL ||
        "https://uae-property-atlas-api.vercel.app",
      process.env.ATLAS_EXPECT_MODEL || "unavailable",
    );
  } catch (error) {
    report = {
      status: "fail",
      error: String(error.message),
      checkedAt: new Date().toISOString(),
    };
    process.exitCode = 1;
  }
  await fs.mkdir(".local", { recursive: true });
  await fs.writeFile(".local/api-health.json", JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
