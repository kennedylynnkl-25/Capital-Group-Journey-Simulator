// Future-state RACI (Chris, Dec 8, appendix A3, "Draft – for reference"). Column values are proposed, to validate with CG.
// The builder's team list follows these columns. Wording follows the simulator's language rules.
import type { StageId } from "./model";

export type BuilderTeamId =
  | "audience"
  | "content"
  | "ops"
  | "martech"
  | "leadership"
  | "enablement"
  | "sales"
  | "ia"
  | "edo"
  | "compliance"
  | "ai";
export interface BuilderTeam {
  id: BuilderTeamId;
  name: string;
  short: string;
  group: "Marketing" | "Partner" | "AI";
}
export const BUILDER_TEAMS: BuilderTeam[] = [
  { id: "audience", name: "Audience team", short: "Audience", group: "Marketing" },
  { id: "content", name: "Content teams", short: "Content", group: "Marketing" },
  { id: "ops", name: "MAP Ops", short: "MAP Ops", group: "Marketing" },
  { id: "martech", name: "TMT / MarTech", short: "MarTech", group: "Marketing" },
  { id: "leadership", name: "Marketing leadership", short: "Leadership", group: "Marketing" },
  { id: "enablement", name: "Marketing Enablement", short: "Enablement", group: "Partner" },
  { id: "sales", name: "Sales", short: "Sales", group: "Partner" },
  { id: "ia", name: "I&A", short: "I&A", group: "Partner" },
  { id: "edo", name: "EDO", short: "EDO", group: "Partner" },
  { id: "compliance", name: "Compliance & Legal", short: "Compliance", group: "Partner" },
  { id: "ai", name: "AI agents", short: "AI agents", group: "AI" },
];
export const builderTeam = (id: BuilderTeamId) =>
  BUILDER_TEAMS.find((t) => t.id === id) ?? BUILDER_TEAMS[0]!;
export const ENABLEMENT_NOTE =
  "Marketing Enablement is accountable for activation capabilities and platforms in support of end-to-end journeys, with an enablement partner aligned to each audience team. It supplies capabilities and is never accountable for a journey.";

/** Earlier team ids, mapped so journeys saved before the switch still load. */
export const LEGACY_TEAM_MAP: Record<string, BuilderTeamId> = {
  audience: "audience",
  product: "content",
  editorial: "content",
  experiential: "content",
  brand: "content",
  media: "content",
  operations: "ops",
  platforms: "martech",
  insights: "ia",
  sales: "sales",
  legal: "compliance",
};

export type Raci = "A/R" | "A" | "R" | "C" | "I";
export const RACI_LETTERS: Raci[] = ["A/R", "A", "R", "C", "I"];
export const RACI_LABEL: Record<Raci, string> = {
  "A/R": "Accountable and responsible",
  A: "Accountable",
  R: "Responsible",
  C: "Consulted",
  I: "Informed",
};
export const isAccountable = (r?: Raci | "") => r === "A" || r === "A/R";

export interface RaciRow {
  activity: string;
  stage?: StageId | "all";
  cells: Partial<Record<BuilderTeamId, Raci>>;
}
const COLS: BuilderTeamId[] = [
  "audience",
  "content",
  "ops",
  "martech",
  "leadership",
  "enablement",
  "sales",
  "ia",
  "edo",
  "compliance",
  "ai",
];
/** Row helper: letters in column order; "-" means no role. */
function row(activity: string, letters: string, stage?: StageId | "all"): RaciRow {
  const parts = letters.trim().split(/\s+/);
  if (parts.length !== COLS.length)
    throw new Error(`RACI row needs ${COLS.length} cells: ${activity}`);
  const cells: RaciRow["cells"] = {};
  parts.forEach((p, i) => {
    if (p !== "-") cells[COLS[i]!] = p as Raci;
  });
  return { activity, cells, ...(stage ? { stage } : {}) };
}

export const RACI_SETUP = {
  title: "RACI 1: set up a journey",
  lead: "Setting up a journey is a one-time effort with one accountable team at each step, mostly the audience team.",
  rows: [
    //                                                                        Aud  Cnt  Ops  TMT  Lead Enab Sal  I&A  EDO  C&L  AI
    row(
      "Set the big idea, goals and success measures",
      "A/R R    I    I    C    C    C    C    C    I    -",
    ),
    row(
      "Define the audience and entry and exit rules",
      "A/R C    I    C    I    C    C    R    C    C    R",
    ),
    row("Write the joint brief", "A/R R    R    C    I    C    C    C    I    C    R"),
    row(
      "Intake, prioritize and schedule in Workfront",
      "A   C    R    C    C    C    C    I    I    I    R",
    ),
    row("Check data readiness and consent", "A   I    I    R    I    R    I    R    R    C    -"),
    row("Set global rules in the platform", "C   C    R    R    A    R    C    C    C    C    -"),
    row(
      "Set journey rules (priority, exclusions, calendar)",
      "A/R C    R    C    I    R    I    I    I    C    -",
    ),
    row(
      "Set audience rules (suppression, cross-audience entry and exit)",
      "A/R C    C    C    I    R    C    C    C    C    -",
    ),
    row(
      "Plan and create source content (modular)",
      "C   A/R  C    I    I    I    C    I    -    C    R",
    ),
    row(
      "Create journey content and audience variants",
      "A/R C    C    I    I    I    C    I    -    C    R",
    ),
    row(
      "Review and approve content and disclosures",
      "C   C    R    I    I    I    I    I    -    A/R  R",
    ),
    row(
      "Design the journey flow and decision logic",
      "A/R C    C    R    I    C    C    C    -    C    -",
    ),
    row(
      "Build and integrate in AEP, AJO, SFMC, etc.",
      "A   I    C    R    I    R    I    C    C    I    R",
    ),
    row(
      "Test and QA (links, consent, suppression, rules)",
      "A   I    C    R    I    C    I    I    -    C    R",
    ),
    row(
      "Agree lead alignment with Sales and the SLA",
      "A/R I    I    C    I    I    R    C    -    I    -",
    ),
    row("Define KPIs", "A/R C    C    C    I    C    C    R    C    I    -"),
    row(
      "Build the scorecard and its data feed",
      "C   I    I    R    I    R    I    A/R  C    I    -",
    ),
    row(
      "Register and approve AI agents for this journey",
      "R   I    C    R    A    C    I    C    C    C    -",
    ),
    row("Approve go-live", "A/R C    R    R    I    C    I    I    I    C    -"),
  ],
};

