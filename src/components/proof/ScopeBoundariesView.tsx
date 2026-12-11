"use client";

import { MATTER_2048_PROOF } from "@/data/sample-matters";

export function ScopeBoundariesView({
  variant = "drawer",
}: {
  variant?: "drawer" | "section";
}) {
  const scope = MATTER_2048_PROOF.scopeBoundaries;

  return (
    <div className={`scope-unified scope-unified-${variant}`}>
      <p className="scope-policy-def">{scope.firmPolicyCardDefinition}</p>

      <div className="ownership-matrix-wrap scope-matrix-wrap">
        <table className="ownership-matrix-table">
          <thead>
            <tr>
              <th>Pre-litigation function</th>
              <th className="col-catena">Catena carries</th>
              <th className="col-firm">Your firm</th>
            </tr>
          </thead>
          <tbody>
            {scope.rows.map((row) => (
              <tr key={row.fn}>
                <td data-label="Function" className="matrix-fn">
                  <strong>{row.fn}</strong>
                </td>
                <td data-label="Catena carries" className="matrix-catena">
                  {row.catena}
                </td>
                <td data-label="Your firm" className="matrix-firm">
                  {row.firm}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="scope-gov-note">{scope.governanceNote}</p>
    </div>
  );
}
