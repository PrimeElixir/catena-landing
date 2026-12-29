export type FilmLaunchSource = "hero" | "preview";

export interface FilmScene {
  num: number;
  id: string;
  startSec: number;
}

export const SHELL_MAKE_TIME_SCENES: readonly FilmScene[] = [
  { num: 1, id: "scene_1_referral", startSec: 0 },
  { num: 2, id: "scene_2_scale_tension", startSec: 16.0 },
  { num: 3, id: "scene_3_catena_os_intro", startSec: 21.0 },
  { num: 4, id: "scene_4_radiology_change", startSec: 25.5 },
  { num: 5, id: "scene_5_missing_report", startSec: 43.0 },
  { num: 6, id: "scene_6_practice_200", startSec: 49.0 },
  { num: 7, id: "scene_7_attorney_judgment", startSec: 61.0 },
  { num: 8, id: "scene_8_the_call", startSec: 74.0 },
  { num: 9, id: "scene_9_end_card", startSec: 83.5 },
] as const;

export const SHELL_MAKE_TIME_FILM = {
  id: "shell_make_time",
  slug: "shell-make-time",
  title: "She\u2019ll Make Time",
  eyebrow: "SHE\u2019LL MAKE TIME \u00B7 1:30",
  headline: "\u201CCall Kate. She\u2019ll make time for you.\u201D",
  supporting: "Twenty cases become two hundred. How do you keep that promise?",
  durationLabel: "1:30",
  durationSeconds: 90,
  previewSrc: "/media/shell-make-time-preview.mp4",
  videoSrc: "/media/shell-make-time-720p.mp4",
  posterSrc: "/media/shell-make-time-poster.jpg",
  captionsSrc: "/media/shell-make-time.en.vtt",
  disclosure:
    "Brian McLeod appears as himself. Other characters and voices are AI-generated dramatizations; firm and case figures are illustrative.",
} as const;

export function getFilmSceneForTime(
  sec: number,
  scenes: readonly FilmScene[] = SHELL_MAKE_TIME_SCENES,
): FilmScene {
  if (scenes.length === 0) {
    return { num: 1, id: "scene_1", startSec: 0 };
  }
  let current = scenes[0];
  for (const sc of scenes) {
    if (sec + 0.05 >= sc.startSec) {
      current = sc;
    } else {
      break;
    }
  }
  return current;
}

export function getVideoDeviceEnv(): {
  device_type: "mobile" | "desktop";
  os: "iOS" | "Android" | "Windows" | "Mac" | "Linux" | "Other";
  orientation: "portrait" | "landscape";
  viewport_w: number;
  viewport_h: number;
} {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const w = typeof window !== "undefined" ? window.innerWidth : 0;
  const h = typeof window !== "undefined" ? window.innerHeight : 0;

  let os: "iOS" | "Android" | "Windows" | "Mac" | "Linux" | "Other" = "Other";
  if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Macintosh|Mac OS X/i.test(ua)) os = "Mac";
  else if (/Linux/i.test(ua)) os = "Linux";

  const isMobileUa = /iPhone|iPad|iPod|Android|Mobile/i.test(ua);
  const device_type: "mobile" | "desktop" =
    isMobileUa || w < 768 ? "mobile" : "desktop";
  const orientation: "portrait" | "landscape" =
    h >= w ? "portrait" : "landscape";

  return { device_type, os, orientation, viewport_w: w, viewport_h: h };
}

export function isVideoFullscreen(v: HTMLVideoElement): boolean {
  if (typeof document === "undefined") return false;
  const doc = document as Document & {
    webkitFullscreenElement?: Element | null;
  };
  const fsEl = document.fullscreenElement || doc.webkitFullscreenElement;
  if (fsEl === v || (fsEl && fsEl.contains(v))) return true;
  const anyVideo = v as HTMLVideoElement & {
    webkitDisplayingFullscreen?: boolean;
  };
  return Boolean(anyVideo.webkitDisplayingFullscreen);
}

export function areCaptionsShowing(v: HTMLVideoElement): boolean {
  if (!v.textTracks || v.textTracks.length === 0) return false;
  for (let i = 0; i < v.textTracks.length; i += 1) {
    if (v.textTracks[i]?.mode === "showing") return true;
  }
  return false;
}

const FILM_SESSION_KEY = "catena_film_session_v1";

export interface FilmSessionState {
  opened: boolean;
  source: FilmLaunchSource;
  started: boolean;
  maxMilestonePct: number;
  completed: boolean;
}

function readFilmSession(): FilmSessionState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(FILM_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FilmSessionState>;
    if (!parsed.opened || !parsed.source) return null;
    return {
      opened: true,
      source: parsed.source === "hero" ? "hero" : "preview",
      started: Boolean(parsed.started),
      maxMilestonePct:
        typeof parsed.maxMilestonePct === "number" ? parsed.maxMilestonePct : 0,
      completed: Boolean(parsed.completed),
    };
  } catch {
    return null;
  }
}

function writeFilmSession(next: FilmSessionState): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(FILM_SESSION_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage unavailability
  }
}

/**
 * Records intentional full-film viewing progress for downstream conversion attribution.
 * Never called for automatic muted preview playback.
 */
export function recordFilmSessionUpdate(update: {
  source: FilmLaunchSource;
  started?: boolean;
  milestonePct?: number;
  completed?: boolean;
}): FilmSessionState {
  const prev = readFilmSession();
  const next: FilmSessionState = {
    opened: true,
    source: prev?.source ?? update.source,
    started: Boolean(prev?.started || update.started),
    maxMilestonePct: Math.max(
      prev?.maxMilestonePct ?? 0,
      update.milestonePct ?? 0,
    ),
    completed: Boolean(prev?.completed || update.completed),
  };
  writeFilmSession(next);
  return next;
}

/**
 * Returns post-film engagement fields for enriching downstream walkthrough
 * and sample-decision telemetry events. Returns {} if the visitor has not
 * intentionally opened the full film in this session.
 */
export function getFilmEngagementContext(): Record<string, unknown> {
  const session = readFilmSession();
  if (!session) return {};
  return {
    after_film: true,
    film_id: SHELL_MAKE_TIME_FILM.id,
    film_source: session.source,
    film_started: session.started,
    film_max_milestone_pct: session.maxMilestonePct,
    film_completed: session.completed,
  };
}
