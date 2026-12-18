import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateFinance,
  defaultFinance,
  mortgagePayment,
  financeSchema,
} from "../lib/finance";
test("zero-rate loan amortises exactly", () => {
  assert.equal(mortgagePayment(120000, 0, 120), 1000);
  const r = calculateFinance({
    ...defaultFinance,
    price: 120000,
    downPaymentPct: 0,
    annualInterestPct: 0,
    loanYears: 10,
    holdingYears: 10,
  });
  assert.equal(r.annual.at(-1)!.balance, 0);
  assert.equal(r.annual[0].debtService, 12000);
});
test("standard mortgage matches independently calculated reference", () => {
  assert.ok(Math.abs(mortgagePayment(1000000, 5, 360) - 5368.21623) < 0.01);
});
test("cash purchase has no financing expense", () => {
  const r = calculateFinance({ ...defaultFinance, downPaymentPct: 100 });
  assert.equal(r.monthlyPayment, 0);
  assert.equal(r.principal, 0);
  assert.equal(r.annualCashFlow, r.annualNOI);
});
test("investment cash flow deducts vacancy, management, operating costs and debt", () => {
  const r = calculateFinance({
    ...defaultFinance,
    price: 1000000,
    downPaymentPct: 100,
    annualRent: 100000,
    vacancyPct: 10,
    managementPct: 10,
    annualServiceCharge: 10000,
    annualMaintenance: 5000,
    annualInsurance: 1000,
    acquisitionFeePct: 5,
  });
  assert.equal(r.annualNOI, 65000);
  assert.equal(r.initialCash, 1050000);
  assert.ok(Math.abs(r.netYield - (65000 / 1050000) * 100) < 1e-9);
});
test("rent versus buy accounts for liquidation, debt and opportunity cost", () => {
  const r = calculateFinance({
    ...defaultFinance,
    price: 100000,
    downPaymentPct: 100,
    acquisitionFeePct: 0,
    annualRent: 10000,
    annualServiceCharge: 0,
    annualMaintenance: 0,
    annualInsurance: 0,
    holdingYears: 1,
    annualAppreciationPct: 0,
    annualInvestmentReturnPct: 10,
    exitFeePct: 0,
  });
  assert.ok(Math.abs(r.annual[0].buyerWealth - 110000) < 1e-8);
  assert.ok(Math.abs(r.annual[0].renterWealth - 110000) < 1e-8);
  assert.ok(Math.abs(r.buyerAdvantage) < 1e-8);
});
test("payments stop when loan is repaid", () => {
  const r = calculateFinance({
    ...defaultFinance,
    loanYears: 1,
    holdingYears: 2,
  });
  assert.ok(r.annual[0].balance < 0.01);
  assert.equal(r.annual[1].debtService, 0);
});
test("impossible occupancy is exposed rather than clamped", () => {
  const r = calculateFinance({ ...defaultFinance, annualRent: 1000 });
  assert.ok(r.breakEvenOccupancy! > 100);
});
test("invalid or non-finite financial input is rejected", () => {
  for (const value of [NaN, Infinity, -1])
    assert.equal(
      financeSchema.safeParse({ ...defaultFinance, price: value }).success,
      false,
    );
  assert.equal(
    financeSchema.safeParse({ ...defaultFinance, downPaymentPct: 101 }).success,
    false,
  );
});
test("zero rent and full management rate do not divide by zero", () => {
  const r = calculateFinance({
    ...defaultFinance,
    annualRent: 0,
    managementPct: 100,
  });
  assert.equal(r.breakEvenOccupancy, null);
  assert.ok(Number.isFinite(r.netYield));
});
