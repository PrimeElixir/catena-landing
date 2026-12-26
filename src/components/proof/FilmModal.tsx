"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import {
  SHELL_MAKE_TIME_FILM,
  SHELL_MAKE_TIME_SCENES,
  areCaptionsShowing,
  getFilmSceneForTime,
  getVideoDeviceEnv,
  isVideoFullscreen,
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

interface PendingPause {
  atMs: number;
  videoTimeSec: number;
  sceneId: string;
  timerId: number;
}

interface SessionMetrics {
  openedAtMs: number;
  started: boolean;
  lastTimeSec: number;
  lastBucketSec: number;
  maxTimeSec: number;
  maxSceneNum: number;
  maxMilestonePct: number;
  completed: boolean;
  fullscreenUsed: boolean;
  landscapeUsed: boolean;
  pauseCount: number;
  replayCount: number;
  nextHeartbeatThreshold: number;
  lastFlushedUnique: number;
  endedSent: boolean;
  closing: boolean;
  pendingPause: PendingPause | null;
  reachedScenes: Set<number>;
  reachedMilestones: Set<number>;
  uniqueSeconds: Set<number>;
}

const PROGRESS_MILESTONES = [25, 50, 75] as const;

function createInitialMetrics(): SessionMetrics {
  return {
    openedAtMs: Date.now(),
    started: false,
    lastTimeSec: 0,
    lastBucketSec: -1,
    maxTimeSec: 0,
    maxSceneNum: 0,
    maxMilestonePct: 0,
    completed: false,
    fullscreenUsed: false,
    landscapeUsed:
      typeof window !== "undefined" &&
      getVideoDeviceEnv().orientation === "landscape",
    pauseCount: 0,
    replayCount: 0,
    nextHeartbeatThreshold: 15,
    lastFlushedUnique: -1,
    endedSent: false,
    closing: false,
    pendingPause: null,
    reachedScenes: new Set<number>(),
    reachedMilestones: new Set<number>(),
    uniqueSeconds: new Set<number>(),
  };
}

