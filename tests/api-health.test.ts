import { test } from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error The operational monitor is deliberately dependency-free JavaScript.
import { checkApi } from "../scripts/check-api-health.mjs";

const replies =
  (available: boolean, status = available ? "available" : "unavailable") =>
  async (url: URL) => ({
    ok: true,
    json: async () =>
      url.pathname === "/health"
        ? { status: "ok", valuation_available: available, rental_valuation_available: false }
        : {
            status: url.pathname === '/v1/rental-model-card' ? 'unavailable' : status,
            release_blockers: ["No approved model"],
            model_version: "fixture",
            data_through: "2026-12-20",
            metrics: {},
          },
  });
test("monitor accepts the intentional unavailable state", async () => {
  assert.equal(
    (await checkApi("https://example.test", "unavailable", replies(false)))
      .status,
    "pass",
  );
});
test("monitor alerts on loss of an expected approved model", async () => {
  await assert.rejects(
    checkApi("https://example.test", "available", replies(false)),
    /Expected available/,
  );
});
test("monitor rejects contradictory health and card state", async () => {
  await assert.rejects(
    checkApi(
      "https://example.test",
      "unavailable",
      replies(false, "available"),
    ),
    /disagree/,
  );
});
test("monitor rejects HTTP failure rather than treating it as no model", async () => {
  await assert.rejects(
    checkApi("https://example.test", "unavailable", async () => ({
      ok: false,
      status: 503,
    })),
    /HTTP 503/,
  );
});

test("monitor alerts when an approved rental model disappears", async () => {
  await assert.rejects(checkApi("https://example.test", "unavailable", replies(false), "available"), /Expected available rental/);
});

test("monitor rejects contradictory rental evidence", async () => {
  const fetcher = async (url: URL) => url.pathname === '/v1/rental-model-card'
    ? {ok: true, json: async () => ({status: 'available'})} : replies(false)(url);
  await assert.rejects(checkApi("https://example.test", "unavailable", fetcher), /Rental health.*disagree/);
});
