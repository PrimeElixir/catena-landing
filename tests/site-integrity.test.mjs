import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import sitemap from "../src/app/sitemap.ts";
import { SOCIAL_CARD_IMAGE } from "../src/lib/seo.ts";
import {
  CANONICAL_ZERO_PHI_SMS,
  HOMEPAGE_FAQS,
  buildHomepageJsonLd,
} from "../src/data/homepage.ts";
import {
  ALDER_CREEK_14_LINES,
  BRIEF_SCENARIOS,
  HIRING_CARD_FILES,
  HIRING_FIVE_FILES,
  MATTER_2048_AUGUST_28_BRIDGE,
  MATTER_2048_BINDER,
  MATTER_2048_CLAIM_TRACES,
  MATTER_2048_PROOF,
  MATTER_2048_TOTALS,
  MONDAY_MEMO,
} from "../src/data/sample-matters.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readRepoFile(relPath) {
  return readFileSync(path.join(ROOT, relPath), "utf8");
}

test("Matter #2048 single-source specials arithmetic and Briarwood PT 13-date strip reconcile", () => {
  assert.equal(MATTER_2048_TOTALS.raw, "$9,935.00");
  assert.equal(MATTER_2048_TOTALS.adminExcl, "$75.00");
  assert.equal(MATTER_2048_TOTALS.billed, "$9,860.00");
  assert.equal(MATTER_2048_TOTALS.pending, "$220.00");
  assert.equal(MATTER_2048_TOTALS.verified, "$9,640.00");
  assert.equal(MATTER_2048_AUGUST_28_BRIDGE.edFinal, "+$3,420.00");
  assert.equal(MATTER_2048_AUGUST_28_BRIDGE.verifiedFinal, "$13,060.00");

  const strip = MATTER_2048_PROOF.briarwoodPtStrip;
  assert.equal(strip.length, 13);
  assert.equal(strip.filter((v) => v.kind === "ok").length, 11);
  assert.equal(strip.filter((v) => v.kind === "admin").length, 1);
  assert.equal(strip.filter((v) => v.kind === "gap").length, 1);
  assert.equal(strip.find((v) => v.kind === "gap")?.date, "07/19");

  assert.equal(ALDER_CREEK_14_LINES.length, 14);
  assert.equal(
    ALDER_CREEK_14_LINES.reduce((sum, line) => sum + line.cents, 0),
    420000,
    "Alder Creek 14 itemized lines must sum to exactly $4,200.00",
  );
});

test("Morning Glance counter transitions only increment Ready for demand on Drew July 31 cutoff", () => {
  assert.equal(MONDAY_MEMO.totalCasesCount, 200);
  assert.equal(MONDAY_MEMO.baseReadyCount, 38);
  assert.equal(MONDAY_MEMO.baseHandlingCount, 160);

  const elena = MONDAY_MEMO.decisions.find((d) => d.id === "elena");
  const drew = MONDAY_MEMO.decisions.find((d) => d.id === "drew");
  assert.ok(elena && drew);

  for (const opt of elena.options) {
    assert.equal(opt.targetBucket, "handling");
  }
  assert.equal(
    drew.options.find((o) => o.id === "drew-opt-a")?.targetBucket,
    "handling",
  );
  assert.equal(
    drew.options.find((o) => o.id === "drew-opt-b")?.targetBucket,
    "ready",
  );

  assert.equal(elena.governanceTier, "yellow");
  assert.equal(drew.governanceTier, "red");
  assert.equal(drew.policyPromotion, null, "Matter #2012 attorney legal judgment must never offer policy promotion");
  assert.ok(elena.policyPromotion, "Matter #1894 must include simulated policy promotion data");
  assert.equal(elena.policyPromotion.matchingOptionId, "elena-opt-a");
  assert.equal(elena.policyPromotion.priorHistory.length, 5, "Five prior decisions + current approval = 6 matching decisions");

  for (const decision of MONDAY_MEMO.decisions) {
    assert.ok(
      decision.decisionPrompt.endsWith("?"),
      `${decision.id} decisionPrompt should state a clear question`,
    );
    assert.ok(
      decision.emailQuestion.endsWith("?"),
      `${decision.id} emailQuestion should state a clear question`,
    );
  }
  const morningGlanceSrc = readRepoFile("src/components/MorningGlance.tsx");
  assert.ok(
    morningGlanceSrc.includes("item.decisionPrompt") &&
      morningGlanceSrc.includes("activeDrawerItem.emailQuestion"),
    "MorningGlance must render decisionPrompt on rows and emailQuestion in the email drawer",
  );
  assert.ok(
    morningGlanceSrc.includes("Open decision in email"),
    "MorningGlance rows must use 'Open decision in email' primary action",
  );
  assert.ok(
    morningGlanceSrc.includes("Simulated email") &&
      morningGlanceSrc.includes("Catena Decision Desk") &&
      morningGlanceSrc.includes("Verified via SSO") &&
      morningGlanceSrc.includes("Escalate to attorney") &&
      morningGlanceSrc.includes("Review &amp; approve rule") &&
      morningGlanceSrc.includes("Approve &amp; activate rule") &&
      morningGlanceSrc.includes("Firm rule activated") &&
      morningGlanceSrc.includes("See how the next matching request is handled") &&
      morningGlanceSrc.includes("activeDrawerItem.sourcePreview"),
    "MorningGlance drawer must render 2-step Outlook email to Catena Decision Desk flow with escalation, source preview, rule review/activation, and future request demonstration",
  );
  assert.equal(
    morningGlanceSrc.includes("outlook-email-footnote"),
    false,
    "Remove lengthy implementation and governance disclaimer from the email body",
  );
  assert.equal(
    morningGlanceSrc.includes("glance-intro-strip"),
    false,
    "MorningGlance must not render the gray two-column explanatory box above the stage",
  );
  assert.equal(
    morningGlanceSrc.includes("illustrative single-day counts") ||
      morningGlanceSrc.includes("glance-ratio-sim-note"),
    false,
    "MorningGlance must not repeat 'Simulated firm · illustrative single-day counts' beside the 200-matter headline",
  );
  assert.ok(
    morningGlanceSrc.includes("AI handles routine work under your firm") &&
      morningGlanceSrc.includes("handle exceptions within their authority."),
    "MorningGlance must integrate the AI and operator line beneath the 200-matter headline",
  );
  assert.ok(
    morningGlanceSrc.includes("Decisions delivered to your inbox") &&
      morningGlanceSrc.includes("Supporting evidence included. No additional dashboard to"),
    "MorningGlance must place inbox delivery messaging in the decisions header",
  );
  assert.equal(
    /free-text/i.test(morningGlanceSrc),
    false,
    "MorningGlance should use plain English 'written replies' instead of 'free-text'",
  );
});

test("Homepage JSON-LD includes Organization, Service, and verbatim 11-item FAQPage", () => {
  const graph = buildHomepageJsonLd()["@graph"];
  assert.deepEqual(
    graph.map((node) => node["@type"]),
    ["Organization", "Service", "FAQPage"],
  );
  const faqNode = graph.find((node) => node["@type"] === "FAQPage");
  assert.equal(faqNode.mainEntity.length, HOMEPAGE_FAQS.length);
  assert.equal(HOMEPAGE_FAQS.length, 11);
  assert.deepEqual(
    HOMEPAGE_FAQS.map((item) => item.question),
    [
      "What stays with my team?",
      "Does anyone from Catena ever call our clients?",
      "Will we need to change our existing systems or workflow?",
      "What if a clinic is outside the retrieval network or sends only part of the file?",
      "When will the demand be ready?",
      "What happens when the work ends?",
      "What happens if a case manager or paralegal leaves our firm?",
      "How does Catena prevent unverified numbers from reaching a demand?",
      "How does Catena protect client information and preserve attorney oversight?",
      "How does the five-matter Founding Program work?",
      "What happens during the first conversation?",
    ],
  );
  for (let i = 0; i < HOMEPAGE_FAQS.length; i += 1) {
    assert.equal(faqNode.mainEntity[i].name, HOMEPAGE_FAQS[i].question);
    assert.equal(
      faqNode.mainEntity[i].acceptedAnswer.text,
      HOMEPAGE_FAQS[i].answer,
    );
  }
});

test("draft sitemap includes both PR #3 commercial pages alongside all 12 live routes (14 URLs) and excludes counsel draft comparison pages", () => {
  const urls = sitemap().map((entry) => entry.url);
  assert.equal(urls.length, 14);
  assert.ok(
    urls.includes("https://www.catenaos.com/managed-pre-litigation-services"),
  );
  assert.ok(
    urls.includes(
      "https://www.catenaos.com/personal-injury-demand-preparation",
    ),
  );
  assert.ok(urls.includes("https://www.catenaos.com/guides"));
  assert.ok(
    urls.includes(
      "https://www.catenaos.com/guides/personal-injury-demand-letter-checklist",
    ),
  );
  assert.ok(urls.includes("https://www.catenaos.com/demo/shell-make-time"));
  assert.ok(urls.includes("https://www.catenaos.com/demo/catenamonday"));
  assert.equal(urls.some((u) => u.includes("/vs-")), false);
});

test("/privacy Section 4 matches self-hosted Newsreader and Plus Jakarta Sans fonts", () => {
  const privacySrc = readRepoFile("src/app/privacy/page.tsx");
  assert.ok(privacySrc.includes("Newsreader"));
  assert.ok(privacySrc.includes("Plus Jakarta Sans"));
  assert.equal(privacySrc.includes("IBM Plex Sans"), false);
  assert.equal(privacySrc.includes("JetBrains Mono"), false);

  const layoutSrc = readRepoFile("src/app/layout.tsx");
  assert.ok(layoutSrc.includes("Plus_Jakarta_Sans"));
  assert.equal(layoutSrc.includes("IBM_Plex_Sans"), false);
  assert.equal(layoutSrc.includes("JetBrains_Mono"), false);
});

