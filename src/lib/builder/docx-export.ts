// Word (.docx) brief for people to read, comment on and attach in Workfront.
// Loaded only when someone clicks "Download Word brief", so the docx library stays out of the main bundle.
import { saveFile } from "./save-file";
import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  HeadingLevel,
  LevelFormat,
  PageNumber,
  PageOrientation,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import {
  BRIEF_SECTIONS,
  JOURNEY_TYPES,
  STAGES,
  STEP_MODES,
  STEP_QUESTIONS,
  sectionApplies,
  type Journey,
} from "./model";
import {
  BUILDER_TEAMS,
  ENABLEMENT_NOTE,
  RACI_LABEL,
  RACI_LETTERS,
  RACI_RUN,
  RACI_SETUP,
  RACI_STATUS,
  RACI_STYLE,
  builderTeam,
  setupRaciFor,
  type Raci,
} from "./raci";
import { exportFileName } from "./export";

const NAVY = "0B2545";
const FONT = "Arial";
const PORTRAIT_W = 9360; // US Letter, 1" margins
const LANDSCAPE_W = 13680; // US Letter landscape, 0.75" margins
const border = { style: BorderStyle.SINGLE, size: 4, color: "C8CED6" };
const borders = { top: border, bottom: border, left: border, right: border };

const p = (
  text: string,
  opts: { italic?: boolean; bold?: boolean; color?: string; size?: number } = {},
) => new Paragraph({ spacing: { after: 100 }, children: [new TextRun({ text, ...opts })] });
const labeled = (label: string, text: string) =>
  new Paragraph({
    spacing: { after: 80 },
    children: [new TextRun({ text: `${label} `, bold: true }), new TextRun(text)],
  });
const h = (text: string, level: (typeof HeadingLevel)[keyof typeof HeadingLevel]) =>
  new Paragraph({ heading: level, children: [new TextRun(text)] });
const bullets = (items: string[]) =>
  items
    .filter((x) => x.trim())
    .map(
      (x) =>
        new Paragraph({
          numbering: { reference: "bullets", level: 0 },
          spacing: { after: 60 },
          children: [new TextRun(x.trim())],
        }),
    );
const none = (what: string) => p(`No ${what} yet.`, { italic: true, color: "5B6B82" });

function cell(
  text: string,
  width: number,
  o: {
    head?: boolean;
    fill?: string;
    color?: string;
    center?: boolean;
    bold?: boolean;
    size?: number;
    tight?: boolean;
  } = {},
) {
  return new TableCell({
    borders,
    width: { size: width, type: WidthType.DXA },
    margins: o.tight
      ? { top: 20, bottom: 20, left: 60, right: 60 }
      : { top: 60, bottom: 60, left: 100, right: 100 },
    ...(o.head || o.fill
      ? { shading: { fill: o.head ? NAVY : o.fill!, type: ShadingType.CLEAR, color: "auto" } }
      : {}),
    children: [
      new Paragraph({
        alignment: o.center ? AlignmentType.CENTER : AlignmentType.LEFT,
        children: [
          new TextRun({
            text,
            bold: !!(o.head || o.bold),
            ...(o.head ? { color: "FFFFFF" } : o.color ? { color: o.color } : {}),
            size: o.size ?? 18,
          }),
        ],
      }),
    ],
  });
}
function table(widths: number[], header: string[], rows: string[][]) {
  return new Table({
    width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      new TableRow({
        tableHeader: true,
        children: header.map((t, i) => cell(t, widths[i]!, { head: true })),
      }),
      ...rows.map((r) => new TableRow({ children: r.map((t, i) => cell(t, widths[i]!)) })),
    ],
  });
}
function raciCell(v: Raci | undefined, width: number, changed = false) {
  const st = v ? RACI_STYLE[v] : undefined;
  return cell(v ? `${v}${changed ? "*" : ""}` : changed ? "–*" : "", width, {
    center: true,
    bold: true,
    size: 16,
    tight: true,
    ...(st ? { fill: st.bg.slice(1).toUpperCase(), color: st.fg.slice(1).toUpperCase() } : {}),
  });
}
function raciTable(
  first: { label: string; width: number }[],
  rows: { lead: string[]; cells: Partial<Record<string, Raci>>; changed?: string[] }[],
) {
  const teamW = Math.floor(
    (LANDSCAPE_W - first.reduce((a, b) => a + b.width, 0)) / BUILDER_TEAMS.length,
  );
  const widths = [...first.map((f) => f.width), ...BUILDER_TEAMS.map(() => teamW)];
  widths[0]! += LANDSCAPE_W - widths.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: LANDSCAPE_W, type: WidthType.DXA },
    columnWidths: widths,
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          ...first.map((f, i) => cell(f.label, widths[i]!, { head: true, size: 16, tight: true })),
          ...BUILDER_TEAMS.map((t, i) =>
            cell(t.short, widths[first.length + i]!, {
              head: true,
              center: true,
              size: 14,
              tight: true,
            }),
          ),
        ],
      }),
      ...rows.map(
        (r) =>
          new TableRow({
            children: [
              ...r.lead.map((t, i) =>
                cell(t, widths[i]!, { size: 16, center: i > 0, tight: true }),
              ),
              ...BUILDER_TEAMS.map((t, i) =>
                raciCell(r.cells[t.id], widths[first.length + i]!, r.changed?.includes(t.id)),
              ),
            ],
          }),
      ),
    ],
  });
}

