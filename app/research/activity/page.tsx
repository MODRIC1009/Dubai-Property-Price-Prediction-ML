import Link from "next/link";
import { PageHeading } from "@/components/ui";
import report from "@/lib/generated/activity-backtest.json";

export const metadata = { title: "Sales activity forecast audit" };
const methods = [
  { id: "last_month", name: "Last month (baseline)", description: "Use the preceding month's value." },
  { id: "seasonal_naive", name: "Same month last year", description: "Use the value twelve months earlier." },
  { id: "trailing_mean_3", name: "Three-month average", description: "Average the preceding three months." },
  { id: "linear_trend_12", name: "Twelve-month linear trend", description: "Fit a straight line to the preceding twelve months, extend one month and floor at zero." },
] as const;
const number = (value: number) => value.toLocaleString("en-AE", { maximumFractionDigits: 1 });

export default function Page() {
  return <div className="page methodology">
    <PageHeading eyebrow="REPRODUCIBLE TIME-SERIES RESEARCH" title="Can past activity predict the next month?"
      description="A retrospective comparison of four fixed forecasting methods on Dubai apartment sales value. No future forecast or individual property valuation is offered." />
    <div className="notice"><p><strong>Research only.</strong> Sales value reflects both transaction volume and the mix of homes sold. It is not a house-price index. The simplest last-month baseline performed best on this twelve-month comparison; the more complex trend did not improve it.</p></div>
    <section className="panel section"><h2>What was evaluated</h2>
      <p>{report.sourceRows} monthly observations, January 2023–November 2026. Start with {report.initialHistoryMonths} months of history, then predict each of the final {report.evaluationMonths} months using only earlier observations. After each month, its observed value becomes available to the next historical step.</p>
      <p>Evaluation: December 2025–November 2026. One-month horizon. The source snapshot was already inspected; publication timing and later revisions were not reconstructed. This is not an untouched prospective trial.</p>
      <p>{report.scope}.</p><p><a className="button" href={report.sourceUrl} target="_blank" rel="noreferrer">Read the pinned source</a> <Link className="button" href="/market">Explore historical market evidence</Link></p>
      <p>Source: Dubai Real Estate Data, based on Dubai Land Department open data. Derived aggregates under the Dubai Open Data Licence; neither the project nor this study is government-endorsed.</p>
    </section>
    <section className="panel section"><h2>Compare forecast errors</h2>
      <p>Lower is better. MAE is average absolute error; RMSE gives larger misses more weight. WAPE is total absolute error divided by total observed sales value. Monetary errors below are in AED million.</p>
      <div className="research-table" role="region" aria-label="Forecast error comparison" tabIndex={0}><table>
        <caption>Rolling one-month errors over twelve historical months</caption>
        <thead><tr><th scope="col">Method</th><th scope="col">MAE (AED m)</th><th scope="col">RMSE (AED m)</th><th scope="col">WAPE</th></tr></thead>
        <tbody>{methods.map(method => <tr key={method.id}><th scope="row">{method.name}</th><td>{number(report.metrics[method.id].mae)}</td><td>{number(report.metrics[method.id].rmse)}</td><td>{number(report.metrics[method.id].wape * 100)}%</td></tr>)}</tbody>
      </table></div>
      <ul className="prose-list">{methods.map(method => <li key={method.id}><strong>{method.name}:</strong> {method.description}</li>)}</ul>
    </section>
    <section className="panel section"><h2>Inspect every evaluated month</h2><p>All values are AED million. No evaluation month is dropped because its forecast performed badly.</p>
      <div className="research-table" role="region" aria-label="Monthly historical predictions" tabIndex={0}><table>
        <caption>Observed values and forecasts made using earlier months</caption>
        <thead><tr><th scope="col">Month</th><th scope="col">Observed</th>{methods.map(method => <th key={method.id} scope="col">{method.name}</th>)}</tr></thead>
        <tbody>{report.trials.map(row => <tr key={row.period}><th scope="row">{row.period.slice(0, 7)}</th><td>{number(row.actual)}</td>{methods.map(method => <td key={method.id}>{number(row.predictions[method.id])}</td>)}</tr>)}</tbody>
      </table></div>
    </section>
    <section className="panel section"><h2>Limits and reproduction</h2><ul className="prose-list">{report.limitations.map(limit => <li key={limit}>{limit}</li>)}</ul>
      <p>Run <code>python -m backend.activity_backtest</code> in the project repository to regenerate the published report from the pinned monthly aggregates. Tests verify source integrity, chronological inputs and reproduction. No paid service or new dataset is needed.</p>
      <Link className="button" href="/research">Return to the ML research lab</Link>
    </section>
  </div>;
}
