// Journey builder model. Canonical definitions for the build-your-own-journey flow:
// audience → brief → steps & decisions → flow → logic & rules → roles → export.
// Language rule for everything user-facing in the builder: no "handoff", "owner" or "confirm";
// say "alignment", and "MAP Ops" rather than "marketing operations".
import type { BuilderTeamId, Raci } from "./raci";

/* ---------------- Five activation stages ---------------- */

export type StageId = 1 | 2 | 3 | 4 | 5;
export interface ActivationStage {
  id: StageId;
  name: string;
  /** Short line shown under the stage header. */
  purpose: string;
  /** Dropdown detail. Placeholder until the stages slide is supplied. */
  detail: { touchpoints: string[]; activities: string[]; aiUseCases: string[]; outputs: string[] };
}
const TBD = { touchpoints: [], activities: [], aiUseCases: [], outputs: [] };
export const STAGES: ActivationStage[] = [
  { id: 1, name: "Identify and segment", purpose: "Who matters, and why", detail: TBD },
  { id: 2, name: "Qualify and classify", purpose: "Intent and the right journey", detail: TBD },
  { id: 3, name: "Activate and execute", purpose: "Launch the journey", detail: TBD },
  { id: 4, name: "Engage and deepen", purpose: "Personalize; Sales gets the lead", detail: TBD },
  { id: 5, name: "Measure and learn", purpose: "Feed outcomes back", detail: TBD },
];
export const STAGES_STATUS = "For validation";
/** From the "Activation Stages" slide (p. 8). Wording adjusted to the simulator's language rules. */
export const STAGES_CONTEXT = {
  title: "Five shared stages show the work before we assign teams",
  lead: "Agreeing the stages first keeps the conversation on the work and the alignment between teams, not on roles.",
  whyItMatters: [
    "Agreeing the stages first describes the work before deciding who does it, and makes the points where work moves to Sales and other teams visible.",
    "Decisions on the stages will shape the teams, decision rights and KPIs.",
  ],
  goodLooksLike: [
    { title: "A few shared stages", text: "Five to seven, used by Marketing, Sales and Service." },
    { title: "Always-on by default", text: "Campaigns become bursts inside a journey." },
    {
      title: "Clear lead alignment with Sales",
      text: "When a lead goes to Sales, and what Sales reports back.",
    },
    {
      title: "Learning fed back to the start",
      text: "Results reshape audiences, content and offers.",
    },
    {
      title: "The whole buying group",
      text: "Consultants, home offices and platform teams included.",
    },
    { title: "Every activity has one home", text: "No work falls between teams." },
    { title: "Both rhythms fit", text: "Slow institutional searches, fast advisor signals." },
  ],
  avoid: [
    "Journeys not tied to activities, capabilities and KPIs don't change how work gets done.",
    "Start with the two or three journeys that matter most to clients and to the business, not all of them at once.",
    "Leaving out consultants, home offices and platform teams misses who really decides.",
    "If Marketing and Sales disagree on when a prospect is ready, opportunities stall between teams.",
  ],
} as const;
/** Stage colors follow the Activation Stages slide. */
export const STAGE_COLORS: Record<StageId, string> = {
  1: "#0b2e59",
  2: "#0a63b0",
  3: "#0f7d8c",
  4: "#0d7f6b",
  5: "#6d1f5f",
};
export const stageById = (id: StageId) => STAGES.find((s) => s.id === id)!;

/* ---------------- Journey types and the CG brief ---------------- */

export type JourneyType = "nurture" | "transactional" | "update";
export const JOURNEY_TYPES: Record<
  JourneyType,
  { label: string; mode: string; meaning: string; example: string; briefApproach: string }
> = {
  nurture: {
    label: "Nurture",
    mode: "Push",
    meaning: "We have inferred what people want and engage them on it.",
    example: "Schedule a Meeting",
    briefApproach:
      "Full CG brief for a new nurture journey, or any change that touches global rules.",
  },
  transactional: {
    label: "Transactional",
    mode: "Pull",
    meaning: "Someone has told us what they want and we fulfil it.",
    example: "CI Pro profile registration",
    briefApproach:
      "Core sections of the CG brief for a new transactional journey, or a material change to a live journey.",
  },
  update: {
    label: "Journey update",
    mode: "Update",
    meaning: "Refresh, swap or burst inside an approved journey.",
    example: "Swapping an insights module",
    briefApproach: "Short form pointing to the parent brief.",
  },
};
export const NO_BRIEF_NOTE = "No brief: tuning a running journey (entry, exit, cadence, timing).";

export type BriefSectionId =
  | "header"
  | "businessContext"
  | "communicationObjective"
  | "audienceContext"
  | "priorLearnings"
  | "journeyTestDesign"
  | "creativeRequirements"
  | "milestones"
  | "reporting"
  | "rulesDataConsent"
  | "compliance";

