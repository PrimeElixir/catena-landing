import { FOUNDING_GAP_INVENTORY, SAMPLE_TAG } from "@/data/sample-matters";

export function GapInventory() {
  return (
    <div
      className="subpage-doc-sheet"
      aria-label="Simulated 7 to 10 Day Baseline Inventory"
    >
      <div className="subpage-doc-topbar">
        <div className="subpage-doc-title-group">
          <strong className="subpage-doc-title">
            7–10 Days After Matter Admission · Baseline Inventory (5 Matters)
          </strong>
          <span className="subpage-doc-sim">{SAMPLE_TAG}</span>
        </div>
        <span className="subpage-doc-tag">Simulated</span>
      </div>

      <div className="subpage-doc-body">
        <table className="subpage-ledger-table">
          <thead>
            <tr>
              <th>Candidate file</th>
              <th>Known providers</th>
              <th>Specific gap isolated</th>
              <th>Day 10 action state</th>
            </tr>
          </thead>
          <tbody>
            {FOUNDING_GAP_INVENTORY.map((item) => {
              return (
                <tr key={item.matterId}>
                  <td data-label="Candidate file">
                    <strong className="subpage-ledger-id">
                      {item.matterId}
                    </strong>
                    <span className="subpage-ledger-sub">{item.owner}</span>
                  </td>
                  <td data-label="Known providers" className="subpage-ledger-mono">
                    {item.providersAudited}
                  </td>
                  <td data-label="Specific gap isolated" className="subpage-ledger-desc">
                    {item.gapFound}
                  </td>
                  <td
                    data-label="Day 10 action state"
                    className={`subpage-ledger-status ${
                      item.needsFirmAction ? "is-alert" : "is-open"
                    }`}
                  >
                    {item.day10Status}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
