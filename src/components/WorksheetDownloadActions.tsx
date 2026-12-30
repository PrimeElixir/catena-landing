"use client";

import { useRef, useState, type MouseEvent } from "react";
import { trackSiteEvent } from "@/lib/posthog";
import {
  buildWorksheetActivationProps,
  buildWorksheetResponseProps,
  classifyWorksheetSource,
  ONE_CHARGE_WORKSHEET,
  type WorksheetCtaLocation,
  type WorksheetInputModality,
} from "@/lib/worksheet-telemetry";

interface WorksheetDownloadActionsProps {
  primaryLocation: Extract<
    WorksheetCtaLocation,
    "hero_primary" | "bottom_primary"
  >;
  inlineLocation: Extract<
    WorksheetCtaLocation,
    "hero_inline_fallback" | "bottom_inline_fallback"
  >;
  compact?: boolean;
}

function getInputModality(event: MouseEvent<HTMLAnchorElement>): WorksheetInputModality {
  return event.detail === 0 ? "keyboard" : "pointer";
}

function getCurrentSource() {
  if (typeof window === "undefined") {
    return classifyWorksheetSource({});
  }
  return classifyWorksheetSource({
    search: window.location.search,
    referrer: typeof document !== "undefined" ? document.referrer : "",
    currentHost: window.location.hostname,
  });
}

