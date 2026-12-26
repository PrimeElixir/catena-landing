"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SHELL_MAKE_TIME_FILM } from "@/lib/film";
import { trackSiteEvent } from "@/lib/posthog";

interface FilmPreviewSectionProps {
  filmModalOpen: boolean;
  onOpenFilm: (trigger: HTMLButtonElement | null) => void;
}

interface NetworkInfo {
  saveData?: boolean;
}

function shouldSuppressAutoplay(): boolean {
  if (typeof window === "undefined") return true;
  const reducedMotion = Boolean(
    window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const connection = (navigator as Navigator & { connection?: NetworkInfo })
    .connection;
  return reducedMotion || Boolean(connection?.saveData);
}

export function FilmPreviewSection({
  filmModalOpen,
  onOpenFilm,
}: FilmPreviewSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const watchBtnRef = useRef<HTMLButtonElement | null>(null);
  const hasLoggedAutoplayRef = useRef(false);

  const [inView, setInView] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [suppressMotion, setSuppressMotion] = useState(false);
  const [docHidden, setDocHidden] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Sync reduced-motion and save-data preferences
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      setSuppressMotion(shouldSuppressAutoplay());
    };
    syncPreference();
    mq.addEventListener("change", syncPreference);
    return () => mq.removeEventListener("change", syncPreference);
  }, []);

  // Track tab visibility so background tabs never keep playing the preview
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => {
      setDocHidden(document.hidden);
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Observe preview visibility (require >= 25% visible to play, pause on exit)
  useEffect(() => {
    const target = videoRef.current ?? sectionRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setInView(entry.intersectionRatio >= 0.25);
      },
      { threshold: [0, 0.25] },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const shouldPlay =
    inView && !userPaused && !suppressMotion && !filmModalOpen && !docHidden;

  // Manage lazy attachment of preview MP4 and play/pause synchronization
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (shouldPlay) {
      if (!video.getAttribute("src")) {
        video.setAttribute("src", SHELL_MAKE_TIME_FILM.previewSrc);
      }
      video.muted = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    } else if (!video.paused) {
      video.pause();
    }
  }, [shouldPlay]);

  const handleVideoPlaying = useCallback(() => {
    setIsPlaying(true);
    if (!hasLoggedAutoplayRef.current) {
      hasLoggedAutoplayRef.current = true;
      trackSiteEvent("film_preview_autoplay_started", {
        film_id: SHELL_MAKE_TIME_FILM.id,
        trigger: "viewport_auto",
      });
    }
  }, []);

  const handleTogglePreview = () => {
    const nextPaused = isPlaying ? true : false;
    setUserPaused(nextPaused);
    trackSiteEvent("film_preview_toggled", {
      film_id: SHELL_MAKE_TIME_FILM.id,
      action: nextPaused ? "pause" : "play",
    });
  };

  return (
    <section
      ref={sectionRef}
      className="section-slate film-preview-section"
      id="shell-make-time"
      data-site-section="home-film-preview"
      aria-labelledby="film-section-heading"
    >
      <div className="container film-preview-grid">
        <figure className="film-stage-frame">
          <video
            ref={videoRef}
            className="film-preview-video"
            muted
            playsInline
            loop
            preload="none"
            poster={SHELL_MAKE_TIME_FILM.posterSrc}
            aria-hidden="true"
            tabIndex={-1}
            onPlaying={handleVideoPlaying}
            onPause={() => setIsPlaying(false)}
          />

          <button
            ref={watchBtnRef}
            type="button"
            className="film-watch-overlay"
            data-cta="film_preview_watch"
            aria-label={"Watch She\u2019ll Make Time, 90-second film with sound"}
            aria-haspopup="dialog"
            onClick={() => onOpenFilm(watchBtnRef.current)}
          >
            <span className="film-watch-pill">
              <svg
                className="film-watch-play-icon"
                width="11"
                height="13"
                viewBox="0 0 12 14"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M1 1.25L11 7L1 12.75V1.25Z" />
              </svg>
              <span>Watch now</span>
            </span>
          </button>

          {!suppressMotion && (
            <button
              type="button"
              className="film-preview-toggle"
              aria-label={isPlaying ? "Pause preview" : "Play preview"}
              aria-pressed={!isPlaying}
              onClick={handleTogglePreview}
            >
              {isPlaying ? (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M3.5 2H6.5V14H3.5V2ZM9.5 2H12.5V14H9.5V2Z" />
                </svg>
              ) : (
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 16 16"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M4 2L13.5 8L4 14V2Z" />
                </svg>
              )}
            </button>
          )}
        </figure>

        <div className="film-copy-col">
          <p className="film-eyebrow">{SHELL_MAKE_TIME_FILM.eyebrow}</p>
          <h2 id="film-section-heading" className="film-headline">
            {SHELL_MAKE_TIME_FILM.headline}
          </h2>
          <p className="film-supporting">{SHELL_MAKE_TIME_FILM.supporting}</p>
        </div>
      </div>
    </section>
  );
}
