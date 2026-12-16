"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HIRING_FIVE_FILES, MONDAY_MEMO } from "@/data/sample-matters";
import { trackSiteEvent } from "@/lib/posthog";
import { useDialogFocusTrap } from "./proof/useDialogFocusTrap";

type DecisionOption = (typeof MONDAY_MEMO.decisions)[number]["options"][number];

export function HiringFiveFilesBoard() {
  const [chosenById, setChosenById] = useState<
    Record<string, DecisionOption | undefined>
  >({});
  const [drawerDecisionId, setDrawerDecisionId] = useState<string | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);

  const closeDrawer = () => setDrawerDecisionId(null);
  useDialogFocusTrap(Boolean(drawerDecisionId), drawerRef, closeDrawer);

  const decisionMap = new Map(MONDAY_MEMO.decisions.map((d) => [d.id, d]));

  let remainingDecisions = 0;
  let catenaCount = HIRING_FIVE_FILES.catenaFiles.length;
  let readyCount = 0;

  for (const file of HIRING_FIVE_FILES.firmDecisionFiles) {
    const chosen = chosenById[file.decisionId];
    if (!chosen) {
      remainingDecisions += 1;
    } else if (chosen.targetBucket === "ready") {
      readyCount += 1;
    } else {
      catenaCount += 1;
    }
  }

  const totalFiles =
    HIRING_FIVE_FILES.catenaFiles.length +
    HIRING_FIVE_FILES.firmDecisionFiles.length;

  const activeDrawerItem = drawerDecisionId
    ? decisionMap.get(drawerDecisionId) ?? null
    : null;

  const recordDecision = (decisionId: string, option: DecisionOption) => {
    setChosenById((prev) => ({
      ...prev,
      [decisionId]: option,
    }));
    trackSiteEvent("glance_decision_recorded", {
      decision_id: decisionId,
      option_id: option.id,
      target_bucket: option.targetBucket,
      source: "hiring_five_files",
    });
  };

  const elenaChosen = chosenById["elena"];
  const drewChosen = chosenById["drew"];
  const movedToCatenaCount =
    (elenaChosen && elenaChosen.targetBucket === "handling" ? 1 : 0) +
    (drewChosen && drewChosen.targetBucket === "handling" ? 1 : 0);

  let decisionBreakdown = "All 2 decisions recorded";
  if (!elenaChosen && !drewChosen) {
    decisionBreakdown = "1 fee approval · 1 attorney decision";
  } else if (!elenaChosen && drewChosen) {
    decisionBreakdown = "1 fee approval remaining · 1 decision recorded";
  } else if (elenaChosen && !drewChosen) {
    decisionBreakdown = "1 attorney decision remaining · 1 decision recorded";
  }

  const catenaGroupMeta =
    movedToCatenaCount > 0
      ? `${catenaCount} active files (${movedToCatenaCount} returned from your team above) · No staff follow-up needed today`
      : `${catenaCount} active files · No staff follow-up needed today`;

  const ratioCallout =
    remainingDecisions === 0
      ? "All simulated decisions recorded."
      : remainingDecisions === 1
        ? "1 needs your team."
        : `${remainingDecisions} need your team.`;

  return (
    <>
      <div
        className="hiring-board"
        aria-label="Simulated five files in progress"
      >
        <div className="hiring-board-topbar">
          <div className="hiring-board-firm">
            <strong>{MONDAY_MEMO.firmName}</strong>
            <span className="hiring-sim-pill">Simulated</span>
          </div>
          <span className="hiring-board-window">
            7–10 days after matter admission
          </span>
        </div>

        <div className="hiring-board-summary">
          <div className="hiring-board-ratio-row">
            <p className="hiring-board-ratio">
              Five files in progress.{" "}
              <span
                className={
                  remainingDecisions === 0
                    ? "hiring-ratio-resolved"
                    : "hiring-ratio-alert"
                }
              >
                {ratioCallout}
              </span>
            </p>
            {remainingDecisions < HIRING_FIVE_FILES.firmDecisionFiles.length && (
              <button
                type="button"
                className="text-action"
                onClick={() => setChosenById({})}
              >
                Reset simulation
              </button>
            )}
          </div>

          <div
            className="proportion-bar hiring-prop-bar"
            role="img"
            aria-label={`Simulated five-file split: ${readyCount} ready for draft, ${catenaCount} with Catena, ${remainingDecisions} needs firm`}
          >
            {readyCount > 0 && (
              <div
                className="prop-seg prop-ready"
                style={{ width: `${(readyCount / totalFiles) * 100}%` }}
              />
            )}
            <div
              className="prop-seg prop-auto"
              style={{ width: `${(catenaCount / totalFiles) * 100}%` }}
            />
            {remainingDecisions > 0 && (
              <div
                className="prop-seg prop-action"
                style={{ width: `${(remainingDecisions / totalFiles) * 100}%` }}
              />
            )}
          </div>

          <div className="hiring-board-counts" aria-live="polite">
            <span className="hiring-count-chip is-ready">
              <strong>{readyCount}</strong> ready for draft
            </span>
            <span className="hiring-count-chip is-catena">
              <strong>{catenaCount}</strong> with Catena
            </span>
            <span className="hiring-count-chip is-firm">
              <strong>{remainingDecisions}</strong>{" "}
              {remainingDecisions === 1 ? "needs firm" : "need firm"}
            </span>
          </div>
        </div>

        <div className="hiring-board-body">
          {/* GROUP 1: YOUR TEAM DECIDES (SURFACED FIRST) */}
          <div className="hiring-group">
            <div className="hiring-group-head">
              <div className="hiring-group-title-wrap">
                <span
                  className={`hiring-group-dot ${
                    remainingDecisions === 0 ? "is-catena" : "is-firm"
                  }`}
                  aria-hidden="true"
                />
                <h3>
                  {remainingDecisions === 0
                    ? "Recorded firm decisions"
                    : "Your team decides"}
                </h3>
              </div>
              <span className="hiring-group-meta">{decisionBreakdown}</span>
            </div>

            <div className="hiring-decision-grid">
              {HIRING_FIVE_FILES.firmDecisionFiles.map((file) => {
                const decision = decisionMap.get(file.decisionId);
                if (!decision) return null;
                const chosen = chosenById[file.decisionId];
                const quickOption =
                  decision.options.find(
                    (o) => o.id === decision.quickOptionId,
                  ) ?? decision.options[0];
                const resolvedStatusLabel = chosen
                  ? chosen.targetBucket === "ready"
                    ? "Ready for draft"
                    : "With Catena"
                  : file.ownerLabel;
                const resolvedStatusTone = chosen
                  ? chosen.targetBucket === "ready"
                    ? "is-ready"
                    : "is-catena"
                  : "is-firm";

                return (
                  <article
                    key={file.id}
                    className={`hiring-decision-card ${chosen ? "is-resolved" : ""}`}
                  >
                    <div className="hiring-row-head">
                      <span className="hiring-matter-id">{file.code}</span>
                      <span className={`hiring-owner-pill ${resolvedStatusTone}`}>
                        {resolvedStatusLabel}
                      </span>
                    </div>

                    <p className="hiring-decision-question">
                      {decision.decisionPrompt}
                    </p>

                    <dl className="hiring-facts">
                      <div className="hiring-fact-row">
                        <dt>What came up</dt>
                        <dd>{file.whatCameUp}</dd>
                      </div>
                      <div className="hiring-fact-row">
                        <dt>{chosen ? "Next with Catena" : "Next action"}</dt>
                        <dd>{chosen ? chosen.nextStep : file.whatHappensNext}</dd>
                      </div>
                    </dl>

                    {chosen ? (
                      <div className="hiring-recorded-box" role="status">
                        <div className="hiring-recorded-head">
                          <span className="hiring-recorded-tag">
                            Simulated choice recorded
                          </span>
                          <button
                            type="button"
                            className="text-action hiring-reopen-proof"
                            onClick={() => {
                              setDrawerDecisionId(file.decisionId);
                              trackSiteEvent("glance_drilldown_opened", {
                                decision_id: file.decisionId,
                                source: "hiring_five_files_review",
                              });
                            }}
                          >
                            Inspect proof
                          </button>
                        </div>
                        <p>{chosen.outcome}</p>
                      </div>
                    ) : (
                      <div className="hiring-decision-actions">
                        <button
                          type="button"
                          className="text-action"
                          onClick={() => {
                            setDrawerDecisionId(file.decisionId);
                            trackSiteEvent("glance_drilldown_opened", {
                              decision_id: file.decisionId,
                              source: "hiring_five_files",
                            });
                          }}
                        >
                          Inspect proof &amp; decide
                        </button>
                        <button
                          type="button"
                          className="btn-outline-sm"
                          onClick={() =>
                            recordDecision(file.decisionId, quickOption)
                          }
                        >
                          {decision.quickLabel}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>

          {/* GROUP 2: CATENA IS HANDLING (3 FILES, WITH #2104 INLINE NEW-HIRE VIEW) */}
          <div className="hiring-group">
            <div className="hiring-group-head">
              <div className="hiring-group-title-wrap">
                <span
                  className="hiring-group-dot is-catena"
                  aria-hidden="true"
                />
                <h3>Catena is handling</h3>
              </div>
              <span className="hiring-group-meta">{catenaGroupMeta}</span>
            </div>

            <div className="hiring-catena-list">
              {HIRING_FIVE_FILES.catenaFiles.map((file) => (
                <details
                  key={file.id}
                  id={file.id}
                  className={`hiring-file-disclosure ${
                    file.isNewHireSpotlight ? "is-spotlight" : ""
                  }`}
                  open={Boolean(file.isNewHireSpotlight)}
                >
                  <summary className="hiring-file-summary">
                    <div className="hiring-file-summary-grid">
                      <div className="hiring-file-id-col">
                        <span className="hiring-matter-id">{file.code}</span>
                        <span className="hiring-owner-pill is-catena">
                          {file.ownerLabel}
                        </span>
                      </div>
                      <div className="hiring-file-col">
                        <span className="hiring-col-label">What came up</span>
                        <p>{file.whatCameUp}</p>
                      </div>
                      <div className="hiring-file-col">
                        <span className="hiring-col-label">
                          What happens next
                        </span>
                        <p>{file.whatHappensNext}</p>
                      </div>
                      <div className="hiring-file-toggle-col">
                        <span className="hiring-toggle-label">
                          {file.isNewHireSpotlight
                            ? "New-hire view"
                            : "Details"}
                        </span>
                        <span className="topic-chevron" aria-hidden="true" />
                      </div>
                    </div>
                  </summary>

                  <div className="hiring-file-panel">
                    {file.newHireView ? (
                      <div className="newhire-spotlight">
                        <div className="newhire-spotlight-head">
                          <div>
                            <h4>{file.newHireView.heading}</h4>
                            <p className="newhire-spotlight-sub">
                              Routine status view while Catena continues working
                              open items alongside your new paralegal.
                            </p>
                          </div>
                          <span className="hiring-sim-pill">
                            {file.newHireView.badge}
                          </span>
                        </div>

                        <div className="newhire-grid">
                          <div className="newhire-cell">
                            <span className="newhire-cell-label">
                              What changed
                            </span>
                            <p>{file.newHireView.whatChanged}</p>
                          </div>
                          <div className="newhire-cell is-done">
                            <span className="newhire-cell-label">
                              Completed
                            </span>
                            <p>{file.newHireView.completed}</p>
                          </div>
                          <div className="newhire-cell is-open">
                            <span className="newhire-cell-label">
                              Still open
                            </span>
                            <p>{file.newHireView.stillOpen}</p>
                          </div>
                          <div className="newhire-cell is-next">
                            <span className="newhire-cell-label">
                              Next action &amp; owner
                            </span>
                            <p>{file.newHireView.nextAction}</p>
                            <span className="newhire-owner-tag">
                              Owner: {file.newHireView.nextOwner}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="hiring-detail-box">
                        <div className="hiring-detail-head">
                          <strong>{file.detailHeading}</strong>
                          <span className="hiring-sim-pill">Simulated</span>
                        </div>
                        <p className="hiring-detail-summary">
                          {file.detailSummary}
                        </p>
                        <ul className="hiring-detail-bullets">
                          {file.detailBullets.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                        {file.laterUpdateNote && (
                          <p className="hiring-later-note">
                            {file.laterUpdateNote}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </div>

        <div className="hiring-board-footer">
          <span>
            Simulated snapshot at one point in time · Makes no prediction about
            a real firm&apos;s workload
          </span>
          <Link
            className="text-link"
            href="/records-to-demand"
            onClick={() =>
              trackSiteEvent("brief_inspection_clicked", {
                cta: "hiring_board_inspect_demand",
              })
            }
          >
            Inspect a simulated demand package →
          </Link>
        </div>
      </div>

      {activeDrawerItem &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="modal-backdrop"
            onClick={(event) => {
              if (event.target === event.currentTarget) closeDrawer();
            }}
          >
            <aside
              ref={drawerRef}
              className="drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="hiring-decision-drawer-title"
            >
              <div className="drawer-header">
                <div>
                  <div className="drawer-kicker">
                    {activeDrawerItem.matterCode} · {activeDrawerItem.owner} (
                    {activeDrawerItem.roleClass}) · Simulated
                  </div>
                  <h3 id="hiring-decision-drawer-title">
                    {activeDrawerItem.headline}
                  </h3>
                </div>
                <button
                  type="button"
                  className="drawer-close"
                  onClick={closeDrawer}
                  aria-label="Close simulated decision drawer"
                >
                  &times;
                </button>
              </div>

              <div className="drawer-body">
                <div className="decision-detail-box">
                  <div className="decision-prompt-box">
                    <strong>Decision reserved for your firm (Simulated)</strong>
                    <p>{activeDrawerItem.decisionPrompt}</p>
                  </div>
                  <div className="decision-fact">
                    <strong>
                      Underlying proof ({activeDrawerItem.proofCitation})
                    </strong>
                    {activeDrawerItem.proofExcerpt}
                  </div>
                  <div className="decision-fact">
                    <strong>Firm boundary</strong>
                    {activeDrawerItem.firmRule}
                  </div>
                  <div className="decision-choice-row">
                    {activeDrawerItem.options.map((opt, idx) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={
                          idx === 0
                            ? "btn-primary btn-primary-sm"
                            : "btn-outline-sm"
                        }
                        onClick={() => {
                          recordDecision(activeDrawerItem.id, opt);
                          closeDrawer();
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                  <p className="hiring-drawer-sim-note">
                    Simulated choice only. No real request or instruction is
                    sent.
                  </p>
                </div>
              </div>
            </aside>
          </div>,
          document.body,
        )}
    </>
  );
}
