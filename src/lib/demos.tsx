import type { Metadata, Viewport } from "next";
import { BareDemoPlayer } from "@/components/BareDemoPlayer";
import { RouteTelemetry, TrackedLink } from "@/components/RouteTelemetry";
import {
  SHELL_MAKE_TIME_FILM,
  SHELL_MAKE_TIME_SCENES,
} from "@/lib/film";

export interface DemoScene {
  num: number;
  id: string;
  startSec: number;
}

export interface DemoSpec {
  slug: string;
  aliases: string[];
  title: string;
  subtitle: string;
  videoSrc: string;
  posterSrc: string;
  captionsSrc?: string;
  metaTitle: string;
  metaDescription: string;
  durationIso: string;
  uploadDate: string;
  disclosure: string;
  scenes: DemoScene[];
}

export const DEMO_VIEWPORT: Viewport = {
  themeColor: "#090D16",
  width: "device-width",
  initialScale: 1,
};

export const DEMO_CATALOG: Record<string, DemoSpec> = {
  "shell-make-time": {
    slug: "shell-make-time",
    aliases: ["shell-make-time", "film", "watch", "90s"],
    title: SHELL_MAKE_TIME_FILM.title,
    subtitle:
      "90-second founder film. Twenty cases become two hundred. How do you keep that promise?",
    videoSrc: SHELL_MAKE_TIME_FILM.videoSrc,
    posterSrc: SHELL_MAKE_TIME_FILM.posterSrc,
    captionsSrc: SHELL_MAKE_TIME_FILM.captionsSrc,
    metaTitle: "She\u2019ll Make Time (90-Second Film)",
    metaDescription:
      "Watch She\u2019ll Make Time, a 90-second film on growing a personal injury practice without losing client trust.",
    durationIso: "PT1M30S",
    uploadDate: "2026-12-17",
    disclosure: SHELL_MAKE_TIME_FILM.disclosure,
    scenes: [...SHELL_MAKE_TIME_SCENES],
  },
  catenamonday: {
    slug: "catenamonday",
    aliases: ["catenamonday", "monday", "pi", "owners"],
    title: "Ninety seconds on Monday.",
    subtitle:
      "Three-minute walkthrough of a managing partner\u2019s ninety-second Monday morning routine.",
    videoSrc: "/media/catenamonday.mp4?v=3",
    posterSrc: "/media/catenamonday-poster.png?v=3",
    metaTitle: "Ninety Seconds on Monday",
    metaDescription: "Ninety Seconds on Monday. Catena Pre-Lit Operations Demo.",
    durationIso: "PT3M",
    uploadDate: "2026-10-05",
    disclosure: "Simulated firm and matters. No real patient or client data.",
    scenes: [
      { num: 1, id: "scene_1_monday_memo", startSec: 0 },
      { num: 2, id: "scene_2_paralegal_380_65", startSec: 26.3 },
      { num: 3, id: "scene_3_attorney_cutoff", startSec: 54.1 },
      { num: 4, id: "scene_4_weekly_tally", startSec: 79.8 },
      { num: 5, id: "scene_5_operators", startSec: 107.5 },
      { num: 6, id: "scene_6_catch_25794", startSec: 124.1 },
      { num: 7, id: "scene_7_nov2_growth", startSec: 149.1 },
      { num: 8, id: "scene_8_end_card", startSec: 169.5 },
    ],
  },
};

export function resolveDemoSpec(slug?: string): DemoSpec | null {
  if (!slug) return DEMO_CATALOG.catenamonday;
  const normalized = slug.trim().toLowerCase().replace(/^demo-/, "");
  if (DEMO_CATALOG[normalized]) return DEMO_CATALOG[normalized];
  for (const spec of Object.values(DEMO_CATALOG)) {
    if (spec.aliases.includes(normalized)) return spec;
  }
  return null;
}

export function buildDemoMetadata(
  spec: DemoSpec,
  canonicalPath: string,
): Metadata {
  return {
    title: spec.metaTitle,
    description: spec.metaDescription,
    alternates: { canonical: canonicalPath },
    openGraph: {
      url: canonicalPath,
      title: spec.metaTitle,
      description: spec.metaDescription,
      images: [{ url: spec.posterSrc, width: 1920, height: 1080 }],
    },
    twitter: {
      card: "summary_large_image",
      title: spec.metaTitle,
      description: spec.metaDescription,
      images: [spec.posterSrc],
    },
  };
}