export function WorksheetDownloadActions({
  primaryLocation,
  inlineLocation,
  compact = false,
}: WorksheetDownloadActionsProps) {
  const inFlightRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const handlePrimaryDownload = async (
    event: MouseEvent<HTMLAnchorElement>,
  ) => {
    const isModified =
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey;

    const source = getCurrentSource();
    const modality = getInputModality(event);

    // Modified clicks (Cmd/Ctrl/Shift) follow the native browser link cleanly.
    if (isModified) {
      trackSiteEvent(
        "site_worksheet_download_clicked",
        buildWorksheetActivationProps({
          worksheetId: ONE_CHARGE_WORKSHEET.id,
          worksheetVersion: ONE_CHARGE_WORKSHEET.version,
          filename: ONE_CHARGE_WORKSHEET.filename,
          ctaLocation: primaryLocation,
          deliveryMode: "native_link",
          inputModality: modality,
          source,
        }),
        { beacon: true },
      );
      return;
    }

    if (inFlightRef.current) {
      event.preventDefault();
      return;
    }

    // If fetch or Blob download is unavailable, fall back cleanly to the native <a download> link.
    const canVerifyViaFetch =
      typeof window !== "undefined" &&
      typeof window.fetch === "function" &&
      typeof Blob !== "undefined" &&
      typeof URL !== "undefined" &&
      typeof URL.createObjectURL === "function";

    if (!canVerifyViaFetch) {
      trackSiteEvent(
        "site_worksheet_download_clicked",
        buildWorksheetActivationProps({
          worksheetId: ONE_CHARGE_WORKSHEET.id,
          worksheetVersion: ONE_CHARGE_WORKSHEET.version,
          filename: ONE_CHARGE_WORKSHEET.filename,
          ctaLocation: primaryLocation,
          deliveryMode: "native_link",
          inputModality: modality,
          source,
        }),
        { beacon: true },
      );
      return;
    }

    event.preventDefault();
    inFlightRef.current = true;
    setBusy(true);
    setStatusMessage("Requesting blank 1-page PDF...");

    trackSiteEvent(
      "site_worksheet_download_clicked",
      buildWorksheetActivationProps({
        worksheetId: ONE_CHARGE_WORKSHEET.id,
        worksheetVersion: ONE_CHARGE_WORKSHEET.version,
        filename: ONE_CHARGE_WORKSHEET.filename,
        ctaLocation: primaryLocation,
        deliveryMode: "download",
        inputModality: modality,
        source,
      }),
      { beacon: true },
    );

    try {
      const response = await window.fetch(ONE_CHARGE_WORKSHEET.downloadPath, {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });

      const contentType = (response.headers.get("content-type") ?? "")
        .split(";")[0]
        .trim()
        .toLowerCase();

      if (!response.ok || contentType !== "application/pdf") {
        throw new Error(
          `unexpected_response:${response.status}:${contentType || "none"}`,
        );
      }

      const blob = await response.blob();
      if (!blob || blob.size === 0) {
        throw new Error("empty_pdf_body");
      }

      trackSiteEvent(
        "site_worksheet_download_succeeded",
        buildWorksheetResponseProps({
          worksheetId: ONE_CHARGE_WORKSHEET.id,
          worksheetVersion: ONE_CHARGE_WORKSHEET.version,
          filename: ONE_CHARGE_WORKSHEET.filename,
          ctaLocation: primaryLocation,
          deliveryMode: "download",
          httpStatus: response.status,
          contentType,
          byteLength: blob.size,
          source,
        }),
        { beacon: true },
      );

      const objectUrl = URL.createObjectURL(blob);
      const trigger = document.createElement("a");
      trigger.href = objectUrl;
      trigger.download = ONE_CHARGE_WORKSHEET.filename;
      trigger.rel = "noopener";
      trigger.style.display = "none";
      document.body.appendChild(trigger);
      trigger.click();
      document.body.removeChild(trigger);
      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 60_000);

      setStatusMessage(
        `Blank PDF received (${ONE_CHARGE_WORKSHEET.sizeLabel}). If your browser did not start saving automatically, use Open PDF in browser tab.`,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "fetch_error";
      const statusMatch = /^unexpected_response:(\d+):/.exec(message);
      const httpStatus = statusMatch ? Number(statusMatch[1]) : 0;

      trackSiteEvent(
        "site_worksheet_download_failed",
        {
          worksheet_id: ONE_CHARGE_WORKSHEET.id,
          worksheet_version: ONE_CHARGE_WORKSHEET.version,
          asset_filename: ONE_CHARGE_WORKSHEET.filename,
          asset_format: "pdf",
          cta_location: primaryLocation,
          delivery_mode: "download",
          http_status: httpStatus,
          error_kind: statusMatch ? "http_or_content_type" : "network_or_blob",
          fallback_triggered: true,
          save_inferred: false,
          traffic_source_class: source.traffic_source_class,
          source_channel: source.source_channel,
        },
        { beacon: true },
      );

      setStatusMessage(
        "Opening the direct PDF link. You can also use Open PDF in browser tab.",
      );
      window.location.assign(ONE_CHARGE_WORKSHEET.downloadPath);
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  };

  const handleInlineFallback = (event: MouseEvent<HTMLAnchorElement>) => {
    const source = getCurrentSource();
    const modality = getInputModality(event);
    trackSiteEvent(
      "site_worksheet_download_clicked",
      buildWorksheetActivationProps({
        worksheetId: ONE_CHARGE_WORKSHEET.id,
        worksheetVersion: ONE_CHARGE_WORKSHEET.version,
        filename: ONE_CHARGE_WORKSHEET.filename,
        ctaLocation: inlineLocation,
        deliveryMode: "inline_view",
        inputModality: modality,
        source,
      }),
      { beacon: true },
    );
  };

  return (
    <div
      className={
        compact ? "ws-actions ws-actions--compact" : "ws-actions"
      }
    >
      <div className="ws-action-row">
        <a
          href={ONE_CHARGE_WORKSHEET.downloadPath}
          download={ONE_CHARGE_WORKSHEET.filename}
          className="btn-primary ws-download-btn"
          data-worksheet-cta={primaryLocation}
          aria-busy={busy || undefined}
          aria-label={`Download blank One charge, two documents worksheet PDF (1 page, ${ONE_CHARGE_WORKSHEET.sizeLabel}, fillable and printable)`}
          onClick={handlePrimaryDownload}
        >
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            className="ws-btn-icon"
          >
            <path
              d="M10 3.25v9.5m0 0-3.5-3.5m3.5 3.5 3.5-3.5M4 15.75h12"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span>{busy ? "Preparing PDF..." : "Download blank PDF"}</span>
        </a>
        <a
          href={ONE_CHARGE_WORKSHEET.inlineViewPath}
          target="_blank"
          rel="noopener noreferrer"
          className="ws-inline-link"
          data-worksheet-cta={inlineLocation}
          aria-label="Open blank One charge, two documents PDF in a new browser tab (mobile and print fallback)"
          onClick={handleInlineFallback}
        >
          Open PDF in browser tab
        </a>
      </div>
      <p
        className={
          statusMessage
            ? "ws-status-note ws-status-note--visible"
            : "ws-status-note"
        }
        role="status"
        aria-live="polite"
      >
        {statusMessage}
      </p>
    </div>
  );
}
