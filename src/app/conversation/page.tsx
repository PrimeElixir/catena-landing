import type { Metadata } from "next";
import { Suspense } from "react";
import { ConversationDesk } from "@/components/ConversationDesk";
import { RouteTelemetry } from "@/components/RouteTelemetry";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  path: "/conversation",
  title: "Book a 15-Minute Walkthrough or Request Sample Terms",
  description:
    "Schedule a 15-minute matter walkthrough, discuss five candidate files, or request a Sample Deliverable, Security Packet, and 1-Page Founding Partner LOI.",
  ogTitle: "Book a 15-Minute Catena Walkthrough",
  ogDescription:
    "Discuss five candidate matters, inspect a Sample Deliverable, or schedule 15 minutes on Microsoft Teams.",
});

const breadcrumbJsonLd = buildBreadcrumbJsonLd([
  { name: "Home", path: "/" },
  { name: "Conversation", path: "/conversation" },
]);

export default function ConversationPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <RouteTelemetry route="conversation" />
      <main id="main-content" tabIndex={-1}>
        <Suspense
          fallback={
            <section className="hero-section">
              <div className="container">
                <h1>Book a 15-minute matter walkthrough</h1>
              </div>
            </section>
          }
        >
          <ConversationDesk />
        </Suspense>
      </main>
    </>
  );
}
