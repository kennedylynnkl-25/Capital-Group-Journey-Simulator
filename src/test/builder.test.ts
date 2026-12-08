import { beforeEach, describe, expect, it } from "vitest";
import { TEAMS } from "@/lib/map/data";
import { BUILDER_TEAMS } from "@/lib/builder/raci";
import {
  BANNED_WORDS,
  BRIEF_SECTIONS,
  STAGES,
  STAGES_CONTEXT,
  blankJourney,
  blankStep,
  sectionApplies,
} from "@/lib/builder/model";
import { TEMPLATES } from "@/lib/builder/templates";
import { journeyToMarkdown, exportFileName } from "@/lib/builder/export";
import { listJourneys, loadJourney, resetJourney, saveJourney } from "@/lib/builder/store";

describe("journey templates", () => {
  it("has the three workshop journeys on the five stages", () => {
    expect(TEMPLATES.map((t) => t.id)).toEqual([
      "tpl-unknown-to-known",
      "tpl-global-investment-summit",
      "tpl-sales-led-advisor",
    ]);
    expect(STAGES.map((s) => s.id)).toEqual([1, 2, 3, 4, 5]);
    for (const t of TEMPLATES)
      expect(new Set(t.steps.map((s) => s.stage)).size).toBeGreaterThanOrEqual(4);
  });
  it("uses known teams and links every decision path to a real step", () => {
    const teams = new Set<string>(BUILDER_TEAMS.map((t) => t.id));
    for (const t of TEMPLATES) {
      const ids = new Set(t.steps.map((s) => s.id));
      for (const s of t.steps) {
        for (const r of s.roles) expect(teams.has(r.team)).toBe(true);
        for (const b of s.branches ?? []) expect(b.to === "exit" || ids.has(b.to)).toBe(true);
        expect(s.kind === "decision").toBe(!!s.branches);
      }
    }
  });
  it("keeps banned words out of builder copy", () => {
    const text = JSON.stringify([TEMPLATES, STAGES, STAGES_CONTEXT, BRIEF_SECTIONS]);
    for (const w of BANNED_WORDS) expect(text).not.toMatch(w);
    expect(TEAMS.find((t) => t.id === "operations")?.name).toBe("MAP Ops");
  });
});

describe("brief weights", () => {
  it("hides sections an update inherits", () => {
    const rules = BRIEF_SECTIONS.find((s) => s.id === "rulesDataConsent")!;
    expect(sectionApplies(rules, "nurture")).toBe(true);
    expect(sectionApplies(rules, "update")).toBe(false);
  });
});

describe("saving", () => {
  beforeEach(() => localStorage.clear());
  it("saves an edited template as the user's copy and resets it", () => {
    const tpl = loadJourney("tpl-sales-led-advisor")!;
    saveJourney({ ...tpl, steps: [...tpl.steps, blankStep(5)] });
    expect(loadJourney(tpl.id)!.steps.length).toBe(tpl.steps.length + 1);
    expect(listJourneys().find((x) => x.journey.id === tpl.id)?.saved).toBe(true);
    resetJourney(tpl.id);
    expect(loadJourney(tpl.id)!.steps.length).toBe(tpl.steps.length);
  });
  it("lists the user's own journeys after the templates", () => {
    const own = saveJourney({ ...blankJourney("transactional"), title: "My journey" });
    const list = listJourneys();
    expect(list.at(-1)?.journey.id).toBe(own.id);
    expect(list.length).toBe(TEMPLATES.length + 1);
  });
});

describe("markdown export", () => {
  it("includes brief, stages, roles, rules, what-if and workshop answers", () => {
    const j = structuredClone(TEMPLATES[0]!);
    j.steps[0]!.answers.breaks = "Paid social lists are built by hand";
    const md = journeyToMarkdown(j);
    for (const s of [
      "# Unknown to known",
      "## Brief",
      "### Stage 1. Identify and segment",
      "| Team | RACI | Does | Tool |",
      "RACI 1: set up a journey",
      "### Entry rules",
      "## What if",
      "Paid social lists are built by hand",
      "## Sample KPIs",
    ])
      expect(md).toContain(s);
    expect(md).toContain("Registers → Becomes known");
    expect(exportFileName(j)).toBe("unknown-to-known-ci-pro-registration-brief.md");
  });
});