export function DemoWatchPage({ spec }: { spec: DemoSpec }) {
  const videoJsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: spec.metaTitle,
    description: spec.metaDescription,
    thumbnailUrl: [`https://www.catenaos.com${spec.posterSrc}`],
    contentUrl: `https://www.catenaos.com${spec.videoSrc}`,
    embedUrl: `https://www.catenaos.com/demo/${spec.slug}`,
    duration: spec.durationIso,
    uploadDate: spec.uploadDate,
    publisher: {
      "@type": "Organization",
      name: "Prime Elixir LLC d/b/a Catena",
      url: "https://www.catenaos.com",
    },
  };

  return (
    <>
      <RouteTelemetry route={`demo-${spec.slug}`} />
      <main
        id="main-content"
        tabIndex={-1}
        data-bare-demo="true"
        className="bare-demo-shell"
      >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
      />
      <style>{`
        .site-header, .site-footer, .skip-link {
          display: none !important;
        }
        html, body {
          background-color: #090D16 !important;
          color: #F8F9FA;
          margin: 0;
          padding: 0;
        }
        .bare-demo-shell {
          --chrome-reserve: 240px;
          min-height: 100dvh;
          box-sizing: border-box;
          background-color: #090D16;
          color: #F8F9FA;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: clamp(18px, 2.5vw, 32px) clamp(16px, 3vw, 36px);
        }
        .bare-demo-container {
          width: min(100%, 1120px, calc((100dvh - var(--chrome-reserve)) * 16 / 9));
          margin: 0 auto;
        }
        .bare-demo-title {
          font-family: var(--font-serif), Georgia, serif;
          font-size: clamp(2rem, 3.4vw, 2.85rem);
          font-weight: 400;
          letter-spacing: -0.025em;
          line-height: 1.08;
          color: #F8F9FA;
          margin: 0;
          text-align: left;
        }
        .bare-demo-subtitle {
          margin: 0.45rem 0 1.05rem;
          font-size: var(--text-sm);
          color: #C4C9D2;
        }
        .bare-demo-video-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          background-color: #090D16;
          border-radius: 3px;
          overflow: hidden;
          box-shadow: 0 28px 80px rgba(0, 0, 0, 0.72);
          border: 1px solid #1E293B;
        }
        .bare-demo-video-frame video {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
          aspect-ratio: 16 / 9;
          background-color: #090D16;
        }
        .bare-demo-meta-footer {
          margin-top: 1.05rem;
          display: grid;
          gap: 0.4rem;
        }
        .bare-demo-meta-footer p {
          margin: 0;
          font-size: var(--text-sm);
          color: #C4C9D2;
          max-width: 72ch;
        }
        .bare-demo-meta-link {
          margin-top: 0.35rem;
        }
        .bare-demo-meta-link a {
          color: #F8F9FA;
          font-size: var(--text-sm);
          font-weight: 600;
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .bare-demo-meta-link a:hover {
          opacity: 0.78;
        }
        @media (max-width: 767px) and (orientation: portrait) {
          .bare-demo-shell {
            --chrome-reserve: 260px;
            padding: 18px 0 28px;
          }
          .bare-demo-container {
            width: 100vw;
            max-width: 100vw;
          }
          .bare-demo-title,
          .bare-demo-subtitle,
          .bare-demo-meta-footer {
            padding-inline: 16px;
          }
          .bare-demo-title {
            font-size: 1.85rem;
          }
          .bare-demo-video-frame {
            border-radius: 0;
            border-left: none;
            border-right: none;
            box-shadow: 0 18px 48px rgba(0, 0, 0, 0.72);
          }
        }
        @media (max-height: 540px) and (orientation: landscape) {
          .bare-demo-shell {
            padding: 8px 16px 14px;
            justify-content: flex-start;
          }
          .bare-demo-container {
            width: min(100%, calc((100dvh - 88px) * 16 / 9));
          }
          .bare-demo-title {
            font-size: 1.35rem;
          }
          .bare-demo-subtitle {
            margin: 0.2rem 0 0.5rem;
          }
        }
      `}</style>
      <div className="bare-demo-container">
        <div data-site-section="demo-intro">
          <h1 className="bare-demo-title">{spec.title}</h1>
          <p className="bare-demo-subtitle">{spec.subtitle}</p>
        </div>
        <BareDemoPlayer
          demoSlug={spec.slug}
          title={spec.title}
          videoSrc={spec.videoSrc}
          posterSrc={spec.posterSrc}
          captionsSrc={spec.captionsSrc}
          scenes={spec.scenes}
        />
        <div
          className="bare-demo-meta-footer"
          data-site-section="demo-context-cta"
        >
          <p>{spec.disclosure}</p>
          <p>
            Brian McLeod, Founder of Catena. Former Director of Engineering in
            Payments at Disney Streaming; prior engineering leadership at Payspan.
          </p>
          <div className="bare-demo-meta-link">
            <TrackedLink
              href="/conversation?intent=walkthrough"
              ctaName="demo_walkthrough"
            >
              Book a 15-minute matter walkthrough
            </TrackedLink>
          </div>
        </div>
      </div>
    </main>
    </>
  );
}
