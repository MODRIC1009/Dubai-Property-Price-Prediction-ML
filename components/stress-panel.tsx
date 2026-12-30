"use client";
import { useState } from "react";
import { type FinanceInput } from "@/lib/finance";
import { stressMatrix, stressScenario } from "@/lib/stress";
import { money } from "@/lib/atlas";
export function StressPanel({ input }: { input: FinanceInput }) {
  const [rent, setRent] = useState(-10), [rate, setRate] = useState(1), [vacancy, setVacancy] = useState(5);
  const scenario = stressScenario(input, rent, rate, vacancy), base = stressScenario(input, 0, 0, 0), matrix = stressMatrix(input);
  function download() {
    const csv = ["rent_change_percent,rate_change_percentage_points,actual_annual_rent_aed,actual_interest_percent,annual_cash_flow_aed",
      ...matrix.map(r => [r.rentChangePct,r.rateChange,r.inputs.annualRent,r.inputs.annualInterestPct,r.results.annualCashFlow.toFixed(2)].join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a"); link.href = url; link.download = "atlas-sensitivity.csv"; link.click(); URL.revokeObjectURL(url);
  }
  return <section className="panel section stress-panel" aria-labelledby="stress-title">
    <div className="eyebrow">INVESTMENT RESILIENCE</div><h2 id="stress-title">Stress-test your investment</h2>
    <p>Explore hypothetical changes to your calculator inputs. These are scenarios, not forecasts or probabilities. Rates are held constant from loan origination; this does not model a mid-loan rate reset.</p>
    <div className="stress-controls">
      <label>Rent change: {rent}%<input aria-label="Stress rent change" type="range" min="-50" max="50" step="5" value={rent} onChange={e => setRent(Number(e.target.value))} /></label>
      <label>Interest change: {rate} percentage points<input aria-label="Stress interest change" type="range" min="-5" max="5" step="0.5" value={rate} onChange={e => setRate(Number(e.target.value))} /></label>
      <label>Vacancy change: {vacancy} percentage points<input aria-label="Stress vacancy change" type="range" min="-20" max="30" step="5" value={vacancy} onChange={e => setVacancy(Number(e.target.value))} /></label>
    </div>
    <div className="stress-summary" aria-live="polite">
      <p><strong>Stressed annual cash flow: {money(scenario.results.annualCashFlow)}</strong><br />Change from base: {money(scenario.results.annualCashFlow - base.results.annualCashFlow)}</p>
      <p>Annual rent: {money(scenario.inputs.annualRent)} | Interest: {scenario.inputs.annualInterestPct}% | Vacancy: {scenario.inputs.vacancyPct}%</p>
      <p>Break-even annual asking rent: {scenario.breakEvenAnnualRent === null ? "Not achievable with these vacancy/management assumptions" : money(scenario.breakEvenAnnualRent)}</p>
    </div>
    <p className="field-help">Inputs stay within calculator limits. Break-even rent covers first-year operating costs and debt service, excluding acquisition costs, taxes and return on capital.</p>
    <h3>Rent and interest sensitivity</h3>
    <p>First-year annual cash flow at your base vacancy. Cells show actual interest rates after bounds are applied; repeated rates at a boundary are intentional.</p>
    <div className="table-scroll" role="region" aria-label="Rent and interest sensitivity table" tabIndex={0}><table><caption>Annual cash flow in AED</caption><thead><tr><th scope="col">Rent change</th>{[-1,0,1].map(r => <th scope="col" key={r}>Rate {r > 0 ? "+" : ""}{r} pp</th>)}</tr></thead>
    <tbody>{[-10,0,10].map((r,i) => <tr key={r}><th scope="row">{r > 0 ? "+" : ""}{r}%</th>{matrix.slice(i*3,i*3+3).map((cell,j) => <td key={j} className={cell.results.annualCashFlow >= 0 ? "cash-positive" : "cash-negative"}>{money(cell.results.annualCashFlow)}<small>{cell.inputs.annualInterestPct}% interest</small></td>)}</tr>)}</tbody></table></div>
    <button className="button secondary" onClick={download}>Download sensitivity CSV</button>
    <button className="button" onClick={() => { setRent(-10); setRate(1); setVacancy(5); }}>Reset stress assumptions</button>
  </section>;
}