/** Weight label per journey type. "Not required" / "Not needed" / inheriting weights hide the input by default. */
export interface BriefSection {
  id: BriefSectionId;
  label: string;
  prompt: string;
  weight: Record<JourneyType, string>;
}
export const BRIEF_SECTIONS: BriefSection[] = [
  {
    id: "header",
    label: "Header",
    prompt: "Links, SMEs, journey type, launch date.",
    weight: { nurture: "Full", transactional: "Full", update: "Link to parent" },
  },
  {
    id: "businessContext",
    label: "Business context",
    prompt: "Why this journey, and what business goal it serves.",
    weight: { nurture: "Full", transactional: "One line", update: "Parent brief" },
  },
  {
    id: "communicationObjective",
    label: "Communication objective",
    prompt: "What the audience should think, feel or do.",
    weight: { nurture: "Full", transactional: "One line", update: "Parent brief" },
  },
  {
    id: "audienceContext",
    label: "Audience context",
    prompt: "Who they are, what they want, the outcome we want.",
    weight: { nurture: "Full", transactional: "Short", update: "Inherits" },
  },
  {
    id: "priorLearnings",
    label: "Prior key learnings",
    prompt: "What earlier journeys or tests taught us.",
    weight: { nurture: "Full", transactional: "Not required", update: "Not required" },
  },
  {
    id: "journeyTestDesign",
    label: "Journey and test design",
    prompt: "Trigger, steps, decisions and any test.",
    weight: { nurture: "Full", transactional: "Trigger and steps", update: "What changes" },
  },
  {
    id: "creativeRequirements",
    label: "Creative requirements",
    prompt: "What the writer and designer need.",
    weight: { nurture: "Full", transactional: "Template, reviewed once", update: "What changes" },
  },
  {
    id: "milestones",
    label: "Milestones and schedule",
    prompt: "Key dates.",
    weight: { nurture: "Full", transactional: "Short", update: "Dates" },
  },
  {
    id: "reporting",
    label: "Reporting requirements",
    prompt: "What we measure and where it is reported.",
    weight: { nurture: "Full", transactional: "Operating metrics", update: "Not needed" },
  },
  {
    id: "rulesDataConsent",
    label: "Rules, data and consent",
    prompt: "Consent, preferences, frequency, priority, suppression.",
    weight: { nurture: "Full", transactional: "Exceptions only", update: "Inherits" },
  },
  {
    id: "compliance",
    label: "Compliance and Legal sign-offs",
    prompt: "Who reviews and signs off.",
    weight: {
      nurture: "All teams",
      transactional: "Audience team, content, Compliance",
      update: "Audience team; Compliance for changed content",
    },
  },
];
const SKIP = new Set(["Not required", "Not needed", "Inherits", "Parent brief"]);
export const sectionApplies = (s: BriefSection, t: JourneyType) => !SKIP.has(s.weight[t]);
export const BRIEF_AI_NOTE = "AI can pre-fill most sections once classification is standard.";

/* ---------------- Steps, decisions, roles ---------------- */

export type StepMode = "pull" | "push";
export const STEP_MODES: Record<StepMode, { label: string; hint: string }> = {
  pull: {
    label: "Pull",
    hint: "Transactional: the person acted (registered, subscribed, attended).",
  },
  push: {
    label: "Push",
    hint: "Nurturing: we found the person through data and placed them in a journey.",
  },
};

/** The four questions asked at every step in the workshop. Answers are the saved responses. */
export const STEP_QUESTIONS = [
  { id: "who", label: "Who does this today?" },
  { id: "breaks", label: "Where does it wait, break or get done by hand?" },
  { id: "others", label: "Who else needs to be involved?" },
  { id: "aep", label: "What would need to be true for this to work in AEP?" },
] as const;
export type StepQuestionId = (typeof STEP_QUESTIONS)[number]["id"];

export interface RoleAssignment {
  team: BuilderTeamId;
  raci?: Raci | undefined;
  does: string;
  tool: string;
}
export interface Branch {
  label: string;
  to: string | "exit";
}
export interface JourneyStep {
  id: string;
  stage: StageId;
  title: string;
  description: string;
  kind: "step" | "decision";
  mode: StepMode;
  /** Decisions only: the paths out of this step. */
  branches?: Branch[];
  /** Steps only: where the journey goes next. Empty means the next step in order. */
  next?: string;
  roles: RoleAssignment[];
  /** Workshop answers to STEP_QUESTIONS. */
  answers: Partial<Record<StepQuestionId, string>>;
  /** Where people agree or disagree on this step, and how it was resolved. */
  alignment?: string;
}

export interface Rules {
  entry: string[];
  exit: string[];
  business: string[];
}
export interface WhatIf {
  title: string;
  description: string;
  prompt: string;
  response?: string;
}
export interface Kpi {
  name: string;
  target?: string;
  source?: string;
}

