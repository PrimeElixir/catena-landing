import { FOUNDING_GAP_INVENTORY, SAMPLE_TAG } from "@/data/sample-matters";

export function GapInventory() {
  return (
    <div className="subpage-doc-sheet" aria-label="Simulated Days 7 to 10 Baseline Gap Inventory">
      <div className="subpage-doc-topbar">
        <div className="subpage-doc-title-group">
          <strong className="subpage-doc-title">
            Days 7 to 10 After Matter Admission · Baseline Gap Inventory (5 Matters)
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
              <th>Coverage</th>
              <th>Specific deficiency isolated</th>
              <th>Day 10 action state</th>
            </tr>
          </thead>
          <tbody>
            {FOUNDING_GAP_INVENTORY.map((item) => {
              const isHeld = /held out|escalated|awaiting/i.test(item.day10Status);
              return (
                <tr key={item.matterId}>
                  <td data-label="Candidate file">
                    <strong className="subpage-ledger-id">{item.matterId}</strong>
                    <span className="subpage-ledger-sub">{item.owner}</span>
                  </td>
                  <td data-label="Coverage" className="subpage-ledger-mono">
                    {item.providersAudited}
                  </td>
                  <td data-label="Deficiency isolated" className="subpage-ledger-desc">
                    {item.gapFound}
                  </td>
                  <td
                    data-label="Day 10 state"
                    className={`subpage-ledger-status ${isHeld ? "is-alert" : "is-verified"}`}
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
