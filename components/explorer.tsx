"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Search, Map, LayoutGrid, X, ArrowRight } from "lucide-react";
import { communities, emirates, tags, emirateName } from "@/lib/atlas";
import { CommunityCard, EmptyState, PageHeading } from "./ui";
import { SaveButton } from "./shortlist";
const AtlasMap = dynamic(() => import("./atlas-map"), {
  ssr: false,
  loading: () => <div className="map-loading">Loading map…</div>,
});
export function Explorer() {
  const params = useSearchParams();
  const [emirate, setEmirate] = useState(params.get("emirate") ?? ""),
    [q, setQ] = useState(""),
    [tag, setTag] = useState(""),
    [view, setView] = useState("grid"),
    [compare, setCompare] = useState<string[]>([]);
  const results = useMemo(
    () =>
      communities.filter(
        (c) =>
          (!emirate || c.emirate === emirate) &&
          (!tag || c.tags.includes(tag)) &&
          `${c.name} ${c.arabic} ${emirateName(c.emirate)}`
            .toLowerCase()
            .includes(q.toLowerCase()),
      ),
    [emirate, q, tag],
  );
  return (
    <div className="page">
      <PageHeading
        eyebrow="THE UAE, NEIGHBOURHOOD BY NEIGHBOURHOOD"
        title="Find a place that feels like you."
        description="Explore a curated directory of communities across all seven emirates."
      />
      <div className="filter-panel">
        <label className="search-input">
          <Search size={18} />
          <input
            aria-label="Search communities"
            placeholder="Search a community or emirate…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </label>
        <select
          aria-label="Filter by emirate"
          value={emirate}
          onChange={(e) => setEmirate(e.target.value)}
        >
          <option value="">All emirates</option>
          {emirates.map((e) => (
            <option value={e.id} key={e.id}>
              {e.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by lifestyle"
          value={tag}
          onChange={(e) => setTag(e.target.value)}
        >
          <option value="">All lifestyles</option>
          {tags.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <div className="segmented">
          <button
            aria-label="Grid view"
            aria-pressed={view === "grid"}
            onClick={() => setView("grid")}
            className={view === "grid" ? "selected" : ""}
          >
            <LayoutGrid size={18} />
          </button>
          <button
            aria-label="Map view"
            aria-pressed={view === "map"}
            onClick={() => setView("map")}
            className={view === "map" ? "selected" : ""}
          >
            <Map size={18} />
          </button>
        </div>
      </div>
      <div className="results-head">
        <span>
          <strong>{results.length}</strong> communities to explore
        </span>
        <span>Curated guides · Prices are not supplied</span>
      </div>
      {view === "map" && (
        <div className="explorer-map">
          <AtlasMap items={results} />
        </div>
      )}
      {!results.length ? (
        <EmptyState title="No communities match these filters.">
          <button
            className="button secondary"
            onClick={() => {
              setQ("");
              setEmirate("");
              setTag("");
            }}
          >
            Reset filters
          </button>
        </EmptyState>
      ) : (
        <div className="community-grid">
          {results.map((c) => (
            <CommunityCard key={c.id} community={c}>
              <div className="card-actions">
                <SaveButton id={c.id} />
                <label className="compare-check">
                  <input
                    type="checkbox"
                    checked={compare.includes(c.id)}
                    disabled={!compare.includes(c.id) && compare.length >= 3}
                    onChange={() =>
                      setCompare((v) =>
                        v.includes(c.id)
                          ? v.filter((i) => i !== c.id)
                          : [...v, c.id],
                      )
                    }
                  />
                  Compare
                </label>
              </div>
            </CommunityCard>
          ))}
        </div>
      )}
      {compare.length > 0 && (
        <div className="compare-bar">
          <div>
            <strong>{compare.length} of 3 selected</strong>
            <span>
              {compare
                .map((id) => communities.find((c) => c.id === id)?.name)
                .join(" · ")}
            </span>
          </div>
          <button
            className="icon-button"
            aria-label="Clear comparison"
            onClick={() => setCompare([])}
          >
            <X size={18} />
          </button>
          <Link
            href={`/compare?ids=${compare.join(",")}`}
            className="button primary"
          >
            Compare places
            <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}
