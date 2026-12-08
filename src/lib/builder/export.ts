// Export a journey as a Markdown brief and requirements file, ready to load elsewhere
// (for example, handed to an agent in Adobe). CSV/Word for Workfront can follow.
import { saveFile } from "./save-file";
import {
  BUILDER_TEAMS,
  ENABLEMENT_NOTE,
  RACI_RUN,
  RACI_SETUP,
  RACI_STATUS,
  builderTeam,
  setupRaciFor,
} from "./raci";
import {
  BRIEF_SECTIONS,
  JOURNEY_TYPES,
  STAGES,
  STEP_MODES,
  STEP_QUESTIONS,
  sectionApplies,
  type Journey,
} from "./model";

const line = (s: string | undefined) => (s && s.trim() ? s.trim() : "_Not yet written._");
const list = (xs: string[]) => (xs.length ? xs.map((x) => `- ${x}`).join("\n") : "_None yet._");
const cell = (s: string) => s.replaceAll("|", "\\|").replaceAll("\n", " ");

export function journeyToMarkdown(j: Journey): string {
  const type = JOURNEY_TYPES[j.type];
  const stepTitle = (id: string) =>
    id === "exit" ? "Exit" : (j.steps.find((s) => s.id === id)?.title ?? "Not linked");
  const out: string[] = [
    `# ${j.title}`,
    "",
    `**Journey type:** ${type.label} (${type.mode})  `,
    `**Audience:** ${j.audience || "Not yet set"}  `,
    `**Intended outcome:** ${j.outcome || "Not yet set"}`,
    "",
    "> Illustrative workshop output for discussion. Not an approved CG journey, process or live integration.",
    "",
  ];
  if (j.tests.length) out.push("## What this journey tests", "", list(j.tests), "");
  if (j.audienceContext.length) out.push("## Audience context", "", list(j.audienceContext), "");

  out.push("## Brief", "", `_${type.briefApproach}_`, "");
  for (const s of BRIEF_SECTIONS) {
    out.push(`### ${s.label} (${s.weight[j.type]})`, "");
    out.push(sectionApplies(s, j.type) ? line(j.brief[s.id]) : `_${s.weight[j.type]}._`, "");
  }

  out.push("## Steps and decisions", "");
  for (const st of STAGES) {
    const steps = j.steps.filter((s) => s.stage === st.id);
    if (!steps.length) continue;
    out.push(`### Stage ${st.id}. ${st.name}: ${st.purpose}`, "");
    for (const s of steps) {
      out.push(
        `#### ${s.kind === "decision" ? "Decision" : "Step"}: ${s.title} · ${STEP_MODES[s.mode].label}`,
        "",
      );
      if (s.description) out.push(s.description, "");
      if (s.branches?.length)
        out.push("Paths:", "", ...s.branches.map((b) => `- ${b.label} → ${stepTitle(b.to)}`), "");
      if (s.roles.length) {
        out.push(
          "| Team | RACI | Does | Tool |",
          "| --- | --- | --- | --- |",
          ...s.roles.map(
            (r) =>
              `| ${cell(builderTeam(r.team).name)} | ${r.raci ?? ""} | ${cell(r.does)} | ${cell(r.tool)} |`,
          ),
          "",
        );
      }
      const answered = STEP_QUESTIONS.filter((q) => s.answers[q.id]?.trim());
      if (answered.length)
        out.push(
          "Workshop input:",
          "",
          ...answered.map((q) => `- **${q.label}** ${s.answers[q.id]!.trim()}`),
          "",
        );
      if (s.alignment?.trim()) out.push(`Alignment: ${s.alignment.trim()}`, "");
    }
  }

  out.push(
    "## Logic and rules",
    "",
    "### Entry rules",
    "",
    list(j.rules.entry),
    "",
    "### Exit rules",
    "",
    list(j.rules.exit),
    "",
    "### Business rules",
    "",
    list(j.rules.business),
    "",
  );

  if (j.whatIfs.length) {
    out.push("## What if", "");
    for (const w of j.whatIfs)
      out.push(
        `### ${w.title}`,
        "",
        w.description,
        "",
        `_${w.prompt}_`,
        "",
        `Response: ${line(w.response)}`,
        "",
      );
  }
  if (j.kpis.length)
    out.push(
      "## Sample KPIs",
      "",
      ...j.kpis.map(
        (k) => `- ${k.name}${k.target ? `: ${k.target}` : ""}${k.source ? ` (${k.source})` : ""}`,
      ),
      "",
    );
  if (j.discussion.length) out.push("## Discussion questions", "", list(j.discussion), "");
  const setup = setupRaciFor(j);
  const cols = BUILDER_TEAMS.map((t) => t.short).join(" | ");
  const dashes = BUILDER_TEAMS.map(() => "---").join(" | ");
  out.push(
    `## Who sets it up: ${RACI_SETUP.title}`,
    "",
    RACI_SETUP.lead,
    "",
    `| Activity | ${cols} |`,
    `| --- | ${dashes} |`,
    ...setup.map(
      (r, i) =>
        `| ${i + 1}. ${cell(r.activity)} | ${BUILDER_TEAMS.map((t) => `${r.cells[t.id] ?? ""}${r.changed.includes(t.id) ? "*" : ""}`).join(" | ")} |`,
    ),
    "",
    setup.some((r) => r.changed.length)
      ? "\\* Changed in the workshop from the proposed RACI."
      : "No changes from the proposed RACI.",
    "",
    `## Who runs it: ${RACI_RUN.title}`,
    "",
    RACI_RUN.lead,
    "",
    `| Activity | Stage | ${cols} |`,
    `| --- | --- | ${dashes} |`,
    ...RACI_RUN.rows.map(
      (r, i) =>
        `| ${i + 1}. ${cell(r.activity)} | ${r.stage === "all" ? "All" : (r.stage ?? "")} | ${BUILDER_TEAMS.map((t) => r.cells[t.id] ?? "").join(" | ")} |`,
    ),
    "",
    `_A/R accountable and responsible · A accountable · R responsible · C consulted · I informed · blank no role. ${ENABLEMENT_NOTE} ${RACI_STATUS}_`,
    "",
  );
  out.push(
    `_Exported ${new Date().toISOString().slice(0, 10)} from the MAP Journey Simulator._`,
    "",
  );
  return out.join("\n");
}

export const exportFileName = (j: Journey) =>
  `${
    j.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "journey"
  }-brief.md`;

export function downloadMarkdown(j: Journey) {
  return saveFile(exportFileName(j), new Blob([journeyToMarkdown(j)], { type: "text/markdown" }));
}
