"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Arrow } from "@/components/SiteIcons";
import { CONTACT_EMAIL } from "@/lib/booking";
import { getFilmEngagementContext } from "@/lib/film";
import { trackSiteEvent } from "@/lib/posthog";

const PRIMARY_NAV = [
  { href: "/#bill-to-draft", label: "How it works" },
  { href: "/#roles", label: "By role" },
  { href: "/records-to-demand", label: "Records-to-Demand" },
  { href: "/guides", label: "Guides" },
  { href: "/security", label: "Security & Governance" },
  { href: "/founding-firms", label: "Founding Program" },
] as const;

const PLATFORM_FOOTER_LINKS = [
  { href: "/records-to-demand", label: "Records-to-Demand brief" },
  { href: "/guides", label: "Pre-Litigation Guides" },
  { href: "/coexistence", label: "Works with your stack" },
  {
    href: "/demo/shell-make-time",
    label: "90-second film: She\u2019ll Make Time",
  },
  { href: "/hiring", label: "Keep five files moving while you hire" },
] as const;

const GOVERNANCE_FOOTER_LINKS = [
  { href: "/security", label: "Security & Governance" },
  { href: "/founding-firms", label: "Founding Program" },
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

function BrandMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 26 26"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="2.5"
        y="6.5"
        width="12.5"
        height="13"
        rx="6.25"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <rect
        x="11"
        y="6.5"
        width="12.5"
        height="13"
        rx="6.25"
        stroke="#4F46E5"
        strokeWidth="2.2"
      />
    </svg>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [darkBand, setDarkBand] = useState(false);
  const [drawerPath, setDrawerPath] = useState<string | null>(null);

  const hiddenForDemo = isBareDemoPath(pathname);
  const drawerOpen = drawerPath === (pathname ?? "__root__");

  const handleNavClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string,
    closeMobileDrawer = false,
  ) => {
    if (closeMobileDrawer) {
      setDrawerPath(null);
    }
    if (pathname === "/" && href.startsWith("/#")) {
      const targetId = href.slice(2);
      const target = document.getElementById(targetId);
      if (target) {
        event.preventDefault();
        const reducedMotion = Boolean(
          window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        );
        window.history.replaceState(null, "", `/#${targetId}`);
        target.scrollIntoView({
          behavior: reducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    }
  };

  useEffect(() => {
    if (hiddenForDemo) return;

    const updateHeaderTone = () => {
      const el = headerRef.current;
      if (!el) return;
      setScrolled(window.scrollY > 12);
      const headerHeight = el.offsetHeight || 72;
      const probeY = Math.max(10, headerHeight - 4);
      const bands = document.querySelectorAll(".band-obsidian, .section-dark");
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
          <BrandMark size={26} />
          <span className="brand-name-text">Catena</span>
        </Link>

        <nav aria-label="Primary navigation">
          <ul className="nav-links">
            {PRIMARY_NAV.map((item) => {
              const active =
                pathname === item.href ||
                (item.href === "/guides" &&
                  Boolean(pathname?.startsWith("/guides/")));
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={(event) => handleNavClick(event, item.href)}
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
                ...getFilmEngagementContext(),
              })
            }
          >
            Book a walkthrough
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
          {PRIMARY_NAV.map((item) => {
            const active =
              pathname === item.href ||
              (item.href === "/guides" &&
                Boolean(pathname?.startsWith("/guides/")));
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={(event) => handleNavClick(event, item.href, true)}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
          <li>
            <Link
              href="/demo/shell-make-time"
              onClick={() => {
                setDrawerPath(null);
                trackSiteEvent("film_nav_clicked", {
                  source: "mobile_drawer",
                });
              }}
            >
              Watch the 90-second film: She&rsquo;ll Make Time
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
              ...getFilmEngagementContext(),
            });
          }}
        >
          Book a 15-minute walkthrough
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
        <div className="footer-grid-v2">
          <div className="footer-brand-v2">
            <Link href="/" className="brand-wordmark" aria-label="Catena Home">
              <BrandMark size={24} />
              <span className="brand-name-text">Catena</span>
            </Link>
            <p className="footer-brand-desc">
              Managed pre-litigation operations for plaintiff injury firms.
            </p>
            <a className="footer-email-link" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </div>

          <div className="footer-col-v2">
            <div className="footer-col-title">Platform</div>
            {PLATFORM_FOOTER_LINKS.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>

          <div className="footer-col-v2">
            <div className="footer-col-title">Governance &amp; Adoption</div>
            {GOVERNANCE_FOOTER_LINKS.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </div>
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
