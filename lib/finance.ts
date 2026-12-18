import { z } from "zod";
const pct = z.number().finite().min(0).max(100);
export const financeSchema = z.object({
  price: z.number().finite().min(10000).max(1e9),
  downPaymentPct: pct,
  annualInterestPct: z.number().finite().min(0).max(30),
  loanYears: z.number().int().min(1).max(40),
  annualRent: z.number().finite().min(0).max(1e8),
  acquisitionFeePct: pct,
  annualServiceCharge: z.number().finite().min(0).max(1e7),
  annualMaintenance: z.number().finite().min(0).max(1e7),
  annualInsurance: z.number().finite().min(0).max(1e7),
  vacancyPct: pct,
  managementPct: pct,
  holdingYears: z.number().int().min(1).max(30),
  annualAppreciationPct: z.number().finite().min(-30).max(30),
  annualRentGrowthPct: z.number().finite().min(-20).max(30),
  annualExpenseGrowthPct: z.number().finite().min(-20).max(30),
  annualInvestmentReturnPct: z.number().finite().min(-30).max(30),
  exitFeePct: pct,
});
export type FinanceInput = z.infer<typeof financeSchema>;
export const defaultFinance: FinanceInput = {
  price: 1500000,
  downPaymentPct: 25,
  annualInterestPct: 4.5,
  loanYears: 25,
  annualRent: 90000,
  acquisitionFeePct: 6,
  annualServiceCharge: 14000,
  annualMaintenance: 5000,
  annualInsurance: 1500,
  vacancyPct: 5,
  managementPct: 5,
  holdingYears: 10,
  annualAppreciationPct: 2,
  annualRentGrowthPct: 2,
  annualExpenseGrowthPct: 2,
  annualInvestmentReturnPct: 4,
  exitFeePct: 2,
};
export function mortgagePayment(
  principal: number,
  annualRate: number,
  months: number,
) {
  if (principal === 0) return 0;
  if (annualRate === 0) return principal / months;
  const r = annualRate / 1200;
  return (principal * r) / (1 - Math.pow(1 + r, -months));
}
export function calculateFinance(raw: FinanceInput) {
  const p = financeSchema.parse(raw),
    down = (p.price * p.downPaymentPct) / 100,
    fees = (p.price * p.acquisitionFeePct) / 100;
  const principal = p.price - down,
    payment = mortgagePayment(principal, p.annualInterestPct, p.loanYears * 12);
  const collected = p.annualRent * (1 - p.vacancyPct / 100),
    operating =
      p.annualServiceCharge +
      p.annualMaintenance +
      p.annualInsurance +
      (collected * p.managementPct) / 100;
  const noi = collected - operating,
    initialCash = down + fees;
  let balance = principal,
    renterPortfolio = initialCash,
    buyerPortfolio = 0;
  const annual = [];
  for (let year = 1; year <= p.holdingYears; year++) {
    let debtService = 0;
    for (let m = 0; m < 12; m++) {
      if (balance > 0.001) {
        const interest = (balance * p.annualInterestPct) / 1200;
        const paid = Math.min(payment, balance + interest);
        balance = Math.max(0, balance + interest - paid);
        debtService += paid;
      }
    }
    const rent =
      p.annualRent * Math.pow(1 + p.annualRentGrowthPct / 100, year - 1);
    // Owner occupier comparison: vacancy and management apply only to investment returns.
    const ownerExpenses =
      (p.annualServiceCharge + p.annualMaintenance + p.annualInsurance) *
      Math.pow(1 + p.annualExpenseGrowthPct / 100, year - 1);
    const cashDifference = debtService + ownerExpenses - rent;
    renterPortfolio *= 1 + p.annualInvestmentReturnPct / 100;
    buyerPortfolio *= 1 + p.annualInvestmentReturnPct / 100;
    if (cashDifference >= 0) renterPortfolio += cashDifference;
    else buyerPortfolio -= cashDifference;
    const value = p.price * Math.pow(1 + p.annualAppreciationPct / 100, year);
    const buyerWealth =
      value * (1 - p.exitFeePct / 100) - balance + buyerPortfolio;
    annual.push({
      year,
      buyerWealth,
      renterWealth: renterPortfolio,
      balance,
      value,
      rent,
      debtService,
    });
  }
  const last = annual[annual.length - 1];
  return {
    monthlyPayment: payment,
    initialCash,
    acquisitionFees: fees,
    principal,
    annualNOI: noi,
    grossYield: (p.annualRent / p.price) * 100,
    netYield: (noi / (p.price + fees)) * 100,
    annualCashFlow: noi - annual[0].debtService,
    cashOnCash:
      initialCash > 0
        ? ((noi - annual[0].debtService) / initialCash) * 100
        : null,
    breakEvenOccupancy:
      p.annualRent > 0 && p.managementPct < 100
        ? ((operating -
            (collected * p.managementPct) / 100 +
            annual[0].debtService) /
            (p.annualRent * (1 - p.managementPct / 100))) *
          100
        : null,
    buyerAdvantage: last.buyerWealth - last.renterWealth,
    annual,
  };
}
