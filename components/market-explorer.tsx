"use client";
import { useState } from "react";
import Link from "next/link";
import { emirates, emirateName } from "@/lib/atlas";
import { type MarketSeries } from "@/lib/market";
import { PageHeading, EmptyState } from "./ui";
import { ArrowUpRight, Info, BarChart3, Database } from "lucide-react";
export function MarketExplorer({
  series,
  storage,
  degraded,
}: {
  series: MarketSeries[];
  storage: string;
  degraded: boolean;
}) {
  const [emirate, setEmirate] = useState("ras-al-khaimah"),
    [start, setStart] = useState("2026-01"),
    [end, setEnd] = useState("2026-12");
  const selected = series.find((s) => s.emirate === emirate),
    rows = (selected?.observations ?? []).filter(
      (o) => o.period.slice(0, 7) >= start && o.period.slice(0, 7) <= end,
    ),
    max = Math.max(1, ...rows.map((r) => r.value)),
    total = rows.reduce((s, r) => s + r.value, 0);
  return (
    <div className="page">
      <PageHeading
        eyebrow="MARKET INTELLIGENCE · OBSERVED, NOT PREDICTED"
        title="See the market in context."
        description="Source-linked statistics with their scope and reporting period. Dubai uses an attributed transaction snapshot; RAK uses an official report."
      />
      <p>
        <Link href="/market/abu-dhabi" className="button secondary">
          Abu Dhabi sales &amp; asking-rent benchmarks{" "}
          <ArrowUpRight size={14} />
        </Link>
        {" "}<Link href="/market/ajman" className="button secondary">Ajman quarterly unit sales <ArrowUpRight size={14} /></Link>
        {" "}<Link href="/market/sharjah" className="button secondary">Sharjah public market brief <ArrowUpRight size={14} /></Link>
        {" "}<Link href="/market/fujairah" className="button secondary">Fujairah public construction brief <ArrowUpRight size={14} /></Link>
        {" "}<Link href="/market/housing-support" className="button secondary">Seven-emirate housing support · 2020–2022 <ArrowUpRight size={14} /></Link>
      </p>
      <div className="filter-panel">
        <label>
          Emirate
          <select
            aria-label="Market emirate"
            value={emirate}
            onChange={(e) => setEmirate(e.target.value)}
          >
            {emirates.map((e) => (
              <option value={e.id} key={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          From
          <input
            aria-label="Start month"
            type="month"
            value={start}
            onChange={(e) => setStart(e.target.value)}
          />
        </label>
        <label>
          To
          <input
            aria-label="End month"
            type="month"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
          />
        </label>
      </div>
      <div className="results-head">
        <span>
          <Database size={14} />
          {storage.startsWith("postgres")
            ? "Database-backed report catalogue"
            : "Versioned report catalogue"}
        </span>
        <span>
          {degraded
            ? "Database unavailable · attributed fallback snapshot"
            : "Source-linked aggregate observations"}
        </span>
      </div>
      {!selected ? (
        <EmptyState
          title={`No verified monthly series connected for ${emirateName(emirate)}.`}
        >
          <p>
            Missing data is not zero activity. We will add a chart only when its
            source, period and scope are established.
          </p>
          {emirate === "sharjah" && <p><Link className="button" href="/market/sharjah">Read the dated Sharjah public report summary</Link></p>}
          {emirate === "fujairah" && <p><Link className="button" href="/market/fujairah">Read the dated Fujairah construction summary</Link></p>}
          {emirate === "ajman" && <p><Link className="text-link" href="/market/ajman">Open the verified quarterly unit-sales dataset</Link></p>}
          {emirate === "abu-dhabi" && <p><Link className="text-link" href="/market/abu-dhabi">Open Abu Dhabi benchmark tables</Link></p>}
          <a
            href={emirates.find((e) => e.id === emirate)!.source}
            className="button secondary"
            target="_blank"
            rel="noreferrer"
          >
            Visit official source
            <ArrowUpRight size={14} />
          </a>
        </EmptyState>
      ) : !rows.length ? (
        <EmptyState title="No observations in this date range.">
          <p>Choose a period covered by the source report.</p>
        </EmptyState>
      ) : (
        <>
          <div className="notice">
            <Info size={20} />
            <p>
              <strong>
                This is sales activity, not property appreciation.
              </strong>{" "}
              Total registered sales value changes with the number and mix of
              transactions. It cannot tell you how much an individual home
              gained or lost.
            </p>
          </div>
          <div className="stat-strip">
            <div>
              <span>SELECTED PERIOD TOTAL</span>
              <strong>
                {(total / 1000).toFixed(3)} <small>AED billion</small>
              </strong>
            </div>
            <div>
              <span>OBSERVATIONS</span>
              <strong>
                {rows.length}
                <small>reported months</small>
              </strong>
            </div>
            <div>
              <span>LATEST IN SELECTION</span>
              <strong>
                {rows.at(-1)!.value}
                <small>AED million</small>
              </strong>
            </div>
            <div>
              <span>REVIEWED</span>
              <strong className="stat-text">{selected.reviewedAt}</strong>
            </div>
          </div>
          <section className="panel section">
            <div className="section-head">
              <div>
                <div className="eyebrow">
                  {emirateName(emirate)} · AED MILLION
                </div>
                <h2>{selected.title}</h2>
              </div>
              <BarChart3 color="#18746c" />
            </div>
            <div
              className="market-bars"
              role="region"
              tabIndex={0}
              aria-label="Monthly registered sales values. Exact values are in the table below."
            >
              {rows.map((r) => (
                <div className="market-bar-column" key={r.period}>
                  <span>{r.value}</span>
                  <div style={{ height: `${(r.value / max) * 190}px` }} />
                  <small>
                    {new Date(r.period).toLocaleDateString("en", {
                      month: "short",
                      year: "2-digit",
                      timeZone: "UTC",
                    })}
                  </small>
                </div>
              ))}
            </div>
            <p className="muted">
              {selected.scope}. {selected.notes}
            </p>
            <a
              href={selected.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="text-link"
            >
              Read the source and provenance
              <ArrowUpRight size={15} />
            </a>
            <details>
              <summary>View accessible data table</summary>
              <table>
                <thead>
                  <tr>
                    <th>Reporting month</th>
                    <th>Registered sales value · AED million</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.period}>
                      <td>{r.period.slice(0, 7)}</td>
                      <td>{r.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </section>
        </>
      )}
    </div>
  );
}
