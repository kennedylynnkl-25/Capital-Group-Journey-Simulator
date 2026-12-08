import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  FileText,
  Gauge,
  GitBranch,
  ListChecks,
  Plus,
  ScrollText,
  Share2,
  Sparkles,
  Users,
  Workflow,
} from "lucide-react";
import { MODEL_CAVEAT } from "@/lib/map/data";
import {
  JOURNEY_TYPES,
  STAGES,
  STAGES_CONTEXT,
  STAGES_STATUS,
  STAGE_COLORS,
} from "@/lib/builder/model";
import { useJourneyList } from "@/lib/builder/store";
import { Wordmark } from "@/components/map/Wordmark";
import { Dropdown, Pill } from "@/components/builder/fields";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { session?: string | undefined } => ({
    session: typeof s["session"] === "string" ? s["session"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "MAP Journey Simulator" },
      {
        name: "description",
        content:
          "Design your own journeys: start with the brief, break it into steps and decisions, add rules and roles, then export.",
      },
      { property: "og:title", content: "MAP Journey Simulator" },
      {
        property: "og:description",
        content:
          "Design your own journeys: start with the brief, break it into steps and decisions, add rules and roles, then export.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const ICONS: Record<string, typeof Users> = {
  "tpl-unknown-to-known": Users,
  "tpl-global-investment-summit": Building2,
  "tpl-sales-led-advisor": CalendarCheck,
};

const HOW = [
  {
    icon: Users,
    title: "Pick an audience",
    text: "Who the journey is for and what triggers entry.",
  },
  { icon: FileText, title: "Start with the brief", text: "The key document, on the CG template." },
  { icon: ListChecks, title: "Steps and decisions", text: "Define the steps before any logic." },
  { icon: Workflow, title: "See the flow", text: "Steps and decisions as a journey flow." },
  { icon: GitBranch, title: "Logic and rules", text: "Entry, exit, business rules and what if." },
  {
    icon: Share2,
    title: "Roles at each step",
    text: "Who does it, in which tool, where teams align.",
  },
  { icon: ScrollText, title: "Export", text: "The brief and requirements as a file." },
];

function Index() {
  const items = useJourneyList();
  const examples = items.filter((x) => x.journey.templateId);
  const own = items.filter((x) => !x.journey.templateId);

  return (
    <main>
      <section className="relative isolate overflow-hidden bg-navy text-primary-foreground">
        <div
          aria-hidden="true"
          className="hero-beam pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem]"
        />
        <div className="flex items-start px-4 pt-4">
          <Wordmark light showName={false} credit="Prepared by Alpha FMC" />
          <nav className="ml-auto flex gap-1 text-sm">
            <Link
              to="/workbench"
              className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 px-3 py-1.5 font-medium hover:bg-primary-foreground/10"
            >
              <Gauge className="size-4" />
              Marketing workbench
            </Link>
          </nav>
        </div>
        <div className="mx-auto max-w-6xl px-5 pb-10 sm:px-8">
          <div className="mx-auto max-w-3xl pt-4 text-center">
            <p className="eyebrow text-gold">MARKETING ACTIVATION PROGRAM</p>
            <h1 className="mt-3 text-5xl font-semibold leading-tight tracking-tight sm:text-6xl">
              Journey Simulator
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-primary-foreground/85 sm:text-lg">
              Design your own journeys. Start with the brief, break it into steps and decisions, add
              the rules, agree who does what in which tool, and export the result.
            </p>
          </div>

          <h2 className="mt-10 text-center text-xl font-semibold sm:text-2xl">
            Pick a journey or create your own
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {examples.map(({ journey: j, saved }, i) => {
              const Icon = ICONS[j.templateId!] ?? Workflow;
              return (
                <Link
                  key={j.id}
                  to="/journey/$id"
                  params={{ id: j.id }}
                  search={{ section: "audience" }}
                  style={{ animationDelay: `${150 + i * 90}ms` }}
                  className="card-rise group flex flex-col rounded-xl border border-border/50 bg-card p-4 text-navy transition-all hover:border-gold hover:shadow-lift motion-safe:hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy text-primary-foreground">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-semibold text-sky">Journey {i + 1}</span>
                    {saved && (
                      <Pill className="ml-auto bg-secondary text-secondary-foreground">Edited</Pill>
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-semibold leading-snug">{j.title}</h3>
                  <p className="mt-1 text-sm leading-snug text-navy/75">{j.outcome}</p>
                  <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-sky">
                    Audience
                  </p>
                  <p className="text-xs leading-snug text-navy/75">{j.audience}</p>
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-sky">
                    What it tests
                  </p>
                  <ul className="list-disc pl-4 text-xs leading-snug text-navy/75">
                    {j.tests.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-semibold text-primary">
                    Open the example
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
            <Link
              to="/new"
              style={{ animationDelay: "450ms" }}
              className="card-rise group flex flex-col rounded-xl border-2 border-dashed border-gold/70 bg-primary-foreground/5 p-4 transition-all hover:bg-primary-foreground/10 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-gold text-navy">
                <Plus className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-base font-semibold">Create your own journey</h3>
              <p className="mt-1 text-sm leading-snug text-primary-foreground/80">
                Start from a blank brief or a copy of an example. Add your own steps, run the flow
                and export it.
              </p>
              <ul className="mt-3 space-y-1 text-xs text-primary-foreground/75">
                {Object.values(JOURNEY_TYPES).map((t) => (
                  <li key={t.label}>
                    <span className="font-semibold text-primary-foreground">{t.label}</span> ·{" "}
                    {t.mode}: {t.meaning}
                  </li>
                ))}
              </ul>
              <span className="mt-auto flex items-center gap-1 pt-4 text-sm font-semibold text-gold">
                Start building
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          </div>

          {own.length > 0 && (
            <div className="mt-8">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-gold">
                Your journeys
              </h2>
              <ul className="mt-3 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
                {own.map(({ journey: j }) => (
                  <li key={j.id}>
                    <Link
                      to="/journey/$id"
                      params={{ id: j.id }}
                      search={{ section: "audience" }}
                      className="flex items-center gap-3 rounded-lg border border-primary-foreground/20 bg-primary-foreground/5 p-3 hover:border-gold"
                    >
                      <Sparkles className="size-4 shrink-0 text-gold" aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{j.title}</span>
                        <span className="block truncate text-xs text-primary-foreground/70">
                          {JOURNEY_TYPES[j.type].label} · {j.steps.length} steps ·{" "}
                          {j.audience || "No audience yet"}
                        </span>
                      </span>
                      <ArrowRight className="size-4 shrink-0" />
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-primary-foreground/60">Saved in this browser.</p>
            </div>
          )}

          <section
            aria-labelledby="how-title"
            className="mt-10 border-t border-primary-foreground/15 pt-6"
          >
            <h2
              id="how-title"
              className="text-center text-xs font-semibold uppercase tracking-wide text-gold"
            >
              How the simulator works
            </h2>
            <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-7">
              {HOW.map(({ icon: Icon, title, text }, i) => (
                <li
                  key={title}
                  className="rounded-lg border border-primary-foreground/15 bg-primary-foreground/5 p-3"
                >
                  <span className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-full bg-gold/15 text-gold">
                      <Icon className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-xs text-primary-foreground/60">{i + 1}</span>
                  </span>
                  <p className="mt-2 text-sm font-semibold">{title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-primary-foreground/70">{text}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-center text-xs text-primary-foreground/70">
              In the workshop: walk through an example end to end, then teams pick a journey, write
              their own brief, and the facilitator enters it here so the room sees what it produces.
            </p>
          </section>
        </div>
      </section>

      <section className="border-b bg-card px-5 py-8 sm:px-8" aria-labelledby="stages-title">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="stages-title" className="text-lg font-semibold text-primary">
              Five activation stages
            </h2>
            <Pill className="bg-[#6d1f5f] text-white">{STAGES_STATUS}</Pill>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {STAGES_CONTEXT.lead} Every journey follows these five stages.
          </p>
          <ol className="mt-4 grid gap-1 sm:grid-cols-5">
            {STAGES.map((s) => (
              <li
                key={s.id}
                className="rounded-md px-3 py-2.5 text-white"
                style={{ background: STAGE_COLORS[s.id] }}
              >
                <p className="text-sm font-semibold">
                  {s.id}. {s.name}
                </p>
                <p className="text-xs text-white/85">{s.purpose}</p>
              </li>
            ))}
          </ol>
          <Dropdown label="Why the stages matter, and what good looks like" className="mt-3">
            <div className="grid gap-6 rounded-lg bg-panel-grey-soft p-4 text-sm md:grid-cols-3">
              <div>
                <p className="font-semibold text-primary">Why it matters</p>
                <ul className="mt-1 space-y-1">
                  {STAGES_CONTEXT.whyItMatters.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-primary">What good looks like</p>
                <ul className="mt-1 space-y-1">
                  {STAGES_CONTEXT.goodLooksLike.map((x) => (
                    <li key={x.title}>
                      <span className="font-semibold">{x.title}.</span> {x.text}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-primary">What we want to avoid</p>
                <ul className="mt-1 space-y-1">
                  {STAGES_CONTEXT.avoid.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Dropdown>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-t pt-4 text-sm">
            <Link to="/workbench" className="font-medium text-sky hover:underline">
              Marketing workbench
            </Link>
            <Link to="/coordination" search={{}} className="font-medium text-sky hover:underline">
              Cross-journey exercise
            </Link>
            <Link
              to="/workshop"
              search={{ session: undefined }}
              className="font-medium text-sky hover:underline"
            >
              Workshop session records
            </Link>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">{MODEL_CAVEAT}</p>
        </div>
      </section>
    </main>
  );
}
