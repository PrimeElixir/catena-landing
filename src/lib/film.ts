export type FilmLaunchSource = "hero" | "preview";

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
    "Brian McLeod appears as himself with AI-assisted styling and digital eye contact adjustment. The other characters and their voices are AI-generated. The referral is a dramatization. The firm, case and practice figures are illustrative.",
} as const;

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
