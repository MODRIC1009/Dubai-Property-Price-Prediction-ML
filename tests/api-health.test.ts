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
        ? { status: "ok", valuation_available: available }
        : {
            status,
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
