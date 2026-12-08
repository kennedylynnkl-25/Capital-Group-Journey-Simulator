import { useState, type ReactNode } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Copy,
  Diamond,
  Download,
  FileText,
  Gauge,
  Plus,
  RotateCcw,
  Square,
  X,
} from "lucide-react";
import {
  BUILDER_TEAMS,
  RACI_LETTERS,
  isAccountable,
  type BuilderTeamId,
  type Raci,
} from "@/lib/builder/raci";
import { RaciSection } from "@/components/builder/RaciSection";
import {
  BRIEF_AI_NOTE,
  BRIEF_SECTIONS,
  JOURNEY_TYPES,
  NO_BRIEF_NOTE,
  PHASES,
  STAGES,
  STAGES_STATUS,
  STAGE_COLORS,
  STEP_MODES,
  STEP_QUESTIONS,
  TOOL_SUGGESTIONS,
  blankStep,
  orderedSteps,
  sectionApplies,
  type Journey,
  type JourneyStep,
  type JourneyType,
  type PhaseId,
  type StageId,
} from "@/lib/builder/model";
import { useJourney, deleteJourney } from "@/lib/builder/store";
import { downloadMarkdown, journeyToMarkdown } from "@/lib/builder/export";
import {
  Field,
  ListEditor,
  Pill,
  RemoveButton,
  TextArea,
  TextInput,
  Dropdown,
  inputCls,
} from "@/components/builder/fields";
import { JourneyFlow } from "@/components/builder/JourneyFlow";
import { Wordmark } from "@/components/map/Wordmark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PHASE_IDS = PHASES.map((p) => p.id) as readonly string[];

