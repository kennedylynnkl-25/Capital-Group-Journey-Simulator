// Saved journeys live in this browser's storage (no schema change). Templates are read-only:
// the first edit to a template saves the user's own copy under the template's id.
import { useCallback, useEffect, useState } from "react";
import type { Journey } from "./model";
import { TEMPLATES } from "./templates";
import { BUILDER_TEAMS, LEGACY_TEAM_MAP } from "./raci";

const KNOWN = new Set<string>(BUILDER_TEAMS.map((t) => t.id));
/** Journeys saved before the switch to the RACI team list keep their roles under the new teams. */
export function migrateJourney(j: Journey): Journey {
  if (!j.steps.some((s) => s.roles.some((r) => !KNOWN.has(r.team)))) return j;
  return {
    ...j,
    steps: j.steps.map((s) => ({
      ...s,
      roles: s.roles.map((r) =>
        KNOWN.has(r.team) ? r : { ...r, team: LEGACY_TEAM_MAP[r.team] ?? "audience" },
      ),
    })),
  };
}

const KEY = "mapjs:journeys:v1";

function read(): Record<string, Journey> {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : {};
    if (!parsed || typeof parsed !== "object") return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, Journey>).map(([k, j]) => [k, migrateJourney(j)]),
    );
  } catch {
    return {};
  }
}
function write(all: Record<string, Journey>) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage full or unavailable */
  }
  try {
    window.dispatchEvent(new Event("mapjs:journeys"));
  } catch {
    /* not in a browser */
  }
}

/** A saved copy wins over the template it came from. */
export function loadJourney(id: string): Journey | undefined {
  return read()[id] ?? structuredClone(TEMPLATES.find((t) => t.id === id));
}
export function listJourneys(): { journey: Journey; saved: boolean }[] {
  const saved = read();
  const fromTemplates = TEMPLATES.map((t) => ({ journey: saved[t.id] ?? t, saved: !!saved[t.id] }));
  const own = Object.values(saved)
    .filter((j) => !j.templateId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((journey) => ({ journey, saved: true }));
  return [...fromTemplates, ...own];
}
export function saveJourney(j: Journey): Journey {
  const next = { ...j, updatedAt: new Date().toISOString() };
  write({ ...read(), [next.id]: next });
  return next;
}
export function deleteJourney(id: string) {
  const all = read();
  delete all[id];
  write(all);
}
/** For templates this restores the original example. */
export const resetJourney = deleteJourney;

export function useJourney(id: string) {
  // Server and first client render use the template (or nothing for own journeys) so hydration matches;
  // the saved copy loads right after.
  const [journey, setJourney] = useState<Journey | undefined>(() =>
    TEMPLATES.find((t) => t.id === id),
  );
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    setJourney(loadJourney(id));
    setLoaded(true);
  }, [id]);
  const update = useCallback((fn: (j: Journey) => Journey) => {
    setJourney((cur) => (cur ? saveJourney(fn(cur)) : cur));
  }, []);
  const reset = useCallback(() => {
    resetJourney(id);
    setJourney(loadJourney(id));
  }, [id]);
  return { journey, loaded, update, reset };
}

export function useJourneyList() {
  const [items, setItems] = useState(() => TEMPLATES.map((journey) => ({ journey, saved: false })));
  useEffect(() => {
    const on = () => setItems(listJourneys());
    on();
    window.addEventListener("mapjs:journeys", on);
    window.addEventListener("storage", on);
    return () => {
      window.removeEventListener("mapjs:journeys", on);
      window.removeEventListener("storage", on);
    };
  }, []);
  return items;
}
