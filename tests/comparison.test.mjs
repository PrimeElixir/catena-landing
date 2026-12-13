import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import sitemap from "../src/app/sitemap.ts";

const read = name => readFileSync(new URL("../src/" + name, import.meta.url), "utf8");
const page = read("app/vs-evenup/page.tsx");
const handoff = read("app/vs-evenup/ClientHandoff.tsx");

test("EvenUp comparison remains counsel gated, noindex, and excluded from discovery", () => {
  assert.match(page, /VERCEL_ENV === "production"\s*&&\s*process.env.ENABLE_COUNSEL_DRAFTS !== "true"\s*\)\s*\{\s*notFound\(\)/);
  assert.match(page, /index: false, follow: false/);
  assert.equal(sitemap().some(({ url }) => url.includes("/vs-evenup")), false);
  assert.doesNotMatch(page, /\$\d|standalone demand|incremental per matter/i);
});

test("Managed service comparison cites the specific arrangement and keeps pricing separate", () => {
  assert.match(page, /evenuplaw\.com\/products\/plaas\//);
  assert.match(page, /evenuplaw\.com\/guides\/should-personal-injury-firms-refer-out-cases\//);
  assert.match(page, /href=\{phillips\}>EvenUp’s Phillips Law Group example/);
  assert.match(page, /one firm’s arrangement/);
  assert.match(page, /href="\/conversation\?intent=walkthrough"/);
  assert.match(page, /href="\/founding-firms#pricing"/);
  assert.match(read("app/founding-firms/page.tsx"), /id="pricing"/);
});

test("Client handoff branches on the optional question and keeps provider sources separate", () => {
  assert.match(handoff, /CANONICAL_ZERO_PHI_SMS\.bodyPrefix/);
  assert.match(handoff, /sample\.formFields\.map/);
  assert.match(handoff, /screen === "question" \? "sent" : "confirmed"/);
  assert.match(handoff, /Visit confirmed\. No call needed\./);
  assert.match(handoff, /Maya Torres, Paralegal/);
  assert.match(handoff, /id="call-brief"/);
  assert.match(handoff, /id="bill-trail"/);
  assert.match(handoff, /<BillTrailSequence/);
  assert.match(handoff, /<ProofDrawer/);
  assert.doesNotMatch(handoff, /setTimeout|<input|<textarea/);
});
