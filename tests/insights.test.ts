import test from "node:test";
import assert from "node:assert/strict";
import { portfolio, clusters, similarity } from "../lib/insights";
import { communities } from "../lib/atlas";
import { defaultFinance } from "../lib/finance";
import { researchEstimate } from "../lib/research";
import model from "../lib/generated/transaction-model.json";
import grid from "../lib/generated/price-grid.json";
test("SHAP factors reconcile log price and original AED", () => {
  const r = researchEstimate(model, {
    area: Object.keys(model.areaMap)[0],
    project: "",
    areaSqm: 91,
    bedrooms: 1,
    registration: "Ready",
  });
  const { terms, base } = r.explanation!;
  assert.equal(terms.length, 6);
  assert.ok(
    Math.abs(
      Math.exp(base) * terms.reduce((p, v) => p * Math.exp(v), 1) - r.estimate,
    ) < 0.01,
  );
});
test("portfolio aggregates debt and weights returns by initial cash", () => {
  const cash = { ...defaultFinance, downPaymentPct: 100, annualRent: 150000 };
  const t = portfolio([defaultFinance, cash]);
  assert.equal(t.debt, 1125000);
  assert.equal(t.cash, 2055000);
  assert.equal(t.returnPct, (t.flow * 100) / t.cash);
  assert.equal(portfolio([]).returnPct, null);
});
test("community groups partition every community and matching is symmetric", () => {
  const g = clusters(5);
  assert.equal(g.length, 5);
  assert.deepEqual(new Set(g.flat()), new Set(communities));
  const [a, b] = communities;
  assert.equal(similarity(a, a).score, 1);
  assert.equal(similarity(a, b).score, similarity(b, a).score);
});
test("heatmap suppresses small cohorts", () => {
  assert.ok(grid.length > 10);
  for (const row of grid)
    for (const c of row.cells) assert.ok(!c || (c.n >= 30 && c.price > 0));
});