test("Redesigned homepage, proof components, and CSS pass legal and anti-overclaim hygiene checks", () => {
  const files = [
    "src/components/HomeExperience.tsx",
    "src/components/FilmPreviewSection.tsx",
    "src/components/proof/FilmModal.tsx",
    "src/components/LifecycleScopeExplorer.tsx",
    "src/components/BillTrailSequence.tsx",
    "src/components/MorningGlance.tsx",
    "src/components/ClientCheckinPhone.tsx",
    "src/components/proof/ProofDrawer.tsx",
    "src/components/proof/DraftDemandLetterView.tsx",
    "src/components/proof/SpecialsAuditBridge.tsx",
    "src/components/proof/TreatmentTimelineChart.tsx",
    "src/components/proof/BriarwoodPtStrip.tsx",
    "src/components/proof/ScopeBoundariesView.tsx",
    "src/data/homepage.ts",
    "src/app/redesign.css",
  ];

  for (const rel of files) {
    const content = readRepoFile(rel);
    assert.equal(content.includes("\u2014"), false, `${rel} contains em-dash`);
    assert.equal(
      /Work-Product/i.test(content),
      false,
      `${rel} contains Work-Product claim`,
    );
    assert.equal(
      /automatically reject|auto-rejected/i.test(content),
      false,
      `${rel} contains auto-reject overclaim`,
    );
    assert.equal(
      /Single-source/i.test(content),
      false,
      `${rel} contains internal Single-source label`,
    );
    assert.equal(
      /outside your direct firm supervision/i.test(content),
      false,
      `${rel} contains unsupported competitor supervision claim`,
    );
    assert.equal(
      /transition:\s*all/i.test(content),
      false,
      `${rel} uses transition: all`,
    );
  }

  const boundariesSrc = readRepoFile("src/data/boundaries.ts");
  assert.ok(boundariesSrc.includes(CANONICAL_ZERO_PHI_SMS.fullText));

  const homeSrc = readRepoFile("src/components/HomeExperience.tsx");
  const lifecycleExplorerSrc = readRepoFile("src/components/LifecycleScopeExplorer.tsx");
  const homepageDataSrc = readRepoFile("src/data/homepage.ts");
  for (const src of [homeSrc, lifecycleExplorerSrc, homepageDataSrc]) {
    assert.equal(src.includes("$350"), false, "Homepage should not list intake price");
    assert.equal(src.includes("$1,000"), false, "Homepage should not list founding base price");
    assert.equal(/add-in/i.test(src), false, "Homepage should not use software plug-in 'add-in' wording");
    assert.equal(/earned milestone/i.test(src), false, "Use 'fixed delivery milestones' instead of 'earned milestone'");
  }
  assert.ok(homeSrc.includes("Start from where you sit."));
  assert.ok(homeSrc.includes("Managing Partners &amp; Attorneys"));
  assert.ok(homeSrc.includes("Operations Managers &amp; Paralegals"));
  assert.ok(homeSrc.includes("Take on more cases. Absorb unexpected volume."));
  assert.ok(homeSrc.includes("The visit was billed. The treatment note is missing."));
  assert.ok(homeSrc.includes("13 PT ledger entries"));
  assert.ok(homeSrc.includes("Know exactly what you&apos;re recommending."));
  assert.ok(homeSrc.includes("Hiring a Paralegal?"));
  assert.ok(
    homeSrc.indexOf("Hiring a Paralegal?") <
      homeSrc.indexOf("Legal Ops &amp; Consultants"),
    "Role cards must place Hiring a Paralegal? before Legal Ops & Consultants",
  );
  assert.ok(homeSrc.includes("Watch the 90-second film"));
  assert.equal(
    /Watch the 3-minute overview|3-min walkthrough/i.test(homeSrc),
    false,
    "Homepage hero must not retain the old 3-minute overview link",
  );
  assert.ok(
    homeSrc.includes('href="/demo/catenamonday"') &&
      homeSrc.includes("Watch the 3-minute operational walkthrough"),
    "How It Works (#bill-to-draft) must retain discreet click-to-play link to Ninety Seconds on Monday",
  );
  assert.ok(
    homeSrc.indexOf("<BillTrailSequence") <
      homeSrc.indexOf("Watch the 3-minute operational walkthrough") &&
      homeSrc.indexOf("Watch the 3-minute operational walkthrough") <
        homeSrc.indexOf('className="lifecycle-band"'),
    "Operational walkthrough link must sit directly below BillTrailSequence and above the accordions divider",
  );
  const siteSrc = readRepoFile("src/components/Site.tsx");
  assert.equal(
    /3-minute overview|3-min walkthrough/i.test(siteSrc),
    false,
    "Navigation and footer must not retain stale 3-minute overview references",
  );
  assert.ok(
    siteSrc.includes("90-second film"),
    "Navigation and footer must reference the 90-second film",
  );
  assert.equal(
    homeSrc.includes("hero-hiring-shortcut") ||
      homeSrc.includes("See how Catena carries five files while you"),
    false,
    "Hero must not include a standalone hiring shortcut beneath the actions",
  );
  assert.ok(homeSrc.includes("Keep your case management system and your paralegals."));
  assert.ok(
    homeSrc.includes("The provider sent a balance.") &&
      homeSrc.includes("Your attorney receives a cited draft demand."),
  );
  assert.ok(homeSrc.includes("Catena obtains the itemized bill, reconciles every charge"));
  assert.equal(
    homeSrc.includes("Who goes back for the itemized"),
    false,
    "Section 3 headline should communicate end-to-end ownership instead of only retrieval",
  );
  assert.ok(
    homeSrc.includes("Your paralegals keep the case.") &&
      homeSrc.includes("Catena owns the follow-through."),
  );
  assert.ok(homeSrc.includes("Start with five matters. See what your team gets back."));
  assert.ok(
    homeSrc.includes("Start with five matters for a fixed fee per matter, published") &&
      homeSrc.includes("Our errors are corrected at no charge. No"),
  );
  assert.equal(
    homeSrc.includes("Catena takes no share of legal fees.") ||
      homeSrc.includes("offer-fee-rule"),
    false,
    "Homepage Founding Program offer must omit the standalone teal fee-sharing line",
  );
  assert.ok(
    homeSrc.includes("Zero fee share"),
    "Governance checklist card must retain zero fee share disclosure",
  );
  assert.ok(
    /no share of legal fees/i.test(readRepoFile("src/app/founding-firms/page.tsx")) &&
      /no share of legal fees/i.test(boundariesSrc),
    "Founding Program terms and Security & Governance boundaries must retain fee-sharing disclosure",
  );
  assert.ok(homeSrc.includes("/founding-firms#pricing"));
  assert.ok(homeSrc.includes("See five-matter pricing and terms"));
  assert.ok(homeSrc.includes("Would Catena fit the way your firm works?"));
  assert.ok(homeSrc.includes("Built like payments infrastructure."));
  assert.ok(homeSrc.includes("What would still be on your team&apos;s desk?"));
  assert.ok(homeSrc.includes("MATTER_2048_PROOF.briarwoodPtStrip.map"));
  assert.ok(homeSrc.includes("HIRING_CARD_FILES"));
  assert.ok(homeSrc.includes("Five files in progress"));
  assert.ok(homeSrc.includes("3 with Catena · 2 need your team"));
  assert.ok(/No\s+automatic\s+renewal/.test(homeSrc));
  assert.equal(/No\s+ongoing\s+commitment|Ready for handoff/i.test(homeSrc), false);
  assert.equal(/work product/i.test(homeSrc), false, "Avoid attorney work-product privilege claim on vendor deliverables");
  assert.equal(/free-text/i.test(homeSrc), false, "Avoid 'free-text' jargon on homepage");
  assert.equal(/free-text/i.test(homepageDataSrc), false, "Avoid 'free-text' jargon in homepage data");
  assert.equal(/PI Operators|CMS ownership|tenant-isolation/i.test(homeSrc), false);
  assert.equal(/radicular lumbar pain persisted|pre-suit discharge/i.test(homeSrc), false);

  const trailSrc = readRepoFile("src/components/BillTrailSequence.tsx");
  assert.ok(trailSrc.includes("Sample Matter #2048 · Simulated"));
  assert.ok(trailSrc.includes("See the full trail"));
  assert.ok(trailSrc.includes("ex-b-rej"));
  assert.ok(trailSrc.includes("ex-b-b1"));
  assert.ok(trailSrc.includes("letter-alder-creek"));
  assert.equal(/radicular lumbar pain persisted|pre-suit discharge/i.test(trailSrc), false);

  const drawerSrc = readRepoFile("src/components/proof/ProofDrawer.tsx");
  assert.ok(drawerSrc.includes("Interim Draft Package"));
  assert.equal(drawerSrc.includes("Attorney-Ready Demand Package"), false);
  assert.equal(drawerSrc.includes("excluded charges do not establish client debt"), false);
});