export const RACI_RUN = {
  title: "RACI 2: run and refine",
  lead: "Running a journey is continuous monitoring and tuning, accountable to the audience team.",
  rows: [
    row("Watch data quality and consent", "I   I    I    R    I    C    I    R    A/R  I    R", 1),
    row("Watch delivery health", "I   I    R    R    I    A/R  I    I    I    I    R", 1),
    row(
      "Monitor journey health, daily and weekly",
      "A/R I    C    R    I    C    I    C    I    I    R",
      1,
    ),
    row(
      "Apply rules on every send: cap, priority, suppression",
      "A   I    R    R    I    R    I    I    I    I    R",
      2,
    ),
    row(
      "Tune the dials: entry and exit, cadence, timing",
      "A/R C    C    R    I    C    C    C    I    C    R",
      2,
    ),
    row(
      "Refresh or swap content and test variants",
      "A   R    C    R    I    I    C    C    -    C    R",
      3,
    ),
    row(
      "Review changed content and disclosures",
      "C   C    R    I    I    I    I    I    -    A/R  R",
      3,
    ),
    row(
      "Follow up leads sent to Sales and return won and lost results",
      "C   I    I    I    I    I    A/R  C    -    I    R",
      4,
    ),
    row(
      "Read the scorecard and learn, monthly",
      "A/R C    C    I    I    I    C    R    I    I    R",
      5,
    ),
    row(
      "Reuse and evolve a journey for a new audience",
      "A/R C    C    R    I    C    C    C    C    C    R",
      5,
    ),
    row(
      "Scale, merge or retire a journey",
      "A   C    C    I    C    C    C    C    I    I    R",
      5,
    ),
    row(
      "Review AI agent performance and autonomy",
      "R   I    C    R    A    R    I    C    C    C    -",
      5,
    ),
    row(
      "Settle disputes and exceptions; add a rule if needed",
      "R   C    R    I    A    C    C    I    I    C    -",
      "all",
    ),
  ],
};
export const RACI_STATUS = "Draft for reference. Column values are proposed, to validate with CG.";

/** The team marked accountable on a row (A or A/R). */
export const accountableOf = (r: RaciRow) =>
  BUILDER_TEAMS.filter((t) => isAccountable(r.cells[t.id]));
export const responsibleOf = (r: RaciRow) =>
  BUILDER_TEAMS.filter((t) => r.cells[t.id] === "R" || r.cells[t.id] === "A/R");

/** The journey's set-up RACI: the proposed letters with the room's changes applied. */
export interface EffectiveRow extends RaciRow {
  changed: BuilderTeamId[];
  proposed: RaciRow["cells"];
  accountableCount: number;
}
export function setupRaciFor(j: {
  setupRaci?: Record<number, Partial<Record<BuilderTeamId, Raci | "">>> | undefined;
}): EffectiveRow[] {
  return RACI_SETUP.rows.map((r, i) => {
    const over = j.setupRaci?.[i] ?? {};
    const cells: RaciRow["cells"] = { ...r.cells };
    const changed: BuilderTeamId[] = [];
    for (const [k, v] of Object.entries(over) as [BuilderTeamId, Raci | ""][]) {
      if ((r.cells[k] ?? "") === v) continue;
      changed.push(k);
      if (v) cells[k] = v;
      else delete cells[k];
    }
    const accountableCount = BUILDER_TEAMS.filter((t) => isAccountable(cells[t.id])).length;
    return { ...r, cells, changed, proposed: r.cells, accountableCount };
  });
}
export const RACI_CYCLE: (Raci | "")[] = ["A/R", "A", "R", "C", "I", ""];
export const RACI_STYLE: Record<Raci, { bg: string; fg: string }> = {
  "A/R": { bg: "#0b2545", fg: "#ffffff" },
  A: { bg: "#0a4f8c", fg: "#ffffff" },
  R: { bg: "#6fc7dc", fg: "#0b2545" },
  C: { bg: "#e3e6ea", fg: "#0b2545" },
  I: { bg: "#ffffff", fg: "#0b2545" },
};
