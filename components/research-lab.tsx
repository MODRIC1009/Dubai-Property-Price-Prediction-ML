"use client";
import { useState } from "react";
import Link from "next/link";
import { PageHeading } from "./ui";
import model from "@/lib/generated/transaction-model.json";
import challenger from "@/lib/generated/challenger-evaluation.json";
import rentalStudy from "@/lib/generated/rental-feasibility.json";
import rentalRegistry from "@/lib/generated/rental-registry.json";
import rentalForward from "@/lib/generated/rental-forward.json";
import { researchEstimate, type PortableModel } from "@/lib/research";
const currency = (n: number) =>
  new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: 0,
  }).format(n);
const areas = Object.keys(model.areaMap).sort();
export function ResearchLab() {
  const [area, setArea] = useState(areas[0]),
    [project, setProject] = useState(""),
    [size, setSize] = useState(100),
    [beds, setBeds] = useState(2),
    [registration, setRegistration] = useState("Ready"),
    [result, setResult] = useState<ReturnType<typeof researchEstimate> | null>(
      null,
    ),
    [error, setError] = useState("");
  const report = model.report,
    metrics = report.metrics;
  function calculate(e: React.FormEvent) {
    e.preventDefault();
    try {
      setResult(
        researchEstimate(model as PortableModel, {
          area,
          project,
          areaSqm: size,
          bedrooms: beds,
          registration,
        }),
      );
      setError("");
    } catch (e) {
      setResult(null);
      setError((e as Error).message);
    }
  }
  return (
    <div className="page">
      <PageHeading
        eyebrow="REPRODUCIBLE MACHINE LEARNING"
        title="Inspect the evidence. Explore the model."
        description="Free research on Dubai registered apartment transactions, rentals and aggregate sales activity. The datasets, evaluation and limitations are visible."
      />
      <Link className="button" href="/insights#models">Compare models and inspect drift</Link>
      <section className="panel section" aria-label="Sales activity research">
        <h2>Historical sales activity forecasts</h2>
        <p>Compare four fixed methods across twelve months of observed aggregate sales value, using earlier months only for each prediction. This is an activity study, not a property-price index or current forecast.</p>
        <Link className="button" href="/research/activity">Inspect the time-series audit</Link>
      </section>
      <section className="notice" aria-label="Challenger model audit">
        <h2>New challenger: stronger historical results</h2>
        <p>
          A separate categorical gradient-boosting model achieved AED{" "}
          {Math.round(challenger.metrics.mae).toLocaleString("en-AE")} mean absolute
          error versus AED{" "}
          {Math.round(challenger.metrics.baseline_mae).toLocaleString("en-AE")} for its
          baseline, with {(challenger.metrics.median_ape * 100).toFixed(1)}%
          median percentage error across {challenger.test_n.toLocaleString("en-AE")}{" "}
          transactions. Its 90% interval covered{" "}
          {(challenger.metrics.interval_coverage * 100).toFixed(1)}% of
          observations.
        </p>
        <p>
          <strong>Awaiting fresh forward evaluation.</strong> This historical
          test period was already observed during earlier research. The
          challenger is not the browser model below and is not approved for
          valuations. A weekly workflow checks newly published outcomes after{" "}
          {challenger.forwardHoldoutAfter}; it cannot approve a model
          automatically.{" "}
          <a href="https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/actions/workflows/model-monitor.yml">
            Inspect monitoring runs and reports
          </a>
          .
        </p>
      </section>
      <section className="panel section" aria-label="Rental registry model audit">
        <h2>Rental research: 2.84 million registered contracts</h2>
        <p>
          A fixed Ridge model was trained on January 2024–June 2025 leases,
          calibrated on July–December 2025 and tested on January–November 2026.
          The eligible population is Dubai residential single-unit flats with
          zero to four bedrooms. No paid data or inference service was used.
        </p>
        <div className="research-table">
          <table>
            <caption>Retrospective rental evaluation · {rentalRegistry.counts.test.toLocaleString("en-AE")} test contracts</caption>
            <thead><tr><th scope="col">Measure</th><th scope="col">Result</th></tr></thead>
            <tbody>
              <tr><th scope="row">Model mean absolute error</th><td>{currency(rentalRegistry.metrics.mae)}</td></tr>
              <tr><th scope="row">Segmented median baseline error</th><td>{currency(rentalRegistry.metrics.baseline_mae)}</td></tr>
              <tr><th scope="row">Median percentage error</th><td>{(rentalRegistry.metrics.median_ape * 100).toFixed(2)}%</td></tr>
              <tr><th scope="row">Observed coverage of 90% intervals</th><td>{(rentalRegistry.metrics.interval_coverage * 100).toFixed(2)}%</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          {rentalRegistry.segmentSummary.numericalCriteriaPass} of {rentalRegistry.segmentSummary.atLeast200TestRows} segments
          with at least 200 test records passed the provisional numerical criteria.
          <strong> No segment is approved for public valuations.</strong> Dates
          describe lease starts, not registration times; property identities and
          interior-area semantics are not independently verified. Passing segments
          need a new evaluation after selection.
        </p>
        <p>
          <a href={rentalRegistry.source}>{rentalRegistry.attribution}</a> · {rentalRegistry.licence}.{" "}
          <a href="https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/blob/main/reports/rental_registry_evaluation.json">Read metrics, segment results and source checksums</a>.
        </p>
      </section>
      <section className="panel section" aria-label="Post-freeze rental evaluation">
        <h2>Fresh rental audit: lease starts after the model freeze</h2>
        <p>
          The unchanged model was evaluated on {rentalForward.eligibleRows.toLocaleString("en-AE")} eligible
          contracts starting {rentalForward.dateFrom} to {rentalForward.dateThrough},
          after the {rentalForward.boundaryExclusive} freeze boundary. The model,
          calibration, baseline and selection of {rentalForward.preselectedSegments} segments
          were fixed before these outcomes were evaluated.
        </p>
        <div className="research-table">
          <table>
            <caption>Post-freeze lease-start audit: overall cohort, not approved valuations</caption>
            <thead><tr><th scope="col">Measure</th><th scope="col">Result</th></tr></thead>
            <tbody>
              <tr><th scope="row">Model mean absolute error</th><td>{currency(rentalForward.metrics.mae)}</td></tr>
              <tr><th scope="row">Frozen baseline error</th><td>{currency(rentalForward.metrics.baseline_mae)}</td></tr>
              <tr><th scope="row">Median percentage error</th><td>{(rentalForward.metrics.median_ape * 100).toFixed(2)}%</td></tr>
              <tr><th scope="row">Observed coverage of 90% intervals</th><td>{(rentalForward.metrics.interval_coverage * 100).toFixed(2)}%</td></tr>
              <tr><th scope="row">Preselected segments reaching 200 new observations</th><td>{rentalForward.segmentsWith200Rows} of {rentalForward.preselectedSegments}</td></tr>
              <tr><th scope="row">Rows with an unfamiliar area or project</th><td>{rentalForward.unknownCategoryRows}</td></tr>
            </tbody>
          </table>
        </div>
        <p><strong>Individual segments still lack enough new observations.</strong> Overall
          error improvement does not establish reliable performance for every
          neighbourhood. This is a short, incomplete-month sample. Lease starts
          are not registration timestamps, and stable property IDs are absent;
          the audit does not prove point-in-time or property-disjoint performance.
          Public rental predictions remain unavailable.</p>
        <p><a href={rentalForward.sourcePage}>{rentalForward.attribution}</a>,
          CC BY 4.0. <a href="https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/blob/main/reports/rental_forward_evaluation.json">Inspect every preselected segment and the frozen checksums</a>.</p>
      </section>
      <section className="notice" aria-label="Earlier rental model feasibility audit">
        <h2>Earlier feasibility study: the 500-contract sample</h2>
        <p>
          The free 500-contract sample from{" "}
          <a href={rentalStudy.source}>Happy Endpoint</a> yielded{" "}
          {rentalStudy.counts.eligible} eligible residential records:{" "}
          {rentalStudy.counts.training} for training,{" "}
          {rentalStudy.counts.calibration} for calibration and{" "}
          {rentalStudy.counts.test} for testing. The target is annualized
          contractual rent, not an asking rent.
        </p>
        <p>
          Model error was AED{" "}
          {Math.round(rentalStudy.metrics.mae).toLocaleString("en-AE")} versus AED{" "}
          {Math.round(rentalStudy.metrics.baseline_mae).toLocaleString("en-AE")} for
          the baseline. The experiment fails the baseline comparison, minimum
          test size and interval-width requirements.{" "}
          <strong>No rental predictions are enabled.</strong> Source licence: CC
          BY 4.0; credit Happy Endpoint.{" "}
          <a href="https://github.com/MODRIC1009/Dubai-Property-Price-Prediction-ML/blob/main/reports/rental_feasibility.json">
            Read the full evaluation
          </a>
          .
        </p>
      </section>
      <div className="notice">
        <p>
          <strong>Research only — not released for property valuation.</strong>{" "}
          This model did not beat the simple baseline on overall test MAE.
          Outputs describe a fixed December 2026 snapshot, not today's sale
          price. Do not use them to make an offer, obtain a loan or assess
          investment suitability.
        </p>
      </div>
      <div className="stat-strip">
        <div>
          <span>HELD-OUT TRANSACTIONS</span>
          <strong>{report.audit.test.toLocaleString("en-AE")}</strong>
        </div>
        <div>
          <span>MEDIAN PERCENTAGE ERROR</span>
          <strong>{(metrics.median_ape * 100).toFixed(2)}%</strong>
        </div>
        <div>
          <span>90% INTERVAL COVERAGE</span>
          <strong>{(metrics.interval_coverage * 100).toFixed(2)}%</strong>
        </div>
        <div>
          <span>DATA THROUGH</span>
          <strong className="stat-text">{report.dataThrough}</strong>
        </div>
      </div>
      <section className="section two-col">
        <article className="panel">
          <h2>Experiment with the snapshot</h2>
          <p className="muted">
            Inputs stay in this browser. Cadastral area names may differ from
            community marketing names. Registration area is measured in square
            metres.
          </p>
          <form
            onSubmit={calculate}
            className="research-form"
            onChange={() => setResult(null)}
          >
            <label>
              Registered area
              <select
                value={area}
                onChange={(e) => {
                  setArea(e.target.value);
                  setProject("");
                }}
              >
                {areas.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
            <label>
              Registered project (optional)
              <select
                value={project}
                onChange={(e) => setProject(e.target.value)}
              >
                <option value="">Undisclosed / unknown project</option>
                {Object.keys(model.projectMap)
                  .filter((p) => p.startsWith(area + " | "))
                  .sort()
                  .map((p) => (
                    <option value={p} key={p}>
                      {p.slice(area.length + 3)}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Registration
              <select
                value={registration}
                onChange={(e) => setRegistration(e.target.value)}
              >
                <option>Ready</option>
                <option>Off-Plan</option>
              </select>
            </label>
            <label>
              Bedrooms
              <select
                value={beds}
                onChange={(e) => setBeds(Number(e.target.value))}
              >
                {[0, 1, 2, 3, 4].map((b) => (
                  <option key={b} value={b}>
                    {b === 0 ? "Studio" : b}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Registered area · m²
              <input
                type="number"
                min="20"
                max="1000"
                step="0.01"
                required
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
              />
            </label>
            <button className="button primary" type="submit">
              Run research experiment
            </button>
          </form>
          {error && <p role="alert">{error}</p>}
          {result && (
            <div className="notice" role="status">
              <p>
                <strong>
                  Experimental snapshot output: {currency(result.estimate)}
                </strong>
                <br />
                Nominal 90% interval: {currency(result.lower)}–
                {currency(result.upper)}.<br />
                Interval performance is measured across the held-out sample, not
                guaranteed for this property. Missing project details reduce
                specificity.
              </p>
              {result.explanation && <div><h3>What shaped this estimate?</h3>
              <p>Linear SHAP starts at {currency(Math.exp(result.explanation.base))}, the geometric mean fitted price. Multiply by each factor below to recover the estimate before rounding.</p>
              {result.explanation.terms.map((v,i)=><div className="atlas-row" key={i}><span>{["Floor area","Bedrooms","Time","Registration","District history","Project history"][i]}</span><strong>{Math.exp(v).toFixed(3)}×</strong></div>)}
              <p>Each factor compares one input with its training mean on the log-price scale. Correlated features can share information. These are model associations, not causal effects.</p></div>}
            </div>
          )}
        </article>
        <article className="panel">
          <h2>How the experiment was evaluated</h2>
          <ol className="prose-list">
            <li>Training: January 2023–June 2025.</li>
            <li>
              Candidate selection: July–December 2025. Ridge beat histogram
              gradient boosting on validation MAE.
            </li>
            <li>Refit selected candidate through December 2025.</li>
            <li>Interval calibration: January–June 2026.</li>
            <li>Untouched test: July–14 December 2026.</li>
          </ol>
          <p>
            Area and project price-per-square-foot encodings use training data
            only, with smoothing and leave-one-out training values. No
            price-derived field from the prediction target enters inference.
          </p>
          <div className="research-table">
            <table>
              <thead>
                <tr>
                  <th>Test measure</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Ridge MAE</td>
                  <td>{currency(metrics.mae)}</td>
                </tr>
                <tr>
                  <td>Area/registration/bedroom baseline MAE</td>
                  <td>{currency(metrics.baseline_mae)}</td>
                </tr>
                <tr>
                  <td>R²</td>
                  <td>{metrics.r2.toFixed(3)}</td>
                </tr>
                <tr>
                  <td>Predictions within 20%</td>
                  <td>{(metrics.within_20_percent * 100).toFixed(1)}%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>
      </section>
      <section className="panel section">
        <h2>Data provenance and limitations</h2>
        <p>
          {report.audit.inputRows.toLocaleString("en-AE")} source rows;{" "}
          {report.audit.retainedRows.toLocaleString("en-AE")} retained after the
          documented population filters. No synthetic transactions were added.
        </p>
        <ul className="prose-list">
          {report.limitations.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        <p>
          Dubai Real Estate Data (dubairealestatedata.com), based on Dubai Land
          Department open data. Derived model and statistics; not affiliated
          with or endorsed by DLD.
        </p>
        <a
          className="text-link"
          href={report.source + "/tree/" + report.revision}
          target="_blank"
          rel="noreferrer"
        >
          Pinned source, data dictionary and Dubai Open Data Licence ↗
        </a>
        <p className="muted">
          Model version: {report.version}. Model parameters are downloaded with
          this page; no paid inference API is used.
        </p>
      </section>
    </div>
  );
}
