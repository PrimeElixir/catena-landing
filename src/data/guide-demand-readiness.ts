import type { GuideSectionDefinition } from "@/lib/guide-telemetry";

export interface GuideQuickLink {
  readonly hash: string;
  readonly label: string;
}

export interface GuideIndexEntry {
  slug: string;
  version: string;
  routeTag: string;
  publishedDate?: string;
  publishedLabel?: string;
  href: string;
  stageLabel: string;
  title: string;
  searchTitle: string;
  subtitle: string;
  description: string;
  highlights: readonly string[];
  quickLinks: readonly GuideQuickLink[];
  sections: readonly GuideSectionDefinition[];
}

export const PRE_LITIGATION_GUIDES: readonly GuideIndexEntry[] = [
  {
    slug: "personal-injury-demand-letter-checklist",
    version: "r7",
    routeTag: "guide-demand-letter-readiness",
    publishedDate: "2026-12-26",
    publishedLabel: "December 26, 2026",
    href: "/guides/personal-injury-demand-letter-checklist",
    stageLabel: "Demand preparation · Five-file audit",
    title: "Demand Letter Readiness — A Five-File Audit for Personal Injury Firms",
    searchTitle:
      "Demand Letter Readiness Checklist for Personal Injury Firms",
    subtitle:
      "How pre-litigation managers can check medical records, verify charges and keep demand letters moving.",
    description:
      "Audit five files for missing medical records, unsupported charges and late follow-ups. Decide what can go to counsel and who owns the next check.",
    highlights: [
      "Blank five-file scorecard and two-week gap tracking log",
      "Worked simulated examples (Matter #2048 and File B)",
      "Printable 7-item staff checklist and one-line handoff format",
    ],
    quickLinks: [
      { hash: "#scorecard", label: "Jump to blank scorecard" },
      { hash: "#staff-checklist", label: "Staff handoff checklist" },
    ],
    sections: [
      {
        id: "why-demand-preparation-stalls",
        label: "1. Why demand preparation stalls",
      },
      {
        id: "scorecard",
        label: "2. Five-file audit scorecard",
      },
      {
        id: "two-week-tracking",
        label: "Two-week tracking log",
      },
      {
        id: "handoff-decisions",
        label: "3. Two handoff decisions",
      },
      {
        id: "four-line-report",
        label: "Four-line manager report",
      },
      {
        id: "worked-example",
        label: "4. Simulated Matter #2048",
      },
      {
        id: "completed-scorecard",
        label: "Completed scorecard (#2048 vs File B)",
      },
      {
        id: "staff-checklist",
        label: "5. Staff handoff checklist",
      },
    ],
  },
] as const;

export const GUIDE_1_META = PRE_LITIGATION_GUIDES[0];

export const SCORECARD_ROWS = [
  {
    check: "Incomplete returns",
    whatToCount:
      "At handoff, separate partial returns from requests with nothing back yet.",
    yourFile: ["Partial ＿＿", "Outstanding ＿＿", "Missing items ＿＿"],
  },
  {
    check: "Follow-ups",
    whatToCount:
      "Count each outbound contact with the provider after the first request once. Include accidental repeats. For each scheduled check, compare the due date with the date someone acted. Note any late or missed check and why.",
    yourFile: [
      "Item ＿＿",
      "Total ＿＿",
      "Corrections ＿＿",
      "Checks ＿＿",
      "Escalations ＿＿",
      "Repeats ＿＿",
      "Due ＿＿",
      "Done ＿＿",
      "Late or missed ＿＿",
      "Why ＿＿",
    ],
  },
  {
    check: "Duplicate requests",
    whatToCount:
      "Of the contacts above, flag requests that repeated earlier work by mistake. A scheduled check or a corrected submission serves a different purpose.",
    yourFile: ["Duplicates ＿＿", "Evidence ＿＿"],
  },
  {
    check: "Unsupported charges",
    whatToCount:
      "Find charges you can’t trace to both a bill line and a signed record. Check whether any reached the draft.",
    yourFile: ["Lines ＿＿", "Held out $＿＿", "In draft $＿＿"],
  },
  {
    check: "Unassigned gaps",
    whatToCount:
      "How many gaps had no owner at handoff? Check the next action and date.",
    yourFile: ["＿＿ of ＿＿ open", "Next check ＿＿"],
  },
  {
    check: "Drafting delay",
    whatToCount:
      "Which step actually stopped? Use the draft history to check why and for how long.",
    yourFile: ["Step ＿＿", "Reason ＿＿", "Time or unknown ＿＿"],
  },
] as const;

