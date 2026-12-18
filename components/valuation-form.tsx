"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { communities, emirates, money } from "@/lib/atlas";
import {
  valuationSchema,
  valuationResultSchema,
  type ValuationInput,
  type ValuationResult,
} from "@/lib/valuation";
import { PageHeading } from "./ui";
import {
  ShieldCheck,
  ScanLine,
  ArrowRight,
  Check,
  Clock3,
  FileCheck2,
} from "lucide-react";
import Link from "next/link";
export function ValuationForm() {
  const params = useSearchParams(),
    initial =
      communities.find((c) => c.id === params.get("community")) ??
      communities[0];
  const [input, setInput] = useState<ValuationInput>({
    emirate: initial.emirate,
    community: initial.id,
    propertyType: "Apartment",
    bedrooms: 2,
    bathrooms: 2,
    areaSqft: 1200,
    purpose: "sale",
  });
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [result, setResult] = useState<ValuationResult | null>(null);
  function set<K extends keyof ValuationInput>(
    key: K,
    value: ValuationInput[K],
  ) {
    setInput((v) => ({ ...v, [key]: value }));
    setResult(null);
    setError("");
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = valuationSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/valuation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok && res.status !== 503)
        throw new Error(data.message ?? "Unable to check this property");
      setResult(valuationResultSchema.parse(data));
    } catch {
      setError("We could not check this property. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="page">
      <PageHeading
        eyebrow="EVIDENCE BEFORE ESTIMATES"
        title="A price needs perspective."
        description="Check whether a validated model can support your property. Every available estimate includes its evidence and uncertainty."
      />
      <div className="notice">
        <ShieldCheck size={20} />
        <p>
          <strong>Valuation coverage is being established.</strong> The original
          historical model is not used for current prices. Check your property
          below; unsupported requests receive no invented estimate.
        </p>
      </div>
      <div className="two-col section">
        <form className="panel" onSubmit={submit}>
          <div className="panel-title">
            <span className="step">01</span>
            <h2>Tell us about the property</h2>
          </div>
          <div className="segmented purpose-toggle">
            {["sale", "rent"].map((p) => (
              <button
                type="button"
                key={p}
                className={input.purpose === p ? "selected" : ""}
                aria-pressed={input.purpose === p}
                onClick={() => set("purpose", p as "sale" | "rent")}
              >
                {p === "sale" ? "Sale price" : "Annual rent"}
              </button>
            ))}
          </div>
          <div className="form-grid">
            <label>
              Emirate
              <select
                value={input.emirate}
                onChange={(e) => {
                  setInput((v) => ({
                    ...v,
                    emirate: e.target.value,
                    community: communities.find(
                      (c) => c.emirate === e.target.value,
                    )!.id,
                  }));
                  setResult(null);
                }}
              >
                {emirates.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Community
              <select
                value={input.community}
                onChange={(e) => set("community", e.target.value)}
              >
                {communities
                  .filter((c) => c.emirate === input.emirate)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Property type
              <select
                value={input.propertyType}
                onChange={(e) =>
                  set(
                    "propertyType",
                    e.target.value as ValuationInput["propertyType"],
                  )
                }
              >
                {["Apartment", "Villa", "Townhouse", "Penthouse"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Bedrooms
              <select
                value={input.bedrooms}
                onChange={(e) => set("bedrooms", +e.target.value)}
              >
                {Array.from({ length: 13 }, (_, i) => (
                  <option key={i} value={i}>
                    {i === 0 ? "Studio" : i}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Bathrooms
              <input
                type="number"
                min={1}
                max={15}
                required
                value={input.bathrooms}
                onChange={(e) => set("bathrooms", +e.target.value)}
              />
            </label>
            <label>
              Unit area (sqft)
              <input
                type="number"
                min={100}
                max={50000}
                required
                value={input.areaSqft}
                onChange={(e) => set("areaSqft", +e.target.value)}
              />
            </label>
            <label className="full-width">
              Asking {input.purpose === "sale" ? "price" : "annual rent"} (AED,
              optional)
              <input
                type="number"
                min={1}
                max={1e9}
                placeholder="Enter the advertised amount"
                value={input.askingPrice ?? ""}
                onChange={(e) =>
                  set(
                    "askingPrice",
                    e.target.value ? +e.target.value : undefined,
                  )
                }
              />
            </label>
          </div>
          <p className="field-help">
            Use the individual unit's verified floor area, not the whole
            building or plot area.
          </p>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button className="button primary full-width" disabled={busy}>
            {busy ? "Checking evidence…" : "Check valuation availability"}
            <ArrowRight size={17} />
          </button>
        </form>
        <section className="panel valuation-result" aria-live="polite">
          {!result ? (
            <>
              <span className="tool-icon teal">
                <ScanLine size={28} />
              </span>
              <h2>
                A number is only as good
                <br />
                as the evidence behind it.
              </h2>
              <p>
                When a supported model is available, your report will include:
              </p>
              <ul className="check-list">
                <li>
                  <Check />
                  An estimate with a calibrated range
                </li>
                <li>
                  <Check />
                  Comparable records with dates
                </li>
                <li>
                  <Check />
                  Model version and data freshness
                </li>
                <li>
                  <Check />
                  Clear coverage and limitations
                </li>
              </ul>
              <Link href="/methodology" className="text-link">
                Read the model release criteria
                <ArrowRight size={15} />
              </Link>
            </>
          ) : result.status === "unavailable" ? (
            <>
              <span className="tool-icon coral">
                <Clock3 size={27} />
              </span>
              <span className="badge amber">
                INSUFFICIENT VALIDATED EVIDENCE
              </span>
              <h2>No reliable estimate yet.</h2>
              <p>{result.message}</p>
              <div className="info-box">
                <strong>Your next useful step</strong>
                <p>
                  Use the asking price to explore ownership costs, and compare
                  community characteristics while coverage is established.
                </p>
              </div>
              <Link href="/calculator" className="button primary">
                Calculate ownership costs
                <ArrowRight size={16} />
              </Link>
              <Link
                href={`/communities/${input.community}`}
                className="button secondary block-button"
              >
                Explore this community
              </Link>
            </>
          ) : (
            <>
              <span className="tool-icon teal">
                <FileCheck2 />
              </span>
              <span className="eyebrow">{result.target}</span>
              <h2 className="price-result">{money(result.estimate!)}</h2>
              <p>
                {Math.round((result.coverage ?? 0) * 100)}% nominal prediction
                interval
              </p>
              <strong>
                {money(result.lower!)} – {money(result.upper!)}
              </strong>
              <p>{result.message}</p>
              <dl>
                <dt>Data through</dt>
                <dd>{result.dataThrough}</dd>
                <dt>Model version</dt>
                <dd>{result.modelVersion}</dd>
              </dl>
              {input.askingPrice && (
                <div className="info-box">
                  Asking amount is{" "}
                  {Math.abs(
                    (input.askingPrice / result.estimate! - 1) * 100,
                  ).toFixed(1)}
                  % {input.askingPrice > result.estimate! ? "above" : "below"}{" "}
                  the central estimate. This difference alone does not establish
                  mispricing.
                </div>
              )}
              {result.comparables?.length ? (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Area</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.comparables.map((c) => (
                        <tr key={c.id}>
                          <td>{c.date}</td>
                          <td>{c.areaSqft} sqft</td>
                          <td>{money(c.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
