import { calculateFinance, financeSchema, type FinanceInput } from "./finance";
const cap = (n: number, max: number) => Math.max(0, Math.min(max, n));
export function stressScenario(raw: FinanceInput, rentChangePct: number, rateChange: number, vacancyChange: number) {
  const base = financeSchema.parse(raw);
  if (![rentChangePct, rateChange, vacancyChange].every(Number.isFinite) || rentChangePct < -100 || rentChangePct > 100 || Math.abs(rateChange) > 30 || Math.abs(vacancyChange) > 100) throw new Error("Invalid stress changes");
  const inputs = { ...base, annualRent: cap(base.annualRent * (1 + rentChangePct / 100), 1e8),
    annualInterestPct: cap(base.annualInterestPct + rateChange, 30), vacancyPct: cap(base.vacancyPct + vacancyChange, 100) };
  const results = calculateFinance(inputs);
  const retainedRent = (1 - inputs.vacancyPct / 100) * (1 - inputs.managementPct / 100);
  const fixedCosts = inputs.annualServiceCharge + inputs.annualMaintenance + inputs.annualInsurance + results.annual[0].debtService;
  return { inputs, results, breakEvenAnnualRent: retainedRent > 0 ? fixedCosts / retainedRent : null };
}
export function stressMatrix(input: FinanceInput) {
  return [-10, 0, 10].flatMap(rent => [-1, 0, 1].map(rate => ({ rentChangePct: rent, rateChange: rate, ...stressScenario(input, rent, rate, 0) })));
}
