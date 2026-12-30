import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Calculator,
  ShieldCheck,
  MapPin,
  ScanLine,
  SlidersHorizontal,
} from "lucide-react";
import { communities, emirates } from "@/lib/atlas";
import { CommunityCard } from "@/components/ui";
import { HomeMap } from "@/components/home-map";
export default function Home() {
  return (
    <div className="page home-page">
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="status-dot" />
            YOUR NEXT CHAPTER, BETTER INFORMED
          </div>
          <h1>
            Find your place.
            <br />
            <em>Know your possibilities.</em>
          </h1>
          <p>
            Explore the UAE’s neighbourhoods, compare your options, and see the
            real cost of your next move.
          </p>
          <div className="hero-actions">
            <Link className="button primary" href="/explore">
              Explore communities
              <ArrowRight size={17} />
            </Link>
            <Link className="button ghost" href="/calculator">
              Plan your purchase
              <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="hero-note">
            <ShieldCheck size={15} />
            Clear assumptions. Transparent sources. No invented prices.
          </div>
        </div>
        <div className="hero-visual" aria-hidden="true">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="hero-sun" />
          <div className="skyline">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="floating-card">
            <span className="floating-icon">
              <MapPin size={20} />
            </span>
            <div>
              <small>ONE CONNECTED PERSPECTIVE</small>
              <strong>7 emirates. Your next home.</strong>
            </div>
            <span className="floating-dot" />
          </div>
          <div className="hero-coordinate">25.2048° N &nbsp; 55.2708° E</div>
        </div>
      </section>
      <section className="stat-strip" aria-label="Platform coverage">
        <div>
          <span>GEOGRAPHIC REACH</span>
          <strong>
            07 <small>emirates</small>
          </strong>
        </div>
        <div>
          <span>CURATED DIRECTORY</span>
          <strong>
            {communities.length} <small>communities</small>
          </strong>
        </div>
        <div>
          <span>YOUR COMPARISON</span>
          <strong>
            03 <small>places, side by side</small>
          </strong>
        </div>
        <div>
          <span>OUR APPROACH</span>
          <strong className="stat-text">
            <ShieldCheck size={21} />
            Evidence first
          </strong>
        </div>
      </section>
      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">A LITTLE CLARITY GOES A LONG WAY</div>
            <h2>Make your next move with perspective.</h2>
          </div>
        </div>
        <div className="tool-grid">
          {[
            {
              icon: Compass,
              title: "Discover a neighbourhood",
              description:
                "From city skylines to quieter coastlines. Find the places that fit your priorities.",
              href: "/match",
              label: "Find your match",
              color: "teal",
            },
            {
              icon: Calculator,
              title: "Look beyond the price",
              description:
                "Understand your upfront cash, monthly payments and long-term ownership scenarios.",
              href: "/calculator",
              label: "Explore the numbers",
              color: "coral",
            },
            {
              icon: ScanLine,
              title: "Explore the ML research",
              description:
                "Compare historical models, baselines and uncertainty with reproducible research evidence.",
              href: "/research",
              label: "Open the research lab",
              color: "blue",
            },
          ].map((t) => (
            <Link href={t.href} className="tool-card" key={t.href}>
              <span className={`tool-icon ${t.color}`}>
                <t.icon size={23} />
              </span>
              <h3>{t.title}</h3>
              <p>{t.description}</p>
              <span className="text-link">
                {t.label}
                <ArrowRight size={15} />
              </span>
            </Link>
          ))}
        </div>
      </section>
      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">
              SEVEN EMIRATES. COUNTLESS POSSIBILITIES.
            </div>
            <h2>A wider view of home.</h2>
          </div>
          <Link className="text-link" href="/explore">
            Open explorer
            <ArrowUpRight size={16} />
          </Link>
        </div>
        <div className="map-section">
          <HomeMap />
          <div className="map-side">
            <div className="eyebrow">EXPLORE THE EMIRATES</div>
            {emirates.map((e) => (
              <Link href={`/explore?emirate=${e.id}`} key={e.id}>
                <span>
                  {e.name}
                  <small lang="ar">{e.arabic}</small>
                </span>
                <ArrowUpRight size={16} />
              </Link>
            ))}
            <p>
              <MapPin size={13} />
              Markers show approximate community centres.
            </p>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="section-head">
          <div>
            <div className="eyebrow">START EXPLORING</div>
            <h2>Different places. Different possibilities.</h2>
          </div>
          <Link href="/explore" className="text-link">
            View all communities
            <ArrowRight size={16} />
          </Link>
        </div>
        <div className="community-grid">
          {[communities[0], communities[9], communities[19]].map((c) => (
            <CommunityCard key={c.id} community={c} />
          ))}
        </div>
      </section>
      <section className="trust-banner">
        <ShieldCheck size={29} />
        <div>
          <h3>Good decisions start with honest information.</h3>
          <p>
            Community guides are curated. Calculators use your assumptions.
            Version 1.0 provides decision-support tools and historical research;
            current property valuations are outside its scope.
          </p>
        </div>
        <Link href="/methodology" className="button secondary">
          Our methodology
          <ArrowUpRight size={16} />
        </Link>
      </section>
    </div>
  );
}
