"use client";

import React, { useEffect, useRef } from "react";
import type { DemoScene } from "@/lib/demos";
import { captureDemoEvent, initDemoPostHog } from "@/lib/posthog";

interface BareDemoPlayerProps {
  demoSlug: string;
  title: string;
  videoSrc: string;
  posterSrc: string;
  captionsSrc?: string;
  scenes: DemoScene[];
}

interface PendingPause {
  atMs: number;
  videoTimeSec: number;
  sceneId: string;
  timerId: number;
}

function sanitizeRecipientTag(raw: string | null): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 64);
  if (!cleaned || !/^[a-zA-Z0-9._-]{1,64}$/.test(cleaned)) {
    return undefined;
  }
  return cleaned;
}

function getDeviceEnv(): {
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

function getSceneForTime(sec: number, scenes: DemoScene[]): DemoScene {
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

function isVideoFullscreen(v: HTMLVideoElement): boolean {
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

export function BareDemoPlayer({
  demoSlug,
  title,
  videoSrc,
  posterSrc,
  captionsSrc,
  scenes,
}: BareDemoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    // Ensure playsinline is NEVER present so iPhone Safari natively launches AVPlayerViewController fullscreen
    v.removeAttribute("playsinline");
    v.removeAttribute("webkit-playsinline");
    v.playsInline = false;

    const params = new URLSearchParams(window.location.search);
    const recipientTag = sanitizeRecipientTag(
      params.get("r") || params.get("ref")
    );
    initDemoPostHog(recipientTag);

    let opened = false;
    let openedAtMs = 0;
    let playStarted = false;
    let lastTimeSec = 0;
    let lastBucketTimeSec = -1;
    let maxSceneNum = 0;
    let maxTimeSec = 0;
    let fullscreenUsed = false;
    let landscapeUsed = getDeviceEnv().orientation === "landscape";
    let pauseCount = 0;
    let replayCount = 0;
    let nextHeartbeatThreshold = 15;
    let pendingPause: PendingPause | null = null;
    let endedSent = false;
    let lastHiddenSentUnique = -1;

    const reachedScenes = new Set<number>();
    const uniqueSeconds = new Set<number>();

    const baseProps = () =>
      recipientTag
        ? { demo_slug: demoSlug, recipient_tag: recipientTag }
        : { demo_slug: demoSlug };

    const tryFireOpened = () => {
      if (opened || document.visibilityState !== "visible") return;
      opened = true;
      openedAtMs = Date.now();
      const env = getDeviceEnv();
      if (env.orientation === "landscape") landscapeUsed = true;
      captureDemoEvent("demo_page_opened", {
        ...baseProps(),
        ...env,
        referrer: document.referrer || undefined,
      });
    };

    const tryFirePlayStarted = () => {
      if (playStarted) return;
      playStarted = true;
      if (!opened) tryFireOpened();
      const env = getDeviceEnv();
      const fs = isVideoFullscreen(v);
      if (fs) fullscreenUsed = true;
      if (env.orientation === "landscape") landscapeUsed = true;

      const timeToPlay =
        openedAtMs > 0
          ? Number(((Date.now() - openedAtMs) / 1000).toFixed(2))
          : 0;

      captureDemoEvent("demo_play_started", {
        ...baseProps(),
        time_to_play_sec: timeToPlay,
        is_muted: v.muted || v.volume === 0,
        is_fullscreen: fs,
        orientation: env.orientation,
        viewport_w: env.viewport_w,
        viewport_h: env.viewport_h,
      });
    };

    const emitHeartbeat = (
      trigger: "interval" | "ended" | "pagehide",
      beacon = false
    ) => {
      if (!opened) return;
      const durationSec = Number.isFinite(v.duration)
        ? Math.round(v.duration)
        : 90;
      const uniqueWatched = uniqueSeconds.size;
      const completionTarget = Math.max(1, Math.floor(durationSec * 0.85));

      captureDemoEvent(
        "demo_session_heartbeat",
        {
          ...baseProps(),
          unique_seconds_watched: uniqueWatched,
          max_scene_reached: maxSceneNum,
          max_time_sec: Number(maxTimeSec.toFixed(1)),
          duration_sec: durationSec,
          completed_85pct: uniqueWatched >= completionTarget,
          fullscreen_used: fullscreenUsed,
          landscape_used: landscapeUsed,
          pause_count: pauseCount,
          replay_count: replayCount,
          trigger,
        },
        beacon ? { beacon: true } : undefined
      );
    };

    const resolvePendingPause = (
      resumedWithin30s: boolean,
      beacon = false
    ) => {
      if (!pendingPause) return;
      const active = pendingPause;
      pendingPause = null;
      window.clearTimeout(active.timerId);
      const elapsedSec = Math.min(
        30,
        Math.max(0, Number(((Date.now() - active.atMs) / 1000).toFixed(1)))
      );
      captureDemoEvent(
        "demo_paused_to_inspect",
        {
          ...baseProps(),
          scene_id: active.sceneId,
          video_time_sec: active.videoTimeSec,
          resumed_within_30s: resumedWithin30s,
          pause_duration_sec: resumedWithin30s ? elapsedSec : 30,
        },
        beacon ? { beacon: true } : undefined
      );
    };

    const onPlaying = () => {
      if (pendingPause) {
        resolvePendingPause(true);
      }
      if (v.currentTime > 0.2 || playStarted) {
        tryFirePlayStarted();
      }
      if (isVideoFullscreen(v)) fullscreenUsed = true;
    };

    const onTimeUpdate = () => {
      const nowSec = v.currentTime;
      const delta = nowSec - lastTimeSec;

      if (!playStarted && nowSec > 0.2 && !v.paused) {
        tryFirePlayStarted();
      }

      // Only count normal contiguous playback (ignore large forward jumps)
      if (!v.seeking && delta >= 0 && delta <= 2.0) {
        if (nowSec > maxTimeSec) maxTimeSec = nowSec;
        const secBucket = Math.floor(nowSec);
        if (secBucket !== lastBucketTimeSec) {
          uniqueSeconds.add(secBucket);
          lastBucketTimeSec = secBucket;
        }

        const activeScene = getSceneForTime(nowSec, scenes);
        if (activeScene.num > maxSceneNum) {
          maxSceneNum = activeScene.num;
        }
        if (!reachedScenes.has(activeScene.num)) {
          reachedScenes.add(activeScene.num);
          const env = getDeviceEnv();
          const fs = isVideoFullscreen(v);
          if (fs) fullscreenUsed = true;
          captureDemoEvent("demo_scene_reached", {
            ...baseProps(),
            scene_num: activeScene.num,
            scene_id: activeScene.id,
            video_time_sec: Number(nowSec.toFixed(1)),
            is_muted: v.muted || v.volume === 0,
            is_fullscreen: fs,
            orientation: env.orientation,
          });
        }

        if (uniqueSeconds.size >= nextHeartbeatThreshold) {
          while (uniqueSeconds.size >= nextHeartbeatThreshold) {
            nextHeartbeatThreshold += 15;
          }
          emitHeartbeat("interval");
        }
      }

      if (!v.seeking) {
        lastTimeSec = nowSec;
      }
    };

    const onPause = () => {
      if (v.ended || v.currentTime <= 0.5) return;
      pauseCount += 1;
      if (pendingPause) {
        window.clearTimeout(pendingPause.timerId);
        pendingPause = null;
      }
      const videoTimeSec = Number(v.currentTime.toFixed(1));
      const sceneId = getSceneForTime(v.currentTime, scenes).id;
      const timerId = window.setTimeout(() => {
        resolvePendingPause(false);
      }, 30_000);
      pendingPause = {
        atMs: Date.now(),
        videoTimeSec,
        sceneId,
        timerId,
      };
    };

    const onSeeked = () => {
      const targetTime = v.currentTime;
      if (targetTime < lastTimeSec - 3.0) {
        replayCount += 1;
        captureDemoEvent("demo_replayed_segment", {
          ...baseProps(),
          from_sec: Number(lastTimeSec.toFixed(1)),
          to_sec: Number(targetTime.toFixed(1)),
          target_scene_id: getSceneForTime(targetTime, scenes).id,
        });
      }
      lastTimeSec = targetTime;
      lastBucketTimeSec = Math.floor(targetTime);
    };

    const onEnded = () => {
      if (endedSent) return;
      endedSent = true;
      if (pendingPause) {
        window.clearTimeout(pendingPause.timerId);
        pendingPause = null;
      }
      if (Number.isFinite(v.duration) && v.duration > maxTimeSec) {
        maxTimeSec = v.duration;
      }
      emitHeartbeat("ended");
    };

    const onFullscreenOrOrientationChange = () => {
      if (isVideoFullscreen(v)) {
        fullscreenUsed = true;
      }
      if (getDeviceEnv().orientation === "landscape") {
        landscapeUsed = true;
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        tryFireOpened();
      } else if (document.visibilityState === "hidden" && opened) {
        if (lastHiddenSentUnique !== uniqueSeconds.size) {
          lastHiddenSentUnique = uniqueSeconds.size;
          emitHeartbeat("pagehide", true);
        }
      }
    };

    const onPageHide = () => {
      if (!opened) return;
      resolvePendingPause(false, true);
      if (lastHiddenSentUnique !== uniqueSeconds.size) {
        lastHiddenSentUnique = uniqueSeconds.size;
        emitHeartbeat("pagehide", true);
      }
    };

    tryFireOpened();

    v.addEventListener("playing", onPlaying);
    v.addEventListener("timeupdate", onTimeUpdate);
    v.addEventListener("pause", onPause);
    v.addEventListener("seeked", onSeeked);
    v.addEventListener("ended", onEnded);
    v.addEventListener("webkitbeginfullscreen", onFullscreenOrOrientationChange);
    document.addEventListener("fullscreenchange", onFullscreenOrOrientationChange);
    document.addEventListener(
      "webkitfullscreenchange",
      onFullscreenOrOrientationChange
    );
    window.addEventListener("orientationchange", onFullscreenOrOrientationChange);
    window.addEventListener("resize", onFullscreenOrOrientationChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      if (pendingPause) {
        window.clearTimeout(pendingPause.timerId);
      }
      v.removeEventListener("playing", onPlaying);
      v.removeEventListener("timeupdate", onTimeUpdate);
      v.removeEventListener("pause", onPause);
      v.removeEventListener("seeked", onSeeked);
      v.removeEventListener("ended", onEnded);
      v.removeEventListener(
        "webkitbeginfullscreen",
        onFullscreenOrOrientationChange
      );
      document.removeEventListener(
        "fullscreenchange",
        onFullscreenOrOrientationChange
      );
      document.removeEventListener(
        "webkitfullscreenchange",
        onFullscreenOrOrientationChange
      );
      window.removeEventListener(
        "orientationchange",
        onFullscreenOrOrientationChange
      );
      window.removeEventListener("resize", onFullscreenOrOrientationChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [demoSlug, scenes]);

  return (
    <div className="bare-demo-video-frame">
      <video
        ref={videoRef}
        controls
        preload="metadata"
        data-playback-separate="true"
        width="1920"
        height="1080"
        poster={posterSrc}
        aria-label={title}
      >
        <source src={videoSrc} type="video/mp4" />
        {captionsSrc && (
          <track
            kind="captions"
            src={captionsSrc}
            srcLang="en"
            label="English"
            default
          />
        )}
      </video>
    </div>
  );
}
