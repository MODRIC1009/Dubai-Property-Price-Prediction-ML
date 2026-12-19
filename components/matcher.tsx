"use client";
import { useState } from "react";
import { communities, tags, emirates, emirateName } from "@/lib/atlas";
import { recommend } from "@/lib/recommend";
import { PageHeading, CommunityCard, EmptyState } from "./ui";
import { SaveButton } from "./shortlist";
import { Sparkles } from "lucide-react";
export function Matcher() {
  const [selected, setSelected] = useState<string[]>([
      "Waterfront",
      "Residential",
    ]),
    [type, setType] = useState("Apartment"),
    [emirate, setEmirate] = useState(""),
    [anchor, setAnchor] = useState(""),
    [radius, setRadius] = useState(50);
  const point = communities.find((c) => c.id === anchor);
  const results = recommend({
    tags: selected,
    type,
    emirate,
    anchor: point,
    maxDistanceKm: radius,
  });
  return (
    <div className="page">
      <PageHeading
        eyebrow="START WITH WHAT MATTERS TO YOU"
        title="Find your kind of neighbourhood."
        description="A transparent preference match, based on community characteristics. Every result explains why it appears."
      />
      <div className="match-layout">
        <section className="panel match-controls">
          <h3>Your priorities</h3>
          <p>Choose the characteristics you want nearby.</p>
          <div className="preference-tags">
            {tags.map((t) => (
              <button
                key={t}
                aria-pressed={selected.includes(t)}
                className={selected.includes(t) ? "selected" : ""}
                onClick={() =>
                  setSelected((v) =>
                    v.includes(t) ? v.filter((x) => x !== t) : [...v, t],
                  )
                }
              >
                {t}
              </button>
            ))}
          </div>
          <label>
            Property type
            <select value={type} onChange={(e) => setType(e.target.value)}>
              {["Apartment", "Villa", "Townhouse", "Penthouse"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Emirate
            <select
              value={emirate}
              onChange={(e) => setEmirate(e.target.value)}
            >
              <option value="">Anywhere in the UAE</option>
              {emirates.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Near a community (optional)
            <select value={anchor} onChange={(e) => setAnchor(e.target.value)}>
              <option value="">No distance preference</option>
              {communities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          {anchor && (
            <label>
              Within {radius} km, straight-line
              <input
                type="range"
                min={5}
                max={200}
                step={5}
                value={radius}
                onChange={(e) => setRadius(+e.target.value)}
              />
            </label>
          )}
          <div className="info-box">
            <strong>How matching works</strong>
            <p>
              We count your matching tags, filter property types, and optionally
              filter approximate straight-line distance. This is not an ML
              prediction, commute estimate or affordability check.
            </p>
          </div>
        </section>
        <section>
          <div className="results-head">
            <span>
              <strong>{results.length}</strong> matching communities
            </span>
            <span>
              <Sparkles size={14} /> Your priorities, explained
            </span>
          </div>
          {!results.length ? (
            <EmptyState title="No places match these filters.">
              <p>Try broadening the emirate, property type or distance.</p>
            </EmptyState>
          ) : (
            <div className="match-grid">
              {results.map((r) => (
                <CommunityCard key={r.community.id} community={r.community}>
                  <div className="match-reason">
                    <strong>
                      {selected.length
                        ? `${r.matched.length} of ${selected.length} priorities matched`
                        : "No lifestyle priorities selected"}
                    </strong>
                    <span>
                      {r.matched.join(" · ") ||
                        "Matches your property and geography filters"}
                    </span>
                    {r.distance !== null && (
                      <span>
                        {r.distance.toFixed(1)} km straight-line from{" "}
                        {point?.name}
                      </span>
                    )}
                  </div>
                  <SaveButton id={r.community.id} />
                </CommunityCard>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
