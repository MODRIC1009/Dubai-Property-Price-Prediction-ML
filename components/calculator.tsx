"use client";
import { useState } from "react";
import { StressPanel } from "./stress-panel";
import {Portfolio} from "./portfolio";
import {
  calculateFinance,
  defaultFinance,
  financeSchema,
  type FinanceInput,
} from "@/lib/finance";
import { money } from "@/lib/atlas";
import { PageHeading } from "./ui";
import {
  Download,
  RotateCcw,
  Calculator as CalculatorIcon,
  TrendingUp,
  Wallet,
  Info,
  Printer,
} from "lucide-react";
const fields: {
  key: keyof FinanceInput;
  label: string;
  min: number;
  max: number;
  step: number;
  group: string;
}[] = [
  {
    key: "price",
    label: "Purchase price · AED",
    min: 10000,
    max: 1e9,
    step: 10000,
    group: "Purchase & financing",
  },
  {
    key: "downPaymentPct",
    label: "Down payment · %",
    min: 0,
    max: 100,
    step: 1,
    group: "Purchase & financing",
  },
  {
    key: "annualInterestPct",
    label: "Annual interest rate · %",
    min: 0,
    max: 30,
    step: 0.1,
    group: "Purchase & financing",
  },
  {
    key: "loanYears",
    label: "Loan term · years",
    min: 1,
    max: 40,
    step: 1,
    group: "Purchase & financing",
  },
  {
    key: "acquisitionFeePct",
    label: "Total acquisition fees · %",
    min: 0,
    max: 100,
    step: 0.1,
    group: "Purchase & financing",
  },
  {
    key: "annualRent",
    label: "Annual rent · AED",
    min: 0,
    max: 1e8,
    step: 1000,
    group: "Income & running costs",
  },
  {
    key: "annualServiceCharge",
    label: "Annual service charge · AED",
    min: 0,
    max: 1e7,
    step: 500,
    group: "Income & running costs",
  },
  {
    key: "annualMaintenance",
    label: "Annual maintenance · AED",
    min: 0,
    max: 1e7,
    step: 500,
    group: "Income & running costs",
  },
  {
    key: "annualInsurance",
    label: "Annual insurance · AED",
    min: 0,
    max: 1e7,
    step: 100,
    group: "Income & running costs",
  },
  {
    key: "vacancyPct",
    label: "Vacancy allowance · %",
    min: 0,
    max: 100,
    step: 1,
    group: "Income & running costs",
  },
  {
    key: "managementPct",
    label: "Management · % of collected rent",
    min: 0,
    max: 100,
    step: 1,
    group: "Income & running costs",
  },
  {
    key: "holdingYears",
    label: "Holding period · years",
    min: 1,
    max: 30,
    step: 1,
    group: "Long-term assumptions",
  },
  {
    key: "annualAppreciationPct",
    label: "Annual property price change · %",
    min: -30,
    max: 30,
    step: 0.5,
    group: "Long-term assumptions",
  },
  {
    key: "annualRentGrowthPct",
    label: "Annual rent change · %",
    min: -20,
    max: 30,
    step: 0.5,
    group: "Long-term assumptions",
  },
  {
    key: "annualExpenseGrowthPct",
    label: "Annual expense change · %",
    min: -20,
    max: 30,
    step: 0.5,
    group: "Long-term assumptions",
  },
  {
    key: "annualInvestmentReturnPct",
    label: "Alternative investment return · %",
    min: -30,
    max: 30,
    step: 0.5,
    group: "Long-term assumptions",
  },
  {
    key: "exitFeePct",
    label: "Selling costs · % of exit value",
    min: 0,
    max: 100,
    step: 0.1,
    group: "Long-term assumptions",
  },
];
function WealthChart({
  rows,
}: {
  rows: ReturnType<typeof calculateFinance>["annual"];
}) {
  const all = rows.flatMap((r) => [r.buyerWealth, r.renterWealth]);
  const min = Math.min(0, ...all),
    max = Math.max(1, ...all),
    w = 600,
    h = 210;
  const x = (i: number) => 50 + (i / Math.max(rows.length - 1, 1)) * (w - 70),
    y = (v: number) => h - 30 - ((v - min) / (max - min)) * (h - 50);
  const line = (key: "buyerWealth" | "renterWealth") =>
    rows.map((r, i) => `${x(i)},${y(r[key])}`).join(" ");
  return (
    <svg
      className="wealth-chart"
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label={`Projected buyer and renter wealth over ${rows.length} years. Exact figures are in the annual table below.`}
    >
      {[0, 0.5, 1].map((t) => (
        <g key={t}>
          <line
            x1={50}
            x2={w - 20}
            y1={y(min + (max - min) * t)}
            y2={y(min + (max - min) * t)}
            stroke="#e4e8e6"
            strokeDasharray="4 5"
          />
          <text
            x={0}
            y={y(min + (max - min) * t) + 4}
            fontSize={10}
            fill="#6c7978"
          >
            {((min + (max - min) * t) / 1e6).toFixed(1)}m
          </text>
        </g>
      ))}
      <polyline
        points={line("buyerWealth")}
        fill="none"
        stroke="#18746c"
        strokeWidth={3}
      />
      <polyline
        points={line("renterWealth")}
        fill="none"
        stroke="#d96545"
        strokeWidth={3}
      />
      {rows.map(
        (r, i) =>
          (i === 0 || i === rows.length - 1 || i % 5 === 0) && (
            <text
              key={r.year}
              x={x(i)}
              y={h - 5}
              textAnchor="middle"
              fontSize={10}
              fill="#6c7978"
            >
              Year {r.year}
            </text>
          ),
      )}
    </svg>
  );
}
export function Calculator() {
  const [input, setInput] = useState(defaultFinance),
    [active, setActive] = useState("investment"),
    [drafts, setDrafts] = useState<Record<string, string>>({});
  const parsed = financeSchema.safeParse(input),
    result = parsed.success ? calculateFinance(parsed.data) : null;
  const groups = [...new Set(fields.map((f) => f.group))];
  function download() {
    if (!result) return;
    const payload = {
      title: "UAE Property Atlas — user-defined scenario",
      createdAt: new Date().toISOString(),
      notice:
        "Illustrative assumptions, not market forecasts or lending eligibility. Acquisition fee inputs are not emirate-specific legal rates.",
      inputs: input,
      results: result,
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(payload, null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "property-atlas-scenario.json";
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <div className="page">
      <PageHeading
        eyebrow="THE WHOLE PICTURE, NOT JUST THE PRICE"
        title="Know the cost of your next move."
        description="Build an ownership scenario. Change the assumptions. See how your decision changes."
      />
      <div className="notice">
        <Info size={19} />
        <p>
          <strong>All starting values are illustrative inputs.</strong> Replace
          them with your property, lender and fee quotations. Growth rates are
          your scenarios, not forecasts. Fees vary by emirate and transaction.
        </p>
      </div>
      <div className="calculator-layout section">
        <section className="panel calculator-inputs">
          <div className="panel-title">
            <h2>Your assumptions</h2>
            <button
              className="icon-button"
              aria-label="Reset calculator assumptions"
              onClick={() => {
                setInput(defaultFinance);
                setDrafts({});
              }}
            >
              <RotateCcw size={17} />
            </button>
          </div>
          {groups.map((group, index) => (
            <details key={group} open={index === 0}>
              <summary>{group}</summary>
              <div className="form-grid">
                {fields
                  .filter((f) => f.group === group)
                  .map((f) => (
                    <label key={f.key}>
                      {f.label}
                      <input
                        type="number"
                        min={f.min}
                        max={f.max}
                        step={f.step}
                        value={drafts[f.key] ?? input[f.key]}
                        onChange={(e) => {
                          setDrafts((d) => ({ ...d, [f.key]: e.target.value }));
                          setInput((v) => ({
                            ...v,
                            [f.key]:
                              e.target.value === ""
                                ? NaN
                                : Number(e.target.value),
                          }));
                        }}
                      />
                    </label>
                  ))}
              </div>
            </details>
          ))}
        </section>
        <section className="calculator-output">
          <div className="segmented tabs">
            <button
              className={active === "investment" ? "selected" : ""}
              aria-pressed={active === "investment"}
              onClick={() => setActive("investment")}
            >
              Investment view
            </button>
            <button
              className={active === "living" ? "selected" : ""}
              aria-pressed={active === "living"}
              onClick={() => setActive("living")}
            >
              Rent vs buy
            </button>
          </div>
          {!result ? (
            <div className="panel error" role="alert">
              Enter valid values for all assumptions.{" "}
              {parsed.error?.issues
                .map((i) => `${i.path.join(".")}: ${i.message}`)
                .join("; ")}
            </div>
          ) : (
            <>
              <div className="finance-hero">
                <span className="eyebrow">
                  {active === "investment"
                    ? "MONTHLY MORTGAGE PAYMENT"
                    : "BUYER NET WEALTH ADVANTAGE AT EXIT"}
                </span>
                <strong>
                  {money(
                    active === "investment"
                      ? result.monthlyPayment
                      : result.buyerAdvantage,
                  )}
                </strong>
                <span>
                  {active === "investment"
                    ? "Principal + interest · excluding running costs"
                    : `After ${input.holdingYears} years under your assumptions · negative favours renting`}
                </span>
              </div>
              <div className="metric-grid">
                <div className="metric">
                  <Wallet size={18} />
                  <span>Initial cash required</span>
                  <strong>{money(result.initialCash)}</strong>
                  <small>Down payment + acquisition fees</small>
                </div>
                <div className="metric">
                  <TrendingUp size={18} />
                  <span>Net operating yield</span>
                  <strong>{result.netYield.toFixed(2)}%</strong>
                  <small>After costs & vacancy, before financing</small>
                </div>
                <div className="metric">
                  <CalculatorIcon size={18} />
                  <span>Year-one cash flow</span>
                  <strong
                    className={result.annualCashFlow < 0 ? "negative" : ""}
                  >
                    {money(result.annualCashFlow)}
                  </strong>
                  <small>Investment income less costs & debt</small>
                </div>
                <div className="metric">
                  <Wallet size={18} />
                  <span>Cash-on-cash return</span>
                  <strong>
                    {result.cashOnCash === null
                      ? "N/A"
                      : `${result.cashOnCash.toFixed(2)}%`}
                  </strong>
                  <small>Year-one cash flow / initial cash</small>
                </div>
              </div>
              {active === "investment" ? (
                <div className="panel">
                  <h3>Your first year, unpacked</h3>
                  <dl className="cost-list">
                    <div>
                      <dt>Advertised annual rent assumption</dt>
                      <dd>{money(input.annualRent)}</dd>
                    </div>
                    <div>
                      <dt>Vacancy allowance</dt>
                      <dd>
                        − {money((input.annualRent * input.vacancyPct) / 100)}
                      </dd>
                    </div>
                    <div>
                      <dt>Service, maintenance & insurance</dt>
                      <dd>
                        −{" "}
                        {money(
                          input.annualServiceCharge +
                            input.annualMaintenance +
                            input.annualInsurance,
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt>Management fees</dt>
                      <dd>
                        −{" "}
                        {money(
                          (input.annualRent *
                            (1 - input.vacancyPct / 100) *
                            input.managementPct) /
                            100,
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt>Net operating income</dt>
                      <dd>{money(result.annualNOI)}</dd>
                    </div>
                    <div>
                      <dt>Year-one debt service</dt>
                      <dd>− {money(result.annual[0].debtService)}</dd>
                    </div>
                    <div className="total">
                      <dt>Annual cash flow</dt>
                      <dd>{money(result.annualCashFlow)}</dd>
                    </div>
                  </dl>
                  <p className="muted">
                    Gross yield: {result.grossYield.toFixed(2)}%. Break-even
                    occupancy:{" "}
                    {result.breakEvenOccupancy === null
                      ? "not defined"
                      : `${result.breakEvenOccupancy.toFixed(1)}%`}
                    {result.breakEvenOccupancy !== null &&
                    result.breakEvenOccupancy > 100
                      ? " — the scenario cannot cover costs even at full occupancy."
                      : "."}
                  </p>
                </div>
              ) : (
                <div className="panel">
                  <h3>Two paths. One set of assumptions.</h3>
                  <p className="muted">
                    Buyer wealth includes sale proceeds after exit costs and
                    remaining mortgage debt. The renter invests the initial
                    cash; whichever option costs less each year invests the
                    annual saving.
                  </p>
                  <div className="chart-legend">
                    <span>
                      <i className="teal-dot" />
                      Buy & live
                    </span>
                    <span>
                      <i className="coral-dot" />
                      Rent & invest
                    </span>
                  </div>
                  <WealthChart rows={result.annual} />
                  <p className="field-help">
                    Constant mortgage rate; annual end-of-year savings
                    contributions. No tax, refinancing or investment fees.
                    Maintenance, insurance and service charges grow at your
                    expense assumption. Vacancy and management apply only to the
                    investment view.
                  </p>
                  <details>
                    <summary>View annual calculation</summary>
                    <div className="table-scroll">
                      <table>
                        <thead>
                          <tr>
                            <th>Year</th>
                            <th>Buyer wealth</th>
                            <th>Renter wealth</th>
                            <th>Loan balance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.annual.map((r) => (
                            <tr key={r.year}>
                              <td>{r.year}</td>
                              <td>{money(r.buyerWealth)}</td>
                              <td>{money(r.renterWealth)}</td>
                              <td>{money(r.balance)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </details>
                </div>
              )}
              <div className="output-actions">
                <button className="button secondary" onClick={download}>
                  <Download size={16} />
                  Download scenario
                </button>
                <button
                  className="button secondary"
                  onClick={() => window.print()}
                >
                  <Printer size={16} />
                  Print report
                </button>
              </div>
            </>
          )}
        </section>
      </div>
      {result && <StressPanel input={input} />}
      <Portfolio input={parsed.success?parsed.data:null}/>
    </div>
  );
}
