"use client";
import { useState } from "react";
import Link from "next/link";
import { PageHeading } from "./ui";
import type { RentalSnapshot } from "@/lib/rental-validation";
type Data = RentalSnapshot & {
  checkedAt: string;
  storage: string;
  degraded: boolean;
};
export function RentalExplorer({ data }: { data: Data }) {
  const [query, setQuery] = useState(""),
    [segment, setSegment] = useState("");
  const rows = data.rows.filter(
    (r) =>
      r.community.toLowerCase().includes(query.toLowerCase()) &&
      (!segment || r.segment === segment),
  );
  const money = (n: number) =>
    new Intl.NumberFormat("en-AE", {
      style: "currency",
      currency: "AED",
      maximumFractionDigits: 0,
    }).format(n);
  return (
    <div className="page">
      <PageHeading
        eyebrow="OBSERVED RENTAL EVIDENCE"
        title="Understand rents. See the sample."
        description="Dubai registered-contract medians by community and bedroom segment. Explore evidence before making assumptions."
      />
      <p>
        <Link href="/market/abu-dhabi" className="button secondary">
          Explore Abu Dhabi asking-rent benchmarks
        </Link>
      </p>
      <div className="notice">
        <p>
          <strong>
            These are aggregate benchmarks, not individual-property predictions.
          </strong>{" "}
          The source describes the last 12 months of Ejari contracts. A median
          does not adjust for size, condition, view or contract renewal. Only
          segments with at least 30 rent contracts appear.
        </p>
      </div>
      <div className="stat-strip">
        <div>
          <span>RENTAL SEGMENTS</span>
          <strong>{data.rows.length}</strong>
        </div>
        <div>
          <span>DATA THROUGH</span>
          <strong className="stat-text">{data.dataThrough}</strong>
        </div>
        <div>
          <span>REFRESH</span>
          <strong className="stat-text">
            {data.degraded ? "Saved snapshot" : "Source checked"}
          </strong>
        </div>
      </div>
      <form className="research-form" onSubmit={(e) => e.preventDefault()}>
        <label>
          Search community
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Dubai Marina"
          />
        </label>
        <label>
          Bedroom segment
          <select value={segment} onChange={(e) => setSegment(e.target.value)}>
            <option value="">All segments</option>
            {[...new Set(data.rows.map((r) => r.segment))].sort().map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
      </form>
      <p role="status">{rows.length} matching segments</p>
      <div
        className="research-table"
        tabIndex={0}
        role="region"
        aria-label="Rental benchmarks, scroll horizontally for all columns"
      >
        <table>
          <caption>Median annual contracted rent · AED · Dubai</caption>
          <thead>
            <tr>
              <th scope="col">Community</th>
              <th scope="col">Segment</th>
              <th scope="col">Annual median</th>
              <th scope="col">Rent contracts</th>
              <th scope="col">Evidence</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.community + "|" + r.segment}>
                <th scope="row">{r.community}</th>
                <td>{r.segment}</td>
                <td>{money(r.annualRent)}</td>
                <td>{r.contracts.toLocaleString("en-AE")}</td>
                <td>
                  <a href={r.url} target="_blank" rel="noreferrer">
                    Source
                    <span className="sr-only">
                      {" "}
                      for {r.community}, {r.segment} (opens in new tab)
                    </span>
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length && (
        <p>
          No supported segments match. Try another community or clear the
          filters.
        </p>
      )}
      <p>
        Source:{" "}
        <a href="https://huggingface.co/datasets/datadubai/dubai-real-estate-dld">
          Data Dubai (datadubai.ae), Continental Club Property
        </a>
        , based on Dubai Land Department open data;{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.{" "}
        <a href="https://datadubai.ae/methodology/">Publisher methodology</a>.
        Revision <code>{data.revision.slice(0, 12)}</code>. Last refresh
        attempt: {data.checkedAt.slice(0, 10)} UTC. Source refresh is attempted
        at most once per six-hour cache period when requested; failures use this
        versioned snapshot.
      </p>
      <section className="notice">
        <h2>Other emirates</h2>
        <p>
          Abu Dhabi:{" "}
          <a href="https://estateiq.ae/data">
            EstateIQ publishes district sales and asking-rent aggregates
          </a>
          . Automated retrieval currently returns HTTP 403, so its figures are
          not imported here. Asking rents and signed-contract rents measure
          different things. Rental training records for the other emirates
          remain unavailable in this project.
        </p>
      </section>
    </div>
  );
}
