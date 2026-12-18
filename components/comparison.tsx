"use client";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { compareSelection } from "@/lib/recommend";
import { emirateName } from "@/lib/atlas";
import { PageHeading, EmptyState } from "./ui";
import { SaveButton } from "./shortlist";
export function Comparison() {
  const params = useSearchParams(),
    items = compareSelection((params.get("ids") ?? "").split(","));
  return (
    <div className="page">
      <PageHeading
        eyebrow="A DIFFERENT PERSPECTIVE"
        title="Your options, side by side."
        description="Compare community characteristics. Local prices and commute times require verified data."
      />
      {!items.length ? (
        <EmptyState title="Choose communities to compare.">
          <Link href="/explore" className="button primary">
            Explore communities
          </Link>
        </EmptyState>
      ) : (
        <>
          <div className="table-scroll">
            <table className="comparison-table">
              <thead>
                <tr>
                  <th scope="col">Community</th>
                  {items.map((c) => (
                    <th scope="col" key={c.id}>
                      <Link href={`/communities/${c.id}`}>{c.name}</Link>
                      <span lang="ar">{c.arabic}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Emirate</th>
                  {items.map((c) => (
                    <td key={c.id}>{emirateName(c.emirate)}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Character</th>
                  {items.map((c) => (
                    <td key={c.id}>{c.description}</td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Lifestyle</th>
                  {items.map((c) => (
                    <td key={c.id}>
                      <div className="tags">
                        {c.tags.map((t) => (
                          <span key={t}>{t}</span>
                        ))}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row">Property types</th>
                  {items.map((c) => (
                    <td key={c.id}>{c.types.join(", ")}</td>
                  ))}
                </tr>
                {[
                  "Current sale prices",
                  "Annual rental estimates",
                  "Commute times",
                ].map((label) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    {items.map((c) => (
                      <td className="muted" key={c.id}>
                        Not yet verified
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <th scope="row">Your shortlist</th>
                  {items.map((c) => (
                    <td key={c.id}>
                      <SaveButton id={c.id} />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="muted">
            Comparison reflects this curated directory, not a comprehensive
            market inventory. No affordability ranking is inferred from missing
            prices.
          </p>
          <Link href="/explore" className="button secondary">
            Change comparison
          </Link>
        </>
      )}
    </div>
  );
}
