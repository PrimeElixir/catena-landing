import type { Metadata } from "next";
import { Suspense } from "react";
import { ConversationDesk } from "@/components/ConversationDesk";
import { RouteTelemetry } from "@/components/RouteTelemetry";

export const metadata: Metadata = {
  title: "Book a 15-Minute Walkthrough or Request Sample Terms",
  description:
    "Schedule a 15-minute matter walkthrough, discuss five candidate files, or request a Sample Deliverable, Security Packet, and 1-Page Founding Partner LOI.",
  alternates: { canonical: "/conversation" },
  openGraph: {
    url: "/conversation",
    title: "Book a 15-Minute Catena Walkthrough",
    description:
      "Discuss five candidate matters, inspect a Sample Deliverable, or schedule 15 minutes on Microsoft Teams.",
    images: [{ url: "/catena-social.png", width: 1200, height: 630 }],
  },
};

export default function ConversationPage() {
  return (
    <>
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