describe("flow and screen copy", () => {
  it("routes parallel paths back together and loops decisions", async () => {
    const { flowEdges } = await import("@/lib/builder/model");
    const summit = TEMPLATES[1]!;
    const e = flowEdges(summit.steps);
    expect(e).toContainEqual({ from: "g6", to: "g8" });
    expect(e).toContainEqual({ from: "g7", to: "g8" });
    expect(e.filter((x) => x.from === "g5").map((x) => x.label)).toEqual(["Attended", "Missed"]);
  });
  it("keeps banned words out of the new screens", async () => {
    const fs = await import("node:fs");
    const files = [
      "src/routes/index.tsx",
      "src/routes/journey.$id.tsx",
      "src/routes/new.tsx",
      "src/routes/workbench.tsx",
      "src/components/builder/JourneyFlow.tsx",
      "src/components/builder/fields.tsx",
      "src/lib/builder/export.ts",
    ];
    for (const f of files) {
      const text = fs.readFileSync(f, "utf8");
      for (const w of BANNED_WORDS) expect(text, `${f} contains ${w}`).not.toMatch(w);
    }
  });
});

describe("RACI", () => {
  it("has exactly one accountable team on every proposed row", async () => {
    const { RACI_SETUP, RACI_RUN, accountableOf } = await import("@/lib/builder/raci");
    expect(RACI_SETUP.rows).toHaveLength(19);
    expect(RACI_RUN.rows).toHaveLength(13);
    for (const r of [...RACI_SETUP.rows, ...RACI_RUN.rows])
      expect(accountableOf(r).length, r.activity).toBe(1);
  });
  it("gives every template step one accountable team", () => {
    for (const t of TEMPLATES)
      for (const s of t.steps)
        expect(s.roles.filter((r) => r.raci === "A/R" || r.raci === "A").length, s.title).toBe(1);
  });
  it("tracks the room's changes against the proposal", async () => {
    const { setupRaciFor } = await import("@/lib/builder/raci");
    const rows = setupRaciFor({
      setupRaci: { 0: { content: "A", ai: "" }, 1: { audience: "A/R" } },
    });
    expect(rows[0]!.changed).toEqual(["content"]);
    expect(rows[0]!.accountableCount).toBe(2);
    expect(rows[1]!.changed).toEqual([]);
  });
  it("moves journeys saved with the old team list onto the RACI teams", async () => {
    const { migrateJourney } = await import("@/lib/builder/store");
    const old = structuredClone(TEMPLATES[0]!);
    (old.steps[0]!.roles[0] as { team: string }).team = "legal";
    (old.steps[0]!.roles[1] as { team: string }).team = "platforms";
    const m = migrateJourney(old);
    expect(m.steps[0]!.roles.map((r) => r.team).slice(0, 2)).toEqual(["compliance", "martech"]);
  });
  it("keeps banned words out of the RACI and its screens", async () => {
    const fs = await import("node:fs");
    const { RACI_SETUP, RACI_RUN, ENABLEMENT_NOTE } = await import("@/lib/builder/raci");
    const text =
      JSON.stringify([RACI_SETUP, RACI_RUN, ENABLEMENT_NOTE]) +
      ["src/components/builder/RaciSection.tsx", "src/lib/builder/docx-export.ts"]
        .map((f) => fs.readFileSync(f, "utf8"))
        .join("");
    for (const w of BANNED_WORDS) expect(text).not.toMatch(w);
  });
});

describe("Word export", () => {
  it("builds a .docx with the brief, roles and both RACIs", async () => {
    const { Packer } = await import("docx");
    const { unzipSync, strFromU8 } = await import("fflate");
    const { buildJourneyDocx, docxFileName } = await import("@/lib/builder/docx-export");
    const j = structuredClone(TEMPLATES[1]!);
    j.setupRaci = { 3: { ops: "A/R" } };
    j.steps[0]!.answers.breaks = "Invite lists live in spreadsheets";
    const buf = await Packer.toBuffer(buildJourneyDocx(j));
    if (process.env["DOCX_OUT"])
      (await import("node:fs")).writeFileSync(process.env["DOCX_OUT"], buf);
    const xml = strFromU8(unzipSync(new Uint8Array(buf))["word/document.xml"]!);
    for (const s of [
      "Institutional: Global Investment Summit",
      "Compliance and Legal sign-offs",
      "RACI 1: set up a journey",
      "RACI 2: run and refine",
      "Invite lists live in spreadsheets",
      "A/R*",
    ])
      expect(xml).toContain(s);
    expect(docxFileName(j)).toBe("institutional-global-investment-summit-brief.docx");
  });
});