export const TWO_WEEK_MEASURES = [
  {
    measure: "Staff minutes",
    howToRecord:
      "Add everyone’s active minutes for calls, review, handoffs and rechecks on the same gap.",
  },
  {
    measure: "Internal wait",
    howToRecord:
      "Record when a task was ready to transfer and when the next person accepted it.",
  },
  {
    measure: "Provider wait",
    howToRecord:
      "Log each send and response. If the provider rejects a form, record the rejection and resubmission dates. Track correction time separately.",
  },
  {
    measure: "Drafting delay",
    howToRecord:
      "Ask the drafter which step had to stop, why, and when it resumed. Count only time that step was blocked.",
  },
] as const;

export const ORTHO_JUNE_12_ROWS = [
  {
    item: "Line 9 · First injection level",
    charge: "$840",
    record: "Procedure note B-N8",
    isTotal: false,
  },
  {
    item: "Line 10 · Second level",
    charge: "$380",
    record: "Procedure note B-N8",
    isTotal: false,
  },
  {
    item: "Line 11 · Medication",
    charge: "$95",
    record: "Medication log B-N9",
    isTotal: false,
  },
  {
    item: "Visit subtotal",
    charge: "$1,315",
    record: "Included once in the $4,200",
    isTotal: true,
  },
] as const;

export const DRAFT_TOTALS_ROWS = [
  {
    draft: "August 10",
    verifiedScope: "Four providers, including $2,420 for therapy",
    total: "$9,640",
  },
  {
    draft: "August 28",
    verifiedScope: "Same four providers plus $3,420 from the hospital",
    total: "$13,060",
  },
] as const;

export const COMPLETED_SCORECARD_ROWS = [
  {
    check: "Incomplete returns",
    matter2048:
      "1 partial return (therapy) and 1 outstanding request (hospital). Orthopedics was complete by handoff.",
    fileB:
      "1 partial return. The imaging center sent the report without the itemized bill.",
  },
  {
    check: "Follow-ups",
    matter2048Parts: [
      {
        lead: "Hospital · 7 contacts",
        body: " after the initial request. 4 checks, 1 corrected submission and 2 escalations. First check due May 2, done May 2.",
      },
      {
        lead: "Therapy · 3 follow-ups",
        body: " due and done August 8, 13 and 19.",
      },
      { lead: "", body: "No late or missed checks." },
    ],
    fileBParts: [
      {
        lead: "2 known contacts",
        body: " after the first request. 1 repeat call and 1 status check.",
      },
      {
        lead: "",
        body: "Check due June 11, done June 13. ",
        strongTail: "2 business days late.",
        afterTail: " Reason unknown.",
      },
    ],
  },
  {
    check: "Duplicate requests",
    matter2048:
      "None documented. The hospital resubmission corrected a rejected form.",
    fileBLead: "1 duplicate.",
    fileB:
      " On June 9 two staff members each called for the bill, unaware of the other’s request.",
  },
  {
    check: "Unsupported charges",
    matter2048:
      "1 charge of $220 held out. The $75 missed-visit fee was a separate exclusion.",
    fileBLead: "1 unverified charge in the draft.",
    fileB: " The drafter couldn’t trace the $680 imaging figure to a bill.",
  },
  {
    check: "Unassigned gaps",
    matter2048: "0 of 2. Catena owned both requests.",
    fileBLead: "1 of 1.",
    fileB: " At the June 10 handoff, nobody owned the June 11 reminder.",
  },
  {
    check: "Drafting delay",
    matter2048:
      "The interim draft went ahead with both gaps open. No drafting hold is documented.",
    fileB:
      "The drafter stopped work on the expense section pending the bill. Duration unknown.",
  },
] as const;

