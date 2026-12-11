"use client";

import Link from "next/link";
import { useRef } from "react";
import { trackSiteEvent } from "@/lib/posthog";
import { useDialogFocusTrap } from "./useDialogFocusTrap";

const WALKTHROUGH_CHAPTERS = [
  { label: "0:00 Monday Morning Glance", startSec: 0 },
  { label: "0:26 Paralegal $380 vs $65 call", startSec: 26.3 },
  { label: "0:54 Attorney cutoff decision", startSec: 54.1 },
  { label: "1:47 Supervised operators", startSec: 107.5 },
  { label: "2:04 Catching $25,794", startSec: 124.1 },
] as const;

interface WalkthroughModalProps {
  open: boolean;
  onClose: () => void;
}

export function WalkthroughModal({ open, onClose }: WalkthroughModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleClose = () => {
    const video = videoRef.current;
    if (video && !video.paused) {
      video.pause();
    }
    onClose();
  };

  useDialogFocusTrap(open, dialogRef, handleClose);

  if (!open) return null;

  const seekTo = (seconds: number, label: string) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = seconds;
    void video.play();
    trackSiteEvent("demo_cta_clicked", {
      cta: "walkthrough_modal_chapter",
      chapter: label,
    });
  };

  return (
    <div
      className="modal-backdrop is-centered"
      id="walkthrough-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <div
        ref={dialogRef}
        className="modal-box"
        id="walkthrough-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="walkthrough-title"
      >
        <div className="drawer-header">
          <div>
            <div className="drawer-kicker">
              3-minute walkthrough · Simulated firm data
            </div>
            <h3 id="walkthrough-title">Ninety seconds on Monday</h3>
          </div>
          <button
            type="button"
            className="drawer-close"
            onClick={handleClose}
            aria-label="Close video walkthrough"
          >
            &times;
          </button>
        </div>

        <div className="video-frame">
          <video
            ref={videoRef}
            id="walkthrough-video"
            controls
            preload="metadata"
            poster="/media/catenamonday-poster.png?v=3"
            onPlay={() =>
              trackSiteEvent("demo_play_started", {
                source: "home_walkthrough_modal",
                slug: "catenamonday",
              })
            }
          >
            <source src="/media/catenamonday.mp4?v=3" type="video/mp4" />
            Your browser does not support embedded video. Open the dedicated
            walkthrough page below.
          </video>
        </div>

        <div className="chapter-row" aria-label="Walkthrough video chapters">
          {WALKTHROUGH_CHAPTERS.map((chapter) => (
            <button
              key={chapter.label}
              type="button"
              className="btn-outline-sm"
              onClick={() => seekTo(chapter.startSec, chapter.label)}
            >
              {chapter.label}
            </button>
          ))}
        </div>

        <div className="walkthrough-footer">
          <Link
            className="text-link"
            href="/demo/catenamonday"
            onClick={() => {
              trackSiteEvent("demo_cta_clicked", {
                cta: "walkthrough_modal_fullpage",
              });
              handleClose();
            }}
          >
            Open dedicated walkthrough page
          </Link>
          <Link
            className="btn-primary btn-primary-sm"
            href="/conversation?intent=walkthrough"
            onClick={() => {
              trackSiteEvent("walkthrough_cta_clicked", {
                cta: "walkthrough_modal_book",
              });
              handleClose();
            }}
          >
            Book a 15-minute walkthrough
          </Link>
        </div>
      </div>
    </div>
  );
}