export function FilmModal({
  open,
  source,
  triggerRef,
  onClose,
  onTrySampleDecision,
}: FilmModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const metricsRef = useRef<SessionMetrics>(createInitialMetrics());

  const resolvePendingPause = useCallback(
    (resumedWithin30s: boolean, beacon = false) => {
      const m = metricsRef.current;
      if (!m.pendingPause) return;
      const active = m.pendingPause;
      m.pendingPause = null;
      window.clearTimeout(active.timerId);
      const elapsedSec = Math.min(
        30,
        Math.max(0, Number(((Date.now() - active.atMs) / 1000).toFixed(1))),
      );
      trackSiteEvent(
        "film_paused_to_inspect",
        {
          film_id: SHELL_MAKE_TIME_FILM.id,
          source,
          scene_id: active.sceneId,
          video_time_sec: active.videoTimeSec,
          resumed_within_30s: resumedWithin30s,
          pause_duration_sec: resumedWithin30s ? elapsedSec : 30,
        },
        beacon ? { beacon: true } : undefined,
      );
    },
    [source],
  );

  const emitHeartbeat = useCallback(
    (
      trigger: "interval" | "ended" | "close" | "pagehide",
      beacon = false,
    ) => {
      const m = metricsRef.current;
      const v = videoRef.current;
      const durationSec =
        v && Number.isFinite(v.duration) && v.duration > 0
          ? Math.round(v.duration)
          : SHELL_MAKE_TIME_FILM.durationSeconds;
      const uniqueWatched = m.uniqueSeconds.size;
      const completionTarget = Math.max(1, Math.floor(durationSec * 0.85));

      trackSiteEvent(
        "film_session_heartbeat",
        {
          film_id: SHELL_MAKE_TIME_FILM.id,
          source,
          unique_seconds_watched: uniqueWatched,
          max_scene_reached: m.maxSceneNum,
          max_time_sec: Number(m.maxTimeSec.toFixed(1)),
          duration_sec: durationSec,
          max_milestone_pct: m.maxMilestonePct,
          completed_85pct: uniqueWatched >= completionTarget || m.completed,
          fullscreen_used: m.fullscreenUsed,
          landscape_used: m.landscapeUsed,
          pause_count: m.pauseCount,
          replay_count: m.replayCount,
          trigger,
        },
        beacon ? { beacon: true } : undefined,
      );
    },
    [source],
  );

  const emitCloseMetrics = useCallback(() => {
    const m = metricsRef.current;
    m.closing = true;
    const video = videoRef.current;
    if (video && !video.paused) {
      video.pause();
    }
    if (m.pendingPause) {
      window.clearTimeout(m.pendingPause.timerId);
      m.pendingPause = null;
    }
    emitHeartbeat("close");
    trackSiteEvent("film_closed", {
      film_id: SHELL_MAKE_TIME_FILM.id,
      source,
      started: m.started,
      max_milestone_pct: m.maxMilestonePct,
      max_scene_reached: m.maxSceneNum,
      unique_seconds_watched: m.uniqueSeconds.size,
      watched_seconds: Math.round(m.maxTimeSec),
      pause_count: m.pauseCount,
      replay_count: m.replayCount,
      fullscreen_used: m.fullscreenUsed,
      completed: m.completed,
    });
  }, [emitHeartbeat, source]);

  const handleClose = useCallback(() => {
    emitCloseMetrics();
    onClose();
  }, [emitCloseMetrics, onClose]);

  useDialogFocusTrap(open, dialogRef, handleClose, triggerRef);

  useEffect(() => {
    if (!open) return;

    const m = createInitialMetrics();
    metricsRef.current = m;

    const video = videoRef.current;
    if (!video) return;

    video.currentTime = 0;
    video.muted = false;

    if (video.textTracks && video.textTracks.length > 0) {
      video.textTracks[0].mode = "showing";
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // User can start playback directly from native controls if blocked
      });
    }

    const onFullscreenOrOrientation = () => {
      if (isVideoFullscreen(video)) {
        m.fullscreenUsed = true;
      }
      if (getVideoDeviceEnv().orientation === "landscape") {
        m.landscapeUsed = true;
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        if (m.lastFlushedUnique !== m.uniqueSeconds.size) {
          m.lastFlushedUnique = m.uniqueSeconds.size;
          emitHeartbeat("pagehide", true);
        }
      }
    };

    const onPageHide = () => {
      resolvePendingPause(false, true);
      if (m.lastFlushedUnique !== m.uniqueSeconds.size) {
        m.lastFlushedUnique = m.uniqueSeconds.size;
        emitHeartbeat("pagehide", true);
      }
    };

    video.addEventListener("webkitbeginfullscreen", onFullscreenOrOrientation);
    document.addEventListener("fullscreenchange", onFullscreenOrOrientation);
    document.addEventListener(
      "webkitfullscreenchange",
      onFullscreenOrOrientation,
    );
    window.addEventListener("orientationchange", onFullscreenOrOrientation);
    window.addEventListener("resize", onFullscreenOrOrientation);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      if (m.pendingPause) {
        window.clearTimeout(m.pendingPause.timerId);
        m.pendingPause = null;
      }
      video.removeEventListener(
        "webkitbeginfullscreen",
        onFullscreenOrOrientation,
      );
      document.removeEventListener(
        "fullscreenchange",
        onFullscreenOrOrientation,
      );
      document.removeEventListener(
        "webkitfullscreenchange",
        onFullscreenOrOrientation,
      );
      window.removeEventListener(
        "orientationchange",
        onFullscreenOrOrientation,
      );
      window.removeEventListener("resize", onFullscreenOrOrientation);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      if (!video.paused) {
        video.pause();
      }
    };
  }, [emitHeartbeat, open, resolvePendingPause]);

  if (!open || typeof document === "undefined") return null;

  const tryFirePlayStarted = (video: HTMLVideoElement) => {
    const m = metricsRef.current;
    if (m.started) return;
    m.started = true;
    const env = getVideoDeviceEnv();
    const fs = isVideoFullscreen(video);
    if (fs) m.fullscreenUsed = true;
    if (env.orientation === "landscape") m.landscapeUsed = true;
    const timeToPlaySec = Number(
      Math.max(0, (Date.now() - m.openedAtMs) / 1000).toFixed(2),
    );
    recordFilmSessionUpdate({ source, started: true });
    trackSiteEvent("film_play_started", {
      film_id: SHELL_MAKE_TIME_FILM.id,
      source,
      playback_mode: "intentional",
      time_to_play_sec: timeToPlaySec,
      is_muted: video.muted || video.volume === 0,
      is_fullscreen: fs,
      captions_enabled: areCaptionsShowing(video),
      ...env,
    });
  };

  const handlePlaying = () => {
    const video = videoRef.current;
    if (!video) return;
    if (metricsRef.current.pendingPause) {
      resolvePendingPause(true);
    }
    tryFirePlayStarted(video);
    if (isVideoFullscreen(video)) {
      metricsRef.current.fullscreenUsed = true;
    }
  };

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    const m = metricsRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
      return;
    }

    const nowSec = video.currentTime;
    const delta = nowSec - m.lastTimeSec;

    if (!m.started && nowSec > 0.2 && !video.paused) {
      tryFirePlayStarted(video);
    }

    // Track contiguous playback (ignore large forward scrubs)
    if (!video.seeking && delta >= 0 && delta <= 2.0) {
      if (nowSec > m.maxTimeSec) m.maxTimeSec = nowSec;
      const secBucket = Math.floor(nowSec);
      if (secBucket !== m.lastBucketSec) {
        m.uniqueSeconds.add(secBucket);
        m.lastBucketSec = secBucket;
      }

      const activeScene = getFilmSceneForTime(nowSec, SHELL_MAKE_TIME_SCENES);
      if (activeScene.num > m.maxSceneNum) {
        m.maxSceneNum = activeScene.num;
      }
      if (!m.reachedScenes.has(activeScene.num)) {
        m.reachedScenes.add(activeScene.num);
        const env = getVideoDeviceEnv();
        const fs = isVideoFullscreen(video);
        if (fs) m.fullscreenUsed = true;
        trackSiteEvent("film_scene_reached", {
          film_id: SHELL_MAKE_TIME_FILM.id,
          source,
          scene_num: activeScene.num,
          scene_id: activeScene.id,
          video_time_sec: Number(nowSec.toFixed(1)),
          is_muted: video.muted || video.volume === 0,
          is_fullscreen: fs,
          captions_enabled: areCaptionsShowing(video),
          orientation: env.orientation,
        });
      }

      if (m.uniqueSeconds.size >= m.nextHeartbeatThreshold) {
        while (m.uniqueSeconds.size >= m.nextHeartbeatThreshold) {
          m.nextHeartbeatThreshold += 15;
        }
        emitHeartbeat("interval");
      }
    }

    if (!video.seeking) {
      m.lastTimeSec = nowSec;
    }

    const pct = (nowSec / video.duration) * 100;
    for (const milestone of PROGRESS_MILESTONES) {
      if (pct >= milestone && !m.reachedMilestones.has(milestone)) {
        m.reachedMilestones.add(milestone);
        if (milestone > m.maxMilestonePct) {
          m.maxMilestonePct = milestone;
        }
        recordFilmSessionUpdate({
          source,
          started: true,
          milestonePct: milestone,
        });
        trackSiteEvent("film_progress_milestone", {
          film_id: SHELL_MAKE_TIME_FILM.id,
          source,
          milestone,
          unique_seconds_watched: m.uniqueSeconds.size,
        });
      }
    }
  };

  const handlePause = () => {
    const video = videoRef.current;
    const m = metricsRef.current;
    if (!video || m.closing || video.ended || video.currentTime <= 0.5) return;
    m.pauseCount += 1;
    if (m.pendingPause) {
      window.clearTimeout(m.pendingPause.timerId);
      m.pendingPause = null;
    }
    const videoTimeSec = Number(video.currentTime.toFixed(1));
    const sceneId = getFilmSceneForTime(
      video.currentTime,
      SHELL_MAKE_TIME_SCENES,
    ).id;
    const timerId = window.setTimeout(() => {
      resolvePendingPause(false);
    }, 30_000);
    m.pendingPause = {
      atMs: Date.now(),
      videoTimeSec,
      sceneId,
      timerId,
    };
  };

  const handleSeeked = () => {
    const video = videoRef.current;
    const m = metricsRef.current;
    if (!video) return;
    const targetTime = video.currentTime;
    if (targetTime < m.lastTimeSec - 3.0) {
      m.replayCount += 1;
      trackSiteEvent("film_replayed_segment", {
        film_id: SHELL_MAKE_TIME_FILM.id,
        source,
        from_sec: Number(m.lastTimeSec.toFixed(1)),
        to_sec: Number(targetTime.toFixed(1)),
        target_scene_id: getFilmSceneForTime(
          targetTime,
          SHELL_MAKE_TIME_SCENES,
        ).id,
      });
    }
    m.lastTimeSec = targetTime;
    m.lastBucketSec = Math.floor(targetTime);
  };

  const handleEnded = () => {
    const m = metricsRef.current;
    if (m.endedSent) return;
    m.endedSent = true;
    m.completed = true;
    m.maxMilestonePct = 100;
    m.reachedMilestones.add(100);
    if (m.pendingPause) {
      window.clearTimeout(m.pendingPause.timerId);
      m.pendingPause = null;
    }
    const video = videoRef.current;
    if (video && Number.isFinite(video.duration)) {
      m.maxTimeSec = Math.max(m.maxTimeSec, video.duration);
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
      unique_seconds_watched: m.uniqueSeconds.size,
    });
    emitHeartbeat("ended");
  };

  const getFilmContextProps = () => {
    const m = metricsRef.current;
    return {
      after_film: true,
      film_id: SHELL_MAKE_TIME_FILM.id,
      film_source: source,
      film_started: m.started,
      film_max_milestone_pct: m.maxMilestonePct,
      film_max_scene_reached: m.maxSceneNum,
      film_unique_seconds_watched: m.uniqueSeconds.size,
      film_completed: m.completed,
    };
  };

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
            data-playback-separate="true"
            src={SHELL_MAKE_TIME_FILM.videoSrc}
            poster={SHELL_MAKE_TIME_FILM.posterSrc}
            controls
            playsInline
            preload="auto"
            aria-label={SHELL_MAKE_TIME_FILM.title}
            onPlaying={handlePlaying}
            onTimeUpdate={handleTimeUpdate}
            onPause={handlePause}
            onSeeked={handleSeeked}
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
