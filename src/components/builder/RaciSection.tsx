import { Link } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import {
  BUILDER_TEAMS,
  ENABLEMENT_NOTE,
  RACI_CYCLE,
  RACI_LABEL,
  RACI_LETTERS,
  RACI_SETUP,
  RACI_STATUS,
  RACI_STYLE,
  setupRaciFor,
  type BuilderTeamId,
  type Raci,
} from "@/lib/builder/raci";
import type { Journey } from "@/lib/builder/model";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Update = (fn: (j: Journey) => Journey) => void;

export function RaciLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {RACI_LETTERS.map((l) => (
        <span key={l} className="inline-flex items-center gap-1.5">
          <span
            className="inline-flex h-5 min-w-8 items-center justify-center rounded border px-1 text-[11px] font-semibold"
            style={{ background: RACI_STYLE[l].bg, color: RACI_STYLE[l].fg }}
          >
            {l}
          </span>
          {RACI_LABEL[l]}
        </span>
      ))}
      <span>Blank = no role</span>
    </div>
  );
}

export function RaciSection({ j, update }: { j: Journey; update: Update }) {
  const rows = setupRaciFor(j);
  const changes = rows.reduce((n, r) => n + r.changed.length, 0);
  const flagged = rows.filter((r) => r.accountableCount !== 1).length;
  const cycle = (i: number, team: BuilderTeamId) =>
    update((x) => {
      const current = (setupRaciFor(x)[i]!.cells[team] ?? "") as Raci | "";
      const next = RACI_CYCLE[(RACI_CYCLE.indexOf(current) + 1) % RACI_CYCLE.length]!;
      const row = { ...(x.setupRaci?.[i] ?? {}), [team]: next };
      if ((RACI_SETUP.rows[i]!.cells[team] ?? "") === next) delete row[team];
      return { ...x, setupRaci: { ...(x.setupRaci ?? {}), [i]: row } };
    });

  return (
    <div>
      <p className="text-sm text-muted-foreground">
        {RACI_SETUP.lead} Select a cell to change its letter. Cells the room changes are outlined,
        so you can see where people see it differently from the proposal.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <RaciLegend />
        <span className="ml-auto text-xs font-medium text-primary">
          {changes} {changes === 1 ? "change" : "changes"} from the proposed RACI
          {flagged
            ? ` · ${flagged} ${flagged === 1 ? "activity needs" : "activities need"} one accountable team`
            : ""}
        </span>
        {changes > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => update((x) => ({ ...x, setupRaci: {} }))}
          >
            <RotateCcw className="size-4" />
            Back to proposed
          </Button>
        )}
      </div>
      <div className="mt-3 overflow-x-auto rounded-lg border">
        <table className="w-full min-w-[960px] border-collapse text-xs">
          <thead>
            <tr className="bg-[#0a4f8c] text-white">
              <th rowSpan={2} className="px-2 py-1.5 text-left font-semibold">
                Activity
              </th>
              <th colSpan={5} className="border-l border-white/30 px-2 py-1 font-semibold">
                Marketing
              </th>
              <th colSpan={5} className="border-l border-white/30 px-2 py-1 font-semibold">
                Partners
              </th>
              <th
                rowSpan={2}
                className="border-l border-white/30 bg-[#0f8f8c] px-2 py-1 font-semibold"
              >
                AI agents
              </th>
            </tr>
            <tr className="bg-[#0b2545] text-white">
              {BUILDER_TEAMS.filter((t) => t.id !== "ai").map((t) => (
                <th
                  key={t.id}
                  className="w-[72px] border-l border-white/20 px-1 py-1 font-medium leading-tight"
                >
                  {t.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.activity} className="border-t">
                <td className="px-2 py-1">
                  <span className="text-muted-foreground">{i + 1}</span> {r.activity}
                  {r.accountableCount !== 1 && (
                    <span className="ml-1 font-semibold text-[#a3195b]">
                      · {r.accountableCount ? "more than one accountable" : "no accountable team"}
                    </span>
                  )}
                </td>
                {BUILDER_TEAMS.map((t) => {
                  const v = r.cells[t.id];
                  const changed = r.changed.includes(t.id);
                  const proposed = r.proposed[t.id] ?? "no role";
                  return (
                    <td key={t.id} className="border-l p-0.5 text-center">
                      <button
                        type="button"
                        onClick={() => cycle(i, t.id)}
                        aria-label={`${r.activity}, ${t.name}: ${v ? RACI_LABEL[v] : "no role"}${changed ? `, changed from ${proposed}` : ""}`}
                        title={changed ? `Proposed: ${proposed}` : "Select to change"}
                        className={cn(
                          "h-7 w-full rounded text-[11px] font-semibold hover:opacity-80",
                          changed && "ring-2 ring-[#f2b705] ring-offset-1",
                        )}
                        style={
                          v
                            ? {
                                background: RACI_STYLE[v].bg,
                                color: RACI_STYLE[v].fg,
                                border: v === "I" ? "1px solid #c8ced6" : undefined,
                              }
                            : undefined
                        }
                      >
                        {v ?? ""}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        {ENABLEMENT_NOTE} {RACI_STATUS}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        Who runs and refines the journey once it is live (RACI 2) is shown in the{" "}
        <Link to="/workbench" className="font-medium text-sky hover:underline">
          marketing workbench
        </Link>
        .
      </p>
    </div>
  );
}