export const Route = createFileRoute("/journey/$id")({
  validateSearch: (s: Record<string, unknown>): { section?: PhaseId | undefined } => ({
    section:
      typeof s["section"] === "string" && PHASE_IDS.includes(s["section"])
        ? (s["section"] as PhaseId)
        : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Journey builder — MAP Journey Simulator" },
      {
        name: "description",
        content: "Design a journey: brief, steps and decisions, flow, rules, roles and export.",
      },
      { property: "og:title", content: "Journey builder — MAP Journey Simulator" },
      {
        property: "og:description",
        content: "Design a journey: brief, steps and decisions, flow, rules, roles and export.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BuilderPage,
});

type Update = (fn: (j: Journey) => Journey) => void;

function BuilderPage() {
  const { id } = Route.useParams();
  const { section = "audience" } = Route.useSearch();
  const { journey, loaded, update, reset } = useJourney(id);
  const navigate = useNavigate();

  if (!journey) {
    return (
      <Shell>
        <p className="mt-10 text-sm text-muted-foreground">
          {loaded
            ? "This journey isn't saved in this browser. Journeys you create are kept on the device where you made them."
            : "Loading journey…"}
        </p>
        {loaded && (
          <Button asChild className="mt-4">
            <Link to="/">Back to journeys</Link>
          </Button>
        )}
      </Shell>
    );
  }
  const isTemplate = !!journey.templateId;

  return (
    <Shell>
      <div className="mt-4 flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="eyebrow text-sky">
            {isTemplate ? "Worked example" : "Your journey"} · {JOURNEY_TYPES[journey.type].label} (
            {JOURNEY_TYPES[journey.type].mode})
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-primary sm:text-3xl">
            {journey.title || "Untitled journey"}
          </h1>
          {journey.outcome && (
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{journey.outcome}</p>
          )}
        </div>
        <p className="text-xs text-muted-foreground">Changes save in this browser as you type.</p>
      </div>

      <ol className="mt-5 space-y-3">
        {PHASES.map((p, i) => {
          const open = p.id === section;
          return (
            <li
              key={p.id}
              id={`section-${p.id}`}
              className={cn(
                "scroll-mt-20 rounded-xl border bg-card",
                open ? "border-primary/40 shadow-card" : "",
              )}
            >
              <Link
                to="/journey/$id"
                params={{ id }}
                search={{ section: p.id }}
                hash={`section-${p.id}`}
                aria-expanded={open}
                className="flex items-center gap-3 px-4 py-3 text-left"
              >
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                    open
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground",
                  )}
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-primary">{p.label}</span>
                  {!open && (
                    <span className="block truncate text-xs text-muted-foreground">{p.hint}</span>
                  )}
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 shrink-0 text-muted-foreground transition-transform",
                    open && "rotate-180",
                  )}
                />
              </Link>
              {open && (
                <div className="border-t px-4 pb-4 pt-3">
                  <p className="mb-4 text-sm text-muted-foreground">{p.hint}</p>
                  {p.id === "audience" && <AudienceSection j={journey} update={update} />}
                  {p.id === "brief" && <BriefSection j={journey} update={update} />}
                  {p.id === "steps" && <StepsSection j={journey} update={update} />}
                  {p.id === "flow" && <JourneyFlow journey={journey} />}
                  {p.id === "logic" && <LogicSection j={journey} update={update} />}
                  {p.id === "roles" && <RolesSection j={journey} update={update} />}
                  {p.id === "raci" && <RaciSection j={journey} update={update} />}
                  {p.id === "wrap" && (
                    <WrapSection
                      j={journey}
                      update={update}
                      onReset={isTemplate ? reset : undefined}
                      onRemove={
                        isTemplate
                          ? undefined
                          : () => {
                              deleteJourney(journey.id);
                              void navigate({ to: "/" });
                            }
                      }
                    />
                  )}
                  <nav
                    className="mt-6 flex items-center justify-between border-t pt-3"
                    aria-label="Section navigation"
                  >
                    {i > 0 ? (
                      <Button asChild variant="outline" size="sm">
                        <Link
                          to="/journey/$id"
                          params={{ id }}
                          search={{ section: PHASES[i - 1]!.id }}
                          hash={`section-${PHASES[i - 1]!.id}`}
                        >
                          <ArrowLeft className="size-4" />
                          {PHASES[i - 1]!.label}
                        </Link>
                      </Button>
                    ) : (
                      <span />
                    )}
                    {i < PHASES.length - 1 ? (
                      <Button asChild size="sm">
                        <Link
                          to="/journey/$id"
                          params={{ id }}
                          search={{ section: PHASES[i + 1]!.id }}
                          hash={`section-${PHASES[i + 1]!.id}`}
                        >
                          {PHASES[i + 1]!.label}
                          <ArrowRight className="size-4" />
                        </Link>
                      </Button>
                    ) : (
                      <Button asChild size="sm">
                        <Link to="/workbench">
                          Open the marketing workbench
                          <ArrowRight className="size-4" />
                        </Link>
                      </Button>
                    )}
                  </nav>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </Shell>
  );
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background pb-16">
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-6">
          <Link to="/">
            <Wordmark />
          </Link>
          <nav className="ml-auto flex gap-1 text-sm">
            <Link to="/" className="rounded-md px-2.5 py-1.5 hover:bg-muted">
              Journeys
            </Link>
            <Link to="/workbench" className="rounded-md px-2.5 py-1.5 hover:bg-muted">
              Workbench
            </Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          All journeys
        </Link>
        {children}
      </main>
    </div>
  );
}

/* ---------------- 1. Audience ---------------- */

function AudienceSection({ j, update }: { j: Journey; update: Update }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field label="Journey name">
        <TextInput value={j.title} onChange={(v) => update((x) => ({ ...x, title: v }))} />
      </Field>
      <Field label="Audience">
        <TextInput
          value={j.audience}
          placeholder="Who this journey is for"
          onChange={(v) => update((x) => ({ ...x, audience: v }))}
        />
      </Field>
      <Field label="Intended outcome" className="md:col-span-2">
        <TextInput
          value={j.outcome}
          placeholder="What we want to change, for whom"
          onChange={(v) => update((x) => ({ ...x, outcome: v }))}
        />
      </Field>
      <Field label="Meet the audience" hint="A few bullets: who they are, what triggers entry">
        <ListEditor
          items={j.audienceContext}
          addLabel="Add a bullet"
          onChange={(v) => update((x) => ({ ...x, audienceContext: v }))}
        />
      </Field>
      <Field label="What this journey tests in the model">
        <ListEditor
          items={j.tests}
          addLabel="Add a test"
          onChange={(v) => update((x) => ({ ...x, tests: v }))}
        />
      </Field>
    </div>
  );
}

/* ---------------- 2. Brief ---------------- */

function BriefSection({ j, update }: { j: Journey; update: Update }) {
  const [showAll, setShowAll] = useState(false);
  return (
    <div>
      <p className="text-xs font-semibold text-primary">Journey type</p>
      <div className="mt-2 grid gap-2 md:grid-cols-3" role="radiogroup" aria-label="Journey type">
        {(Object.keys(JOURNEY_TYPES) as JourneyType[]).map((t) => {
          const on = j.type === t;
          const info = JOURNEY_TYPES[t];
          return (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => update((x) => ({ ...x, type: t }))}
              className={cn(
                "rounded-lg border p-3 text-left transition-colors",
                on ? "border-primary bg-secondary" : "hover:bg-muted",
              )}
            >
              <span className="text-sm font-semibold text-primary">
                {info.label}{" "}
                <span className="font-normal text-muted-foreground">· {info.mode}</span>
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">{info.meaning}</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                Example: {info.example}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {JOURNEY_TYPES[j.type].briefApproach} {NO_BRIEF_NOTE}
      </p>

      <div className="mt-5 space-y-4">
        {BRIEF_SECTIONS.map((s) => {
          const applies = sectionApplies(s, j.type);
          if (!applies && !showAll && !j.brief[s.id]) {
            return (
              <p key={s.id} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Pill className="bg-muted text-muted-foreground">{s.weight[j.type]}</Pill>
                {s.label}
              </p>
            );
          }
          return (
            <Field key={s.id} label={s.label} hint={`${s.weight[j.type]} · ${s.prompt}`}>
              <TextArea
                rows={s.weight[j.type] === "One line" ? 1 : 3}
                value={j.brief[s.id] ?? ""}
                onChange={(v) => update((x) => ({ ...x, brief: { ...x.brief, [s.id]: v } }))}
              />
            </Field>
          );
        })}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={() => setShowAll((v) => !v)}>
          {showAll ? "Hide sections this type doesn't need" : "Show every section"}
        </Button>
        <p className="text-xs text-muted-foreground">{BRIEF_AI_NOTE}</p>
      </div>
    </div>
  );
}

/* ---------------- 3. Steps and decisions ---------------- */

function StageHeader({ stage, j }: { stage: (typeof STAGES)[number]; j: Journey }) {
  const steps = j.steps.filter((s) => s.stage === stage.id);
  const teams = [
    ...new Set(
      steps.flatMap((s) =>
        s.roles.map((r) => BUILDER_TEAMS.find((t) => t.id === r.team)?.short ?? r.team),
      ),
    ),
  ];
  const tools = [...new Set(steps.flatMap((s) => s.roles.map((r) => r.tool).filter(Boolean)))];
  const d = stage.detail;
  const hasDetail =
    d.touchpoints.length + d.activities.length + d.aiUseCases.length + d.outputs.length > 0;
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <h3 className="text-base font-semibold" style={{ color: STAGE_COLORS[stage.id] }}>
        {stage.id}. {stage.name}
      </h3>
      <p className="text-sm text-muted-foreground">{stage.purpose}</p>
      <Dropdown label="Stage detail" className="w-full">
        <div className="grid gap-3 rounded-lg bg-panel-grey-soft p-3 text-sm sm:grid-cols-2">
          {hasDetail ? (
            (
              [
                ["Touchpoints", d.touchpoints],
                ["Activities", d.activities],
                ["AI use cases", d.aiUseCases],
                ["Outputs", d.outputs],
              ] as const
            ).map(([k, v]) => (
              <div key={k}>
                <p className="text-xs font-semibold text-primary">{k}</p>
                <ul className="mt-1 list-disc pl-4">
                  {v.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <>
              <div>
                <p className="text-xs font-semibold text-primary">Activities in this journey</p>
                <ul className="mt-1 list-disc pl-4">
                  {steps.length ? (
                    steps.map((s) => <li key={s.id}>{s.title}</li>)
                  ) : (
                    <li>None yet</li>
                  )}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold text-primary">Teams and tools</p>
                <p className="mt-1">{teams.join(", ") || "None yet"}</p>
                <p className="mt-1 text-muted-foreground">{tools.join(", ")}</p>
              </div>
            </>
          )}
        </div>
      </Dropdown>
    </div>
  );
}

function StepsSection({ j, update }: { j: Journey; update: Update }) {
  const setStep = (id: string, patch: Partial<JourneyStep>) =>
    update((x) => ({ ...x, steps: x.steps.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
  const move = (id: string, dir: -1 | 1) =>
    update((x) => {
      const step = x.steps.find((s) => s.id === id)!;
      const same = x.steps.filter((s) => s.stage === step.stage);
      const k = same.indexOf(step),
        swap = same[k + dir];
      if (!swap) return x;
      const a = x.steps.indexOf(step),
        b = x.steps.indexOf(swap);
      const steps = [...x.steps];
      steps[a] = swap;
      steps[b] = step;
      return { ...x, steps };
    });
  const remove = (id: string) =>
    update((x) => ({
      ...x,
      steps: x.steps
        .filter((s) => s.id !== id)
        .map((s) => ({
          ...s,
          ...(s.next === id ? { next: "" } : {}),
          ...(s.branches
            ? { branches: s.branches.map((b) => (b.to === id ? { ...b, to: "" } : b)) }
            : {}),
        })),
    }));
  const add = (stage: StageId, kind: JourneyStep["kind"]) =>
    update((x) => ({ ...x, steps: [...x.steps, blankStep(stage, kind)] }));
  const ordered = orderedSteps(j.steps);

  return (
    <div className="space-y-6">
      <p className="text-xs text-muted-foreground">
        The five activation stages are the core stages ({STAGES_STATUS.toLowerCase()}). Tag each
        step Pull (the person acted) or Push (we reached out).
      </p>
      {STAGES.map((st) => {
        const steps = j.steps.filter((s) => s.stage === st.id);
        return (
          <section
            key={st.id}
            className="border-l-4 pl-4"
            style={{ borderColor: STAGE_COLORS[st.id] }}
          >
            <StageHeader stage={st} j={j} />
            <div className="mt-3 space-y-3">
              {steps.map((s, k) => (
                <StepCard
                  key={s.id}
                  step={s}
                  all={ordered}
                  first={k === 0}
                  last={k === steps.length - 1}
                  onChange={(p) => setStep(s.id, p)}
                  onMove={(d) => move(s.id, d)}
                  onRemove={() => remove(s.id)}
                />
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => add(st.id, "step")}>
                <Square className="size-3.5" />
                Add step
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => add(st.id, "decision")}
              >
                <Diamond className="size-3.5" />
                Add decision
              </Button>
            </div>
          </section>
        );
      })}
    </div>
  );
}

function TargetSelect({
  value,
  all,
  self,
  onChange,
  emptyLabel,
  ariaLabel,
}: {
  value: string;
  all: JourneyStep[];
  self: string;
  onChange: (v: string) => void;
  emptyLabel: string;
  ariaLabel: string;
}) {
  return (
    <select
      aria-label={ariaLabel}
      className={cn(inputCls, "py-1.5")}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{emptyLabel}</option>
      {all
        .filter((s) => s.id !== self)
        .map((s) => (
          <option key={s.id} value={s.id}>
            {s.stage}. {s.title}
          </option>
        ))}
      <option value="exit">Exit the journey</option>
    </select>
  );
}

function Toggle<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { v: T; label: string; title?: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex rounded-md border bg-card p-0.5"
    >
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          title={o.title}
          onClick={() => onChange(o.v)}
          className={cn(
            "rounded px-2.5 py-1 text-xs font-medium",
            value === o.v ? "bg-primary text-primary-foreground" : "hover:bg-muted",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function StepCard({
  step,
  all,
  first,
  last,
  onChange,
  onMove,
  onRemove,
}: {
  step: JourneyStep;
  all: JourneyStep[];
  first: boolean;
  last: boolean;
  onChange: (p: Partial<JourneyStep>) => void;
  onMove: (d: -1 | 1) => void;
  onRemove: () => void;
}) {
  const setKind = (kind: JourneyStep["kind"]) =>
    onChange(
      kind === "decision"
        ? {
            kind,
            branches: step.branches?.length
              ? step.branches
              : [
                  { label: "Yes", to: "" },
                  { label: "No", to: "" },
                ],
          }
        : { kind },
    );
  return (
    <div id={`step-${step.id}`} className="scroll-mt-24 rounded-lg border bg-card p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Toggle
          label="Step or decision"
          value={step.kind}
          onChange={setKind}
          options={[
            { v: "step", label: "Step" },
            { v: "decision", label: "Decision" },
          ]}
        />
        <Toggle
          label="Pull or push"
          value={step.mode}
          onChange={(mode) => onChange({ mode })}
          options={(Object.keys(STEP_MODES) as (keyof typeof STEP_MODES)[]).map((v) => ({
            v,
            label: STEP_MODES[v].label,
            title: STEP_MODES[v].hint,
          }))}
        />
        <select
          aria-label="Stage"
          className={cn(inputCls, "w-auto py-1 text-xs")}
          value={step.stage}
          onChange={(e) => onChange({ stage: Number(e.target.value) as StageId })}
        >
          {STAGES.map((s) => (
            <option key={s.id} value={s.id}>
              Stage {s.id}. {s.name}
            </option>
          ))}
        </select>
        <span className="ml-auto flex items-center">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Move up"
            disabled={first}
            onClick={() => onMove(-1)}
          >
            <ArrowUp className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Move down"
            disabled={last}
            onClick={() => onMove(1)}
          >
            <ArrowDown className="size-4" />
          </Button>
          <RemoveButton label="Remove" onRemove={onRemove} />
        </span>
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Field label={step.kind === "decision" ? "Decision" : "Step"}>
          <TextInput value={step.title} onChange={(title) => onChange({ title })} />
        </Field>
        <Field label="What happens">
          <TextArea
            rows={1}
            value={step.description}
            onChange={(description) => onChange({ description })}
          />
        </Field>
      </div>
      {step.kind === "decision" ? (
        <div className="mt-3">
          <p className="text-xs font-semibold text-primary">Paths</p>
          <div className="mt-1 space-y-2">
            {(step.branches ?? []).map((b, i) => (
              <div key={i} className="grid grid-cols-[1fr_1.4fr_auto] items-center gap-2">
                <TextInput
                  ariaLabel={`Path ${i + 1} label`}
                  value={b.label}
                  onChange={(label) =>
                    onChange({
                      branches: step.branches!.map((x, k) => (k === i ? { ...x, label } : x)),
                    })
                  }
                />
                <TargetSelect
                  ariaLabel={`Path ${i + 1} goes to`}
                  value={b.to}
                  all={all}
                  self={step.id}
                  emptyLabel="Goes to…"
                  onChange={(to) =>
                    onChange({
                      branches: step.branches!.map((x, k) => (k === i ? { ...x, to } : x)),
                    })
                  }
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove path"
                  onClick={() => onChange({ branches: step.branches!.filter((_, k) => k !== i) })}
                >
                  <X className="size-4" />
                </Button>
              </div>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() =>
              onChange({ branches: [...(step.branches ?? []), { label: "New path", to: "" }] })
            }
          >
            <Plus className="size-4" />
            Add a path
          </Button>
        </div>
      ) : (
        <div className="mt-3 max-w-md">
          <Field label="Then goes to">
            <TargetSelect
              ariaLabel="Then goes to"
              value={step.next ?? ""}
              all={all}
              self={step.id}
              emptyLabel="The next step in order"
              onChange={(next) => onChange({ next })}
            />
          </Field>
        </div>
      )}
    </div>
  );
}

/* ---------------- 5. Logic and rules ---------------- */

const WHAT_IF_STARTERS = [
  {
    title: "Compliance blocks a step",
    description: "Compliance won't clear content needed for one of the steps.",
    prompt: "What happens instead, and who agrees the change?",
  },
  {
    title: "A competing signal comes in",
    description: "The person triggers another journey while they are in this one.",
    prompt: "Which journey wins, who decides, and what does the person see this week?",
  },
];

function LogicSection({ j, update }: { j: Journey; update: Update }) {
  const setRules = (k: keyof Journey["rules"], v: string[]) =>
    update((x) => ({ ...x, rules: { ...x.rules, [k]: v } }));
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Entry rules" hint="Who gets in">
          <ListEditor
            items={j.rules.entry}
            addLabel="Add entry rule"
            onChange={(v) => setRules("entry", v)}
          />
        </Field>
        <Field label="Exit rules" hint="When they leave">
          <ListEditor
            items={j.rules.exit}
            addLabel="Add exit rule"
            onChange={(v) => setRules("exit", v)}
          />
        </Field>
        <Field label="Business rules" hint="Consent, frequency, priority, suppression">
          <ListEditor
            items={j.rules.business}
            addLabel="Add business rule"
            onChange={(v) => setRules("business", v)}
          />
        </Field>
      </div>
      <div>
        <h3 className="font-semibold text-primary">What if</h3>
        <p className="text-sm text-muted-foreground">
          One "what if" per journey, to test how the rules and teams hold up when something goes
          wrong.
        </p>
        <div className="mt-3 space-y-3">
          {j.whatIfs.map((w, i) => {
            const set = (p: Partial<typeof w>) =>
              update((x) => ({
                ...x,
                whatIfs: x.whatIfs.map((y, k) => (k === i ? { ...y, ...p } : y)),
              }));
            return (
              <div key={i} className="rounded-lg border border-l-4 border-l-gold bg-card p-3">
                <div className="grid gap-3 md:grid-cols-2">
                  <Field label="Scenario">
                    <TextInput value={w.title} onChange={(title) => set({ title })} />
                  </Field>
                  <Field label="What happens">
                    <TextInput
                      value={w.description}
                      onChange={(description) => set({ description })}
                    />
                  </Field>
                  <Field label="Question for the room" className="md:col-span-2">
                    <TextInput value={w.prompt} onChange={(prompt) => set({ prompt })} />
                  </Field>
                  <Field label="How the room resolved it" className="md:col-span-2">
                    <TextArea
                      rows={3}
                      value={w.response ?? ""}
                      onChange={(response) => set({ response })}
                    />
                  </Field>
                </div>
                <div className="mt-2 text-right">
                  <RemoveButton
                    label="Remove"
                    onRemove={() =>
                      update((x) => ({ ...x, whatIfs: x.whatIfs.filter((_, k) => k !== i) }))
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {WHAT_IF_STARTERS.map((w) => (
            <Button
              key={w.title}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => update((x) => ({ ...x, whatIfs: [...x.whatIfs, { ...w }] }))}
            >
              <Plus className="size-4" />
              {w.title}
            </Button>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              update((x) => ({
                ...x,
                whatIfs: [...x.whatIfs, { title: "", description: "", prompt: "" }],
              }))
            }
          >
            <Plus className="size-4" />
            Blank
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 6. Roles at each step ---------------- */

function RolesSection({ j, update }: { j: Journey; update: Update }) {
  const setStep = (id: string, fn: (s: JourneyStep) => JourneyStep) =>
    update((x) => ({ ...x, steps: x.steps.map((s) => (s.id === id ? fn(s) : s)) }));
  const steps = orderedSteps(j.steps);
  if (!steps.length)
    return (
      <p className="text-sm text-muted-foreground">Add steps first, then assign roles here.</p>
    );
  return (
    <div className="space-y-4">
      <datalist id="tool-suggestions">
        {TOOL_SUGGESTIONS.map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      {steps.map((s) => (
        <details key={s.id} className="group rounded-lg border bg-card" open={steps.length <= 3}>
          <summary className="flex cursor-pointer list-none items-center gap-2 p-3 [&::-webkit-details-marker]:hidden">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: STAGE_COLORS[s.stage] }}
            />
            <span className="font-semibold text-primary">{s.title}</span>
            <span className="text-xs text-muted-foreground">
              Stage {s.stage} · {s.roles.length} {s.roles.length === 1 ? "team" : "teams"}
              {s.roles.length > 0 && s.roles.filter((r) => isAccountable(r.raci)).length !== 1 ? (
                <span className="ml-1 font-semibold text-[#a3195b]">
                  ·{" "}
                  {s.roles.some((r) => isAccountable(r.raci))
                    ? "more than one accountable team"
                    : "no accountable team"}
                </span>
              ) : null}
              {STEP_QUESTIONS.some((q) => s.answers[q.id]) ? " · input captured" : ""}
            </span>
            <ChevronDown className="ml-auto size-4 text-muted-foreground group-open:rotate-180" />
          </summary>
          <div className="border-t p-3">
            <div className="space-y-2">
              {s.roles.map((r, i) => (
                <div key={i} className="grid gap-2 md:grid-cols-[1fr_5.5rem_1.6fr_0.9fr_auto]">
                  <select
                    aria-label="Team"
                    className={cn(inputCls, "py-1.5")}
                    value={r.team}
                    onChange={(e) =>
                      setStep(s.id, (x) => ({
                        ...x,
                        roles: x.roles.map((y, k) =>
                          k === i ? { ...y, team: e.target.value as BuilderTeamId } : y,
                        ),
                      }))
                    }
                  >
                    {BUILDER_TEAMS.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="RACI"
                    title="A/R accountable and responsible · A accountable · R responsible · C consulted · I informed"
                    className={cn(inputCls, "py-1.5")}
                    value={r.raci ?? ""}
                    onChange={(e) =>
                      setStep(s.id, (x) => ({
                        ...x,
                        roles: x.roles.map((y, k) =>
                          k === i
                            ? { ...y, raci: (e.target.value || undefined) as Raci | undefined }
                            : y,
                        ),
                      }))
                    }
                  >
                    <option value="">RACI</option>
                    {RACI_LETTERS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                  <TextInput
                    ariaLabel="What they do"
                    placeholder="What they do"
                    value={r.does}
                    onChange={(does) =>
                      setStep(s.id, (x) => ({
                        ...x,
                        roles: x.roles.map((y, k) => (k === i ? { ...y, does } : y)),
                      }))
                    }
                  />
                  <input
                    list="tool-suggestions"
                    aria-label="Tool"
                    placeholder="Tool"
                    className={cn(inputCls, "py-1.5")}
                    value={r.tool}
                    onChange={(e) =>
                      setStep(s.id, (x) => ({
                        ...x,
                        roles: x.roles.map((y, k) =>
                          k === i ? { ...y, tool: e.target.value } : y,
                        ),
                      }))
                    }
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Remove team"
                    onClick={() =>
                      setStep(s.id, (x) => ({ ...x, roles: x.roles.filter((_, k) => k !== i) }))
                    }
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setStep(s.id, (x) => ({
                    ...x,
                    roles: [...x.roles, { team: "audience", does: "", tool: "" }],
                  }))
                }
              >
                <Plus className="size-4" />
                Add a team
              </Button>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {STEP_QUESTIONS.map((q) => (
                <Field key={q.id} label={q.label}>
                  <TextArea
                    value={s.answers[q.id] ?? ""}
                    onChange={(v) =>
                      setStep(s.id, (x) => ({ ...x, answers: { ...x.answers, [q.id]: v } }))
                    }
                  />
                </Field>
              ))}
              <Field
                label="Where do teams agree or disagree, and how is it resolved?"
                className="md:col-span-2"
              >
                <TextArea
                  value={s.alignment ?? ""}
                  onChange={(alignment) => setStep(s.id, (x) => ({ ...x, alignment }))}
                />
              </Field>
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}

/* ---------------- 7. KPIs, discussion and export ---------------- */

function WrapSection({
  j,
  update,
  onReset,
  onRemove,
}: {
  j: Journey;
  update: Update;
  onReset?: (() => void) | undefined;
  onRemove?: (() => void) | undefined;
}) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const md = journeyToMarkdown(j);
  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-primary">Sample KPIs</h3>
        <div className="mt-2 space-y-2">
          {j.kpis.map((k, i) => {
            const set = (p: Partial<typeof k>) =>
              update((x) => ({ ...x, kpis: x.kpis.map((y, n) => (n === i ? { ...y, ...p } : y)) }));
            return (
              <div key={i} className="grid gap-2 md:grid-cols-[1.6fr_1fr_1fr_auto]">
                <TextInput
                  ariaLabel="KPI"
                  placeholder="KPI"
                  value={k.name}
                  onChange={(name) => set({ name })}
                />
                <TextInput
                  ariaLabel="Target"
                  placeholder="Target (optional)"
                  value={k.target ?? ""}
                  onChange={(target) => set({ target })}
                />
                <input
                  list="tool-suggestions"
                  aria-label="Source"
                  placeholder="Source"
                  className={cn(inputCls, "py-1.5")}
                  value={k.source ?? ""}
                  onChange={(e) => set({ source: e.target.value })}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Remove KPI"
                  onClick={() => update((x) => ({ ...x, kpis: x.kpis.filter((_, n) => n !== i) }))}
                >
                  <X className="size-4" />
                </Button>
              </div>
            );
          })}
          <datalist id="tool-suggestions">
            {TOOL_SUGGESTIONS.map((t) => (
              <option key={t} value={t} />
            ))}
          </datalist>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => update((x) => ({ ...x, kpis: [...x.kpis, { name: "" }] }))}
          >
            <Plus className="size-4" />
            Add KPI
          </Button>
        </div>
      </div>
      <Field label="Discussion questions">
        <ListEditor
          items={j.discussion}
          addLabel="Add question"
          onChange={(v) => update((x) => ({ ...x, discussion: v }))}
        />
      </Field>

      <div className="rounded-xl border bg-panel-grey-soft p-4">
        <h3 className="font-semibold text-primary">Export</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          A Word brief for people to read, comment on and attach in Workfront, with the steps,
          roles, rules, workshop input and both RACIs. The same content as a Markdown file can be
          loaded elsewhere, for example handed to an agent in Adobe.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            type="button"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              void import("@/lib/builder/docx-export")
                .then((m) => m.downloadDocx(j))
                .catch(() => undefined)
                .finally(() => setBusy(false));
            }}
          >
            <FileText className="size-4" />
            {busy ? "Preparing…" : "Download Word brief"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => void downloadMarkdown(j).catch(() => undefined)}
          >
            <Download className="size-4" />
            Markdown for agents
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void navigator.clipboard?.writeText(md).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              });
            }}
          >
            <Copy className="size-4" />
            {copied ? "Copied" : "Copy text"}
          </Button>
          <Button asChild variant="outline">
            <Link to="/workbench">
              <Gauge className="size-4" />
              Run and tune in the workbench
            </Link>
          </Button>
        </div>
        <details className="mt-3">
          <summary className="cursor-pointer text-xs font-medium text-sky">
            Preview the file
          </summary>
          <pre className="mt-2 max-h-96 overflow-auto whitespace-pre-wrap rounded-md border bg-card p-3 text-xs leading-relaxed">
            {md}
          </pre>
        </details>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t pt-3">
        {onReset && (
          <>
            <Button type="button" variant="ghost" size="sm" onClick={onReset}>
              <RotateCcw className="size-4" />
              Reset to the original example
            </Button>
            <span className="text-xs text-muted-foreground">
              Clears your edits to this example in this browser.
            </span>
          </>
        )}
        {onRemove && <RemoveButton label="Remove this journey" onRemove={onRemove} />}
      </div>
    </div>
  );
}
