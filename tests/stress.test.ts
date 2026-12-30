import test from "node:test";
import assert from "node:assert/strict";
import { defaultFinance, calculateFinance } from "../lib/finance";
import { stressScenario, stressMatrix } from "../lib/stress";
import photos from "../lib/community-photos.json";
import { communities } from "../lib/atlas";

test("zero shocks reproduce base results without mutating inputs", () => {
  const copy = { ...defaultFinance };
  assert.deepEqual(stressScenario(copy,0,0,0).results,calculateFinance(copy));
  assert.deepEqual(copy,defaultFinance);
});
test("lower rent, higher interest and vacancy reduce financed cash flow", () => {
  const base = stressScenario(defaultFinance,0,0,0);
  for (const shocks of [[-10,0,0],[0,1,0],[0,0,5]]) assert.ok(stressScenario(defaultFinance,...shocks as [number,number,number]).results.annualCashFlow < base.results.annualCashFlow);
});
test("cash buyer is unaffected by interest shocks and break-even covers costs", () => {
  const input = { ...defaultFinance,downPaymentPct:100 };
  const r = stressScenario(input,0,5,0);
  assert.equal(r.results.annualCashFlow,calculateFinance(input).annualCashFlow);
  assert.ok(Math.abs(calculateFinance({ ...r.inputs,annualRent:r.breakEvenAnnualRent! }).annualCashFlow) < 1e-8);
});
test("bounds and impossible break-even stay explicit", () => {
  const r=stressScenario({...defaultFinance,annualInterestPct:0,vacancyPct:95},-100,-5,30);
  assert.equal(r.inputs.annualInterestPct,0);assert.equal(r.inputs.vacancyPct,100);assert.equal(r.inputs.annualRent,0);assert.equal(r.breakEvenAnnualRent,null);
  assert.equal(stressMatrix(defaultFinance).length,9);
  assert.throws(()=>stressScenario(defaultFinance,NaN,0,0));
  assert.throws(()=>stressScenario(defaultFinance,-101,0,0));
});
test("every community photo has provenance and contextual images are labelled", () => {
  assert.equal(Object.keys(photos).length,communities.length);
  for(const c of communities){const p=photos[c.id as keyof typeof photos];assert.ok(p);assert.ok(["upload.wikimedia.org","thumb.wikimedia.org"].includes(new URL(p.src).hostname));assert.equal(new URL(p.source).hostname,"commons.wikimedia.org");assert.ok(p.author);assert.match(p.license,/^(CC BY|CC0|Public domain)/);if(p.contextual)assert.match(p.caption,/regional context/);}
});
