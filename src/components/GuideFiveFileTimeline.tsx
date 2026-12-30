export function GuideFiveFileTimeline() {
  return (
    <figure
      className="g2-timeline-figure"
      aria-labelledby="g2-timeline-heading"
    >
      <div className="g2-timeline-head">
        <div>
          <p className="g2-timeline-kicker">
            Simulated morning view · Non-linear calendar
          </p>
          <figcaption id="g2-timeline-heading" className="g2-timeline-title">
            Why the manager opens File A first, covers File D today, and leaves
            File B with Jo
          </figcaption>
        </div>
        <span className="g2-timeline-meeting-pill">
          Meeting day: Thu, Oct 14, 2027
        </span>
      </div>

      {/* Desktop & Print Timeline Matrix */}
      <div className="g2-timeline-grid" role="group" aria-label="Five-file timeline across September 26, October 13, October 14 meeting day, and October 15">
        {/* Column Headers */}
        <div className="g2-tl-row g2-tl-header-row" aria-hidden="true">
          <div className="g2-tl-col-file">File</div>
          <div className="g2-tl-col-date">
            <span className="g2-tl-date-main">Sun, Sep 26</span>
            <span className="g2-tl-date-sub">Verified receipt</span>
          </div>
          <div className="g2-tl-col-break" title="17-day gap between Sep 26 and Oct 13">
            <span className="g2-tl-break-mark">17d</span>
          </div>
          <div className="g2-tl-col-date">
            <span className="g2-tl-date-main">Wed, Oct 13</span>
            <span className="g2-tl-date-sub">Last day</span>
          </div>
          <div className="g2-tl-col-date is-meeting">
            <span className="g2-tl-date-main">Thu, Oct 14</span>
            <span className="g2-tl-date-sub">Coverage meeting</span>
          </div>
          <div className="g2-tl-col-date">
            <span className="g2-tl-date-main">Fri, Oct 15</span>
            <span className="g2-tl-date-sub">Tomorrow</span>
          </div>
        </div>

        {/* File A */}
        <div className="g2-tl-row">
          <div className="g2-tl-file-cell">
            <span className="g2-tl-file-code">A</span>
            <span className="g2-tl-file-tag is-priority">Open first</span>
          </div>
          <div className="g2-tl-cell g2-tl-col-oct13">
            <div className="g2-tl-pill is-action">
              <span className="g2-tl-glyph" aria-hidden="true">
                ▲
              </span>
              <span>&ldquo;Call Friday&rdquo; note, no source</span>
            </div>
          </div>
          <div className="g2-tl-cell g2-tl-col-oct14 is-meeting">
            <div className="g2-tl-pill is-action is-strong">
              <span className="g2-tl-glyph" aria-hidden="true">
                ▲
              </span>
              <span>Flag to attorney first</span>
            </div>
          </div>
          <div className="g2-tl-cell g2-tl-col-oct15">
            <div className="g2-tl-pill is-scheduled">
              <span className="g2-tl-glyph" aria-hidden="true">
                ○
              </span>
              <span>Lee&rsquo;s Friday call scheduled</span>
            </div>
          </div>
        </div>

        {/* File B */}
        <div className="g2-tl-row g2-tl-row-layered">
          <div className="g2-tl-file-cell">
            <span className="g2-tl-file-code">B</span>
            <span className="g2-tl-file-tag is-keep">Keep</span>
          </div>
          <div className="g2-tl-meeting-backdrop" aria-hidden="true" />
          <div className="g2-tl-cell g2-tl-span-sep26-oct14">
            <div className="g2-tl-pill is-working is-span">
              <span className="g2-tl-glyph" aria-hidden="true">
                ●
              </span>
              <span>
                Portal receipt confirmed Sun Sep 26 · 18 days elapsed by meeting
              </span>
            </div>
          </div>
          <div className="g2-tl-cell g2-tl-col-oct15">
            <div className="g2-tl-pill is-working">
              <span className="g2-tl-glyph" aria-hidden="true">
                ●
              </span>
              <span>Jo owns check · Keep</span>
            </div>
          </div>
        </div>

        {/* File C */}
        <div className="g2-tl-row">
          <div className="g2-tl-file-cell">
            <span className="g2-tl-file-code">C</span>
            <span className="g2-tl-file-tag is-unknown">Unknown start</span>
          </div>
          <div className="g2-tl-cell g2-tl-col-sep26-empty" aria-hidden="true" />
          <div className="g2-tl-cell g2-tl-span-unanchored">
            <div className="g2-tl-pill is-unknown">
              <span className="g2-tl-glyph" aria-hidden="true">
                ?
              </span>
              <span>
                &ldquo;Records requested&rdquo; · Start date unknown (no
                receipt)
              </span>
            </div>
          </div>
          <div className="g2-tl-cell g2-tl-col-oct14 is-meeting">
            <div className="g2-tl-pill is-action">
              <span className="g2-tl-glyph" aria-hidden="true">
                ▲
              </span>
              <span>Noon: Lee checks log &amp; portal</span>
            </div>
          </div>
        </div>

        {/* File D */}
        <div className="g2-tl-row is-failure-row">
          <div className="g2-tl-file-cell">
            <span className="g2-tl-file-code is-failure">D</span>
            <span className="g2-tl-file-tag is-failure">Handoff gap</span>
          </div>
          <div className="g2-tl-cell g2-tl-col-sep26-empty" aria-hidden="true" />
          <div className="g2-tl-cell g2-tl-span-unanchored">
            <div className="g2-tl-pill is-failure">
              <span className="g2-tl-glyph" aria-hidden="true">
                ✕
              </span>
              <span>
                <strong>Report lists Jo</strong> ≠{" "}
                <strong>Reminder on former paralegal&rsquo;s list</strong>{" "}
                <span className="g2-tl-subnote">(reassignment undated)</span>
              </span>
            </div>
          </div>
          <div className="g2-tl-cell g2-tl-col-oct14 is-meeting">
            <div className="g2-tl-pill is-action is-strong">
              <span className="g2-tl-glyph" aria-hidden="true">
                ▲
              </span>
              <span>
                Bill check due today · Manager covers until Jo shows reminder
              </span>
            </div>
          </div>
        </div>

        {/* File E */}
        <div className="g2-tl-row">
          <div className="g2-tl-file-cell">
            <span className="g2-tl-file-code">E</span>
            <span className="g2-tl-file-tag is-keep">Keep</span>
          </div>
          <div className="g2-tl-cell g2-tl-col-oct13">
            <div className="g2-tl-pill is-working">
              <span className="g2-tl-glyph" aria-hidden="true">
                ●
              </span>
              <span>Matching bill arrives</span>
            </div>
          </div>
          <div className="g2-tl-cell g2-tl-col-oct14 is-meeting">
            <div className="g2-tl-pill is-working">
              <span className="g2-tl-glyph" aria-hidden="true">
                ●
              </span>
              <span>Lee shows reminder &amp; reviews · No repeat</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stacked Phone Layout (<= 760px) */}
      <ol className="g2-timeline-mobile" aria-label="Five-file timeline by file">
        <li className="g2-tlm-card">
          <div className="g2-tlm-head">
            <span className="g2-tl-file-code">A</span>
            <span className="g2-tlm-summary">Open first · Missing source</span>
            <span className="g2-tl-file-tag is-priority">Open first</span>
          </div>
          <ul className="g2-tlm-steps">
            <li className="g2-tlm-step is-action">
              <span className="g2-tlm-when">Wed, Oct 13 · Last day</span>
              <span className="g2-tlm-text">
                ▲ &ldquo;Call Friday&rdquo; note without a source
              </span>
            </li>
            <li className="g2-tlm-step is-action is-meeting">
              <span className="g2-tlm-when">Thu, Oct 14 · Meeting</span>
              <span className="g2-tlm-text">
                ▲ Flag to supervising attorney first
              </span>
            </li>
            <li className="g2-tlm-step is-scheduled">
              <span className="g2-tlm-when">Fri, Oct 15</span>
              <span className="g2-tlm-text">
                ○ Lee&rsquo;s Friday call scheduled
              </span>
            </li>
          </ul>
        </li>

        <li className="g2-tlm-card">
          <div className="g2-tlm-head">
            <span className="g2-tl-file-code">B</span>
            <span className="g2-tlm-summary">Verified receipt · Leave with Jo</span>
            <span className="g2-tl-file-tag is-keep">Keep</span>
          </div>
          <ul className="g2-tlm-steps">
            <li className="g2-tlm-step is-working">
              <span className="g2-tlm-when">Sun, Sep 26 → Thu, Oct 14</span>
              <span className="g2-tlm-text">
                ● Portal receipt confirmed · 18 days elapsed by meeting
              </span>
            </li>
            <li className="g2-tlm-step is-working">
              <span className="g2-tlm-when">Fri, Oct 15</span>
              <span className="g2-tlm-text">
                ● Jo owns check · Keep working assignment
              </span>
            </li>
          </ul>
        </li>

        <li className="g2-tlm-card">
          <div className="g2-tlm-head">
            <span className="g2-tl-file-code">C</span>
            <span className="g2-tlm-summary">Unverified request</span>
            <span className="g2-tl-file-tag is-unknown">Unknown start</span>
          </div>
          <ul className="g2-tlm-steps">
            <li className="g2-tlm-step is-unknown">
              <span className="g2-tlm-when">Start date unknown</span>
              <span className="g2-tlm-text">
                ? &ldquo;Records requested&rdquo; with no confirmed date or
                receipt
              </span>
            </li>
            <li className="g2-tlm-step is-action is-meeting">
              <span className="g2-tlm-when">Thu, Oct 14 · Meeting</span>
              <span className="g2-tlm-text">
                ▲ Noon: Lee checks outgoing log and portal before resending
              </span>
            </li>
          </ul>
        </li>

        <li className="g2-tlm-card is-failure-card">
          <div className="g2-tlm-head">
            <span className="g2-tl-file-code is-failure">D</span>
            <span className="g2-tlm-summary">Hidden handoff failure</span>
            <span className="g2-tl-file-tag is-failure">Handoff gap</span>
          </div>
          <ul className="g2-tlm-steps">
            <li className="g2-tlm-step is-failure">
              <span className="g2-tlm-when">Reassignment undated</span>
              <span className="g2-tlm-text">
                ✕ Report lists Jo ≠ Reminder still on former paralegal&rsquo;s
                list
              </span>
            </li>
            <li className="g2-tlm-step is-action is-meeting">
              <span className="g2-tlm-when">Thu, Oct 14 · Meeting</span>
              <span className="g2-tlm-text">
                ▲ Bill check due today · Manager covers until Jo shows her
                reminder
              </span>
            </li>
          </ul>
        </li>

        <li className="g2-tlm-card">
          <div className="g2-tlm-head">
            <span className="g2-tl-file-code">E</span>
            <span className="g2-tlm-summary">Matching bill · Working assignment</span>
            <span className="g2-tl-file-tag is-keep">Keep</span>
          </div>
          <ul className="g2-tlm-steps">
            <li className="g2-tlm-step is-working">
              <span className="g2-tlm-when">Wed, Oct 13 · Last day</span>
              <span className="g2-tlm-text">● Matching bill received</span>
            </li>
            <li className="g2-tlm-step is-working is-meeting">
              <span className="g2-tlm-when">Thu, Oct 14 · Meeting</span>
              <span className="g2-tlm-text">
                ● Lee shows today&rsquo;s reminder and reviews · No repeat
                request
              </span>
            </li>
          </ul>
        </li>
      </ol>

      <ul className="g2-timeline-legend" aria-label="Timeline key">
        <li>
          <span className="g2-legend-swatch is-action" aria-hidden="true">
            ▲
          </span>
          <span>Decision or cover needed</span>
        </li>
        <li>
          <span className="g2-legend-swatch is-failure" aria-hidden="true">
            ✕
          </span>
          <span>Ownership / reminder mismatch</span>
        </li>
        <li>
          <span className="g2-legend-swatch is-unknown" aria-hidden="true">
            ?
          </span>
          <span>Unknown start (unverified)</span>
        </li>
        <li>
          <span className="g2-legend-swatch is-working" aria-hidden="true">
            ●
          </span>
          <span>Verified working assignment</span>
        </li>
        <li>
          <span className="g2-legend-swatch is-scheduled" aria-hidden="true">
            ○
          </span>
          <span>Scheduled next action</span>
        </li>
      </ul>
    </figure>
  );
}
