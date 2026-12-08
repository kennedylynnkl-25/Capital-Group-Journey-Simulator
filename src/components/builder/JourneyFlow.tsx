import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Diamond, LogOut, Maximize2, Minus, Plus, Square } from "lucide-react";
import { builderTeam } from "@/lib/builder/raci";
import {
  STAGES,
  STAGE_COLORS,
  STEP_MODES,
  STEP_QUESTIONS,
  flowEdges,
  orderedSteps,
  stageById,
  type Journey,
  type JourneyStep,
} from "@/lib/builder/model";
import { Button } from "@/components/ui/button";
import { Pill } from "./fields";
import { cn } from "@/lib/utils";

const N = { w: 184, h: 92, colGap: 72, rowGap: 34, pad: 20, head: 34, below: 70 };

interface Placed {
  step: JourneyStep;
  col: number;
  row: number;
  x: number;
  y: number;
}
interface Pt {
  x: number;
  y: number;
}
const bez = (p0: Pt, c1: Pt, c2: Pt, p1: Pt) => ({
  d: `M${p0.x},${p0.y} C${c1.x},${c1.y} ${c2.x},${c2.y} ${p1.x},${p1.y}`,
  mid: { x: (p0.x + 3 * c1.x + 3 * c2.x + p1.x) / 8, y: (p0.y + 3 * c1.y + 3 * c2.y + p1.y) / 8 },
});

/** Stage columns: each stage that has steps is a column; its steps stack in order. */
function layout(journey: Journey) {
  const steps = orderedSteps(journey.steps);
  const cols = STAGES.filter((st) => steps.some((s) => s.stage === st.id));
  const placed: Placed[] = [];
  cols.forEach((st, col) => {
    steps
      .filter((s) => s.stage === st.id)
      .forEach((step, row) => {
        placed.push({
          step,
          col,
          row,
          x: N.pad + col * (N.w + N.colGap),
          y: N.pad + N.head + row * (N.h + N.rowGap),
        });
      });
  });
  const rows = Math.max(1, ...placed.map((p) => p.row + 1));
  const exitCol = cols.length;
  const edges = flowEdges(journey.steps);
  const hasExit = edges.some((e) => e.to === "exit");
  const width = N.pad * 2 + (cols.length + (hasExit ? 0.6 : 0)) * (N.w + N.colGap) - N.colGap;
  const height = N.pad + N.head + rows * (N.h + N.rowGap) - N.rowGap + N.below;
  const exit = {
    x: N.pad + exitCol * (N.w + N.colGap) - N.colGap / 2,
    y: N.pad + N.head + N.h / 2 - 20,
  };
  return {
    steps,
    cols,
    placed,
    edges,
    hasExit,
    width,
    height,
    exit,
    bottom: N.pad + N.head + rows * (N.h + N.rowGap) - N.rowGap,
  };
}