test("Phase 2 subpages stay reconciled with homepage terminology, hygiene, and ownership grammar", () => {
  const phase2Files = [
    "src/app/founding-firms/page.tsx",
    "src/app/coexistence/page.tsx",
    "src/app/hiring/page.tsx",
    "src/app/security/page.tsx",
    "src/app/conversation/page.tsx",
    "src/app/records-to-demand/page.tsx",
    "src/components/HiringFiveFilesBoard.tsx",
    "src/components/GapInventory.tsx",
    "src/components/ScenarioBrowser.tsx",
    "src/components/ConversationDesk.tsx",
    "src/data/commercial.ts",
  ];

  for (const rel of phase2Files) {
    const content = readRepoFile(rel);
    assert.equal(content.includes("\u2014"), false, `${rel} contains em-dash`);
    assert.equal(
      /Work-Product/i.test(content),
      false,
      `${rel} contains Work-Product claim`,
    );
    assert.equal(
      /automatically reject|auto-rejected/i.test(content),
      false,
      `${rel} contains auto-reject overclaim`,
    );
    assert.equal(
      /Catena OS/i.test(content),
      false,
      `${rel} contains Catena OS display drift`,
    );
    assert.equal(
      /five stalled|five backlogged or stalled/i.test(content),
      false,
      `${rel} boxes buyer into stalled-only files`,
    );
    assert.equal(
      /add-in/i.test(content),
      false,
      `${rel} uses software plug-in 'add-in' wording`,
    );
  }

  const securitySrc = readRepoFile("src/app/security/page.tsx");
  assert.equal(/01 ·|02 ·|03 ·/.test(securitySrc), false, "/security should not use 01/02/03 prefixes");
  assert.ok(securitySrc.includes("MSA executed"));
  assert.ok(securitySrc.includes("HIPAA BAA signed"));
  assert.ok(securitySrc.includes("Firm Policy Card set"));
  assert.ok(securitySrc.includes("Start window agreed"));

  const foundingSrc = readRepoFile("src/app/founding-firms/page.tsx");
  const commercialSrc = readRepoFile("src/data/commercial.ts");
  assert.ok(foundingSrc.includes('id="pricing"'));
  assert.ok(foundingSrc.includes('id="commercial-terms"'));
  assert.ok(commercialSrc.includes("FIXED_BASE_FEE = 1000"));
  assert.ok(commercialSrc.includes("CASE_ASSESSMENT_FEE = 350"));
  assert.ok(foundingSrc.includes("30 / 30 / 40"));
  assert.ok(foundingSrc.includes("Catena handles"));
  assert.ok(foundingSrc.includes("Your firm exclusively"));
  assert.ok(
    foundingSrc.includes("Start with five matters at a fixed base fee of"),
    "/founding-firms hero must state the fixed base fee headline",
  );
  assert.ok(
    foundingSrc.includes("Catena opens the claim, follows up on treatment"),
    "/founding-firms hero subcopy must state claim opening through demand prep",
  );
  assert.equal(
    foundingSrc.includes("firstCallNote") ||
      foundingSrc.includes("Have five candidate matters in mind"),
    false,
    "/founding-firms hero must not include the 'Have five candidate matters in mind' line beneath buttons",
  );
  assert.ok(
    foundingSrc.includes("base)") && !foundingSrc.includes("total)"),
    "/founding-firms pricing card must say '$5,000 base', never unqualified '$5,000 total'",
  );
  assert.ok(
    foundingSrc.includes("View full commercial terms"),
    "/founding-firms scope strip must link to #commercial-terms",
  );
  assert.ok(
    foundingSrc.includes("Standard engagement.") &&
      foundingSrc.includes("Case Assessment add-on.") &&
      commercialSrc.includes(
        "Claim opening and letters of representation are included either way.",
      ),
    "/founding-firms commercial terms must state the Standard engagement and Case Assessment add-on boundary",
  );
  for (const rel of [
    "src/data/commercial.ts",
    "src/app/founding-firms/page.tsx",
    "src/app/hiring/page.tsx",
    "src/components/ConversationDesk.tsx",
    "src/data/sample-matters.ts",
    "public/llms.txt",
  ]) {
    const src = readRepoFile(rel);
    assert.equal(
      /full stack|\$1,350|\$1,600|\$5,000 total\)/i.test(src),
      false,
      `${rel} must not contain 'full stack', combined $1,350/$1,600 offers, or unqualified '$5,000 total'`,
    );
  }
  assert.ok(
    commercialSrc.includes(
      "Up to 5 providers · Up to 1,500 relevant pages · Up to 6 months",
    ) &&
      commercialSrc.includes("each, with firm notice") &&
      commercialSrc.includes("Passed through at cost") &&
      commercialSrc.includes("per matter per month"),
    "Shared commercial data must expose all four visible per-matter scope limits and extras",
  );

  const conversationSrc = readRepoFile("src/components/ConversationDesk.tsx");
  assert.equal(
    conversationSrc.includes("$1,000"),
    false,
    "/conversation should link to /founding-firms#pricing instead of repeating Catena fee amounts",
  );
  assert.equal(
    conversationSrc.includes("loiReadinessNote"),
    false,
    "/conversation should use price-free loiReadinessSummary",
  );
  assert.equal(
    /free pilot|one-file offer/i.test(conversationSrc),
    false,
    "/conversation must not include the free pilot or one-file offer sentence",
  );
  assert.ok(conversationSrc.includes("/founding-firms#pricing"));
  assert.ok(conversationSrc.includes("See five-matter pricing and terms"));
  assert.ok(
    conversationSrc.includes(
      "Considering the paid five-matter Founding Program? Have five active or backlogged pre-suit matters in mind. In 15 minutes we'll cover fit, scope, cost and timing. No client names, identifying details or files needed.",
    ),
  );
  assert.ok(
    conversationSrc.includes('? "Hosted on Microsoft Teams."'),
    "/conversation five-matters scheduling heading must use only 'Hosted on Microsoft Teams.'",
  );
  assert.ok(conversationSrc.includes("Consultant / Advisor"));
  assert.ok(conversationSrc.includes("Firm or organization"));
  assert.ok(
    conversationSrc.includes(
      "When a provider sends an incomplete response, who follows up?",
    ),
  );

  const rtdSrc = readRepoFile("src/app/records-to-demand/page.tsx");
  assert.ok(rtdSrc.includes("MATTER_2048_AUGUST_28_BRIDGE"));
  assert.ok(rtdSrc.includes("ScopeBoundariesView"));
  assert.ok(
    rtdSrc.includes("subpage-hero-top no-print"),
    "/records-to-demand web hero must be hidden in print",
  );
  assert.ok(
    rtdSrc.includes("band-obsidian no-print"),
    "/records-to-demand interactive ScenarioBrowser band must be hidden in print",
  );
  assert.ok(
    rtdSrc.includes("print-only print-request-note"),
    "/records-to-demand must provide a print-only replacement for the hidden PDF request form",
  );

  const binderSrc = readRepoFile("src/components/DemandBinder.tsx");
  for (const part of ["Part I ·", "Part II ·", "Part III ·", "Part IV ·"]) {
    assert.ok(binderSrc.includes(part), `DemandBinder print layout missing ${part}`);
  }
  assert.ok(
    binderSrc.includes("MATTER_2048_BINDER.exhibits.map"),
    "DemandBinder Part IV must render the Exhibits Index table",
  );

  const sampleSrc = readRepoFile("src/data/sample-matters.ts");
  assert.ok(sampleSrc.includes("A0429"), "Redwood EMS must use ground BLS code A0429");
  assert.ok(sampleSrc.includes("A0425"), "Redwood EMS must use ground mileage code A0425");
  assert.equal(sampleSrc.includes("0545"), false, "Redwood EMS must not use air-ambulance code 0545");
  assert.equal(sampleSrc.includes("authorizes service"), false, "Use 'authorizes sending' consistently");
  assert.equal(
    MATTER_2048_TOTALS.reconciledHeadline.includes("->"),
    false,
    "Use typographic arrow in reconciledHeadline",
  );

  const scopeSrc = readRepoFile("src/components/proof/ScopeBoundariesView.tsx");
  assert.ok(scopeSrc.includes("firmPolicyCardDefinition"));
  assert.ok(scopeSrc.includes("governanceNote"));

  const globalsSrc = readRepoFile("src/app/globals.css");
  assert.ok(globalsSrc.includes("SIMULATED SAMPLE DATA"));
  assert.ok(globalsSrc.includes("Prime Elixir LLC d/b/a Catena"));
  assert.ok(globalsSrc.includes("@page :first"));
  assert.ok(globalsSrc.includes("max-width: none !important"));
});

test("/hiring five-file board, new-hire #2104 view, and hiring copy align with commercial terms", () => {
  assert.equal(HIRING_FIVE_FILES.catenaFiles.length, 3);
  assert.equal(HIRING_FIVE_FILES.firmDecisionFiles.length, 2);
  assert.equal(HIRING_CARD_FILES.length, 5);
  assert.deepEqual(
    HIRING_CARD_FILES.map((f) => f.code),
    ["#2048", "#1982", "#2104", "#1894", "#2012"],
  );
  assert.deepEqual(
    HIRING_FIVE_FILES.firmDecisionFiles.map((f) => f.ownerLabel),
    ["Firm paralegal", "Firm attorney"],
  );

  const hiringPageSrc = readRepoFile("src/app/hiring/page.tsx");
  const hiringBoardSrc = readRepoFile("src/components/HiringFiveFilesBoard.tsx");

  assert.equal(hiringPageSrc.includes("MorningGlance"), false, "/hiring must not embed the 200-matter MorningGlance");
  assert.ok(hiringPageSrc.includes("HiringFiveFilesBoard"));
  assert.ok(hiringPageSrc.includes('id="five-files"'));
  assert.ok(hiringPageSrc.includes('id="pricing"'));
  assert.ok(hiringPageSrc.includes("/conversation?intent=five-matters"));
  assert.ok(hiringPageSrc.includes("/founding-firms"));
  assert.ok(hiringBoardSrc.includes("/records-to-demand"));
  assert.ok(hiringBoardSrc.includes("Simulated"));

  for (const src of [hiringPageSrc, hiringBoardSrc]) {
    assert.equal(/open req|portal to babysit|free-text|ongoing commitment/i.test(src), false);
    assert.equal(/week three|early-return|recommended policy/i.test(src), false, "Internal commercial policy notes must stay off public pages");
  }
});

test("QR and mailer attribution keys (qr_batch, qr_firm, r, ref) survive route navigation in sessionStorage", async () => {
  const { getAttribution, trackSiteEvent } = await import(
    "../src/lib/posthog.ts"
  );

  const store = new Map();
  const prevWindow = globalThis.window;
  const prevSessionStorage = globalThis.sessionStorage;
  const prevDocument = globalThis.document;

  try {
    globalThis.sessionStorage = {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
      clear: () => store.clear(),
    };
    globalThis.document = {
      body: { dataset: { route: "home" } },
      cookie: "",
    };
    globalThis.window = {
      navigator: { userAgent: "Mozilla/5.0 (NodeTest)" },
      location: {
        pathname: "/",
        search: "?qr_batch=wave1&qr_firm=testfirm&r=rcpt1&ref=mailer",
      },
      __catenaTelemetry: [],
    };

    const first = getAttribution();
    assert.deepEqual(first, {
      qr_batch: "wave1",
      qr_firm: "testfirm",
      r: "rcpt1",
      ref: "mailer",
    });

    // Simulate navigation to /conversation?intent=walkthrough (query params stripped)
    globalThis.window.location = {
      pathname: "/conversation",
      search: "?intent=walkthrough",
    };
    globalThis.document.body.dataset.route = "conversation";

    const survived = getAttribution();
    assert.deepEqual(survived, first);

    const evt = trackSiteEvent("walkthrough_cta_clicked", {
      cta: "hero_walkthrough",
    });
    assert.equal(evt.qr_batch, "wave1");
    assert.equal(evt.qr_firm, "testfirm");
    assert.equal(evt.r, "rcpt1");
    assert.equal(evt.ref, "mailer");
    assert.equal("email" in evt, false);
    assert.equal("firm" in evt, false);
  } finally {
    globalThis.window = prevWindow;
    globalThis.sessionStorage = prevSessionStorage;
    globalThis.document = prevDocument;
  }
});

