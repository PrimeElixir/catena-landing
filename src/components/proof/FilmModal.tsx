"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import {
  SHELL_MAKE_TIME_FILM,
  recordFilmSessionUpdate,
  type FilmLaunchSource,
} from "@/lib/film";
import { trackSiteEvent } from "@/lib/posthog";
import { useDialogFocusTrap } from "./useDialogFocusTrap";

interface FilmModalProps {
  open: boolean;
  source: FilmLaunchSource;
  triggerRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
  onTrySampleDecision: () => void;
}

const PROGRESS_MILESTONES = [25, 50, 75] as const;

export function FilmModal({
  open,
  source,
  triggerRef,
  onClose,
  onTrySampleDecision,
}: FilmModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const startedRef = useRef(false);
  const reachedMilestonesRef = useRef<Set<number>>(new Set());
  const maxMilestoneRef = useRef(0);
  const maxWatchedSecRef = useRef(0);
  const completedRef = useRef(false);

  const emitCloseMetrics = useCallback(() => {
    const video = videoRef.current;
    if (video && !video.paused) {
      video.pause();
    }
    trackSiteEvent("film_closed", {
      film_id: SHELL_MAKE_TIME_FILM.id,
      source,
      started: startedRef.current,
      max_milestone_pct: maxMilestoneRef.current,
      watched_seconds: Math.round(maxWatchedSecRef.current),
      completed: completedRef.current,
    });
  }, [source]);

  const handleClose = useCallback(() => {
    emitCloseMetrics();
    onClose();
  }, [emitCloseMetrics, onClose]);

  useDialogFocusTrap(open, dialogRef, handleClose, triggerRef);

  useEffect(() => {
    if (!open) return;

    startedRef.current = false;
    reachedMilestonesRef.current = new Set();
    maxMilestoneRef.current = 0;
    maxWatchedSecRef.current = 0;
    completedRef.current = false;

    const video = videoRef.current;
    if (!video) return;

    video.currentTime = 0;
    video.muted = false;

    const enableCaptions = () => {
      if (video.textTracks && video.textTracks.length > 0) {
        video.textTracks[0].mode = "showing";
      }
    };
    enableCaptions();

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // User can start playback directly from native controls if blocked
      });
    }

    return () => {
      if (!video.paused) {
        video.pause();
      }
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  const handlePlay = () => {
    if (!startedRef.current) {
      startedRef.current = true;
      recordFilmSessionUpdate({ source, started: true });
      trackSiteEvent("film_play_started", {
        film_id: SHELL_MAKE_TIME_FILM.id,
        source,
        playback_mode: "intentional",
      });
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
      return;
    }

    if (video.currentTime > maxWatchedSecRef.current) {
      maxWatchedSecRef.current = video.currentTime;
    }

    const pct = (video.currentTime / video.duration) * 100;
    for (const milestone of PROGRESS_MILESTONES) {
      if (pct >= milestone && !reachedMilestonesRef.current.has(milestone)) {
        reachedMilestonesRef.current.add(milestone);
        if (milestone > maxMilestoneRef.current) {
          maxMilestoneRef.current = milestone;
        }
        recordFilmSessionUpdate({ source, started: true, milestonePct: milestone });
        trackSiteEvent("film_progress_milestone", {
          film_id: SHELL_MAKE_TIME_FILM.id,
          source,
          milestone,
        });
      }
    }
  };

  const handleEnded = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    maxMilestoneRef.current = 100;
    reachedMilestonesRef.current.add(100);
    const video = videoRef.current;
    if (video && Number.isFinite(video.duration)) {
      maxWatchedSecRef.current = Math.max(
        maxWatchedSecRef.current,
        video.duration,
      );
    }
    recordFilmSessionUpdate({
      source,
      started: true,
      milestonePct: 100,
      completed: true,
    });
    trackSiteEvent("film_progress_milestone", {
      film_id: SHELL_MAKE_TIME_FILM.id,
      source,
      milestone: 100,
    });
  };

  const getFilmContextProps = () => ({
    after_film: true,
    film_id: SHELL_MAKE_TIME_FILM.id,
    film_source: source,
    film_started: startedRef.current,
    film_max_milestone_pct: maxMilestoneRef.current,
    film_completed: completedRef.current,
  });

  return createPortal(
    <div
      className="film-modal-backdrop"
      id="film-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        className="film-modal-box"
        id="film-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="film-modal-title"
        aria-describedby="film-modal-disclosure"
      >
        <div className="film-modal-head">
          <div className="film-modal-title-row">
            <h3 id="film-modal-title">{SHELL_MAKE_TIME_FILM.title}</h3>
            <span className="film-modal-duration">
              {SHELL_MAKE_TIME_FILM.durationLabel}
            </span>
          </div>
          <button
            type="button"
            className="film-modal-close"
            onClick={handleClose}
            aria-label="Close film"
          >
            &times;
          </button>
        </div>

        <div className="film-modal-stage">
          <video
            ref={videoRef}
            id="shell-make-time-player"
            className="film-modal-video"
            src={SHELL_MAKE_TIME_FILM.videoSrc}
            poster={SHELL_MAKE_TIME_FILM.posterSrc}
            controls
            playsInline
            preload="auto"
            aria-label={SHELL_MAKE_TIME_FILM.title}
            onPlay={handlePlay}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleEnded}
          >
            <track
              kind="captions"
              src={SHELL_MAKE_TIME_FILM.captionsSrc}
              srcLang="en"
              label="English"
              default
            />
            Your browser does not support embedded video.
          </video>
        </div>

        <div className="film-modal-actions">
          <div className="film-modal-cta-group">
            <Link
              className="btn-primary btn-primary-sm"
              href="/conversation?intent=walkthrough"
              data-cta="film_modal_walkthrough"
              onClick={() => {
                trackSiteEvent("walkthrough_cta_clicked", {
                  cta: "film_modal_walkthrough",
                  ...getFilmContextProps(),
                });
                handleClose();
              }}
            >
              Book a 15-minute walkthrough
            </Link>
            <button
              type="button"
              className="btn-ghost-light"
              data-cta="film_modal_sample_decision"
              onClick={() => {
                trackSiteEvent("sample_decision_after_film", {
                  cta: "film_modal_sample_decision",
                  ...getFilmContextProps(),
                });
                emitCloseMetrics();
                onTrySampleDecision();
              }}
            >
              Try a sample decision
            </button>
          </div>
          <Link
            className="text-link-light film-modal-standalone"
            href="/demo/shell-make-time"
            onClick={() => {
              trackSiteEvent("film_standalone_clicked", {
                source,
                ...getFilmContextProps(),
              });
              handleClose();
            }}
          >
            Open full-page player
          </Link>
        </div>

        <p className="film-modal-disclosure" id="film-modal-disclosure">
          {SHELL_MAKE_TIME_FILM.disclosure}
        </p>
      </div>
    </div>,
    document.body,
  );
}
