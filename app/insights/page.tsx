"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { communities, money } from "@/lib/atlas";
import { clusters, similarity } from "@/lib/insights";
import report from "@/lib/generated/experiments.json";
import grid from "@/lib/generated/price-grid.json";

const fmt = (v: number) => v.toLocaleString("en-US");
const pct = (n: number) => (n * 100).toFixed(2) + "%";
export default function Insights() {
  const [q, search] = useState(""),
    [k, change] = useState(5),
    [id, select] = useState(communities[0].id),
    [split, pick] = useState<"temporal" | "spatial">("temporal");
  const groups = useMemo(() => clusters(k), [k]);
  const target = communities.find((c) => c.id === id)!;
  const match = communities
    .filter((c) => c.id !== id)
    .map((c) => ({ c, ...similarity(c, target) }))
    .sort((a, b) => b.score - a.score);
  const study = report[split];
  const rows = grid.filter((r) =>
    r.area.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const [first, last] = report.monitor;
  return (
    <div className="page insights">
      <h1>Property insights</h1>
      <p>
        Explore the records behind Dubai prices, compare UAE neighbourhoods and
        inspect model performance.
      </p>
      <nav aria-label="Research sections" className="atlas-row">
        {[
          ["prices", "Price heatmap"],
          ["groups", "Community groups"],
          ["models", "Model comparison"],
          ["drift", "Rental drift"],
        ].map(([key, title]) => (
          <a className="button" key={key} href={"#" + key}>
            {title}
          </a>
        ))}
      </nav>
      <section className="panel section" id="prices">
        <h2>Dubai apartment price heatmap</h2>
        <p>
          Median AED per sq ft across registered flats. Darker cells indicate
          higher prices. Counts appear beneath each median. A dash means fewer
          than 30 eligible sales.
        </p>
        <p>
          2026 ends on 14 December. Changes in the mix of properties can move
          the median. <Link href="/research">Source and filters</Link>
        </p>
        <label>
          Search registered areas{" "}
          <input
            type="search"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <p aria-live="polite">{rows.length} areas</p>
        <div
          className="atlas-grid"
          tabIndex={0}
          role="region"
          aria-label="Scrollable sales heatmap"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">Area</th>
                {[2023, 2024, 2025, 2026].map((y) => (
                  <th scope="col" key={y}>
                    {y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.area}>
                  <th scope="row">{r.area}</th>
                  {r.cells.map((cell, i) => (
                    <td
                      key={i}
                      style={{
                        background: cell
                          ? cell.price >= 2500
                            ? "#094b46"
                            : cell.price >= 1700
                              ? "#156e64"
                              : cell.price >= 1000
                                ? "#b0e1cd"
                                : "#e6f4ed"
                          : "transparent",
                        color: cell && cell.price >= 1700 ? "white" : "#153730",
                      }}
                    >
                      {cell ? (
                        <>
                          <b>{fmt(cell.price)}</b>
                          <br />
                          <small>{fmt(cell.n)} sales</small>
                        </>
                      ) : (
                        "—"
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel section" id="groups">
        <h2>Find similar communities</h2>
        <p>
          Similarity is the share of distinct lifestyle tags and property types
          held in common. Average-link clustering joins the most similar groups.
          Geographic distance and price are excluded.
        </p>
        <label>
          Starting community{" "}
          <select value={id} onChange={(e) => select(e.target.value)}>
            {communities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        {match.slice(0, 3).map(({ c, shared, score }) => (
          <div className="atlas-row" key={c.id}>
            <Link href={"/communities/" + c.id}>{c.name}</Link>
            <span>
              {Math.round(score * 100)}% · {shared.join(", ")}
            </span>
          </div>
        ))}
        <label>
          Number of groups{" "}
          <select value={k} onChange={(e) => change(Number(e.target.value))}>
            {[3, 4, 5, 6, 7, 8].map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </label>
        {groups.map((g, i) => (
          <p key={i}>
            <strong>Group {i + 1} · </strong>
            {g.map((c) => c.name).join(" / ")}
          </p>
        ))}
      </section>
      <section className="panel section" id="models">
        <h2>How well do models travel?</h2>
        <p>
          Training covers 2023–2025. Testing covers July to 14 December 2026.
          The spatial test also removes every fifth alphabetically sorted
          training area and evaluates only those areas. These dates have been
          studied before.
        </p>
        <label>
          Evaluation{" "}
          <select
            value={split}
            onChange={(e) => pick(e.target.value as typeof split)}
          >
            <option value="temporal">Later transactions</option>
            <option value="spatial">Later transactions in unseen areas</option>
          </select>
        </label>
        <p>
          {fmt(study.train)} training · {fmt(study.test)} test rows. Shorter
          bars mean lower mean absolute error.
        </p>
        {study.scores.map((m) => (
          <div key={m.name}>
            <div className="atlas-row">
              <strong>{m.name}</strong>
              <span>
                {money(m.mae)} MAE · {m.medianPct}% median absolute error
              </span>
            </div>
            <div
              className="atlas-bar"
              style={{
                width:
                  (m.mae / Math.max(...study.scores.map((s) => s.mae))) * 100 +
                  "%",
              }}
            />
          </div>
        ))}
        <details>
          <summary>Held-out areas</summary>
          {report.held.join(", ")}
        </details>
        <Link href="/research">Explain a historical Ridge estimate</Link>
      </section>
      <section className="panel section" id="drift">
        <h2>Rental model monitoring</h2>
        <p>
          Frozen model · Dubai contracts starting after 22 December 2026. These
          snapshots overlap and include source revisions. A change alone does
          not establish market drift.
        </p>
        {report.monitor.map((r) => (
          <div className="atlas-row" key={r.dataThrough}>
            <strong>
              Through {r.dataThrough} · {fmt(r.eligibleRows)} records
            </strong>
            <span>
              MAE {money(r.metrics.mae)} · Baseline{" "}
              {money(r.metrics.baseline_mae)}
            </span>
            <span>
              90% interval coverage {pct(r.metrics.interval_coverage)} · Unseen
              categories {pct(r.unknownCategoryRows / r.eligibleRows)}
            </span>
          </div>
        ))}
        <p>
          MAE change {money(last.metrics.mae - first.metrics.mae)} · Coverage
          change{" "}
          {(
            (last.metrics.interval_coverage - first.metrics.interval_coverage) *
            100
          ).toFixed(2)}{" "}
          percentage points. {last.segmentsWith200Rows} segments reach 200
          records. Valuations remain disabled.
        </p>
        <a href="https://datadubai.ae/terms/">
          Data Dubai · Dubai Land Department open data · CC BY 4.0
        </a>
      </section>
    </div>
  );
}