export const STAFF_CHECKLIST_ITEMS = [
  {
    id: "check-return",
    lead: "Check what came back.",
    body: "Match the provider, facility and date range to the request. Check the chart and the itemized bill separately.",
  },
  {
    id: "trace-charges",
    lead: "Trace the charges.",
    body: "Match each dated bill line to a signed record for that service. Save the bill line and note page together. Mark replacement bills so each charge counts once.",
  },
  {
    id: "reconcile-total",
    lead: "Reconcile the total.",
    body: "Show the amount billed, fees, unsupported charges and verified subtotal. Explain every change since the last draft.",
  },
  {
    id: "check-before-requesting",
    lead: "Check before requesting.",
    body: "Identify the missing document and the right office. Read the last contact entry to avoid duplicate calls. Before sending a request, verify the provider’s required signatures, initials and dates.",
  },
  {
    id: "assign-next-action",
    lead: "Assign the next action.",
    body: "Record one owner, the next check date and when to escalate. Confirm the next owner accepted any transfer.",
  },
  {
    id: "tell-drafter",
    lead: "Tell the drafter what can move.",
    body: "Identify the affected section, what stays out and which questions need counsel. Keep internal notes separate from the letter.",
  },
  {
    id: "follow-through",
    lead: "Follow through.",
    body: "At the next check, verify any new return. Otherwise follow the firm’s instructions for follow-up, escalation or closure. Record when the check was due, when you acted and what happened. Explain any delay and update the drafter.",
  },
] as const;

export const COPY_TEMPLATES = {
  scorecard: [
    "DEMAND LETTER READINESS — FIVE-FILE AUDIT SCORECARD",
    "File reference: ___ | First handoff: ___ | Reviewed through: ___ | Reviewer: ___",
    "",
    "1. Incomplete returns: Partial ___ | Outstanding ___ | Missing items ___",
    "2. Follow-ups: Item ___ | Total ___ | Corrections ___ | Checks ___ | Escalations ___ | Repeats ___ | Due ___ | Done ___ | Late or missed ___ | Why ___",
    "3. Duplicate requests: Duplicates ___ | Evidence ___",
    "4. Unsupported charges: Lines ___ | Held out $___ | In draft $___",
    "5. Unassigned gaps: ___ of ___ open | Next check ___",
    "6. Drafting delay: Step ___ | Reason ___ | Time or unknown ___",
  ].join("\n"),
  trackingLine: [
    "File ___ · Missing item ___ · Owner ___ · Next check ___",
    "Staff minutes by person ___ · Total ___ · Closure date and reason ___",
    "Ready to transfer ___ · Accepted ___",
    "Requested ___ · Returned for correction ___ · Resubmitted ___ · Received or still open ___",
    "Draft step blocked ___ · Reason ___ · Stopped ___ · Resumed ___",
    "Draft due ___ · Delivered ___",
    "Check due ___ · Completed ___ · Late or missed checks ___ · Reason and next action ___",
  ].join("\n"),
  fourLineReport: [
    "Blocked work · ___ of ___ drafts stopped at ___ for ___.",
    "Amounts at issue · $___ held out and $___ still unsupported in drafts.",
    "Follow-up · ___ checks late or missed. ___ will ___ by ___.",
    "Decision needed · We recommend ___ because ___. We need a decision by ___.",
  ].join("\n"),
  staffChecklist: [
    "PERSONAL INJURY DEMAND LETTER CHECKLIST FOR STAFF",
    ...STAFF_CHECKLIST_ITEMS.map((item) => `[ ] ${item.lead} ${item.body}`),
    "",
    "One handoff line per open item:",
    "Provider and service date ... · Bill line and amount ... · Missing evidence ... · Include or hold ... · Owner ... · Last action ... · Next check ... · Escalate or close when ...",
    "",
    "Fill-in-the-blank handoff summary:",
    "\"We can draft ___ today. We're holding ___ because ___. The next person to check is ___ on ___.\"",
  ].join("\n"),
} as const;
