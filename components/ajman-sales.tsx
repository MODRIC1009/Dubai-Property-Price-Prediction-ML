"use client";
import { useState } from "react";
import Link from "next/link";
import data from "@/lib/generated/ajman-sales.json";
import { PageHeading } from "./ui";

const money = (n: number) => new Intl.NumberFormat("en-AE", {style: "currency", currency: "AED", maximumFractionDigits: 0}).format(n);
const kinds = [...new Set(data.rows.map(r => r.propertyType))].sort();

export function AjmanSales() {
  const [period, setPeriod] = useState(data.periods[data.periods.length-1]);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const rows = data.rows.filter(r => r.period === period && (!kind || r.propertyType === kind) && r.district.toLowerCase().includes(query.trim().toLowerCase()));
  const sales = rows.reduce((s, r) => s+r.sales, 0);
  const total = rows.reduce((s, r) => s+r.totalValue, 0);
  return <div className="page">
    <PageHeading eyebrow="AJMAN · OFFICIAL OPEN DATA" title="Ajman unit sales, quarter by quarter."
      description="Reported sales in real estate development projects, grouped by district and property type. Source periods run from 2019 Q1 to 2026 Q2." />
    <div className="notice"><p><strong>Historical aggregates, not individual valuations.</strong> Mean value is reported sales value divided by reported sales count. It is not a median, price per square foot or like-for-like price index. Property size and the mix of sales affect comparisons.</p></div>
    <div className="filter-panel">
      <label>Quarter<select value={period} onChange={e => setPeriod(e.target.value)}>{[...data.periods].reverse().map(p => <option key={p}>{p}</option>)}</select></label>
      <label>Property type<select value={kind} onChange={e => setKind(e.target.value)}><option value="">All reported types</option>{kinds.map(k => <option key={k}>{k}</option>)}</select></label>
      <label>Search district<input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rashideya" /></label>
    </div>
    <div className="stat-strip">
      <div><span>REPORTED SALES IN SELECTION</span><strong className="stat-text">{rows.length ? sales.toLocaleString("en-AE") : "Not reported"}</strong></div>
      <div><span>REPORTED VALUE</span><strong className="stat-text">{rows.length ? money(total) : "Not reported"}</strong></div>
      <div><span>MEAN VALUE PER SALE</span><strong className="stat-text">{sales ? money(total/sales) : "Not available"}</strong></div>
    </div>
    <p role="status">{rows.length} district/type groups match in {period}.</p>
    <div className="research-table" role="region" aria-label="Ajman quarterly sales, scroll horizontally for all columns" tabIndex={0}>
      <table><caption>{period} · reported unit sales in development projects · AED</caption>
        <thead><tr><th scope="col">District</th><th scope="col">Type</th><th scope="col">Sales</th><th scope="col">Total value</th><th scope="col">Mean value per sale</th></tr></thead>
        <tbody>{rows.map(r => <tr key={`${r.district}|${r.propertyType}`}><th scope="row">{r.district}</th><td>{r.propertyType}</td><td>{r.sales.toLocaleString("en-AE")}</td><td>{money(r.totalValue)}</td><td>{money(r.meanValue)}</td></tr>)}</tbody>
      </table>
    </div>
    {!rows.length && <p>No groups match. Clear the district search or choose another property type.</p>}
    <section className="panel section"><h2>Source and quality notes</h2>
      <p><a href={data.source}>{data.attribution}</a> · {data.license}. Source data processed {data.dataProcessed.slice(0,10)}; snapshot retrieved {data.retrieved}. This is a versioned snapshot, not a live transaction feed.</p>
      <ul className="prose-list">
        <li>{data.sourceRows.toLocaleString("en-AE")} source groups; {data.ambiguousRowsExcluded} rows with repeated group keys were excluded to avoid an ambiguous total.</li>
        <li>{data.swappedLanguageRows} rows had English/Arabic labels swapped. Display labels use the source’s supplied Latin value where the swap was explicit.</li>
        <li>No records were supplied for {data.missingPeriods.join(", ")}. Missing periods are not zero sales.</li>
        <li>The source has no unit size, individual transaction date or persistent property identity. These aggregates are not property-level ML training labels.</li>
      </ul>
      <Link className="text-link" href="/market">Back to market overview</Link>
    </section>
  </div>;
}
