"use client";
import { useState } from "react";
import Link from "next/link";
import data from "@/lib/generated/abu-dhabi-benchmarks.json";
import { PageHeading } from "./ui";

const money = (n: number) =>
  new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: 0,
  }).format(n);
export function AbuDhabiBenchmarks() {
  const [query, setQuery] = useState("");
  const matches = (district: string) =>
    district.toLowerCase().includes(query.trim().toLowerCase());
  const sales = data.sales.filter((r) => matches(r.district));
  const rentals = data.rentals.filter((r) => matches(r.district));
  return (
    <div className="page">
      <PageHeading
        eyebrow="ABU DHABI · PUBLISHED EVIDENCE"
        title="A closer look at Abu Dhabi."
        description="District sales summaries and asking-rent benchmarks, with the sample behind every number."
      />
      <div className="notice">
        <p>
          <strong>Benchmarks describe a group of properties.</strong> They do
          not estimate an individual home. Sale prices come from registered
          transactions; rents are advertised asking prices. Differences in size
          and property mix affect these medians.
        </p>
      </div>
      <div className="stat-strip">
        <div>
          <span>SALES DISTRICTS</span>
          <strong>{data.sales.length}</strong>
        </div>
        <div>
          <span>RENTAL SEGMENTS</span>
          <strong>{data.rentals.length}</strong>
        </div>
        <div>
          <span>SNAPSHOT PUBLISHED</span>
          <strong className="stat-text">{data.generated}</strong>
        </div>
      </div>
      <form className="research-form" onSubmit={(e) => e.preventDefault()}>
        <label>
          Search district
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Yas Island"
          />
        </label>
      </form>
      <p role="status">
        {sales.length} sales districts and {rentals.length} rental segments
        match.
      </p>
      <section className="section">
        <h2>Registered sale prices</h2>
        <p>
          Last three complete months: {data.sales[0].period}. District-wide
          medians combine property types and sizes.
        </p>
        <div
          className="research-table"
          role="region"
          aria-label="Abu Dhabi sales table, scroll horizontally for all columns"
          tabIndex={0}
        >
          <table>
            <caption>Registered sales · district aggregates · AED</caption>
            <thead>
              <tr>
                <th scope="col">District</th>
                <th scope="col">Sales</th>
                <th scope="col">Median price</th>
                <th scope="col">Median AED / sq ft</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((r) => (
                <tr key={r.district}>
                  <th scope="row">{r.district}</th>
                  <td>{r.sales.toLocaleString("en-AE")}</td>
                  <td>{money(r.medianPrice)}</td>
                  <td>{r.medianPricePerSqft.toLocaleString("en-AE")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!sales.length && (
          <p>
            No sales districts match. Clear the search to see all districts.
          </p>
        )}
      </section>
      <section className="section">
        <h2>Annual asking rents</h2>
        <p>
          Listing snapshot: {data.generated}. Sale comparisons cover 12 months.
          These samples differ from the three-month district table above; do not
          combine them to calculate a yield.
        </p>
        <div
          className="research-table"
          role="region"
          aria-label="Abu Dhabi asking rents table, scroll horizontally for all columns"
          tabIndex={0}
        >
          <table>
            <caption>
              Advertised annual rent · not registered contract rent · AED
            </caption>
            <thead>
              <tr>
                <th scope="col">District</th>
                <th scope="col">Home type</th>
                <th scope="col">Bedrooms</th>
                <th scope="col">Asking rent / year</th>
                <th scope="col">Rent listings</th>
                <th scope="col">Registered sales / 12 months</th>
              </tr>
            </thead>
            <tbody>
              {rentals.map((r) => (
                <tr key={[r.district, r.propertyType, r.bedrooms].join("|")}>
                  <th scope="row">{r.district}</th>
                  <td>{r.propertyType}</td>
                  <td>{r.bedrooms}</td>
                  <td>{money(r.annualAskingRent)}</td>
                  <td>{r.listings}</td>
                  <td>{r.sales12m}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rentals.length && (
          <p>No rental segments match. Clear the search to see all segments.</p>
        )}
      </section>
      <section className="panel section">
        <h2>Source and scope</h2>
        <p>
          Source:{" "}
          <a href={data.sourceUrl} target="_blank" rel="noreferrer">
            {data.source}
          </a>
          . Published {data.generated}. Reused under{" "}
          <a href={data.licenseUrl} target="_blank" rel="noreferrer">
            {data.license}
          </a>
          . Columns selected and formatted for this page; the original values
          are preserved.{" "}
          <a href={data.methodologyUrl} target="_blank" rel="noreferrer">
            Read the publisher’s methodology.
          </a>
        </p>
        <p>
          This is a dated, versioned snapshot. It does not refresh live.
          Districts with no published row have no benchmark here, not a zero
          price.
        </p>
        <Link href="/rentals" className="button secondary">
          Explore Dubai contract rents
        </Link>
      </section>
    </div>
  );
}
