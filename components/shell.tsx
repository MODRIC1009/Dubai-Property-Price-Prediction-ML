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
import { useEffect, useRef, useState } from "react";
const nav = [
  { href: "/", label: "Overview", icon: House },
  { href: "/explore", label: "Explore communities", icon: Compass },
  { href: "/market", label: "Market intelligence", icon: ChartNoAxesCombined },
  { href: "/rentals", label: "Rental evidence", icon: House },
  { href: "/research", label: "ML research lab", icon: Sparkles },
  { href: "/guide", label: "Evidence guide", icon: Compass },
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
  const [mobile, setMobile] = useState(false);
  const navigation = useRef<HTMLElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 760px)");
    const update = () => {
      setMobile(media.matches);
      if (!media.matches) setOpen(false);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (open && mobile)
      navigation.current
        ?.querySelector<HTMLButtonElement>(".mobile-close")
        ?.focus();
    else if (wasOpen.current && mobile)
      document.getElementById("open-navigation")?.focus();
    wasOpen.current = open;
  }, [open, mobile]);
  function closeNavigation() {
    setOpen(false);
  }
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <aside
        ref={navigation}
        id="atlas-navigation"
        inert={mobile && !open}
        className={`sidebar ${open ? "open" : ""}`}
        onKeyDown={(e) => {
          if (e.key === "Escape") closeNavigation();
          if (open && mobile && e.key === "Tab") {
            const items = [
              ...(navigation.current?.querySelectorAll<HTMLElement>(
                "a[href],button",
              ) ?? []),
            ];
            const first = items[0],
              last = items[items.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last?.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first?.focus();
            }
          }
        }}
      >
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
          onClick={closeNavigation}
        >
          <X />
        </button>
        <div className="nav-label">YOUR PROPERTY COMPASS</div>
        <nav aria-label="Main navigation">
          {nav.map((n) => (
            <Link
              onClick={() => setOpen(false)}
              key={n.href}
              aria-current={path === n.href ? "page" : undefined}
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
          tabIndex={-1}
          onClick={closeNavigation}
        />
      )}
      <div className="workspace" inert={mobile && open}>
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu icon-button"
              id="open-navigation"
              aria-controls="atlas-navigation"
              aria-expanded={open}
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
        <main id="main" tabIndex={-1}>
          {children}
        </main>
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