export function buildJourneyDocx(j: Journey): Document {
  const type = JOURNEY_TYPES[j.type];
  const title = (id: string) =>
    id === "exit" ? "Exit" : (j.steps.find((s) => s.id === id)?.title ?? "Not linked");
  const body: (Paragraph | Table)[] = [
    new Paragraph({
      heading: HeadingLevel.TITLE,
      children: [new TextRun(j.title || "Untitled journey")],
    }),
    labeled("Journey type:", `${type.label} (${type.mode})`),
    labeled("Audience:", j.audience || "Not yet set"),
    labeled("Intended outcome:", j.outcome || "Not yet set"),
    p(
      "Illustrative workshop output for discussion. Not an approved CG journey, process or live integration.",
      { italic: true, color: "5B6B82" },
    ),
  ];
  if (j.tests.length)
    body.push(h("What this journey tests", HeadingLevel.HEADING_1), ...bullets(j.tests));
  if (j.audienceContext.length)
    body.push(h("Meet the audience", HeadingLevel.HEADING_1), ...bullets(j.audienceContext));

  body.push(h("Brief", HeadingLevel.HEADING_1), p(type.briefApproach, { italic: true }));
  for (const s of BRIEF_SECTIONS) {
    body.push(h(`${s.label} (${s.weight[j.type]})`, HeadingLevel.HEADING_2));
    const text = j.brief[s.id]?.trim();
    body.push(
      sectionApplies(s, j.type)
        ? text
          ? p(text)
          : none("content")
        : p(`${s.weight[j.type]}.`, { italic: true, color: "5B6B82" }),
    );
  }

  body.push(h("Steps and decisions", HeadingLevel.HEADING_1));
  if (!j.steps.length) body.push(none("steps"));
  for (const st of STAGES) {
    const steps = j.steps.filter((s) => s.stage === st.id);
    if (!steps.length) continue;
    body.push(h(`Stage ${st.id}. ${st.name}: ${st.purpose}`, HeadingLevel.HEADING_2));
    for (const s of steps) {
      body.push(
        h(
          `${s.kind === "decision" ? "Decision" : "Step"}: ${s.title} · ${STEP_MODES[s.mode].label}`,
          HeadingLevel.HEADING_3,
        ),
      );
      if (s.description.trim()) body.push(p(s.description.trim()));
      if (s.branches?.length)
        body.push(
          labeled("Paths:", s.branches.map((b) => `${b.label} → ${title(b.to)}`).join("; ")),
        );
      if (s.roles.length) {
        body.push(
          table(
            [2100, 800, 4760, 1700],
            ["Team", "RACI", "Does", "Tool"],
            s.roles.map((r) => [builderTeam(r.team).name, r.raci ?? "", r.does, r.tool]),
          ),
        );
        body.push(new Paragraph({ spacing: { after: 60 }, children: [] }));
      }
      for (const q of STEP_QUESTIONS) {
        const a = s.answers[q.id]?.trim();
        if (a) body.push(labeled(q.label, a));
      }
      if (s.alignment?.trim()) body.push(labeled("Alignment:", s.alignment.trim()));
    }
  }

  body.push(h("Logic and rules", HeadingLevel.HEADING_1));
  for (const [label, items] of [
    ["Entry rules", j.rules.entry],
    ["Exit rules", j.rules.exit],
    ["Business rules", j.rules.business],
  ] as const) {
    body.push(
      h(label, HeadingLevel.HEADING_2),
      ...(items.length ? bullets(items) : [none("rules")]),
    );
  }
  if (j.whatIfs.length) {
    body.push(h("What if", HeadingLevel.HEADING_1));
    for (const w of j.whatIfs) {
      body.push(h(w.title || "Scenario", HeadingLevel.HEADING_2));
      if (w.description) body.push(p(w.description));
      if (w.prompt) body.push(p(w.prompt, { italic: true }));
      body.push(labeled("How the room resolved it:", w.response?.trim() || "Not yet discussed."));
    }
  }
  if (j.kpis.length)
    body.push(
      h("Sample KPIs", HeadingLevel.HEADING_1),
      table(
        [4680, 2340, 2340],
        ["KPI", "Target", "Source"],
        j.kpis.map((k) => [k.name, k.target ?? "", k.source ?? ""]),
      ),
    );
  if (j.discussion.length)
    body.push(h("Discussion questions", HeadingLevel.HEADING_1), ...bullets(j.discussion));

  const setup = setupRaciFor(j);
  const anyChanged = setup.some((r) => r.changed.length);
  const legend = p(
    RACI_LETTERS.map((l) => `${l} ${RACI_LABEL[l].toLowerCase()}`).join(" · ") + " · blank no role",
    { size: 16, color: "5B6B82" },
  );
  const raci: (Paragraph | Table)[] = [
    h(`Who sets it up: ${RACI_SETUP.title}`, HeadingLevel.HEADING_1),
    p(RACI_SETUP.lead),
    legend,
    raciTable(
      [{ label: "Activity", width: 3400 }],
      setup.map((r, i) => ({
        lead: [`${i + 1}. ${r.activity}`],
        cells: r.cells,
        changed: r.changed,
      })),
    ),
    p(
      anyChanged
        ? "* Changed in the workshop from the proposed RACI."
        : "No changes from the proposed RACI.",
      { size: 16, italic: true },
    ),
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      pageBreakBefore: true,
      children: [new TextRun(`Who runs it: ${RACI_RUN.title}`)],
    }),
    p(RACI_RUN.lead),
    legend,
    raciTable(
      [
        { label: "Activity", width: 3000 },
        { label: "Stage", width: 600 },
      ],
      RACI_RUN.rows.map((r, i) => ({
        lead: [`${i + 1}. ${r.activity}`, r.stage === "all" ? "All" : String(r.stage ?? "")],
        cells: r.cells,
      })),
    ),
    p(`${ENABLEMENT_NOTE} ${RACI_STATUS}`, { size: 16, color: "5B6B82" }),
  ];

  const footer = new Footer({
    children: [
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({
            text: `${j.title} · MAP Journey Simulator · Page `,
            size: 16,
            color: "5B6B82",
          }),
          new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "5B6B82" }),
        ],
      }),
    ],
  });
  const heading = (size: number, before: number) => ({
    run: { font: FONT, size, bold: true, color: NAVY },
    paragraph: { spacing: { before, after: 120 }, keepNext: true },
  });

  return new Document({
    creator: "MAP Journey Simulator",
    title: j.title,
    styles: {
      default: { document: { run: { font: FONT, size: 21 } } },
      paragraphStyles: [
        {
          id: "Title",
          name: "Title",
          basedOn: "Normal",
          next: "Normal",
          run: { font: FONT, size: 44, bold: true, color: NAVY },
          paragraph: { spacing: { before: 0, after: 200 } },
        },
        {
          id: "Heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          ...heading(30, 320),
          paragraph: { ...heading(30, 320).paragraph, outlineLevel: 0 },
        },
        {
          id: "Heading2",
          name: "Heading 2",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          ...heading(24, 220),
          paragraph: { ...heading(24, 220).paragraph, outlineLevel: 1 },
        },
        {
          id: "Heading3",
          name: "Heading 3",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          ...heading(21, 180),
          paragraph: { ...heading(21, 180).paragraph, outlineLevel: 2 },
        },
      ],
    },
    numbering: {
      config: [
        {
          reference: "bullets",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "•",
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 540, hanging: 270 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840 },
            margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
          },
        },
        footers: { default: footer },
        children: body,
      },
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840, orientation: PageOrientation.LANDSCAPE },
            margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 },
          },
        },
        footers: { default: footer },
        children: raci,
      },
    ],
  });
}

export const docxFileName = (j: Journey) => exportFileName(j).replace(/\.md$/, ".docx");

export async function downloadDocx(j: Journey) {
  await saveFile(docxFileName(j), await Packer.toBlob(buildJourneyDocx(j)));
}
