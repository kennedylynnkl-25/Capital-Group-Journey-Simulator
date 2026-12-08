import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CircleDot,
  PauseCircle,
  PhoneCall,
  Users,
} from "lucide-react";
import { JOURNEY_TYPES, STEP_QUESTIONS, orderedSteps, type Journey } from "@/lib/builder/model";
import { useJourneyList } from "@/lib/builder/store";
import {
  BUILDER_TEAMS,
  ENABLEMENT_NOTE,
  RACI_RUN,
  RACI_STATUS,
  RACI_STYLE,
  accountableOf,
  responsibleOf,
} from "@/lib/builder/raci";
import { RaciLegend } from "@/components/builder/RaciSection";
import { Wordmark } from "@/components/map/Wordmark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/workbench")({
  head: () => ({
    meta: [
      { title: "Marketing workbench — MAP Journey Simulator" },
      {
        name: "description",
        content:
          "Run and tune: monitor, track and act across every journey built in the simulator.",
      },
      { property: "og:title", content: "Marketing workbench — MAP Journey Simulator" },
      {
        property: "og:description",
        content:
          "Run and tune: monitor, track and act across every journey built in the simulator.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Workbench,
});

/** Deterministic pseudo-random numbers per journey, so the simulated view is stable between visits. */
function seeded(id: string) {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (n: number) => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ n;
    return ((h >>> 0) % 1000) / 1000;
  };
}

interface Row {
  j: Journey;
  engaged: number;
  trend: number;
  health: "watch" | "on-track" | "draft";
  gaps: number;
  unanswered: number;
}
interface Signal {
  id: string;
  kind: string;
  icon: typeof AlertTriangle;
  tone: string;
  /** Index into RACI 2 (run and refine). */
  run: number;
  title: string;
  detail: string;
  source: string;
  action: string;
  lands: string;
  link?: { id: string; section: "roles" | "logic" | "steps" };
}

function rows(list: Journey[]): Row[] {
  return list.map((j) => {
    const r = seeded(j.id);
    const trend = Math.round(80 + r(1) * 35);
    const gaps = j.steps.filter((s) => !s.roles.length).length;
    const unanswered = j.steps.filter((s) =>
      STEP_QUESTIONS.some((q) => !s.answers[q.id]?.trim()),
    ).length;
    return {
      j,
      engaged: Math.round(40 + r(2) * 160),
      trend,
      health: j.steps.length < 2 ? "draft" : trend < 90 ? "watch" : "on-track",
      gaps,
      unanswered,
    };
  });
}

function signals(rs: Row[]): Signal[] {
  const out: Signal[] = [];
  for (const { j, health, engaged, gaps } of rs) {
    const r = seeded(j.id + ":signals");
    const steps = orderedSteps(j.steps);
    for (const w of j.whatIfs.slice(0, 1)) {
      const compliance = /compliance|approv|review/i.test(w.title + w.description);
      out.push(
        compliance
          ? {
              id: `${j.id}-hold`,
              kind: "Approval at risk",
              icon: AlertTriangle,
              tone: "text-[#a3195b]",
              run: 6,
              title: `${j.title}: content is scheduled and not yet cleared`,
              detail: w.description,
              source: "Read from Workfront and AJO",
              action: "Raise a hold",
              lands: "Lands in Workfront, with the journey lead",
              link: { id: j.id, section: "logic" },
            }
          : {
              id: `${j.id}-pressure`,
              kind: "Contact pressure",
              icon: Users,
              tone: "text-[#a36b00]",
              run: 3,
              title: `${Math.round(10 + r(1) * 40)} people in ${j.title} are also in another journey this week`,
              detail: w.description,
              source: "Read from AJO and AEP",
              action: "Agree which journey leads",
              lands: "Lands in AJO as a priority rule",
              link: { id: j.id, section: "logic" },
            },
      );
    }
    const alert =
      steps.find((s) => /alert/i.test(s.title)) ??
      steps.find((s) => /sales follow-up/i.test(s.title));
    if (alert)
      out.push({
        id: `${j.id}-call`,
        kind: "Ready for a call",
        icon: PhoneCall,
        tone: "text-primary",
        run: 7,
        title: `${Math.round(8 + r(2) * 45)} contacts passed the threshold in ${j.title}`,
        detail: `They reached "${alert.title}". None has a follow-up logged yet.`,
        source: "Read from CJA and Salesforce",
        action: "Send to Sales",
        lands: "Lands in Salesforce as a call list",
      });
    if (health === "watch" && steps.length > 2) {
      const stuck = steps[Math.min(steps.length - 2, 2)]!;
      out.push({
        id: `${j.id}-stalled`,
        kind: "Stalled",
        icon: PauseCircle,
        tone: "text-[#a36b00]",
        run: 2,
        title: `${Math.round(engaged * 2.4)} people are stuck at "${stuck.title}"`,
        detail: `${j.title} is below its own trend this month.`,
        source: "Read from CJA and Salesforce",
        action: "Update the brief",
        lands: "Lands in Workfront as a new brief version",
        link: { id: j.id, section: "steps" },
      });
    }
    if (gaps)
      out.push({
        id: `${j.id}-gaps`,
        kind: "Needs a team",
        icon: CircleDot,
        tone: "text-sky",
        run: 12,
        title: `${gaps} ${gaps === 1 ? "step has" : "steps have"} no team assigned in ${j.title}`,
        detail: "Every activity needs one home, so no work falls between teams.",
        source: "Read from the journey builder",
        action: "Assign roles",
        lands: "Opens the journey builder",
        link: { id: j.id, section: "roles" },
      });
  }
  const rank = [
    "Approval at risk",
    "Stalled",
    "Contact pressure",
    "Ready for a call",
    "Needs a team",
  ];
  return out.sort((a, b) => rank.indexOf(a.kind) - rank.indexOf(b.kind));
}

function Workbench() {
  const items = useJourneyList();
  const rs = useMemo(() => rows(items.map((x) => x.journey)), [items]);
  const all = useMemo(() => signals(rs), [rs]);
  const [filter, setFilter] = useState<string>("All");
  const [done, setDone] = useState<Record<string, boolean>>({});
  const acc = (sg: Signal) =>
    accountableOf(RACI_RUN.rows[sg.run]!)
      .map((t) => t.name)
      .join(" and ") || "Not set";
  const shown = all.filter((sg) => filter === "All" || acc(sg) === filter);
  const chips = ["All", ...new Set(all.map(acc))];
  const watch = rs.filter((r) => r.health === "watch");
  const running = rs.filter((r) => r.health !== "draft");
  const top = all[0];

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
            <Link to="/workbench" className="rounded-md bg-secondary px-2.5 py-1.5 font-medium">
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
        <h1 className="mt-2 text-3xl font-semibold text-primary">Marketing workbench</h1>
        <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
          Run and tune. The view across every journey built in the simulator: monitor, track and
          act. Define and set up happens in the builder; this is where the journeys run.
        </p>
        <p className="mt-1 text-xs font-medium text-[#6d1f5f]">
          Simulated numbers for the workshop. Gaps in roles come from the journeys as built.
        </p>

        <section
          className="mt-5 grid grid-cols-2 divide-x rounded-xl border bg-card sm:grid-cols-4"
          aria-label="Summary"
        >
          {[
            [running.length, "journeys running"],
            [all.length, "signals open today"],
            [watch.length, watch.length === 1 ? "journey on watch" : "journeys on watch"],
            [rs.reduce((n, r) => n + r.unanswered, 0), "steps still missing workshop input"],
          ].map(([n, l]) => (
            <div key={String(l)} className="p-4">
              <p className="text-3xl font-semibold text-primary tabular-nums">{n}</p>
              <p className="mt-1 text-sm text-muted-foreground">{l}</p>
            </div>
          ))}
        </section>

        <section
          className="mt-6 rounded-xl border bg-card p-4 sm:p-5"
          aria-labelledby="signals-title"
        >
          <div className="flex flex-wrap items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 id="signals-title" className="text-lg font-semibold text-primary">
                {all.length} signals are open.{top ? ` First: ${top.kind.toLowerCase()}.` : ""}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                What changed in the tools since yesterday, ranked by what it puts at stake. Each one
                leads to an action a person can take, in the tool that holds the record.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter signals">
              {chips.map((f) => {
                const n = f === "All" ? all.length : all.filter((sg) => acc(sg) === f).length;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={filter === f}
                    onClick={() => setFilter(f)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm",
                      filter === f ? "bg-navy text-primary-foreground" : "hover:bg-muted",
                    )}
                  >
                    {f} {n}
                  </button>
                );
              })}
            </div>
          </div>
          <ol className="mt-4 divide-y border-t">
            {shown.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.id} className="grid gap-3 py-4 md:grid-cols-[2rem_1fr_15rem]">
                  <span className="text-lg font-semibold text-primary">{i + 1}</span>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm">
                      <span className={cn("inline-flex items-center gap-1 font-semibold", s.tone)}>
                        <Icon className="size-3.5" />
                        {s.kind}
                      </span>
                      <span className="text-muted-foreground">Accountable: {acc(s)}</span>
                    </p>
                    <p className="mt-1 font-semibold text-primary">{s.title}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{s.detail}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{s.source}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      RACI 2 · {RACI_RUN.rows[s.run]!.activity} · Responsible:{" "}
                      {responsibleOf(RACI_RUN.rows[s.run]!)
                        .map((t) => t.short)
                        .join(", ") || "none"}
                    </p>
                  </div>
                  <div>
                    {s.link ? (
                      <Button asChild className="w-full">
                        <Link
                          to="/journey/$id"
                          params={{ id: s.link.id }}
                          search={{ section: s.link.section }}
                        >
                          {s.action}
                        </Link>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        className="w-full"
                        variant={done[s.id] ? "outline" : "default"}
                        onClick={() => setDone((d) => ({ ...d, [s.id]: !d[s.id] }))}
                      >
                        {done[s.id] ? (
                          <>
                            <Check className="size-4" />
                            Sent (simulated)
                          </>
                        ) : (
                          s.action
                        )}
                      </Button>
                    )}
                    <p className="mt-1.5 text-xs text-muted-foreground">{s.lands}</p>
                  </div>
                </li>
              );
            })}
            {!shown.length && (
              <li className="py-6 text-sm text-muted-foreground">No signals for this filter.</li>
            )}
          </ol>
        </section>

        <section
          className="mt-6 rounded-xl border bg-card p-4 sm:p-5"
          aria-labelledby="journeys-title"
        >
          <h2 id="journeys-title" className="text-lg font-semibold text-primary">
            {running.length} journeys are running.
            {watch.length
              ? ` ${watch.length === 1 ? "One is" : `${watch.length} are`} on watch.`
              : " All are within range."}
          </h2>
          {watch[0] && (
            <p className="mt-1 text-sm text-muted-foreground">
              {watch[0].j.title} is at {watch[0].trend}% of its own trend.
            </p>
          )}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="py-2 pr-3 font-semibold">Health</th>
                  <th className="py-2 pr-3 font-semibold">Journey</th>
                  <th className="py-2 pr-3 font-semibold">Audience</th>
                  <th className="py-2 pr-3 font-semibold">Type</th>
                  <th className="py-2 pr-3 text-right font-semibold">Engaged this month</th>
                  <th className="py-2 pr-3 text-right font-semibold">Result</th>
                  <th className="py-2 text-right font-semibold">Steps without a team</th>
                </tr>
              </thead>
              <tbody>
                {rs.map((r) => (
                  <tr key={r.j.id} className="border-b last:border-0">
                    <td className="py-2.5 pr-3">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className={cn(
                            "size-2.5 rounded-full border",
                            r.health === "watch"
                              ? "border-[#a36b00] bg-[#f2b705]"
                              : "border-muted-foreground",
                          )}
                        />
                        {r.health === "watch"
                          ? "Watch"
                          : r.health === "draft"
                            ? "Draft"
                            : "On track"}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <Link
                        to="/journey/$id"
                        params={{ id: r.j.id }}
                        search={{ section: "flow" }}
                        className="font-semibold text-sky hover:underline"
                      >
                        {r.j.title}
                      </Link>
                    </td>
                    <td className="max-w-[16rem] truncate py-2.5 pr-3">{r.j.audience || "—"}</td>
                    <td className="py-2.5 pr-3">{JOURNEY_TYPES[r.j.type].label}</td>
                    <td className="py-2.5 pr-3 text-right tabular-nums">
                      {r.health === "draft" ? "—" : r.engaged}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-semibold tabular-nums">
                      {r.health === "draft" ? "Not built yet" : `${r.trend}% of trend`}
                    </td>
                    <td className="py-2.5 text-right tabular-nums">{r.gaps}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Result is against each journey's own last 90 days (simulated). Select a journey to open
            its flow. In a live setup the sources would be Workfront, CJA and Salesforce.
          </p>
        </section>
        <section
          className="mt-6 rounded-xl border bg-card p-4 sm:p-5"
          aria-labelledby="run-raci-title"
        >
          <h2 id="run-raci-title" className="text-lg font-semibold text-primary">
            {RACI_RUN.title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {RACI_RUN.lead} Rows with open signals are marked. Who sets each journey up (RACI 1) is
            in the builder.
          </p>
          <div className="mt-3">
            <RaciLegend />
          </div>
          <div className="mt-3 overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[960px] border-collapse text-xs">
              <thead>
                <tr className="bg-[#0b2545] text-white">
                  <th className="px-2 py-1.5 text-left font-semibold">Activity</th>
                  <th className="px-2 py-1.5 font-semibold">Stage</th>
                  {BUILDER_TEAMS.map((t) => (
                    <th
                      key={t.id}
                      className={cn(
                        "w-[72px] border-l border-white/20 px-1 py-1 font-medium leading-tight",
                        t.id === "ai" && "bg-[#0f8f8c]",
                      )}
                    >
                      {t.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RACI_RUN.rows.map((r, i) => {
                  const open = all.filter((sg) => sg.run === i).length;
                  return (
                    <tr key={r.activity} className={cn("border-t", open > 0 && "bg-[#fff7df]")}>
                      <td className="px-2 py-1">
                        <span className="text-muted-foreground">{i + 1}</span> {r.activity}
                        {open > 0 && (
                          <span className="ml-1 font-semibold text-[#a36b00]">
                            · {open} open {open === 1 ? "signal" : "signals"}
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-1 text-center text-muted-foreground">
                        {r.stage === "all" ? "All" : r.stage}
                      </td>
                      {BUILDER_TEAMS.map((t) => {
                        const v = r.cells[t.id];
                        return (
                          <td key={t.id} className="border-l p-0.5 text-center">
                            {v && (
                              <span
                                className="flex h-6 items-center justify-center rounded text-[11px] font-semibold"
                                style={{
                                  background: RACI_STYLE[v].bg,
                                  color: RACI_STYLE[v].fg,
                                  border: v === "I" ? "1px solid #c8ced6" : undefined,
                                }}
                              >
                                {v}
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {ENABLEMENT_NOTE} {RACI_STATUS}
          </p>
        </section>
      </main>
    </div>
  );
}
