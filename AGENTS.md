<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
Rebuilt Dec 8, 2026 as a journey builder. These rules replace the earlier walkthrough rules; see CHANGELOG.md for each change.

- The shared Wordmark uses the supplied logo through a Lovable Assets pointer, with a proportionally padded local favicon derived from the same asset; preserve the original image pixels and aspect ratio.
- The app is a journey builder: pick one of three worked-example journeys or create your own, then work through seven sections in order (Meet the audience, Start with the brief, Steps and decisions, See the flow, Logic and rules, Roles at each step, KPIs/discussion/export). One section is open at a time; the open section lives in the URL (`?section=`) and Next/Back are plain links so they work even if scripts fail.
- Builder model and copy live in `src/lib/builder/model.ts`: the five activation stages (core stages, "For validation"), the CG brief sections and their weight per journey type (Nurture/Transactional/Update), Pull/Push step tags, the four questions asked at every step, rules, what-ifs and KPIs.
- The three worked examples live in `src/lib/builder/templates.ts` (Unknown to known: CI Pro registration; Institutional: Global Investment Summit; Advisor: Sales-led journey). They are illustrative and for validation.
- Journeys save in the browser (`src/lib/builder/store.ts`, key `mapjs:journeys:v1`). Editing an example saves the user's own copy, which can be reset. No database schema change was made for this.
- Export: a Word brief (`src/lib/builder/docx-export.ts`, loaded only on click) for people to read and attach in Workfront, and a Markdown file (`src/lib/builder/export.ts`) for agents. Both carry the brief, steps, roles with RACI letters, rules, what-ifs, KPIs, workshop input and both RACIs.
- The flow canvas (`src/components/builder/JourneyFlow.tsx`) lays steps out in stage columns, with zoom and fit; decisions draw their labeled paths, loops back are dashed.
- The marketing workbench (`/workbench`) is the run-and-tune view across all journeys, modeled on the Marketing Hub dashboard. Numbers are simulated and labeled as such; gaps in roles come from the journeys as built.
- Builder teams follow the future-state RACI columns in `src/lib/builder/raci.ts` (`BUILDER_TEAMS`: Audience team, Content teams, MAP Ops, TMT / MarTech, Marketing leadership, Marketing Enablement, Sales, I&A, EDO, Compliance & Legal, AI agents). Journeys saved with the earlier team ids are migrated on load. The legacy cross-journey and workshop pages still use `TEAMS` in `src/lib/map/data.ts`.
- The RACI (Chris, Dec 8, draft for reference) lives in `src/lib/builder/raci.ts`: RACI 1 (set up a journey) is an editable matrix in the builder's "Who sets it up (RACI)" section, with changes from the proposal outlined and stored per journey; RACI 2 (run and refine) shows in the workbench, where each signal names its RACI 2 activity and accountable team. Each step's roles carry a RACI letter, and the builder flags steps or activities without exactly one accountable team.
- Language: never use "handoff", "owner" or "confirm" in user-facing copy; say "alignment", and "MAP Ops" instead of "marketing operations". `src/test/builder.test.ts` fails if these words appear in the builder's data or screens.
- The old scenario walkthrough and the Pod Activity Timeline are retired. `/scenario/*` links redirect to the home page. The cross-journey exercise (`/coordination`) and workshop session records (`/workshop`) remain and still read `src/lib/map/data.ts`.
- Session feedback and decisions use capability-scoped `map_session_action`; host capabilities live only in same-origin tab storage; exports and participant links omit host credentials.
