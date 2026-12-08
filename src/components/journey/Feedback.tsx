import { useEffect, useState } from "react";
import { MessageSquare, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { REACTIONS, type Reaction } from "@/lib/map/data";
import type { MyResponse, StageSummary } from "@/lib/map/feedback";

export function StageFeedback({ stage, summary, mine, status, submit, remove, sessionScoped = false }: {
  sessionScoped?: boolean; stage: number; summary?: StageSummary | undefined; mine?: MyResponse | undefined; status: string;
  submit: (stage: number, r: Reaction | null, c: string, name: string) => Promise<boolean>;
  remove?: (stage: number, id?: string) => Promise<boolean>;
}) {
  const [comment, setComment] = useState(mine?.comment ?? "");
  const [name, setName] = useState(mine?.name ?? "");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState(false);
  useEffect(() => { setSaved(false); }, [stage]);
  useEffect(() => { setComment(mine?.comment ?? ""); }, [stage, mine?.comment]);
  useEffect(() => { if (mine?.name) setName(mine.name); }, [mine?.name]);

  const drop = async (id?: string) => { if (!remove) return; setRemoving(true); await remove(stage, id); setRemoving(false); };

  const send = async () => { if (!name.trim() || !comment.trim()) return; setBusy(true); const ok = await submit(stage, null, comment, name); setBusy(false); setSaved(ok); };
  return (
    <section className="rounded-2xl border bg-card p-4 shadow-card">
      <p className="eyebrow text-muted-foreground">Your reaction to this stage</p>
      <Textarea aria-label="Your reaction" className="mt-3" rows={3} maxLength={280} placeholder="Share your reaction…" value={comment} onChange={(e) => { setComment(e.target.value); setSaved(false); }} />
      {(comment.trim() || mine) && <div className="mt-3">
        <label htmlFor={`feedback-name-${stage}`} className="text-xs font-semibold">Your name</label>
        <Input id={`feedback-name-${stage}`} className="mt-1" autoComplete="name" maxLength={80} required value={name} onChange={(e) => { setName(e.target.value); setSaved(false); }} placeholder="Name to show with your feedback" />
        <p className="mt-1 text-xs text-muted-foreground">Your name and feedback will be visible to other attendees.</p>
      </div>}
      <Button className="mt-2 w-full" disabled={busy || !name.trim() || !comment.trim()} onClick={send}>
        {saved ? <><Check />{sessionScoped ? "Saved in this session" : "Saved — you can update it anytime"}</> : <><MessageSquare />{mine ? "Update my reaction" : "Share reaction"}</>}
      </Button>
      {status === "error" && <p className="mt-2 text-xs text-destructive">Couldn't reach the response store. Your walkthrough still works; try again shortly.</p>}

      <p className="mt-4 text-xs font-semibold">{sessionScoped ? "Reactions in this session" : "Reactions from all attendees"}</p>
      <ul className="mt-1 max-h-60 space-y-1.5 overflow-y-auto pr-1">
        {(summary?.comments ?? []).map((c, i) => (
          <li key={i} className="rounded-lg border p-2 text-sm">
            <div className="mb-1 flex items-start justify-between gap-2">
              <p className="text-xs font-semibold">{c.name ?? "Earlier anonymous feedback"}</p>
              {c.removable && remove && <button type="button" onClick={() => void drop(c.id)} disabled={removing} className="shrink-0 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive disabled:opacity-50">Remove</button>}
            </div>
            {c.reaction && <span className="mr-1.5 rounded-full bg-secondary px-1.5 text-[10px] font-semibold text-secondary-foreground">{REACTIONS.find((r) => r.id === c.reaction)?.label}</span>}{c.text}
          </li>
        ))}
        {!summary?.comments?.length && <li className="text-sm text-muted-foreground">No reactions shared yet for this stage.</li>}
      </ul>
    </section>
  );
}
