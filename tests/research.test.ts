import test from "node:test";
import assert from "node:assert/strict";
import model from "../lib/generated/transaction-model.json";
import vectors from "../lib/generated/transaction-parity.json";
import {
  predictLog,
  researchEstimate,
  type PortableModel,
} from "../lib/research";
test("portable inference matches held-out sklearn predictions", () => {
  for (const v of vectors)
    assert.ok(
      Math.abs(
        predictLog(model as PortableModel, v.features) - v.logPrediction,
      ) < 1e-10,
    );
});
test("research form rejects unsupported geography, invalid sizes and mismatched projects", () => {
  const area = Object.keys(model.areaMap)[0];
  const input = {
    area,
    project: "",
    areaSqm: 100,
    bedrooms: 2,
    registration: "Ready",
  };
  const r = researchEstimate(model as PortableModel, input);
  assert.ok(r.lower < r.estimate && r.estimate < r.upper);
  for (const patch of [
    { area: "Atlantis" },
    { areaSqm: NaN },
    { areaSqm: 19 },
    { bedrooms: 5 },
    { registration: "Rent" },
    { project: "wrong | project" },
  ])
    assert.throws(() =>
      researchEstimate(model as PortableModel, { ...input, ...patch }),
    );
});
