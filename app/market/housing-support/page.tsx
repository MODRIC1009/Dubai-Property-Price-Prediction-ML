import Link from "next/link";
import data from "@/lib/generated/housing-support.json";
import { PageHeading } from "@/components/ui";

export const metadata = {title: "Seven-emirate housing support data · 2020–2022"};
const marketCoverage: Record<string, {label: string; href?: string}> = {
  "dubai": {label: "Sales/rental research and market aggregates", href: "/research"},
  "abu-dhabi": {label: "Sales and asking-rent benchmarks", href: "/market/abu-dhabi"},
  "ajman": {label: "Quarterly unit-sales aggregates", href: "/market/ajman"},
  "ras-al-khaimah": {label: "Aggregate sales reports", href: "/market"},
};
export default function Page() {
  return <div className="page">
    <PageHeading eyebrow="SEVEN EMIRATES · OFFICIAL PUBLIC HOUSING DATA"
      title="Housing support across the UAE."
      description="Housing-support loan decisions reported by the Ministry of Energy & Infrastructure for 2020–2022, openly licensed under CC BY 4.0." />
    <div className="notice"><p><strong>Historical policy counts, not market prices.</strong> These records count reported housing-support loan decisions. They do not measure property sales, rents, loan amounts, completed homes or all mortgages. Publication processing in 2026 does not make the observations 2026 data.</p></div>
    <div className="stat-strip">
      <div><span>EMIRATES IN THIS DATASET</span><strong>{data.rows.length}</strong></div>
      <div><span>VERIFIED SOURCE RECORDS</span><strong>{data.sourceRows}</strong></div>
      <div><span>OBSERVATION YEARS</span><strong className="stat-text">2020–2022</strong></div>
    </div>
    <div className="research-table" role="region" aria-label="Housing-support counts by emirate and year, scroll horizontally if needed" tabIndex={0}>
      <table><caption>Reported loan decisions · count of decisions, not AED</caption>
        <thead><tr><th scope="col">Emirate</th>{data.years.map(y=><th scope="col" key={y}>{y}</th>)}</tr></thead>
        <tbody>{data.rows.map(r=><tr key={r.emirate}><th scope="row">{r.name}</th>{r.observations.map(o=><td key={o.year}>{o.decisions.toLocaleString("en-AE")}</td>)}</tr>)}</tbody>
      </table>
    </div>
    <p>Zero is displayed only where the source explicitly reports zero. Missing observations are rejected by the publication checks, never filled with zero. Changes between years should not be interpreted as changes in market prices or housing demand.</p>
    <section className="panel section"><h2>What seven-emirate coverage means here</h2>
      <p>All seven emirates have verified public records in the housing-support table above. Property-market coverage remains different:</p>
      <div className="research-table"><table><caption>Separate market-data coverage · public ML valuations remain unavailable</caption>
        <thead><tr><th scope="col">Emirate</th><th scope="col">Connected sales/rental evidence</th></tr></thead>
        <tbody>{data.rows.map(r=>{const c=marketCoverage[r.emirate];return <tr key={r.emirate}><th scope="row">{r.name}</th><td>{c?.href ? <Link href={c.href}>{c.label}</Link> : "No sales or rental dataset connected; housing-policy records only"}</td></tr>;})}</tbody>
      </table></div>
    </section>
    <section className="panel section"><h2>Source, licence and dates</h2>
      <p><a href={data.source}>{data.attribution}</a>. Licence: <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Observations: 2020–2022. Publisher processing date: {data.sourceProcessed.slice(0,10)}. Retrieved: {data.retrieved}.</p>
      <p>This versioned snapshot preserves the published counts and maps the publisher’s emirate spellings to the directory names. No synthetic records or price estimates were added. No government endorsement of this application is implied.</p>
      <p><a href="/api/housing-support">View the data and source checksums</a> · <Link href="/methodology">Read the methodology</Link> · <Link href="/market">Market overview</Link></p>
    </section>
  </div>;
}
