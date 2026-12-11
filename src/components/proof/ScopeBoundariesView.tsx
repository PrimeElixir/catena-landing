"use client";

import { MATTER_2048_PROOF } from "@/data/sample-matters";

export function ScopeBoundariesView() {
  return (
    <div>
      <div className="part-banner part-banner-outward">
        <strong>
          Key Operating Boundaries · Firm Policy Card &amp; Counsel Authority
        </strong>
        <span>ABA Formal Op. 512 · Texas Op. 706</span>
      </div>
      <div className="scope-cards">
        <div className="scope-group">
          <h4>Included in the core pre-lit lane</h4>
          <ul>
            {MATTER_2048_PROOF.scopeBoundaries.included.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="scope-group">
          <h4>Reserved strictly to your firm</h4>
          <ul>
            {MATTER_2048_PROOF.scopeBoundaries.reserved.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