export interface Journey {
  id: string;
  /** Set on built-in examples; edits are saved as the user's own copy. */
  templateId?: string;
  title: string;
  audience: string;
  outcome: string;
  type: JourneyType;
  /** Supporting background, a few bullets: meet the client, what triggers entry. */
  audienceContext: string[];
  brief: Partial<Record<BriefSectionId, string>>;
  steps: JourneyStep[];
  rules: Rules;
  whatIfs: WhatIf[];
  kpis: Kpi[];
  discussion: string[];
  /** What the journey tests in the operating model. */
  tests: string[];
  /** Changes to the proposed set-up RACI, by activity index. "" clears a cell. */
  setupRaci?: Record<number, Partial<Record<BuilderTeamId, Raci | "">>>;
  updatedAt: string;
}

/** Steps in display order: by stage, keeping the order within each stage. */
export function orderedSteps(steps: JourneyStep[]): JourneyStep[] {
  return steps
    .map((s, i) => ({ s, i }))
    .sort((a, b) => a.s.stage - b.s.stage || a.i - b.i)
    .map((x) => x.s);
}
export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
}
/** Edges between steps: decision paths, an explicit next, or the next step in order. */
export function flowEdges(steps: JourneyStep[]): FlowEdge[] {
  const ordered = orderedSteps(steps);
  const ids = new Set(ordered.map((s) => s.id));
  const out: FlowEdge[] = [];
  ordered.forEach((s, i) => {
    if (s.kind === "decision") {
      for (const b of s.branches ?? [])
        if (b.to && (ids.has(b.to) || b.to === "exit"))
          out.push({ from: s.id, to: b.to, label: b.label });
    } else if (s.next && (ids.has(s.next) || s.next === "exit"))
      out.push({ from: s.id, to: s.next });
    else if (ordered[i + 1]) out.push({ from: s.id, to: ordered[i + 1]!.id });
  });
  return out;
}

/* ---------------- Tools ---------------- */

export const TOOL_SUGGESTIONS = [
  "AEP",
  "AJO",
  "CJA",
  "AEM",
  "Workfront",
  "Salesforce",
  "SFMC",
  "CI Pro (web)",
  "Paid social",
  "Event platform",
  "Email",
  "Manual / offline",
] as const;

/* ---------------- Factories ---------------- */

export const newId = () =>
  globalThis.crypto && "randomUUID" in globalThis.crypto
    ? globalThis.crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function blankStep(stage: StageId = 1, kind: JourneyStep["kind"] = "step"): JourneyStep {
  return {
    id: newId(),
    stage,
    kind,
    title: kind === "decision" ? "New decision" : "New step",
    description: "",
    mode: "push",
    ...(kind === "decision"
      ? {
          branches: [
            { label: "Yes", to: "" },
            { label: "No", to: "" },
          ],
        }
      : {}),
    roles: [],
    answers: {},
  };
}

export function blankJourney(type: JourneyType = "nurture"): Journey {
  return {
    id: newId(),
    title: "Untitled journey",
    audience: "",
    outcome: "",
    type,
    audienceContext: [],
    brief: {},
    steps: [],
    rules: { entry: [], exit: [], business: [] },
    whatIfs: [],
    kpis: [],
    discussion: [],
    tests: [],
    updatedAt: new Date().toISOString(),
  };
}

/** Builder sections, in order. They open one at a time: opening the next closes the one above. */
export const PHASES = [
  {
    id: "audience",
    label: "Meet the audience",
    hint: "Who they are, what triggers entry, and the outcome we want.",
  },
  {
    id: "brief",
    label: "Start with the brief",
    hint: "The key document for designing and building the journey.",
  },
  { id: "steps", label: "Steps and decisions", hint: "Define the steps first, before any logic." },
  { id: "flow", label: "See the flow", hint: "The steps and decisions as a journey flow." },
  {
    id: "logic",
    label: "Logic and rules",
    hint: "Entry and exit rules, business rules, and what if.",
  },
  {
    id: "roles",
    label: "Roles at each step",
    hint: "Who does each step, with a RACI letter and the tool, and where teams need alignment.",
  },
  {
    id: "raci",
    label: "Who sets it up (RACI)",
    hint: "The set-up RACI for this journey: start from the proposed letters and mark where the room sees it differently.",
  },
  {
    id: "wrap",
    label: "KPIs, discussion and export",
    hint: "Sample KPIs, discussion questions and the export file.",
  },
] as const;
export type PhaseId = (typeof PHASES)[number]["id"];

/** Words kept out of builder copy. Used by the language test. */
export const BANNED_WORDS = [
  /\bhand-?offs?\b/i,
  /\bowners?\b/i,
  /\bconfirm(s|ed|ation)?\b/i,
  /\bmarketing operations\b/i,
];
