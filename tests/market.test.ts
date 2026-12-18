import test from "node:test";
import assert from "node:assert/strict";
import { marketSeries } from "../lib/market";
test("published market transcription preserves report scope and totals", () => {
  const series = marketSeries.find((s) => s.emirate === "ras-al-khaimah")!;
  assert.equal(series.unit, "AED_million");
  assert.equal(series.observations.length, 9);
  assert.equal(
    series.observations.reduce((sum, row) => sum + row.value, 0),
    2124,
  );
  assert.match(series.scope, /not a residential price index/);
  assert.equal(new Set(series.observations.map((row) => row.period)).size, 9);
  assert.ok(
    series.observations.every(
      (row) => row.period <= series.reviewedAt && row.value >= 0,
    ),
  );
  assert.ok(series.sourceUrl.startsWith("https://mun.rak.ae/"));
});
