"use client";

import { SAMPLE_TAG } from "@/data/sample-matters";
import { ClientCheckinPhone } from "./ClientCheckinPhone";

export function ClientContactFlow() {
  return (
    <div>
      <ClientCheckinPhone theme="light" playTrigger={0} />
      <p
        className="muted"
        style={{
          marginTop: "0.85rem",
          textAlign: "center",
          fontSize: "var(--text-sm)",
        }}
      >
        {SAMPLE_TAG}
      </p>
    </div>
  );
}
