import { useCallback, useEffect, useState, useRef } from "react";
import { sessionAction } from "./sessions";
import type { Reaction } from "./data";

export interface StageSummary {
  stage: number;
  clear: number;
  discuss: number;
  missing: number;
  comments: { text: string | null; reaction: Reaction | null; name?: string | null; id?: string; removable?: boolean }[];
}
export interface MyResponse { stage: number; reaction: Reaction | null; comment: string | null; name?: string | null }

/** Random per-browser id used only to de-duplicate responses and to scope removal. Never displayed. */
function participantId() {
  const k = "mapjs:pid";
  let v = localStorage.getItem(k);
  if (!v) {
    const b = new Uint8Array(16); crypto.getRandomValues(b);
    v = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(k, v);
  }
  return v;
}

/** Host capability lives only in this tab's storage; never in links or exports. */
function hostSecret(code: string) {
  try { return sessionStorage.getItem(`map-host:${code}`) ?? ""; } catch { return ""; }
}

export function useFeedback(scenarioId: string, sessionCode?: string, path: Record<string,string> = {}) {
  const currentScope=useRef(scenarioId+":"+(sessionCode??"legacy"));
  currentScope.current=scenarioId+":"+(sessionCode??"legacy");
  const [summary, setSummary] = useState<StageSummary[]>([]);
  const [mine, setMine] = useState<MyResponse[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");

  const load = useCallback(async () => {
    const scope=scenarioId+":"+(sessionCode??"legacy");
    try {
      if (sessionCode) {
        const session = await sessionAction("read", sessionCode, { _pid: participantId() }, hostSecret(sessionCode));
        if(currentScope.current!==scope)return;
        const rows = session.entries.filter(e=>e.kind==="feedback"&&e.scenario===scenarioId);
        setSummary(Array.from(new Set(rows.map(e=>e.step))).map(stage=>({stage,clear:0,discuss:0,missing:0,comments:rows.filter(e=>e.step===stage).map(e=>({text:String(e.payload['text']),reaction:null,name:String(e.payload['name']),id:e.id,removable:Boolean(e.mine)||session.isHost}))})));
        setMine([]); setStatus("ok"); return;
      }
      const { supabase } = await import("@/integrations/supabase/client");
      const pid = participantId();
      const [s, m] = await Promise.all([
        supabase.rpc("feedback_summary", { _scenario: scenarioId, _pid: pid }),
        supabase.rpc("feedback_mine", { _scenario: scenarioId, _pid: pid }),
      ]);
      if(currentScope.current!==scope)return;
      if (s.error || m.error) throw s.error ?? m.error;
      const groups = (s.data as unknown as { stage: number; clear: number; discuss: number; missing: number; comments: { text: string | null; reaction: Reaction | null; name?: string | null; mine?: boolean }[] }[]) ?? [];
      setSummary(groups.map(group=>({ ...group, comments: (group.comments ?? []).map(c=>({ text: c.text ?? null, reaction: c.reaction ?? null, name: c.name ?? null, removable: Boolean(c.mine) })) })));
      setMine((m.data as unknown as MyResponse[]) ?? []);
      setStatus("ok");
    } catch { if(currentScope.current===scope)setStatus("error"); }
  }, [scenarioId, sessionCode]);

  useEffect(() => {
    setSummary([]); setMine([]); setStatus("loading");
    void load();
    const t = window.setInterval(load, sessionCode ? 5000 : 30000);
    return () => window.clearInterval(t);
  }, [load]);

  const submit = useCallback(async (stage: number, reaction: Reaction | null, comment: string, name: string) => {
    if(sessionCode) {
      try { await sessionAction("feedback",sessionCode,{scenario:scenarioId,step:stage,text:comment.trim(),name:name.trim(),path,_pid:participantId()},hostSecret(sessionCode)); await load(); return true; }
      catch {setStatus("error");return false;}
    }
    const { supabase } = await import("@/integrations/supabase/client");
    const { error } = await supabase.rpc("feedback_submit_named", {
      _scenario: scenarioId, _stage: stage, _pid: participantId(), _reaction: reaction as unknown as string, _comment: comment.trim().slice(0, 280), _name: name.trim(),
    });
    if (error) { setStatus("error"); return false; }
    await load();
    return true;
  }, [scenarioId, sessionCode, path, load]);

  /** Remove one response: your own anywhere, or any record when this tab holds the host capability. */
  const remove = useCallback(async (stage: number, id?: string) => {
    if(sessionCode) {
      try { await sessionAction("remove",sessionCode,{id:id??"" ,_pid:participantId()},hostSecret(sessionCode)); await load(); return true; }
      catch {setStatus("error");return false;}
    }
    const { supabase } = await import("@/integrations/supabase/client");
    const { error } = await supabase.rpc("feedback_remove", { _scenario: scenarioId, _stage: stage, _pid: participantId() });
    if (error) { setStatus("error"); return false; }
    await load();
    return true;
  }, [scenarioId, sessionCode, load]);

  return { summary, mine, status, submit, remove };
}
