import { FOUNDING_GAP_INVENTORY, SAMPLE_TAG } from "@/data/sample-matters";

export function GapInventory() {
  return (
    <div className="glance-stage">
      <div className="glance-topbar">
        <div className="glance-firm-id">
          <span className="glance-firm-name">
            Days 7 to 10 Baseline Requirement &amp; Gap Inventory (5 Matters)
          </span>
        </div>
        <span className="glance-sample-note">{SAMPLE_TAG}</span>
      </div>
      <div style={{ padding: "0 1.4rem 1.4rem" }}>
        <table className="editorial-table" style={{ marginTop: 0 }}>
          <thead>
            <tr>
              <th>Candidate file</th>
              <th>Coverage</th>
              <th>Specific deficiency isolated</th>
              <th>Day 10 action state</th>
            </tr>
          </thead>
          <tbody>
            {FOUNDING_GAP_INVENTORY.map((item) => (
              <tr key={item.matterId}>
                <td>
                  <span className="data-mono">{item.matterId}</span>
                  <br />
                  <span className="muted" style={{ fontSize: "var(--text-sm)" }}>
                    {item.owner}
                  </span>
                </td>
                <td className="data-mono">{item.providersAudited}</td>
                <td>{item.gapFound}</td>
                <td
                  className="data-mono"
                  style={{ color: "var(--status-verified)" }}
                >
                  {item.day10Status}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
