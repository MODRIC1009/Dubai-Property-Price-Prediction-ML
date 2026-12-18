import { communities, emirateName, emirates } from "@/lib/atlas";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  MapPin,
  ShieldCheck,
  Calculator,
} from "lucide-react";
import { PageHeading, CommunityCard } from "@/components/ui";
import { SaveButton } from "@/components/shortlist";
export function generateStaticParams() {
  return communities.map((c) => ({ id: c.id }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return {
    title: communities.find((c) => c.id === id)?.name ?? "Community not found",
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params,
    c = communities.find((c) => c.id === id);
  if (!c) notFound();
  const e = emirates.find((e) => e.id === c.emirate)!;
  const nearby = communities
    .filter((x) => x.emirate === c.emirate && x.id !== c.id)
    .slice(0, 3);
  return (
    <div className="page">
      <Link href={`/explore?emirate=${c.emirate}`} className="back-link">
        <ArrowLeft size={15} />
        Explore {e.name}
      </Link>
      <PageHeading
        eyebrow={`${emirateName(c.emirate)} · COMMUNITY GUIDE`}
        title={c.name}
        description={c.description}
      >
        <SaveButton id={c.id} />
      </PageHeading>
      <div className={`community-banner art-${c.emirate}`}>
        <span lang="ar">{c.arabic}</span>
        <div className="banner-caption">
          <MapPin size={18} />
          {c.lat.toFixed(3)}° N · {c.lng.toFixed(3)}° E{" "}
          <small>Approximate community centre</small>
        </div>
      </div>
      <div className="two-col section">
        <section className="panel">
          <div className="eyebrow">GET TO KNOW THE AREA</div>
          <h2>Life around {c.name}</h2>
          <p>{c.description}</p>
          <h4>Community characteristics</h4>
          <div className="tags large">
            {c.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <h4>Property types in this guide</h4>
          <div className="tags large">
            {c.types.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <p className="muted">
            These are broad community descriptions, not audited amenity counts
            or a promise of current listings. Visit in person and check the
            exact building and route.
          </p>
          <a
            href={c.source}
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            Community reference
            <ArrowUpRight size={15} />
          </a>
        </section>
        <section className="panel">
          <span className="tool-icon teal">
            <ShieldCheck />
          </span>
          <h2>Know what the data can tell you.</h2>
          <p>
            Current sale prices, rents and forecasts are not yet validated for
            this community.
          </p>
          <div className="info-box">
            <strong>{e.access}</strong>
            <p>
              Source discovery is separate from a connected, licensed and tested
              valuation dataset.
            </p>
          </div>
          <Link
            href={`/valuation?community=${c.id}`}
            className="button primary"
          >
            Check valuation coverage
            <ArrowUpRight size={16} />
          </Link>
          <Link href="/calculator" className="button secondary block-button">
            <Calculator size={16} />
            Build your cost scenario
          </Link>
          <a
            href={e.source}
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            Official emirate source
            <ArrowUpRight size={15} />
          </a>
        </section>
      </div>
      {nearby.length > 0 && (
        <section className="section">
          <div className="section-head">
            <h2>More places in {e.name}</h2>
            <Link href={`/explore?emirate=${c.emirate}`} className="text-link">
              View all
              <ArrowUpRight size={15} />
            </Link>
          </div>
          <div className="community-grid">
            {nearby.map((c) => (
              <CommunityCard key={c.id} community={c} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
