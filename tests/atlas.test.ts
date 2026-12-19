import test from "node:test";
import assert from "node:assert/strict";
import { communities, emirates, distanceKm } from "../lib/atlas";
import { recommend, compareSelection } from "../lib/recommend";
import { valuationSchema, valuationResultSchema } from "../lib/valuation";
test("all seven emirates have unique community coverage", () => {
  assert.equal(emirates.length, 7);
  assert.equal(new Set(communities.map((c) => c.id)).size, communities.length);
  for (const e of emirates)
    assert.ok(communities.some((c) => c.emirate === e.id));
  assert.equal(
    communities.find((c) => c.id === "al-ain")!.emirate,
    "abu-dhabi",
  );
});
test("distance is symmetric and approximate Dubai-Abu Dhabi separation is reasonable", () => {
  assert.equal(distanceKm(25, 55, 25, 55), 0);
  const d = distanceKm(25.2, 55.27, 24.45, 54.37);
  assert.ok(d > 110 && d < 140);
  assert.equal(d, distanceKm(24.45, 54.37, 25.2, 55.27));
});
test("preference matching respects filters and explains priority count", () => {
  const r = recommend({
    tags: ["Waterfront"],
    type: "Villa",
    emirate: "dubai",
  });
  assert.ok(r.length);
  assert.ok(
    r.every(
      (x) =>
        x.community.emirate === "dubai" && x.community.types.includes("Villa"),
    ),
  );
  assert.ok(r[0].matched.includes("Waterfront"));
});
test("comparison sanitises invalid IDs, duplicates and excess selections", () => {
  const ids = ["fake", ...communities.map((c) => c.id), communities[0].id];
  assert.equal(compareSelection(ids).length, 3);
  assert.equal(compareSelection(["fake"]).length, 0);
});
const request = {
  emirate: "dubai",
  community: "dubai-marina",
  propertyType: "Apartment",
  bedrooms: 0,
  bathrooms: 1,
  areaSqft: 500,
  purpose: "sale",
};
test("studio requests work and cross-emirate community mismatch is rejected", () => {
  assert.equal(valuationSchema.safeParse(request).success, true);
  assert.equal(
    valuationSchema.safeParse({ ...request, emirate: "ajman" }).success,
    false,
  );
  assert.equal(
    valuationSchema.safeParse({ ...request, areaSqft: Infinity }).success,
    false,
  );
});
test("API evidence contract rejects incomplete or inverted available estimates", () => {
  assert.equal(
    valuationResultSchema.safeParse({
      status: "available",
      message: "ok",
      estimate: 100,
    }).success,
    false,
  );
  assert.equal(
    valuationResultSchema.safeParse({
      status: "unavailable",
      message: "No model",
    }).success,
    true,
  );
  assert.equal(
    valuationResultSchema.safeParse({
      status: "available",
      message: "ok",
      estimate: 100,
      lower: 200,
      upper: 50,
      coverage: 0.9,
      modelVersion: "v1",
      dataThrough: "2026-12-01",
    }).success,
    false,
  );
});
