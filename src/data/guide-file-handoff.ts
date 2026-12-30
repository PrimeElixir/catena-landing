import type { GuideSectionDefinition } from "@/lib/guide-telemetry";

export interface HandoffChecklistRow {
  readonly field: string;
  readonly entry: string;
}

export interface FiveFilesMorningRow {
  readonly file: string;
  readonly findings: string;
  readonly nextStep: string;
}

export interface AttorneyUpdateLine {
  readonly label: string;
  readonly body: string;
}

export const GUIDE_2_SECTIONS: readonly GuideSectionDefinition[] = [
  {
    id: "find-the-promises",
    label: "1. Find the promises",
  },
  {
    id: "handoff-checklist",
    label: "2. Per-item handoff checklist",
  },
  {
    id: "five-files-example",
    label: "3. Five files on the same morning",
  },
  {
    id: "attorney-update",
    label: "4. Supervising attorney update",
  },
] as const;

export const GUIDE_2_META = {
  slug: "personal-injury-file-handoff-checklist",
  version: "r4",
  routeTag: "guide-file-handoff-checklist",
  href: "/guides/personal-injury-file-handoff-checklist",
  stageLabel: "Staff handoffs · Paralegal departure",
  title: "How to hand off personal injury files when a paralegal leaves",
  searchTitle: "Personal Injury File Handoff Checklist for Law Firms",
  subtitle: "For pre-litigation managers at personal injury firms",
  description:
    "Use this checklist when a paralegal leaves a personal injury firm. Find promised calls, verify records requests and confirm who owns each reminder.",
  highlights: [
    "Eight-field per-item handoff checklist for coverage meetings",
    "Five-file simulated morning walk-through (Files A through E)",
    "Four-line update format for the supervising attorney",
  ],
  quickLinks: [
    { hash: "#handoff-checklist", label: "Jump to handoff checklist" },
    { hash: "#five-files-example", label: "Five-file morning example" },
  ],
  sections: GUIDE_2_SECTIONS,
} as const;

export const HANDOFF_CHECKLIST_ROWS: readonly HandoffChecklistRow[] = [
  { field: "File reference and open item", entry: "____" },
  { field: "Last verified action, date and source", entry: "____" },
  { field: "What is still unknown? When did the wait begin?", entry: "____" },
  { field: "Promise or deadline, source and any conflict", entry: "____" },
  {
    field: "Decision needed from the supervising attorney and who raised it",
    entry: "____",
  },
  { field: "Next action and check date", entry: "____" },
  { field: "Who covers it until accepted?", entry: "____" },
  { field: "Who accepted, when and where is the reminder?", entry: "____" },
] as const;

export const FIVE_FILES_MORNING_ROWS: readonly FiveFilesMorningRow[] = [
  {
    file: "A",
    findings: "Yesterday\u2019s \u201ccall Friday\u201d note has no source.",
    nextStep:
      "The manager flags it immediately and locates the message. The supervising attorney confirms the promised update and what to tell the client. Lee accepts the Friday call and sets a reminder.",
  },
  {
    file: "B",
    findings:
      "The provider\u2019s portal automatically confirmed receipt on Sunday, September 26. Jo accepted the October 15 check.",
    nextStep:
      "Jo shows the receipt and reminder. It\u2019s been 18 days since receipt. With no timing concern, Jo keeps tomorrow\u2019s check.",
  },
  {
    file: "C",
    findings:
      "The file says \u201cRecords requested.\u201d There\u2019s no date, sent copy or receipt.",
    nextStep:
      "Lee accepts the search and sets a reminder to check the outgoing log and portal with the manager at noon. If neither shows a request, Lee will check with the provider today before anyone resends.",
  },
  {
    file: "D",
    findings:
      "A bill check is due today. The reassignment report lists Jo, but the reminder is still on the former paralegal\u2019s list.",
    nextStep:
      "The manager covers today\u2019s check until Jo accepts it and shows the reminder on Jo\u2019s own list. If the transfer fails, the manager completes the check today.",
  },
  {
    file: "E",
    findings:
      "Yesterday\u2019s bill matches the requested provider, dates and services. Lee has already accepted today\u2019s review and can open the bill.",
    nextStep:
      "Lee shows the reminder and proceeds with the review as planned. No one requests the bill again.",
  },
] as const;

export const ATTORNEY_UPDATE_LINES: readonly AttorneyUpdateLine[] = [
  {
    label: "Coverage",
    body: "Five files reviewed. Four have an accepted next action. I\u2019m covering D.",
  },
  {
    label: "Time-sensitive work",
    body: "D\u2019s bill check is due today. I\u2019ll complete it if Jo can\u2019t take it. Lee has the reminder for A\u2019s client update tomorrow.",
  },
  {
    label: "Missing evidence",
    body: "Lee is checking whether C\u2019s request went out. Its age is unknown.",
  },
  {
    label: "Next check",
    body: "At noon I\u2019ll check C\u2019s outgoing record with Lee and D\u2019s reminder with Jo. I\u2019ll keep working through the remaining files.",
  },
] as const;

export const GUIDE_2_COPY_TEMPLATES = {
  handoffChecklist: `PER-ITEM FILE HANDOFF CHECKLIST (copy once per open item)
File reference and open item: ____
Last verified action, date and source: ____
What is still unknown? When did the wait begin?: ____
Promise or deadline, source and any conflict: ____
Decision needed from the supervising attorney and who raised it: ____
Next action and check date: ____
Who covers it until accepted?: ____
Who accepted, when and where is the reminder?: ____`,

  attorneyUpdate: `SUPERVISING ATTORNEY UPDATE (after first pass)
- Coverage · Five files reviewed. Four have an accepted next action. I'm covering D.
- Time-sensitive work · D's bill check is due today. I'll complete it if Jo can't take it. Lee has the reminder for A's client update tomorrow.
- Missing evidence · Lee is checking whether C's request went out. Its age is unknown.
- Next check · At noon I'll check C's outgoing record with Lee and D's reminder with Jo. I'll keep working through the remaining files.`,
} as const;
