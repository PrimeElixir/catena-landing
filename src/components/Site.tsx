"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "@/components/SiteIcons";
import { CONTACT_EMAIL } from "@/lib/booking";
import { trackSiteEvent } from "@/lib/posthog";

const PRIMARY_NAV = [
  { href: "/records-to-demand", label: "Records-to-Demand" },
  { href: "/security", label: "Security & Governance" },
  { href: "/founding-firms", label: "Founding Program" },
] as const;

const FOOTER_LINKS = [
  { href: "/records-to-demand", label: "Records-to-Demand brief" },
  { href: "/founding-firms", label: "Founding Program" },
  { href: "/hiring", label: "Paralegal capacity" },
  { href: "/coexistence", label: "Works with your stack" },
  { href: "/security", label: "Security & governance" },
  { href: "/demo/catenamonday", label: "3-min walkthrough: Ninety seconds on Monday" },
  { href: "/conversation", label: "Book a conversation" },
  { href: "/privacy", label: "Website privacy" },
] as const;

export function isBareDemoPath(pathname: string | null): boolean {
  if (!pathname) return false;
  return (
    pathname === "/demo" ||
    pathname.startsWith("/demo/") ||
    pathname === "/catenamonday" ||
    pathname === "/demo-catenamonday"
  );
}

export { Arrow };

export function SiteHeader() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [darkBand, setDarkBand] = useState(false);
  const [drawerPath, setDrawerPath] = useState<string | null>(null);

  const hiddenForDemo = isBareDemoPath(pathname);
  const drawerOpen = drawerPath === (pathname ?? "__root__");

  useEffect(() => {
    if (hiddenForDemo) return;

    const updateHeaderTone = () => {
      const el = headerRef.current;
      if (!el) return;
      setScrolled(window.scrollY > 12);
      const headerHeight = el.offsetHeight || 70;
      const probeY = Math.max(10, headerHeight - 4);
      const bands = document.querySelectorAll(".band-obsidian");
      let overDark = false;
      for (const band of bands) {
        const rect = band.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          overDark = true;
          break;
        }
      }
      setDarkBand(overDark);
    };

    window.addEventListener("scroll", updateHeaderTone, { passive: true });
    window.addEventListener("resize", updateHeaderTone, { passive: true });
    updateHeaderTone();

    return () => {
      window.removeEventListener("scroll", updateHeaderTone);
      window.removeEventListener("resize", updateHeaderTone);
    };
  }, [hiddenForDemo, pathname]);

  if (hiddenForDemo) return null;

  const headerCls = [
    "site-header",
    scrolled ? "is-scrolled" : "",
    darkBand ? "is-dark-band" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header ref={headerRef} className={headerCls} id="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand-wordmark" aria-label="Catena Home">
          <span>CATENA</span>
          <span className="brand-os">OS</span>
        </Link>

        <nav aria-label="Primary navigation">
          <ul className="nav-links">
            {PRIMARY_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="nav-actions">
          <Link
            href="/conversation?intent=walkthrough"
            className="btn-primary btn-primary-sm"
            data-cta="nav_walkthrough"
            onClick={() =>
              trackSiteEvent("walkthrough_cta_clicked", {
                cta: "nav_walkthrough",
              })
            }
          >
            Book a matter walkthrough
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={drawerOpen}
            aria-controls="mobile-drawer"
            onClick={() =>
              setDrawerPath(drawerOpen ? null : (pathname ?? "__root__"))
            }
          >
            Menu
          </button>
        </div>
      </div>

      <div
        className={`mobile-drawer ${drawerOpen ? "is-open" : ""}`}
        id="mobile-drawer"
        hidden={!drawerOpen}
      >
        <ul>
          {PRIMARY_NAV.map((item) => (
            <li key={item.href}>
              <Link href={item.href} onClick={() => setDrawerPath(null)}>
                {item.label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/demo/catenamonday"
              onClick={() => setDrawerPath(null)}
            >
              Watch 3-min walkthrough: Ninety seconds on Monday
            </Link>
          </li>
        </ul>
        <Link
          href="/conversation?intent=walkthrough"
          className="btn-primary"
          onClick={() => {
            setDrawerPath(null);
            trackSiteEvent("walkthrough_cta_clicked", {
              cta: "mobile_nav_walkthrough",
            });
          }}
        >
          Book a matter walkthrough
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const pathname = usePathname();
  if (isBareDemoPath(pathname)) return null;

  return (
    <footer className="site-footer no-print">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand-wordmark">
              <span>CATENA</span>
              <span className="brand-os">OS</span>
            </Link>
            <p
              className="muted"
              style={{
                marginTop: "0.65rem",
                fontSize: "var(--text-sm)",
                maxWidth: "36ch",
              }}
            >
              AI-native pre-litigation operations for plaintiff personal injury
              law firms. Operated by Prime Elixir LLC d/b/a Catena (
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>).
            </p>
          </div>

          <ul className="footer-links">
            {FOOTER_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-legal">
          <span>
            Attorneys retain exclusive authority over legal advice, valuation,
            negotiation, and client representation.
          </span>
          <span className="data-mono">Prime Elixir LLC d/b/a Catena</span>
        </div>
      </div>
    </footer>
  );
}