export function JourneyFlow({ journey }: { journey: Journey }) {
  const L = useMemo(() => layout(journey), [journey]);
  const byId = new Map(L.placed.map((p) => [p.step.id, p]));
  const [scale, setScale] = useState(1);
  const [sel, setSel] = useState<string | null>(L.steps[0]?.id ?? null);
  const box = useRef<HTMLDivElement>(null);
  const fit = () => {
    const w = box.current?.clientWidth ?? L.width;
    setScale(Math.max(0.5, Math.min(1, +((w - 8) / L.width).toFixed(2))));
  };
  useEffect(() => {
    fit(); /* fit once on open */ // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [L.width]);
  const zoom = (d: number) => setScale((s) => Math.max(0.4, Math.min(1.6, +(s + d).toFixed(2))));
  const selected = L.steps.find((s) => s.id === sel);

  function edgePath(from: Placed, to: Placed | "exit") {
    const a = from;
    const aR = { x: a.x + N.w, y: a.y + N.h / 2 },
      aL = { x: a.x, y: a.y + N.h / 2 },
      aB = { x: a.x + N.w / 2, y: a.y + N.h };
    if (to === "exit") {
      const e = { x: L.exit.x, y: L.exit.y + 20 };
      const dx = Math.max(40, (e.x - aR.x) / 2);
      return { ...bez(aR, { x: aR.x + dx, y: aR.y }, { x: e.x - dx, y: e.y }, e), back: false };
    }
    const b = to;
    const bL = { x: b.x, y: b.y + N.h / 2 },
      bT = { x: b.x + N.w / 2, y: b.y },
      bB = { x: b.x + N.w / 2, y: b.y + N.h };
    if (b.col > a.col) {
      const dx = (bL.x - aR.x) / 2;
      return { ...bez(aR, { x: aR.x + dx, y: aR.y }, { x: bL.x - dx, y: bL.y }, bL), back: false };
    }
    if (b.col === a.col && b.row === a.row + 1)
      return {
        d: `M${aB.x},${aB.y} L${bT.x},${bT.y - 2}`,
        mid: { x: aB.x, y: (aB.y + bT.y) / 2 },
        back: false,
      };
    if (b.col === a.col && b.row > a.row) {
      const bR = { x: b.x + N.w, y: b.y + N.h / 2 };
      return { ...bez(aR, { x: aR.x + 40, y: aR.y }, { x: bR.x + 40, y: bR.y }, bR), back: false };
    }
    if (b.col === a.col) {
      const bLL = { x: b.x, y: b.y + N.h / 2 };
      return {
        ...bez(aL, { x: aL.x - 40, y: aL.y }, { x: bLL.x - 40, y: bLL.y }, bLL),
        back: true,
      };
    }
    const y = L.bottom + N.below - 18;
    const start = { x: a.x, y: a.y + N.h * 0.78 };
    return { ...bez(start, { x: start.x - 48, y }, { x: bB.x, y }, bB), back: true };
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <Square className="size-3.5" />
          Step
        </span>
        <span className="inline-flex items-center gap-1">
          <Diamond className="size-3.5" />
          Decision
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-0 w-5 border-t-2 border-dashed border-muted-foreground" />
          Loops back
        </span>
        <div className="ml-auto inline-flex items-center gap-1" role="group" aria-label="Zoom">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8"
            aria-label="Zoom out"
            onClick={() => zoom(-0.1)}
          >
            <Minus className="size-4" />
          </Button>
          <span className="w-12 text-center tabular-nums">{Math.round(scale * 100)}%</span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-8"
            aria-label="Zoom in"
            onClick={() => zoom(0.1)}
          >
            <Plus className="size-4" />
          </Button>
          <Button type="button" variant="outline" size="sm" className="h-8" onClick={fit}>
            <Maximize2 className="size-3.5" />
            Fit
          </Button>
        </div>
      </div>
      <div ref={box} className="overflow-auto rounded-xl border bg-panel-grey-soft/60 py-4">
        {!L.steps.length ? (
          <p className="p-10 text-center text-sm text-muted-foreground">
            Add steps to see the flow.
          </p>
        ) : (
          <div style={{ width: L.width * scale, height: L.height * scale }} className="mx-auto">
            <div
              className="relative origin-top-left"
              style={{ width: L.width, height: L.height, transform: `scale(${scale})` }}
            >
              {L.cols.map((st, col) => (
                <div
                  key={st.id}
                  className="absolute rounded-lg"
                  style={{
                    left: N.pad + col * (N.w + N.colGap) - 12,
                    width: N.w + 24,
                    top: N.pad - 8,
                    height: L.bottom - N.pad + 20,
                    background: `${STAGE_COLORS[st.id]}0f`,
                    borderTop: `3px solid ${STAGE_COLORS[st.id]}`,
                  }}
                >
                  <p
                    className="truncate px-3 pt-1.5 text-xs font-semibold"
                    style={{ color: STAGE_COLORS[st.id] }}
                  >
                    {st.id}. {st.name}
                  </p>
                </div>
              ))}
              <svg
                width={L.width}
                height={L.height}
                className="absolute inset-0"
                aria-hidden="true"
              >
                <defs>
                  <marker
                    id="arrow"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M0,0 L10,5 L0,10 z" fill="#5b6b82" />
                  </marker>
                </defs>
                {L.edges.map((e, k) => {
                  const a = byId.get(e.from);
                  const b = e.to === "exit" ? "exit" : byId.get(e.to);
                  if (!a || !b) return null;
                  const p = edgePath(a, b);
                  return (
                    <g key={k}>
                      <path
                        d={p.d}
                        fill="none"
                        stroke="#5b6b82"
                        strokeWidth={1.6}
                        strokeDasharray={p.back ? "5 4" : undefined}
                        markerEnd="url(#arrow)"
                      />
                      {e.label && (
                        <text
                          x={p.mid.x}
                          y={p.mid.y + 4}
                          textAnchor="middle"
                          className="fill-primary text-[11px] font-semibold"
                          style={{ paintOrder: "stroke", stroke: "#f3f6f9", strokeWidth: 4 }}
                        >
                          {e.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
              {L.placed.map(({ step, x, y }) => {
                const c = STAGE_COLORS[step.stage];
                const teams = [...new Set(step.roles.map((r) => r.team))];
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setSel(step.id)}
                    aria-pressed={sel === step.id}
                    className={cn(
                      "absolute flex flex-col rounded-lg border-2 bg-card p-2.5 text-left shadow-card transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      sel === step.id ? "ring-2 ring-gold" : "",
                    )}
                    style={{
                      left: x,
                      top: y,
                      width: N.w,
                      height: N.h,
                      borderColor: step.kind === "decision" ? c : "transparent",
                      borderLeft: `5px solid ${c}`,
                    }}
                  >
                    <span
                      className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide"
                      style={{ color: c }}
                    >
                      {step.kind === "decision" ? (
                        <Diamond className="size-3" />
                      ) : (
                        <Square className="size-3" />
                      )}
                      {step.kind === "decision" ? "Decision" : "Step"} ·{" "}
                      {STEP_MODES[step.mode].label}
                    </span>
                    <span className="mt-1 line-clamp-2 text-[13px] font-semibold leading-snug text-primary">
                      {step.title || "Untitled"}
                    </span>
                    <span className="mt-auto truncate text-[11px] text-muted-foreground">
                      {teams.length
                        ? teams.map((t) => builderTeam(t).short).join(" · ")
                        : "No team yet"}
                    </span>
                  </button>
                );
              })}
              {L.hasExit && (
                <div
                  className="absolute flex items-center justify-center gap-1 rounded-full border-2 border-dashed border-muted-foreground/50 bg-card text-xs font-semibold text-muted-foreground"
                  style={{ left: L.exit.x, top: L.exit.y, width: 96, height: 40 }}
                >
                  <LogOut className="size-3.5" />
                  Exit
                </div>
              )}
            </div>
          </div>
        )}
      </div>
      {selected && <StepDetail journey={journey} step={selected} />}
    </div>
  );
}

function StepDetail({ journey, step }: { journey: Journey; step: JourneyStep }) {
  const st = stageById(step.stage);
  const title = (id: string) =>
    id === "exit" ? "Exit" : (journey.steps.find((s) => s.id === id)?.title ?? "Not linked");
  return (
    <section aria-label="Selected step" className="mt-3 rounded-xl border bg-card p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Pill style={{ background: STAGE_COLORS[step.stage], color: "white" }}>
          {st.id}. {st.name}
        </Pill>
        <Pill className="bg-secondary text-secondary-foreground">
          {step.kind === "decision" ? "Decision" : "Step"} · {STEP_MODES[step.mode].label}
        </Pill>
        <Link
          to="/journey/$id"
          params={{ id: journey.id }}
          search={{ section: "steps" }}
          hash={`step-${step.id}`}
          className="ml-auto text-xs font-medium text-sky hover:underline"
        >
          Edit this step
        </Link>
      </div>
      <h3 className="mt-2 text-lg font-semibold text-primary">{step.title}</h3>
      {step.description && <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>}
      {!!step.branches?.length && (
        <p className="mt-2 text-sm">
          <span className="font-semibold">Paths:</span>{" "}
          {step.branches.map((b) => `${b.label} → ${title(b.to)}`).join(" · ")}
        </p>
      )}
      {step.roles.length > 0 && (
        <table className="mt-3 w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs text-muted-foreground">
              <th className="py-1.5 pr-3 font-semibold">Team</th>
              <th className="py-1.5 pr-3 font-semibold">Does</th>
              <th className="py-1.5 font-semibold">Tool</th>
            </tr>
          </thead>
          <tbody>
            {step.roles.map((r, i) => (
              <tr key={i} className="border-b last:border-0">
                <td className="py-1.5 pr-3 font-medium">{builderTeam(r.team).name}</td>
                <td className="py-1.5 pr-3">{r.does}</td>
                <td className="py-1.5">{r.tool}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {STEP_QUESTIONS.some((q) => step.answers[q.id]) && (
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          {STEP_QUESTIONS.filter((q) => step.answers[q.id]).map((q) => (
            <div key={q.id}>
              <dt className="text-xs font-semibold text-primary">{q.label}</dt>
              <dd>{step.answers[q.id]}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
