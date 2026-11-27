import type { Metadata, Viewport } from "next";
import { BareDemoPlayer } from "@/components/BareDemoPlayer";

export interface DemoScene {
  num: number;
  id: string;
  startSec: number;
}

export interface DemoSpec {
  slug: string;
  aliases: string[];
  title: string;
  videoSrc: string;
  posterSrc: string;
  metaTitle: string;
  metaDescription: string;
  scenes: DemoScene[];
}

export const DEMO_VIEWPORT: Viewport = {
  themeColor: "#090D16",
  width: "device-width",
  initialScale: 1,
};

export const DEMO_CATALOG: Record<string, DemoSpec> = {
  catenamonday: {
    slug: "catenamonday",
    aliases: ["catenamonday", "monday", "pi", "owners"],
    title: "Ninety seconds on Monday.",
    videoSrc: "/media/catenamonday.mp4?v=3",
    posterSrc: "/media/catenamonday-poster.png?v=3",
    metaTitle: "Ninety Seconds on Monday",
    metaDescription:
      "Ninety Seconds on Monday — Catena Pre-Lit Operations Demo.",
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

export function buildDemoMetadata(spec: DemoSpec, canonicalPath: string): Metadata {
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
  return (
    <main id="main-content" tabIndex={-1} data-bare-demo="true" className="bare-demo-shell">
      <style>{`
        .site-header, .site-footer, .skip-link {
          display: none !important;
        }
        html, body {
          background-color: #090D16 !important;
          margin: 0;
          padding: 0;
        }
        .bare-demo-shell {
          --chrome-reserve: 104px;
          min-height: 100dvh;
          height: 100dvh;
          max-height: 100dvh;
          overflow: hidden;
          box-sizing: border-box;
          background-color: #090D16;
          color: #F8FAFC;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 20px 32px 24px;
        }
        .bare-demo-container {
          /* Constrain 16:9 width by BOTH 1240px max and available viewport height (100dvh)
             so rotating a phone to landscape never makes the video taller than the screen */
          width: min(100%, 1240px, calc((100dvh - var(--chrome-reserve)) * 16 / 9));
          margin: 0 auto;
        }
        .bare-demo-title {
          font-family: var(--font-serif), Georgia, serif;
          font-size: clamp(22px, 2.4vw, 34px);
          font-weight: 400;
          letter-spacing: -0.02em;
          line-height: 1.2;
          color: #F8FAFC;
          margin: 0 0 14px 0;
          text-align: left;
        }
        .bare-demo-video-frame {
          position: relative;
          width: 100%;
          aspect-ratio: 16 / 9;
          max-height: calc(100dvh - var(--chrome-reserve));
          background-color: #090D16;
          border-radius: 10px;
          overflow: hidden;
          box-shadow: 0 28px 80px rgba(0, 0, 0, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.14);
        }
        .bare-demo-video-frame video {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
          aspect-ratio: 16 / 9;
          background-color: #090D16;
        }
        /* Mobile Portrait: edge-to-edge full width */
        @media (max-width: 767px) and (orientation: portrait) {
          .bare-demo-shell {
            --chrome-reserve: 84px;
            padding: 16px 0 24px;
          }
          .bare-demo-container {
            width: 100vw;
            max-width: 100vw;
          }
          .bare-demo-title {
            font-size: 22px;
            padding: 0 16px;
            margin-bottom: 12px;
          }
          .bare-demo-video-frame {
            border-radius: 0;
            border-left: none;
            border-right: none;
            box-shadow: 0 18px 48px rgba(0, 0, 0, 0.72);
          }
        }
        /* Mobile Landscape (Auto-Rotate on Android/iPhone): fit 100% inside short landscape viewport */
        @media (max-height: 540px) and (orientation: landscape) {
          .bare-demo-shell {
            --chrome-reserve: 38px;
            padding: 4px 12px 6px;
            justify-content: center;
          }
          .bare-demo-container {
            width: min(100%, calc((100dvh - 38px) * 16 / 9));
          }
          .bare-demo-title {
            font-size: 15px;
            margin: 0 0 4px 0;
            line-height: 1.15;
          }
          .bare-demo-video-frame {
            max-height: calc(100dvh - 38px);
            border-radius: 6px;
          }
        }
      `}</style>
      <div className="bare-demo-container">
        <h1 className="bare-demo-title">{spec.title}</h1>
        <BareDemoPlayer
          demoSlug={spec.slug}
          title={spec.title}
          videoSrc={spec.videoSrc}
          posterSrc={spec.posterSrc}
          scenes={spec.scenes}
        />
      </div>
    </main>
  );
}
