# Change log

Plain-language record of changes, so each one can be reviewed or rolled back on its own.
Each entry matches one git commit.

## Dec 8, 2026

### 1. Removed the Pod Activity Timeline
- **What:** The "Pod Activity Timeline" option is gone from the home page, along with its page (`/pod`), canvas, governance panel, data and test.
- **Why:** Dec 7 notes: "Remove the pod activity timeline drop down option."
- **Roll back:** revert commit "Remove Pod Activity Timeline".

### 2. Journey builder foundations (no screens yet)
- **What:** Added the data behind the new "pick a journey or create your own" builder:
  - The five activation stages as the core stages (detail dropdowns are placeholders until the stages slide is in).
  - The CG brief template sections, with how much to fill for each journey type (Nurture, Transactional, Update).
  - Steps and decisions, each tagged Pull or Push, with roles (team, what they do, which tool) and the four workshop questions asked at every step.
  - Entry, exit and business rules; one "what if" per journey; sample KPIs; discussion questions.
  - The three workshop journeys as worked examples: Unknown to known (CI Pro registration), Global Investment Summit, and Sales-led advisor. Illustrative, for validation.
  - Saving in the browser: editing an example saves your own copy, which can be reset to the original.
  - Export to a Markdown brief and requirements file.
- **Also:** "Marketing Operations" is now "MAP Ops" across the app.
- **Why:** Dec 7 notes: "Build your own journey", "The three journeys", "The five activation stages", "Output", "Language".
- **Roll back:** revert commit "Journey builder foundations".

### 3. Activation stages slide content
- **What:** Added the slide's "Why it matters", "What good looks like" and "What we want to avoid" to the stages. "Hand off to Sales" is worded as "Sales gets the lead" and "Clear lead alignment with Sales". Per-stage detail (touchpoints, activities, AI use cases, outputs) waits for the appendix (p. 18).
- **Why:** Dec 7 notes: "The five activation stages" and "Language".
- **Roll back:** revert commit "Add Activation Stages slide content".

### 4. Journey builder screens
- **What:** A new page for each journey (`/journey/...`) with seven sections that open in order. Opening the next section closes the one above.
  1. **Meet the audience:** name, audience, intended outcome, a few context bullets, and what the journey tests.
  2. **Start with the brief:** pick Nurture, Transactional or Update; the CG brief sections show how much to fill for that type. Sections the type doesn't need are folded away.
  3. **Steps and decisions:** grouped under the five stages, with a short header and a "Stage detail" dropdown. Each step is editable: Step or Decision, Pull or Push, stage, what happens, where it goes next (decisions get labeled paths). Add, reorder and remove steps.
  4. **See the flow:** the journey drawn in stage columns, centered with margins, with zoom in, zoom out and fit. Select a step to see its teams and tools below.
  5. **Logic and rules:** entry, exit and business rules, plus "what if" scenarios (Compliance blocks a step, a competing signal comes in) with a space for how the room resolved it.
  6. **Roles at each step:** for each step, which team does what in which tool; the four workshop questions; and where teams agree or disagree and how it's resolved.
  7. **KPIs, discussion and export:** sample KPIs, discussion questions, and Export (download or copy a Markdown file, with a preview).
- **Also:** "Create your own" (`/new`) starts a journey from a blank brief or a copy of an example. Everything saves in the browser as you type. Next and Back are plain links, so moving between sections works even if the page's scripts are blocked.
- **Why:** Dec 7 notes: "Build your own journey", "Journey walkthrough", "Canvas", "Workshop activity", "Output".
- **Roll back:** revert commit "Journey builder screens".

### 5. New home page
- **What:** Straight to "Pick a journey or create your own": the three journeys side by side plus a "Create your own" card. The Audience / Internal workflow choice is gone. Below: how the simulator works in seven steps, the five stages (For validation) with the slide's "why it matters" detail in a dropdown, and links to the workbench, cross-journey exercise and workshop records.
- **Why:** Dec 7 notes: "Entry and navigation".
- **Roll back:** revert commit "New home page".

### 6. Marketing workbench
- **What:** A run-and-tune page (`/workbench`) across every journey built, modeled on Chris's Marketing Hub screens: a summary strip, ranked signals that each lead to an action in a named tool (Workfront, AJO, Salesforce), and a health table of journeys. Numbers are simulated and labeled as such; "steps without a team" and "missing workshop input" are real, from the journeys as built. It is its own page, reached from Export and the header, not a pop-up inside the steps.
- **Why:** Dec 7 notes: "Dashboard / marketing workbench".
- **Roll back:** revert commit "Marketing workbench".

### 7. Retired the old walkthrough
- **What:** The scenario walkthrough pages and their components are removed; old `/scenario/...` links go to the home page. The workshop records page now links to the new journeys. Three phrases on the cross-journey page reworded to avoid "confirm" and "owner". AGENTS.md project rules rewritten for the builder so Lovable doesn't steer back to the old design.
- **Why:** Decision on Dec 8: one builder, with the three journeys as templates.
- **Roll back:** revert commit "Retire old walkthrough".

### 8. RACI teams, set-up RACI and Word export
- **What:**
  - **Teams:** the builder now uses the RACI columns: Audience team, Content teams, MAP Ops, TMT / MarTech, Marketing leadership, Marketing Enablement, Sales, I&A, EDO, Compliance & Legal, AI agents. In the examples, specialties that folded into Content teams keep a prefix ("Experiential:", "Editorial:"). Journeys saved earlier are moved onto the new teams automatically.
  - **Roles at each step:** each team gets a RACI letter (A/R, A, R, C, I). A step without exactly one accountable team is flagged.
  - **New section "Who sets it up (RACI)":** RACI 1 as an editable matrix, pre-filled with Chris's proposed letters. Select a cell to change it; changed cells are outlined, with a count and "Back to proposed". Activities without exactly one accountable team are flagged.
  - **Workbench:** each signal shows its RACI 2 activity, the accountable team and who's responsible; the filter chips are by accountable team; RACI 2 is shown in full with rows that have open signals highlighted.
  - **Export:** "Download Word brief" (.docx) is now the main export: brief, steps by stage, role tables with RACI letters, rules, what-ifs, KPIs, discussion questions and the workshop input, then both RACIs in color on landscape pages, with the room's changes marked. Markdown stays as "Markdown for agents" and carries the same RACI tables.
  - **Wording:** the slides' "Confirm data readiness", "Sales hand-off" and "accountable owner" are reworded to "Check data readiness", "lead alignment with Sales" / "leads sent to Sales", and "accountable team".
- **Why:** Dec 8: Chris's updated RACI (appendix A3, slides 18 and 19); Word chosen as the readable export; answers Brett's question on how the simulator connects to the future-state RACI.
- **Roll back:** revert commit "RACI teams, set-up RACI and Word export".

### 9. Test build outside Lovable
- **What:** A browser-only build of the same app (`spa/`, `vite.spa.config.ts`, output in `dist-spa/`, not committed) for testing as a private Claude artifact link. It has no backend: Supabase settings are not bundled, so workshop session records and session feedback don't work there. Navigation is in memory, so reloading returns to the home page; saved journeys stay in the browser. The Lovable build is unchanged apart from two small things: downloads go through a `saveFile` helper (uses the host's save prompt inside a Claude artifact, a normal browser download elsewhere), and the logo path follows the build's base path.
- **Roll back:** revert commit "Test build outside Lovable".
