"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MapPinned,
  Compass,
  Calculator,
  ChartNoAxesCombined,
  ShieldCheck,
  Bookmark,
  ArrowUpRight,
  House,
  Menu,
  X,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
const nav = [
  { href: "/", label: "Overview", icon: House },
  { href: "/explore", label: "Explore communities", icon: Compass },
  { href: "/market", label: "Market intelligence", icon: ChartNoAxesCombined },
  { href: "/research", label: "ML research lab", icon: Sparkles },
  {
    href: "/valuation",
    label: "Property valuation",
    icon: ChartNoAxesCombined,
  },
  { href: "/calculator", label: "Ownership calculator", icon: Calculator },
  { href: "/match", label: "Find your neighbourhood", icon: Sparkles },
  { href: "/saved", label: "Your shortlist", icon: Bookmark },
];
export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(),
    [open, setOpen] = useState(false);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <Link className="brand" href="/" onClick={() => setOpen(false)}>
          <span className="brand-icon">
            <MapPinned size={23} />
          </span>
          <span>
            Property
            <span className="brand-bottom">
              ATLAS <b>UAE</b>
            </span>
          </span>
        </Link>
        <button
          className="mobile-close icon-button"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        >
          <X />
        </button>
        <div className="nav-label">YOUR PROPERTY COMPASS</div>
        <nav aria-label="Main navigation">
          {nav.map((n) => (
            <Link
              onClick={() => setOpen(false)}
              key={n.href}
              href={n.href}
              className={`nav-item ${path === n.href ? "active" : ""}`}
            >
              <n.icon size={18} />
              {n.label}
              {n.href === "/valuation" && <span className="tiny">BETA</span>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="coverage-mini">
            <span className="status-dot" />
            Seven emirates. One perspective.
            <p>
              Built around evidence.
              <br />
              Designed for better decisions.
            </p>
          </div>
          <Link
            href="/methodology"
            className={`nav-item ${path === "/methodology" ? "active" : ""}`}
            onClick={() => setOpen(false)}
          >
            <ShieldCheck size={18} />
            Data & methodology
            <ArrowUpRight size={14} />
          </Link>
          <span className="sidebar-footer">
            INDEPENDENT PROPERTY INTELLIGENCE
          </span>
        </div>
      </aside>
      {open && (
        <button
          aria-label="Close navigation overlay"
          className="mobile-overlay"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu icon-button"
              aria-label="Open navigation"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </button>
            <span className="topbar-title">
              A clearer view of UAE real estate
            </span>
          </div>
          <div className="topbar-right">
            <span className="country-label">
              <span className="flag" />
              United Arab Emirates
            </span>
            <span className="divider" />
            <Link href="/methodology" className="beta-pill">
              Public beta
            </Link>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="site-footer">
          <span>© {new Date().getFullYear()} UAE Property Atlas</span>
          <span>
            Independent research project · Not affiliated with a government
            authority
          </span>
          <Link href="/methodology#privacy">Privacy & sources</Link>
        </footer>
      </div>
    </>
  );
}
