"use client";

import { useState } from "react";
import { trackSiteEvent } from "@/lib/posthog";

export function DemandHeroExcerpt() {
  const [citationOpen, setCitationOpen] = useState(true);

  const toggleCitation = () => {
    const next = !citationOpen;
    setCitationOpen(next);
    trackSiteEvent("site_citation_inspected", {
      citation: "ex_d_briarwood_pt",
      expanded: next,
    });
  };

  const openBinderSection = (
    tab: "chronology" | "specials",
    targetId: string,
    returnElementId: string,
  ) => {
    window.dispatchEvent(
      new CustomEvent("catena:demand-binder-jump", {
        detail: { tab, targetId, returnElementId },
      }),
    );
  };

  return (
    <div
      className="dp3-letter-card"
      aria-label="August 28 simulated draft excerpt adapted from Matter #2048"
    >
      <div className="dp3-letter-head">
        <div>
          <span className="dp3-letter-date">
            August 28 · Simulated draft for attorney review
          </span>
          <p className="dp3-letter-sub">
            Mercer &amp; Thorne Injury Law · Adapted from simulated Matter #2048{" "}
            <span className="dp3-cite-wrap">(page 2)</span>
          </p>
        </div>
        <span className="dp3-sim-pill">Simulated</span>
      </div>

      <div className="dp3-letter-body">
        <p className="dp3-letter-prose">
          On May 8, Alder Creek Orthopedics referred D.R. for physical therapy.
          D.R. completed an initial evaluation at Briarwood Physical Therapy on
          May 10 and ten documented rehabilitation sessions through July 28{" "}
          <span className="dp3-cite-wrap">
            (
            <button
              type="button"
              className={`dp3-cite-btn${citationOpen ? " is-active" : ""}`}
              aria-expanded={citationOpen}
              aria-controls="dp3-hero-citation-panel"
              onClick={toggleCitation}
            >
              Ex. D · $2,420
            </button>
            ).
          </span>
        </p>

        {citationOpen && (
          <div
            id="dp3-hero-citation-panel"
            className="dp3-cite-drawer"
            role="region"
            aria-label="Supporting records for Exhibit D physical therapy visits"
          >
            <div className="dp3-cite-drawer-head">
              <strong>
                Briarwood Physical Therapy · 11 supported visits ($2,420)
              </strong>
              <span className="dp3-cite-badge">Verified to signed notes</span>
            </div>
            <dl className="dp3-cite-rows">
              <div className="dp3-cite-row">
                <dt>Ledger (Ex. D-B1)</dt>
                <dd>
                  $2,715 submitted less $75 missed-visit fee and $220
                  undocumented July 19 visit = <strong>$2,420 verified</strong>
                </dd>
              </div>
              <div className="dp3-cite-row">
                <dt>Signed notes (Ex. D-S1–S11)</dt>
                <dd>
                  May 10 evaluation plus 10 signed daily rehabilitation notes
                  through July 28 matched line by line
                </dd>
              </div>
            </dl>
            <div className="dp3-cite-actions">
              <a
                id="dp3-hero-jump-referral"
                href="#demand-prep-binder"
                className="dp3-cite-jump"
                onClick={(e) => {
                  e.preventDefault();
                  openBinderSection(
                    "chronology",
                    "aug28-chron-0508",
                    "dp3-hero-jump-referral",
                  );
                }}
              >
                Inspect May 8 referral (Ex. B-N4–N5) in chronology &rarr;
              </a>
              <a
                id="dp3-hero-jump-briarwood"
                href="#demand-prep-binder"
                className="dp3-cite-jump"
                onClick={(e) => {
                  e.preventDefault();
                  openBinderSection(
                    "specials",
                    "aug28-spec-briarwood",
                    "dp3-hero-jump-briarwood",
                  );
                }}
              >
                See full $2,715 &minus; $75 &minus; $220 calculation &rarr;
              </a>
            </div>
          </div>
        )}

        <div className="dp3-demand-amount-box">
          <div>
            <strong>Settlement demand · [Amount set by counsel]</strong>
            <span>
              The $13,060 covers documented medical expenses. Your attorney sets
              the demand amount and decides when to send.
            </span>
          </div>
          <span className="dp3-counsel-pill">Counsel decides</span>
        </div>
      </div>
    </div>
  );
}