test("SEO metadata, sitemap timestamps, subpage breadcrumbs, and /llms.txt stay crawler-ready and clean", () => {
  const entries = sitemap();
  assert.equal(entries.length, 14);
  for (const entry of entries) {
    assert.ok(entry.lastModified instanceof Date, `${entry.url} must define lastModified`);
    assert.ok(entry.changeFrequency, `${entry.url} must define changeFrequency`);
    assert.equal(typeof entry.priority, "number", `${entry.url} must define priority`);
  }

  const layoutSrc = readRepoFile("src/app/layout.tsx");
  const descMatch = layoutSrc.match(/description:\s*\r?\n\s*"([^"]+)"/);
  assert.ok(descMatch, "layout.tsx must declare a homepage meta description");
  assert.ok(
    descMatch[1].length <= 160,
    `Homepage meta description should be <= 160 chars for clean Google snippets (got ${descMatch[1].length})`,
  );

  const subpages = [
    "src/app/founding-firms/page.tsx",
    "src/app/hiring/page.tsx",
    "src/app/coexistence/page.tsx",
    "src/app/security/page.tsx",
    "src/app/records-to-demand/page.tsx",
    "src/app/managed-pre-litigation-services/page.tsx",
    "src/app/personal-injury-demand-preparation/page.tsx",
    "src/app/conversation/page.tsx",
    "src/app/privacy/page.tsx",
  ];
  for (const rel of subpages) {
    const src = readRepoFile(rel);
    assert.ok(
      src.includes("buildPageMetadata("),
      `${rel} must emit page-specific OpenGraph, Twitter, and canonical metadata via buildPageMetadata`,
    );
    assert.ok(
      src.includes("buildBreadcrumbJsonLd(") && src.includes("application/ld+json"),
      `${rel} must emit BreadcrumbList JSON-LD`,
    );
  }

  const llmsTxt = readRepoFile("public/llms.txt");
  assert.equal(llmsTxt.includes("\u2014"), false, "public/llms.txt must not contain em-dashes");
  assert.equal(/work product|free-text|add-on|Catena OS|\/vs-/i.test(llmsTxt), false, "public/llms.txt must follow site hygiene rules and exclude unindexed drafts");
  for (const url of entries.map((e) => e.url)) {
    assert.ok(llmsTxt.includes(url), `public/llms.txt should reference public URL ${url}`);
  }

  assert.equal(SOCIAL_CARD_IMAGE.url, "/catena-social-v2.png");
  assert.equal(
    existsSync(path.join(ROOT, "public", SOCIAL_CARD_IMAGE.url.replace(/^\//, ""))),
    true,
    "Active social card asset must exist in public/",
  );
  assert.equal(
    existsSync(path.join(ROOT, "public", "catena-social.png")),
    false,
    "Legacy green catena-social.png must remain deleted so crawlers cannot reuse it",
  );
  assert.ok(
    layoutSrc.includes("SOCIAL_CARD_IMAGE") && !layoutSrc.includes("/catena-social.png"),
    "layout.tsx must share SOCIAL_CARD_IMAGE from src/lib/seo.ts",
  );
  const iconSvg = readRepoFile("src/app/icon.svg");
  assert.ok(
    iconSvg.includes("#0A2540") && iconSvg.includes("#818CF8") && !iconSvg.includes("#182e2a"),
    "src/app/icon.svg must use the redesigned Midnight Navy and Indigo link mark",
  );
});

test("Release 2 Priority 1: Records-to-Demand claim-to-source trace keeps exact draft quotes, dated separation, and boundaries", () => {
  const section3Body = MATTER_2048_PROOF.outwardLetter.sections[2].body;
  assert.equal(MATTER_2048_CLAIM_TRACES.length, 2);

  const pt = MATTER_2048_CLAIM_TRACES[0];
  assert.equal(pt.id, "briarwood-pt");
  assert.ok(
    section3Body.includes(pt.exactQuote),
    "Briarwood PT trace quote must match the exact words of the August 10 web draft",
  );
  assert.ok(
    pt.providerEvidence.summary.includes("13 ledger entries"),
    "Briarwood PT full set must be labeled '13 ledger entries'",
  );
  assert.ok(
    pt.catenaAnalysis.interimStatus.includes("held out") &&
      pt.catenaAnalysis.laterStatus.includes("August 20"),
    "Briarwood PT trace must distinguish Aug 10 interim hold from Aug 20 policy closure in Aug 28 PDF",
  );
  assert.ok(
    pt.catenaAnalysis.firmFollowUp.includes("$295.00") &&
      /not imply the provider balance was forgiven/i.test(pt.catenaAnalysis.firmFollowUp),
    "Briarwood PT trace must retain $295 firm follow-up and non-forgiveness boundary",
  );

  const facet = MATTER_2048_CLAIM_TRACES[1];
  assert.equal(facet.id, "alder-facet-0612");
  assert.ok(
    section3Body.includes(facet.exactQuote),
    "June 12 procedure trace quote must match the exact words of the August 10 web draft",
  );
  assert.ok(
    facet.quoteNote &&
      facet.quoteNote.includes("$1,315.00") &&
      facet.quoteNote.includes("$4,200.00"),
    "June 12 procedure trace must distinguish $1,315 procedure-date subtotal from full $4,200 orthopedic course",
  );
  assert.ok(
    /pending clinical review/i.test(facet.catenaAnalysis.laterStatus) &&
      /does not establish medical necessity/i.test(facet.catenaAnalysis.laterStatus),
    "June 12 procedure trace must preserve pending clinical review and never imply medical necessity",
  );

  for (const t of MATTER_2048_CLAIM_TRACES) {
    assert.equal(
      /sleep|twenty pounds|thirty minutes|four workdays/i.test(JSON.stringify(t)),
      false,
      "Claim traces must not use unverified Section IV impact claims",
    );
  }

  const binderSrc = readRepoFile("src/components/DemandBinder.tsx");
  assert.ok(binderSrc.includes("rtd-trace-panel") && binderSrc.includes("rtd-return-bar"));
  assert.ok(binderSrc.includes("rtd-evidence-card") && binderSrc.includes("rtd-audit-card"));
  assert.ok(
    binderSrc.includes("DraftDemandLetterView showPartBanner"),
    "Complete outward August 10 draft must remain intact and free of merged internal annotations",
  );
});

test("Release 2 Priority 2: Founding Program uses 30/30/40 proportional strip and 3x3 responsibilities while keeping /hiring untouched", () => {
  const foundingSrc = readRepoFile("src/app/founding-firms/page.tsx");
  const hiringSrc = readRepoFile("src/app/hiring/page.tsx");

  assert.ok(foundingSrc.includes("founding-milestone-strip"));
  assert.equal(
    foundingSrc.includes("milestone-grid-3"),
    false,
    "/founding-firms should replace milestone-grid-3 cards with the Founding-only 30/30/40 strip",
  );
  assert.ok(
    hiringSrc.includes("milestone-grid-3"),
    "/hiring must retain its existing milestone-grid-3 card layout untouched",
  );
  assert.ok(
    foundingSrc.includes("COMMERCIAL.milestoneTwoRule"),
    "/founding-firms must display the confirmed milestone-two rule from COMMERCIAL",
  );
  assert.ok(
    foundingSrc.includes("See full milestone deliverables and conditions"),
    "/founding-firms must retain full approved milestone conditions in accessible details",
  );
  assert.ok(
    foundingSrc.includes("Claim opening and treatment follow-up") &&
      foundingSrc.includes("Records and bills") &&
      foundingSrc.includes("Demand preparation") &&
      foundingSrc.includes("See what comes with the draft"),
    "/founding-firms must use the 3x3 responsibilities split with one 'See what comes with the draft' disclosure",
  );
  assert.ok(
    foundingSrc.includes("d.attorneyStoppingPoints"),
    "/founding-firms must preserve existing approved firm-side entries without inferring rules from HTML study",
  );
  assert.equal(
    /Full width|Phone · 390px/i.test(foundingSrc),
    false,
    "Preview width controls from layout study must not appear in site code",
  );
});

test("Release 2 Priority 3: /security uses responsive control-to-evidence table without unsupported download or certification claims", () => {
  const securitySrc = readRepoFile("src/app/security/page.tsx");
  assert.ok(securitySrc.includes("security-matrix-table"));
  assert.equal(
    securitySrc.includes("ownership-grid-3-light") ||
      securitySrc.includes("controls-grid-2"),
    false,
    "/security should replace overlapping assurance card grids with the single responsive control-to-evidence table",
  );
  for (const group of [
    "Firm data separation &amp; HIPAA handling",
    "AI use &amp; attorney approval",
    "Fees, invoicing &amp; bar hygiene",
    "System access, audit trail &amp; revocation",
  ]) {
    assert.ok(securitySrc.includes(group), `/security matrix must include ${group}`);
  }
  assert.ok(
    securitySrc.includes("does not claim") && securitySrc.includes("SOC 2"),
    "/security must state certification limits honestly",
  );
  assert.ok(
    securitySrc.includes("no automated file") &&
      securitySrc.includes("do not substantiate production"),
    "/security must distinguish inquiry from download and clarify simulated-packet limits",
  );
  assert.equal(
    /current BAA template, tenant isolation architecture sheet, and CMS workflow checklist/i.test(
      securitySrc,
    ),
    false,
    "/security must not promise unverified standalone downloadable sheets",
  );
  assert.ok(
    securitySrc.includes("How file one moves before live admission") &&
      securitySrc.includes("Clean revocation upon accepted handover or cancellation"),
    "/security must preserve existing operational disclosures with qualified handover wording",
  );
});

test("December 15 brief acceptance checks: pricing centralization, six-group scope, terms, check-ins, Day 10, and exclusions", () => {
  const homeSrc = readRepoFile("src/components/HomeExperience.tsx");
  const morningGlanceSrc = readRepoFile("src/components/MorningGlance.tsx");
  const billTrailSrc = readRepoFile("src/components/BillTrailSequence.tsx");
  const hiringSrc = readRepoFile("src/app/hiring/page.tsx");
  const foundingSrc = readRepoFile("src/app/founding-firms/page.tsx");
  const coexistenceSrc = readRepoFile("src/app/coexistence/page.tsx");
  const securitySrc = readRepoFile("src/app/security/page.tsx");
  const commercialSrc = readRepoFile("src/data/commercial.ts");
  const sampleSrc = readRepoFile("src/data/sample-matters.ts");
  const homepageDataSrc = readRepoFile("src/data/homepage.ts");
  const llmsSrc = readRepoFile("public/llms.txt");

  // 1. Hero copy & 3-action hierarchy + Morning Glance 2 edits
  assert.ok(homeSrc.includes("We run Catena OS for you."));
  assert.ok(
    homeSrc.indexOf("Book a 15-minute walkthrough") <
      homeSrc.indexOf("Try a sample decision") &&
      homeSrc.indexOf("Try a sample decision") <
        homeSrc.indexOf("Watch the 90-second film"),
    "Hero must present the 3 approved actions in priority order",
  );
  assert.ok(
    homeSrc.indexOf("MorningGlance") < homeSrc.indexOf("<FilmPreviewSection") &&
      homeSrc.indexOf("<FilmPreviewSection") <
        homeSrc.indexOf('id="bill-to-draft"'),
    "She'll Make Time film preview must sit between Morning Glance and Records-to-Demand",
  );
  const filmLibSrc = readRepoFile("src/lib/film.ts");
  assert.ok(
    filmLibSrc.includes(
      "Brian McLeod appears as himself. Other characters and voices are AI-generated dramatizations; firm and case figures are illustrative.",
    ),
    "Film integration must include the compact AI and dramatization disclosure",
  );
  assert.ok(
    filmLibSrc.includes("SHELL_MAKE_TIME_SCENES") &&
      filmLibSrc.includes("scene_1_referral") &&
      filmLibSrc.includes("scene_4_radiology_change") &&
      filmLibSrc.includes("scene_9_end_card"),
    "She'll Make Time must define granular scene checkpoints for PostHog telemetry",
  );
  const filmModalSrc = readRepoFile("src/components/proof/FilmModal.tsx");
  for (const evt of [
    "film_play_started",
    "film_scene_reached",
    "film_progress_milestone",
    "film_paused_to_inspect",
    "film_replayed_segment",
    "film_session_heartbeat",
    "film_closed",
  ]) {
    assert.ok(
      filmModalSrc.includes(evt),
      `FilmModal must emit ${evt} PostHog telemetry`,
    );
  }
  const bareDemoSrc = readRepoFile("src/components/BareDemoPlayer.tsx");
  assert.equal(
    bareDemoSrc.includes("Math.max(150"),
    false,
    "BareDemoPlayer completed_85pct must scale with durationSec so 90s films can complete",
  );
  for (const mediaRel of [
    "public/media/shell-make-time-preview.mp4",
    "public/media/shell-make-time-720p.mp4",
    "public/media/shell-make-time-poster.jpg",
    "public/media/shell-make-time.en.vtt",
    "public/media/catenamonday.mp4",
    "public/media/catenamonday-poster.png",
  ]) {
    assert.equal(
      existsSync(path.join(ROOT, mediaRel)),
      true,
      `Film asset must exist at ${mediaRel}`,
    );
  }
  assert.equal(
    homeSrc.includes("Inspect a sample demand"),
    false,
    "Inspect a sample demand must move out of the hero to BillTrailSequence",
  );
  assert.ok(
    billTrailSrc.includes("Inspect a sample demand") &&
      billTrailSrc.includes('href="/records-to-demand"'),
    "BillTrailSequence must link 'Inspect a sample demand' to /records-to-demand",
  );
  assert.equal(
    morningGlanceSrc.includes("pre-suit matters"),
    false,
    "Morning Glance opening count must remove 'pre-suit'",
  );
  assert.ok(morningGlanceSrc.includes("1 fee approval · 1 attorney decision"));
  assert.equal(morningGlanceSrc.includes("paralegal call"), false);

  // 2. Six-stage chronological lifecycle explorer (3 Included, 3 Add-on, arranged separately)
  const lifecycleSrc = readRepoFile("src/components/LifecycleScopeExplorer.tsx");
  assert.ok(homeSrc.includes("<LifecycleScopeExplorer />"));
  assert.ok(
    lifecycleSrc.includes("Before you accept") &&
      lifecycleSrc.includes("Claim through demand") &&
      lifecycleSrc.includes("After the demand"),
    "LifecycleScopeExplorer must label the three case phases chronologically",
  );
  assert.ok(lifecycleSrc.includes("arranged separately"));
  assert.equal((lifecycleSrc.match(/status:\s*"Included",/g) || []).length, 3);
  assert.equal((lifecycleSrc.match(/status:\s*"Add-on",/g) || []).length, 3);
  assert.equal(
    /\$1,000|\$5,000|\$1,250|\$350|\$150|\$167|\b30%|\b40%|30\s*\/\s*30/i.test(
      lifecycleSrc,
    ),
    false,
    "LifecycleScopeExplorer must not duplicate Catena pricing or fee percentages",
  );

  // 3. Pricing centralization: no Catena fees/percentages on Homepage, Hiring, Coexistence, Security, Conversation, llms.txt
  for (const [name, src] of [
    ["HomeExperience", homeSrc],
    ["homepage.ts", homepageDataSrc],
    ["hiring/page.tsx", hiringSrc],
    ["coexistence/page.tsx", coexistenceSrc],
    ["security/page.tsx", securitySrc],
    ["llms.txt", llmsSrc],
  ]) {
    assert.equal(
      /\$1,000|\$5,000|\$1,250|\$350|\$150|\$167|\b30%|\b40%|30\s*\/\s*30/i.test(
        src,
      ),
      false,
      `${name} must not duplicate Catena pricing or fee percentages`,
    );
  }

  // 4. Exact milestone-two and cancellation sentences on Founding Program ONLY
  assert.ok(
    commercialSrc.includes("Time or reminders alone earn nothing.") &&
      commercialSrc.includes(
        "If you cancel early, you owe only earned milestones and preapproved third-party costs already incurred.",
      ),
  );
  assert.ok(
    foundingSrc.includes("COMMERCIAL.milestoneTwoRule") &&
      foundingSrc.includes("COMMERCIAL.cancellationRule"),
  );
  for (const [name, src] of [
    ["HomeExperience", homeSrc],
    ["hiring/page.tsx", hiringSrc],
    ["coexistence/page.tsx", coexistenceSrc],
    ["security/page.tsx", securitySrc],
    ["ConversationDesk", readRepoFile("src/components/ConversationDesk.tsx")],
  ]) {
    assert.equal(
      src.includes("Time or reminders alone earn nothing") ||
        src.includes("If you cancel early, you owe only"),
      false,
      `${name} must not restate Founding Program milestone-two or cancellation sentences`,
    );
  }

  // 5. Check-in distinction consistent across Coexistence, Scope, and FAQ
  assert.equal(
    /whenever a client asks a question or misses a check-in/i.test(
      coexistenceSrc,
    ),
    false,
    "Coexistence must not say a missed check-in pauses reminders immediately",
  );
  assert.ok(
    coexistenceSrc.includes(
      "which set the number of missed check-ins and",
    ) &&
      sampleSrc.includes("which set the number of missed check-ins and the days of silence") &&
      homepageDataSrc.includes("If a client goes quiet, we keep sending reminders"),
  );

  // 6. Day 10 inventory & limited lien promise & Maya examples preserved
  assert.equal(
    commercialSrc.includes("Complete provider verification"),
    false,
    "Replace 'Complete provider verification' in Milestone 1",
  );
  assert.equal(
    commercialSrc.includes("unpaid subrogation lien"),
    false,
    "Limit lien promise in 'See what comes with the draft'",
  );
  assert.ok(
    commercialSrc.includes(
      "flag possible reimbursement issues in the records we review",
    ),
  );
  assert.ok(
    readRepoFile("src/components/DemandBinder.tsx").includes(
      "Disbursement · Health-Plan Subrogation Itemization",
    ) &&
      readRepoFile("src/components/proof/ProofDrawer.tsx").includes(
        "Disbursement · Health-Plan Subrogation Itemization",
      ),
    "Preserve both Maya Torres subrogation examples",
  );

  // 7. Excluded public words & no Page 8 internal GTM content
  const publicFiles = [
    "src/components/HomeExperience.tsx",
    "src/data/homepage.ts",
    "src/app/founding-firms/page.tsx",
    "src/app/hiring/page.tsx",
    "src/app/coexistence/page.tsx",
    "src/app/security/page.tsx",
    "src/app/records-to-demand/page.tsx",
    "src/components/ConversationDesk.tsx",
    "src/data/commercial.ts",
    "public/llms.txt",
  ];
  const forbiddenRe =
    /\b(for discussion only|unavailable to order|exploring|coming soon|phase one|phase two|by separate agreement|announced date|carry over|assign|assigned|unassigned|date to be announced|first pilot scope)\b/i;
  for (const rel of publicFiles) {
    const content = readRepoFile(rel);
    assert.equal(
      forbiddenRe.test(content),
      false,
      `${rel} matched excluded wording: ${content.match(forbiddenRe)?.[0]}`,
    );
  }
});

test("Matter #2048 Lindenwood ED supervisor escalation matches Guide 1 r7 July 21 sample date", () => {
  const sampleMattersSrc = readRepoFile("src/data/sample-matters.ts");
  assert.equal(
    /07\/29|July 29/i.test(sampleMattersSrc),
    false,
    "sample-matters.ts must not contain superseded July 29 / 07/29 supervisor escalation date",
  );

  const lindenwoodLine = MATTER_2048_BINDER.lineItems.find(
    (item) => item.id === "lindenwood-ed",
  );
  assert.ok(lindenwoodLine, "Lindenwood ED line item must exist");
  assert.match(lindenwoodLine.excerptBody, /resubmitted 05\/20, and escalated 07\/21\./);
  assert.match(lindenwoodLine.supportingBill.auditStamp, /Aug 8/);
  assert.match(lindenwoodLine.supportingBill.closingUpdate, /08\/25 HIM Director escalation/);
  assert.match(lindenwoodLine.supportingBill.closingUpdate, /August 27/);
  assert.match(lindenwoodLine.supportingBill.closingUpdate, /\$9,640\.00 to \$13,060\.00/);

  const matter2048Scenario = BRIEF_SCENARIOS.find(
    (s) => s.matterId === "Sample Matter #2048",
  );
  assert.ok(matter2048Scenario, "Matter #2048 scenario must exist");
  const lindenwoodCheck = matter2048Scenario.checks.find(
    (c) => c.provider === "Lindenwood Regional Medical Center ED",
  );
  assert.ok(lindenwoodCheck, "Lindenwood ED scenario row must exist");
  assert.match(lindenwoodCheck.action, /Re-auth 05\/20, supervisor escalation 07\/21;/);
  assert.match(lindenwoodCheck.action, /\+08\/27 clearance/);
  assert.equal(lindenwoodCheck.result, "$0.00 Aug 10 interim ($3,420.00 Aug 28)");

  assert.equal(MATTER_2048_TOTALS.verified, "$9,640.00");
  assert.equal(MATTER_2048_AUGUST_28_BRIDGE.verifiedFinal, "$13,060.00");
});

test("Pre-Litigation Guides (/guides) and Guide 1 r7 preview meet editorial, numerical, SEO, and safety checks", () => {
  const guidesIndexSrc = readRepoFile("src/app/guides/page.tsx");
  const guide1Src = readRepoFile(
    "src/app/guides/personal-injury-demand-letter-checklist/page.tsx",
  );
  const guide1DataSrc = readRepoFile("src/data/guide-demand-readiness.ts");
  const siteSrc = readRepoFile("src/components/Site.tsx");
  const rtdSrc = readRepoFile("src/app/records-to-demand/page.tsx");
  const posthogSrc = readRepoFile("src/lib/posthog.ts");

  // 1. Navigation & sitemap inclusion for production release
  assert.ok(
    siteSrc.includes('{ href: "/guides", label: "Guides" }'),
    "PRIMARY_NAV must include Guides link for desktop and mobile nav",
  );
  const sitemapUrls = sitemap().map((e) => e.url);
  assert.ok(
    sitemapUrls.includes("https://www.catenaos.com/guides") &&
      sitemapUrls.includes(
        "https://www.catenaos.com/guides/personal-injury-demand-letter-checklist",
      ),
    "Approved Pre-Litigation Guides routes must be included in sitemap.xml",
  );

  // 2. /guides index checks
  assert.ok(guidesIndexSrc.includes("Pre-Litigation Guides"));
  assert.ok(
    guidesIndexSrc.includes(
      "Practical guides for personal injury teams managing cases from",
    ),
  );
  assert.ok(guidesIndexSrc.includes("Read the guide"));
  assert.equal(
    /coming soon|sign up|subscribe|waitlist/i.test(guidesIndexSrc),
    false,
    "/guides must have no placeholders or sign-up gate",
  );

  // 3. Guide 1 r7 SEO, metadata, structured data, and zero invented publication date
  assert.ok(
    guide1DataSrc.includes(
      "Demand Letter Readiness — A Five-File Audit for Personal Injury Firms",
    ),
  );
  assert.ok(
    guide1DataSrc.includes(
      "Demand Letter Readiness Checklist for Personal Injury Firms",
    ),
  );
  assert.ok(
    guide1DataSrc.includes(
      "Audit five files for missing medical records, unsupported charges and late follow-ups. Decide what can go to counsel and who owns the next check.",
    ),
  );
  assert.ok(
    guide1Src.includes("datePublished: GUIDE_1_META.publishedDate") &&
      guide1Src.includes("dateModified: GUIDE_1_META.publishedDate") &&
      guide1DataSrc.includes('publishedDate: "2026-12-26"') &&
      guide1DataSrc.includes('publishedLabel: "December 26, 2026"') &&
      guide1Src.includes("<time dateTime={GUIDE_1_META.publishedDate}>"),
    "Guide 1 production release must align visible publication date with Article JSON-LD datePublished",
  );

  // 4. Exclude internal Notion review labels and links from reader layout
  const combinedGuide = `${guidesIndexSrc}\n${guide1Src}\n${guide1DataSrc}`;
  assert.equal(
    /Private draft|For review only|app\.notion\.com|notion\.so/i.test(
      combinedGuide,
    ),
    false,
    "Reader layout must exclude internal Notion review markings and links",
  );

  // 5. All five sections, tools, CMS sources, and Matter #2048 / File B figures
  const requiredFragments = [
    "1. Why demand preparation stalls",
    "2. Audit your last five files",
    "3. Make two decisions at the handoff",
    "4. How one draft moved forward with two open requests",
    "5. Give your team a checklist they can use",
    'id="scorecard"',
    'id="staff-checklist"',
    "Monday, July 21",
    "Hospital · 7 contacts",
    "Therapy · 3 follow-ups",
    "$2,715 billed",
    "$75 missed-visit fee",
    "$220 held",
    "$2,420 verified",
    "$9,640",
    "$3,420",
    "$13,060",
    "$1,315",
    "Included once in the $4,200",
    "$680",
    "cms.gov/initiatives/your-patient-rights/medical-bill-rights/get-help/guides-resources/read-explanation-benefits",
    "cms.gov/medicare/coordination-benefits-recovery/attorney-services/conditional-payment-information",
    'href="/records-to-demand"',
    "#BV-07",
    'href="/conversation?intent=walkthrough"',
    'href="/coexistence"',
    'href="/guides"',
  ];
  for (const frag of requiredFragments) {
    assert.ok(
      combinedGuide.includes(frag),
      `Guide 1 preview missing required fragment: ${frag}`,
    );
  }
  assert.equal(
    /07\/29|July 29/i.test(combinedGuide),
    false,
    "Guide 1 must not contain superseded July 29 date",
  );

  // 6. Contextual backlink from /records-to-demand (preview) without touching PDF form
  assert.ok(
    rtdSrc.includes('href="/guides/personal-injury-demand-letter-checklist"'),
    "/records-to-demand must include contextual backlink to Guide 1 in preview",
  );
  assert.ok(
    rtdSrc.includes('id="request-sample-pdf"'),
    "/records-to-demand must preserve #request-sample-pdf section untouched",
  );

  // 7. PostHog preview host suppression
  assert.ok(
    posthogSrc.includes("isProductionTelemetryHost") &&
      posthogSrc.includes("www.catenaos.com"),
    "PostHog init must gate live ingestion to production hosts so previews never pollute analytics",
  );

  // 8. Desktop + mobile TOC scrollspy, stacked mobile tables, one-field-per-line Follow-ups, and Section 3 hierarchy
  const guideTocSrc = readRepoFile("src/components/GuideToc.tsx");
  assert.ok(
    guide1Src.includes("<GuideToc items={GUIDE_TOC_ITEMS}") &&
      guide1Src.includes("<GuideMobileToc items={GUIDE_TOC_ITEMS}") &&
      guideTocSrc.includes('aria-current={isActive ? "location" : undefined}') &&
      guideTocSrc.includes("guide-floating-contents-btn"),
    "Guide 1 must provide active-section desktop TOC and collapsed mobile TOC + floating Contents button",
  );
  assert.ok(
    guide1Src.includes("guide-table--stacked") &&
      guide1Src.includes('data-label="Your file"') &&
      guide1Src.includes('data-label="Simulated File B"'),
    "Guide 1 tables must stack cleanly on phones with column data-labels",
  );
  assert.equal(
    guide1DataSrc.includes("Corrections ＿＿ · Checks ＿＿"),
    false,
    "Follow-ups scorecard blanks must sit one field per line without mid-field wraps",
  );
  assert.ok(
    guide1Src.includes("Decision 1") &&
      guide1Src.includes("Decision 2") &&
      guide1Src.includes("guide-decision-subpanel"),
    "Section 3 must visually group Decision 1 (with nested counsel questions) and Decision 2",
  );

  // 9. Scoped 1-page printing for scorecard and checklist
  const guideActionsSrc = readRepoFile("src/components/GuideToolActions.tsx");
  assert.ok(
    guideActionsSrc.includes("root.dataset.printScope = scope") &&
      guide1Src.includes('data-print-unit="scorecard"') &&
      guide1Src.includes('scope="scorecard"') &&
      guide1Src.includes('data-print-unit="checklist"') &&
      guideActionsSrc.includes('scope="checklist"'),
    "Print scorecard and Print checklist must scope print output to their respective single-page tool",
  );

  // 10. Reusable guide analytics wiring and context isolation
  const guideTelemetrySrc = readRepoFile("src/components/GuideTelemetry.tsx");
  assert.ok(
    guidesIndexSrc.includes("<GuideIndexTelemetry") &&
      guidesIndexSrc.includes("<GuideSampleLink") &&
      guide1Src.includes("<GuideArticleTelemetry guide={GUIDE_1_META}") &&
      guide1Src.includes("<GuideSampleLink") &&
      guide1Src.includes("data-guide-article-body") &&
      guide1Src.includes('data-guide-section="staff-checklist"') &&
      guideActionsSrc.includes("guide_checklist_started") &&
      guideActionsSrc.includes("guide_checklist_completed") &&
      guideTelemetrySrc.includes("clearGuideContext") &&
      posthogSrc.includes("setGuideContext") &&
      posthogSrc.includes("clearGuideContext"),
    "Guides index and article must use shared reusable telemetry with route-exit context cleanup",
  );

  // 11. Priya's two pre-release editorial clarifications
  assert.ok(
    guide1Src.includes("File B is a separate fictional") &&
      guide1Src.includes("example from June 2025."),
    "Comparison must identify File B as a separate fictional example from June 2025",
  );
  assert.ok(
    guide1Src.includes("In this example, &ldquo;verified&rdquo; means the reviewer") &&
      guide1Src.includes("establish medical necessity, what the client owes or what") &&
      guide1Src.includes("separate from the client&rsquo;s decision on"),
    "Worked example must define 'verified' and keep sending the letter separate from the client's settlement decision",
  );
});

test("SEO r2/v3 commercial search pages meet revised order, five-matter offer, Matter #2048 arithmetic, hygiene, and discoverability checks", () => {
  const managedSrc = readRepoFile(
    "src/app/managed-pre-litigation-services/page.tsx",
  );
  const managedAuditSrc = readRepoFile(
    "src/components/ManagedAuditShowcase.tsx",
  );
  const managedCssSrc = readRepoFile(
    "src/app/managed-pre-litigation-services/managed.css",
  );
  const demandSrc = readRepoFile(
    "src/app/personal-injury-demand-preparation/page.tsx",
  );
  const rtdSrc = readRepoFile("src/app/records-to-demand/page.tsx");

  for (const [label, src] of [
    ["managed-pre-litigation-services", managedSrc],
    ["ManagedAuditShowcase", managedAuditSrc],
    ["managed.css", managedCssSrc],
    ["personal-injury-demand-preparation", demandSrc],
  ]) {
    assert.equal(src.includes("\u2014"), false, `${label} contains em-dash`);
    assert.equal(/Work-Product/i.test(src), false, `${label} contains Work-Product`);
    assert.equal(/Catena OS/i.test(src), false, `${label} contains Catena OS`);
    assert.equal(
      /automatically reject|auto-rejected/i.test(src),
      false,
      `${label} contains auto-reject overclaim`,
    );
    assert.equal(/07\/29|July 29/i.test(src), false, `${label} contains superseded date`);
    assert.equal(
      /transition:\s*all/i.test(src),
      false,
      `${label} uses transition: all`,
    );
  }

  for (const [label, src] of [
    ["managed-pre-litigation-services", managedSrc],
    ["personal-injury-demand-preparation", demandSrc],
  ]) {
    assert.equal(
      /href="[^"]*\.pdf"/i.test(src),
      false,
      `${label} must not link directly to a public .pdf`,
    );
    assert.ok(src.includes("buildPageMetadata("), `${label} must use buildPageMetadata`);
    assert.ok(
      src.includes("buildBreadcrumbJsonLd("),
      `${label} must include BreadcrumbList JSON-LD`,
    );
    assert.ok(
      src.includes('href="/records-to-demand#rtd-demand-binder"'),
      `${label} must link deliberately to the simulated demand binder`,
    );
    assert.equal(
      (src.match(/href="\/conversation\?intent=walkthrough"/g) || []).length,
      1,
      `${label} must include exactly one walkthrough CTA`,
    );
    assert.ok(
      src.includes("Catena handles") && src.includes("Your firm exclusively"),
      `${label} must preserve canonical ownership grammar`,
    );
    // Single compact five-matter founding offer + base + scope caveat + one standalone /founding-firms#pricing link + no fee schedules or file-upload invitation
    const normalized = src.replace(/\s+/g, " ");
    assert.ok(
      normalized.includes("base for five") &&
        normalized.includes("Scope limits and additional costs apply.") &&
        normalized.includes("do not send or upload live client files."),
      `${label} must display the compact five-matter founding base offer, scope caveat, and no-file warning`,
    );
    assert.equal(
      (src.match(/COMMERCIAL\.fixedBaseFeeFormatted/g) || []).length,
      1,
      `${label} must show the $1,000 per-matter rate once (no repetition)`,
    );
    assert.equal(
      (src.match(/COMMERCIAL\.foundingBatchTotalFormatted/g) || []).length,
      1,
      `${label} must show the $5,000 base once (no repetition)`,
    );
    assert.equal(
      (src.match(/href="\/founding-firms#pricing"/g) || []).length,
      1,
      `${label} must include exactly one standalone /founding-firms#pricing link`,
    );
    assert.ok(
      normalized.includes("See scope, fees and terms") &&
        src.includes('eventName="site_pricing_clicked"'),
      `${label} must track the standalone "See scope, fees and terms" link via TrackedLink site_pricing_clicked`,
    );
    assert.equal(
      src.includes("extraProviderFee") || src.includes("continuationFee"),
      false,
      `${label} must leave fee schedules on the Founding Program page`,
    );
  }

  assert.ok(
    managedSrc.includes('ctaName="managed_prelit_pricing"'),
    "managed page must use managed_prelit_pricing on /founding-firms#pricing",
  );
  assert.ok(
    demandSrc.includes('ctaName="demand_prep_pricing"'),
    "demand prep page must use demand_prep_pricing on /founding-firms#pricing",
  );

  // Managed page v3 section order and consolidated design direction checks
  const managedSectionOrder = Array.from(
    managedSrc.matchAll(/data-site-section="([^"]+)"/g),
    (m) => m[1],
  );
  assert.deepEqual(managedSectionOrder, [
    "managed-hero",
    "managed-simulated-example",
    "managed-deliverables",
    "managed-firm-boundaries",
    "managed-options-comparison",
    "managed-how-to-start",
  ]);
  assert.ok(
    managedSrc.includes("For plaintiff personal injury firms") &&
      managedSrc.includes("Managed pre-litigation for stalled files") &&
      managedSrc.includes(
        "Your firm keeps every client call and every legal decision.",
      ),
    "managed page v3 must use agreed final hero copy",
  );
  // Hero primary button is an internal section jump (#managed-proof) and must not fire brief_inspection_clicked
  assert.ok(
    managedSrc.includes('<a href="#managed-proof" className="btn-primary">') &&
      managedSrc.includes("Inspect Simulated Matter #2048") &&
      managedSrc.includes('href="#managed-deliverables"') &&
      managedSrc.includes('href="#managed-options-comparison"') &&
      managedSrc.includes('href="#managed-how-to-start"'),
    "managed page v3 hero must distinguish internal jumps from sample binder inspection",
  );
  // Interactive evidence: 3 required scenarios & exact Matter #2048 arithmetic ($1,180 EMS + $4,200 + $1,840 + $2,420 = $9,640; +$3,420 ED = $13,060)
  assert.ok(
    managedAuditSrc.includes("Billing reconciliation · #2048") &&
      managedAuditSrc.includes("Treatment continuity · #2104") &&
      managedAuditSrc.includes("Provider fee approval · #1894"),
    "ManagedAuditShowcase must provide #2048, #2104, and #1894 scenarios",
  );
  assert.ok(
    managedAuditSrc.includes("Redwood Valley EMS") &&
      managedAuditSrc.includes("$1,180") &&
      managedAuditSrc.includes("$4,200") &&
      managedAuditSrc.includes("$1,840") &&
      managedAuditSrc.includes("$2,420") &&
      managedAuditSrc.includes("$9,640") &&
      managedAuditSrc.includes("$3,420") &&
      managedAuditSrc.includes("$13,060") &&
      managedAuditSrc.includes("$75") &&
      managedAuditSrc.includes("$220") &&
      managedAuditSrc.includes("August 10 \\u2192 August 28") &&
      managedAuditSrc.includes(
        "Verified medical specials increased from $9,640 to $13,060 when the $3,420 hospital bill cleared. After three follow-ups produced no signed note, Catena closed the request on August 20 under firm policy. The $220 therapy charge stayed out of both drafts.",
      ),
    "ManagedAuditShowcase must reconcile all 5 Matter #2048 providers including $1,180 EMS and use Priya's single August 10 -> August 28 reconciliation without repeated date bridge paragraphs",
  );
  assert.equal(
    managedAuditSrc.includes("mp3-date-bridge"),
    false,
    "ManagedAuditShowcase must remove the repeated two-column date paragraphs",
  );
  assert.ok(
    managedAuditSrc.includes('trackSiteEvent("site_audit_scenario_selected"'),
    "ManagedAuditShowcase must emit PostHog-only site_audit_scenario_selected on scenario switch",
  );
  assert.ok(
    managedSrc.includes("Your first inventory in 7–10 days") &&
      managedSrc.includes("Baseline inventory") &&
      managedSrc.includes("Ongoing operational follow-through") &&
      managedSrc.includes("Attorney review package") &&
      managedSrc
        .replace(/\s+/g, " ")
        .includes(
          "We deliver the baseline inventory 7–10 days after each matter is admitted. Timing for a draft depends on treatment, provider responses and your attorney&apos;s instructions.",
        ),
    "managed page r5 Band 3 must include exact heading, 3 columns, and single timing qualification",
  );
  assert.equal(
    managedSrc.includes("applies exclusively to the baseline"),
    false,
    "managed page r5 Band 3 must remove the duplicate inventory footer timing warning",
  );
  assert.ok(
    managedSrc.includes("Catena does not call") &&
      managedSrc.includes("Where Catena works, and where we stop"),
    "managed page r5 Band 4 must preserve consolidated boundaries",
  );
  // Band 5: Hiring comparison above shortened 4-row comparison table inside managed-options-comparison
  const band5Start = managedSrc.indexOf('id="managed-options-comparison"');
  const hiringHeadingPos = managedSrc.indexOf(
    "Hire another paralegal, or hand off the work?",
  );
  const hiringLinkPos = managedSrc.indexOf('href="/hiring"');
  const compareTablePos = managedSrc.indexOf("mp3-compare-table");
  assert.ok(
    band5Start > 0 &&
      hiringHeadingPos > band5Start &&
      hiringLinkPos > hiringHeadingPos &&
      compareTablePos > hiringLinkPos,
    "managed page r5 must place hiring comparison and /hiring link inside managed-options-comparison immediately above the comparison table",
  );
  assert.ok(
    managedSrc.includes("Already recruiting?") &&
      managedSrc.includes("Keep five files moving while you hire.") &&
      managedSrc.includes("Scope varies by provider and contract.") &&
      managedSrc.includes("Missing charts and itemized bills") &&
      managedSrc.includes("Billed visits vs. signed notes") &&
      managedSrc.includes("Baseline gap inventory") &&
      managedSrc.includes("Cited draft or packet"),
    "managed page r5 Band 5 must include exact hiring callout, single qualifier, and shortened 4-row comparison table",
  );
  assert.equal(
    managedSrc.includes("Client calls & legal decisions"),
    false,
    "managed page r5 must remove the redundant Client calls & legal decisions row from the comparison table",
  );
  // Band 6 reversed closing CTA hierarchy: walkthrough primary button BEFORE secondary sample link
  assert.ok(
    managedSrc.includes("Book a 15-minute walkthrough") &&
      managedSrc.indexOf("Book a 15-minute walkthrough") <
        managedSrc.indexOf("Inspect the simulated demand package"),
    "managed page v3 closing CTAs must place Book a 15-minute walkthrough primary before secondary sample link",
  );
  assert.equal(
    /Why Notes|Compare Flow|Desktop.*Mobile|H1 switcher/i.test(managedSrc),
    false,
    "managed page v3 must exclude all sketch annotations and review chrome",
  );

  const demandHeroSrc = readRepoFile("src/components/DemandHeroExcerpt.tsx");
  const demandCssSrc = readRepoFile(
    "src/app/personal-injury-demand-preparation/demand-prep.css",
  );
  const binderSrc = readRepoFile("src/components/DemandBinder.tsx");

  for (const [label, src] of [
    ["DemandHeroExcerpt", demandHeroSrc],
    ["demand-prep.css", demandCssSrc],
    ["DemandBinder", binderSrc],
  ]) {
    assert.equal(src.includes("\u2014"), false, `${label} contains em-dash`);
    assert.equal(/Work-Product/i.test(src), false, `${label} contains Work-Product`);
    assert.equal(/Catena OS/i.test(src), false, `${label} contains Catena OS`);
    assert.equal(/07\/29|July 29/i.test(src), false, `${label} contains superseded date`);
    assert.equal(
      /transition:\s*all/i.test(src),
      false,
      `${label} uses transition: all`,
    );
  }

  // Demand prep v3 (r6) requirements: August 28 simulated draft & binder, hero letterhead excerpt, dated reconciliation, 3-column readiness, isolated offer, reversed CTAs
  const demandSectionOrder = Array.from(
    demandSrc.matchAll(/data-site-section="([^"]+)"/g),
    (m) => m[1],
  );
  assert.deepEqual(demandSectionOrder, [
    "demand-prep-hero",
    "demand-prep-deliverables",
    "demand-prep-matter-2048-trace",
    "demand-prep-readiness",
    "demand-prep-attorney-boundary",
    "demand-prep-offer",
  ]);
  assert.ok(
    demandSrc.includes("For plaintiff personal injury firms") &&
      demandSrc.includes(
        "Personal injury demand preparation built on verified records",
      ) &&
      demandSrc.includes(
        "Your attorney controls the demand amount, final edits and",
      ),
    "demand prep v3 must use agreed final hero copy",
  );
  assert.ok(
    demandHeroSrc.includes("August 28 · Simulated draft for attorney review") &&
      demandHeroSrc.includes("On May 8, Alder Creek Orthopedics referred D.R. for physical therapy.") &&
      demandHeroSrc.includes("Ex. D · $2,420") &&
      demandHeroSrc.includes("Ex. D-B1") &&
      demandHeroSrc.includes("Ex. D-S1–S11") &&
      demandHeroSrc.includes("Ex. B-N4–N5") &&
      demandHeroSrc.includes("Settlement demand · [Amount set by counsel]") &&
      demandHeroSrc
        .replace(/\s+/g, " ")
        .includes(
          "The $13,060 covers documented medical expenses. Your attorney sets the demand amount and decides when to send.",
        ),
    "DemandHeroExcerpt must render August 28 plain-language adaptation, default-open Ex. D citation, and exact simplified counsel-set settlement demand note",
  );
  assert.ok(
    demandSrc.includes('<a href="#demand-prep-binder" className="btn-primary">') &&
      demandSrc.includes('variant="handoff_aug28"') &&
      demandSrc.includes('telemetrySource="demand_preparation"'),
    "demand prep v3 must jump hero CTA to on-page August 28 binder with demand_preparation telemetry source",
  );
  assert.ok(
    demandSrc.includes("What changed before attorney review?") &&
      demandSrc.includes("August 10 · $9,640 verified.") &&
      demandSrc.includes("August 20 · $220 remained excluded.") &&
      demandSrc.includes("August 28 · $13,060 verified.") &&
      demandSrc.includes("$1,180 + $4,200 +") &&
      demandSrc.includes("$13,060") &&
      demandSrc.includes("demand drafting services") &&
      demandSrc.includes("personal injury demand letter service"),
    "demand prep v3 must include dated August 10 -> 20 -> 28 reconciliation, arithmetic verification, and natural firm-facing search phrasing",
  );
  assert.equal(
    demandSrc.includes("$2,715"),
    false,
    "demand prep v3 dark section must keep the detailed $2,715 - $75 - $220 calculation inside the audit evidence view rather than repeating it in Band 3",
  );
  assert.equal(
    (demandSrc.match(/7–10 days/g) || []).length,
    1,
    "demand prep v3 must state the 7-10 day baseline inventory timing exactly once",
  );
  assert.ok(
    demandSrc.includes("Assign during treatment") &&
      demandSrc.includes("See the baseline inventory") &&
      demandSrc.includes("Prepare a draft as evidence and counsel's direction allow"),
    "demand prep v3 must present the 3 compact readiness columns",
  );
  assert.ok(
    demandSrc.includes("Book a 15-minute walkthrough") &&
      demandSrc.includes("Inspect the August 10 interim binder") &&
      demandSrc.indexOf("Book a 15-minute walkthrough") <
        demandSrc.lastIndexOf("Inspect the August 10 interim binder"),
    "demand prep v3 closing CTAs must lead with Book a 15-minute walkthrough before the clearly labeled August 10 interim binder link",
  );
  assert.equal(
    /outward-draft hygiene|Gap 01|Why Notes|Compare Flow|free-text/i.test(
      `${demandSrc}\n${demandHeroSrc}`,
    ),
    false,
    "demand prep v3 must exclude internal labels, sketch chrome, and free-text jargon",
  );
  // Cross-check August 28 orthopedic encounter subtotals against single-source ALDER_CREEK_14_LINES by date and exhibit
  const sumOrthoDates = (dates) =>
    ALDER_CREEK_14_LINES.filter((l) => dates.includes(l.date)).reduce(
      (s, l) => s + l.cents,
      0,
    );
  const orthoBuckets = [
    { id: "aug28-chron-0412", date: "04/12", dates: ["04/12"], exhibit: "Ex. B-N1–N3", expected: 99500, label: "$995" },
    { id: "aug28-chron-0508", date: "05/08", dates: ["05/08"], exhibit: "Ex. B-N4–N5", expected: 47000, label: "$470" },
    { id: "aug28-chron-0529-0605", date: "05/29–06/05", dates: ["05/29", "06/05"], exhibit: "Ex. B-N6–N7", expected: 54500, label: "$545" },
    { id: "aug28-chron-0612", date: "06/12", dates: ["06/12"], exhibit: "Ex. B-N8–N9", expected: 131500, label: "$1,315" },
    { id: "aug28-chron-0626-0728", date: "06/26–07/28", dates: ["06/26", "07/14", "07/28"], exhibit: "Ex. B-N10–N12", expected: 87500, label: "$875" },
  ];
  const coveredDates = new Set(orthoBuckets.flatMap((b) => b.dates));
  for (const line of ALDER_CREEK_14_LINES) {
    assert.ok(
      coveredDates.has(line.date),
      `ALDER_CREEK_14_LINES date ${line.date} is not assigned to an August 28 chronology bucket`,
    );
  }
  assert.equal(
    orthoBuckets.reduce((s, b) => s + sumOrthoDates(b.dates), 0),
    420000,
    "All five dated orthopedic buckets must reconcile exactly to $4,200.00",
  );
  for (const bucket of orthoBuckets) {
    const actualCents = sumOrthoDates(bucket.dates);
    assert.equal(actualCents, bucket.expected, `ALDER_CREEK_14_LINES mismatch for ${bucket.date}`);
    const rowBlockMatch = binderSrc.match(
      new RegExp(`id:\\s*"${bucket.id}"[\\s\\S]*?internalOnly:\\s*false`),
    );
    assert.ok(rowBlockMatch, `Missing August 28 chronology row ${bucket.id}`);
    const rowBlock = rowBlockMatch[0];
    assert.ok(
      rowBlock.includes(`date: "${bucket.date}"`) &&
        rowBlock.includes(`notesRef: "${bucket.exhibit}"`) &&
        rowBlock.includes(`billRef: "Ex. B-B1 (${bucket.label} of $4,200)"`) &&
        rowBlock.includes(`amount: "${bucket.label}*"`),
      `DemandBinder August 28 row ${bucket.id} must match ${bucket.date} / ${bucket.exhibit} / ${bucket.label}`,
    );
  }
  assert.equal(
    binderSrc.includes("$1,420"),
    false,
    "DemandBinder August 28 chronology must not misallocate $545 (May 29/June 5) into June 26-July 28 as $1,420",
  );
  assert.ok(
    binderSrc.includes("handoff_aug28") &&
      binderSrc.includes("telemetrySource") &&
      binderSrc.includes("focusAnchorTarget") &&
      binderSrc.includes("cervical collar") &&
      binderSrc.includes("flexible lumbar brace") &&
      binderSrc.includes("interrupting sleep"),
    "DemandBinder August 28 mode must reconcile clinical dates, exhibit citations, sleep/lifting/driving impact, focus transfer, and demand_preparation telemetry",
  );

  // /records-to-demand discoverability while preserving existing Guides bridge & anchors
  assert.ok(rtdSrc.includes('href="/managed-pre-litigation-services"'));
  assert.ok(rtdSrc.includes('href="/personal-injury-demand-preparation"'));
  assert.ok(rtdSrc.includes('href="/guides/personal-injury-demand-letter-checklist"'));
  assert.ok(rtdSrc.includes('href="/guides"'));
  assert.ok(rtdSrc.includes('id="request-sample-pdf"'));
  assert.ok(rtdSrc.includes('id="rtd-demand-binder"'));
});
