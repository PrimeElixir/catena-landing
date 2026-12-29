import type { Metadata } from "next";
import Link from "next/link";
import { RouteTelemetry } from "@/components/RouteTelemetry";
import { CONTACT_EMAIL } from "@/lib/booking";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/privacy",
  title: "Website Privacy and Mailer Attribution Notice",
  description:
    "Plain-language privacy disclosure covering what runs on catenaos.com today: first-party PostHog analytics, per-firm QR mailer attribution, Cal.com and Microsoft scheduling, Resend inquiry delivery, self-hosted fonts, and zero active advertising pixels.",
  ogTitle: "Catena Website Privacy",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Privacy", path: "/privacy" },
]);

export default function PrivacyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <RouteTelemetry route="privacy" />
      <main id="main-content" tabIndex={-1}>
        <section
          className="hero-section"
          data-site-section="privacy-overview"
        >
          <div className="container hero-left">
            <h1>Privacy, in plain language</h1>
            <p className="hero-subcopy">
              This notice covers the Catena website operated by Prime Elixir and
              describes only what is active on{" "}
              <span className="data-mono">catenaos.com</span> today.
            </p>
          </div>
        </section>

        <section
          className="band-paper-alt"
          data-site-section="privacy-disclosures"
        >
          <div className="container">
            <div style={{ display: "grid", gap: "2.5rem", maxWidth: "66ch" }}>
              <div>
                <h2>
                  1. Physical mailer QR attribution and recipient-tagged demo
                  links
                </h2>
                <p style={{ marginTop: "0.75rem" }}>
                  Printed letters sent to law firms may include a firm-specific
                  URL parameter (<span className="data-mono">qr_batch</span> and{" "}
                  <span className="data-mono">qr_firm</span>), and direct demo
                  links may carry a recipient tag (
                  <span className="data-mono">r</span> or{" "}
                  <span className="data-mono">ref</span>). When a link or QR
                  code is opened, those parameters tell Prime Elixir which
                  mailing wave or recipient opened the page and preserve
                  attribution in session storage across your visit. If you
                  prefer to browse without firm-level attribution, visit{" "}
                  <span className="data-mono">https://www.catenaos.com/</span>{" "}
                  directly without query parameters.
                </p>
              </div>

              <div>
                <h2>2. First-party product analytics via PostHog</h2>
                <p style={{ marginTop: "0.75rem" }}>
                  Catena routes first-party PostHog analytics through this
                  site&apos;s own <span className="data-mono">/ingest</span>{" "}
                  endpoint strictly to measure page views, interactive sample
                  exploration, walkthrough video playback, and walkthrough or
                  sample requests. Session recording, advertising audiences,
                  cross-site profiling, and heatmaps remain disabled.
                </p>
              </div>

              <div>
                <h2>3. Zero active advertising pixels</h2>
                <p style={{ marginTop: "0.75rem" }}>
                  No third-party advertising pixels or cross-site retargeting
                  scripts are active on{" "}
                  <span className="data-mono">catenaos.com</span>. Inquiries do
                  not enroll you in automated marketing lists.
                </p>
              </div>

              <div>
                <h2>4. Self-hosted fonts and zero third-party font tracking</h2>
                <p style={{ marginTop: "0.75rem" }}>
                  Fonts (<span className="data-mono">Newsreader</span> and{" "}
                  <span className="data-mono">Plus Jakarta Sans</span>) are
                  self-hosted directly with the site through Next.js font
                  optimization so visitor browsers do not make third-party
                  requests to external font CDNs.
                </p>
              </div>

              <div>
                <h2>
                  5. Scheduling, inquiry delivery, and confidential client files
                </h2>
                <p style={{ marginTop: "0.75rem" }}>
                  This website is hosted on Vercel. Scheduling loads a Cal.com
                  calendar, Microsoft provides the connected calendar, company
                  email, and Teams meeting, and online inquiry submissions are
                  delivered through Resend. See the{" "}
                  <a href="https://cal.com/privacy" className="text-link-quiet">
                    Cal.com privacy notice
                  </a>{" "}
                  and{" "}
                  <a
                    href="https://privacy.microsoft.com/privacystatement"
                    className="text-link-quiet"
                  >
                    Microsoft privacy statement
                  </a>
                  .
                </p>
                <p style={{ marginTop: "0.75rem" }}>
                  Never submit client names, patient identities, medical
                  records, or confidential case files through website forms or
                  scheduling notes. Live matter data is governed separately
                  under executed engagement and Business Associate Agreements
                  outlined on{" "}
                  <Link href="/security" className="text-link-quiet">
                    Security &amp; Governance
                  </Link>
                  .
                </p>
              </div>

              <div>
                <h2>6. Contact</h2>
                <p style={{ marginTop: "0.75rem" }}>
                  Questions about this notice or requests to review, correct, or
                  delete business-contact information may be directed to Brian
                  McLeod at{" "}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="data-mono text-link-quiet"
                  >
                    {CONTACT_EMAIL}
                  </a>
                  . Last updated December 2026.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
