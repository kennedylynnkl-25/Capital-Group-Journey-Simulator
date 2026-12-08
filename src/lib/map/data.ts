// Source-informed workshop interpretations draw on the seven uploaded materials. Team labels follow the user's strict taxonomy.
export type PatternId = "core" | "shared" | "partner";
export type TeamId = "audience" | "product" | "editorial" | "experiential" | "operations" | "brand" | "platforms" | "media" | "insights" | "sales" | "legal";
export const SOURCE_GAP = "Not specified in source materials";
export const PATTERNS: { id: PatternId; label: string; hint: string }[] = [
  { id: "core", label: "Core journey team", hint: "Own the audience journey, guided by business goals and Sales priorities, with audience coordination and journey accountability to agree" },
  { id: "shared", label: "Shared capability", hint: "Shared Marketing teams contribute craft and capability across journeys without implying reporting-line changes" },
  { id: "partner", label: "Partner function", hint: "Insights & Analytics, Sales and Legal & Compliance contribute from outside Marketing" },
];
export interface Team { id: TeamId; name: string; short: string; pattern: PatternId; contribution: string }
const TEAM_CONTRIBUTIONS: Record<TeamId, string> = {
  "audience": "Bring audience context, targeted activation and Sales enablement. Propose coordination across journeys; journey accountability is a separate decision.",
  "product": "Co-create the brief and experience. Bring proposition, audience insight, core product content and broader programs.",
  "editorial": "Bring firm perspectives and actively help design useful education; keep editorial distinct from product proposition.",
  "experiential": "Run events and webinars. Share topics and participation information to guide follow-up.",
  "operations": "Validate initial builds, monitor configured execution and resolve delivery exceptions.",
  "brand": "Adapt layouts and creative assets to keep the experience consistent with brand standards.",
  "platforms": "Support platform and data design, including identity, consent, preferences and journey connections.",
  "media": "Plan paid reach and align messages and creative with the wider journey.",
  "insights": "Evaluate journey data, tests and Sales feedback to improve client and business outcomes.",
  "sales": "Own advisor conversations. Share needs, useful content and conversation or meeting outcomes.",
  "legal": "Independently review content and references. Require changes or give human clearance; reuse and release rules remain to agree."
};
export const TEAMS: Team[] = [
  { id: "audience", name: "Client / Audience Marketing", short: "Client / Audience Marketing", pattern: "core", contribution: TEAM_CONTRIBUTIONS.audience },
  { id: "product", name: "Product Marketing", short: "Product Marketing", pattern: "shared", contribution: TEAM_CONTRIBUTIONS.product },
  ...([ ["editorial", "Content & editorial"], ["experiential", "Experiential Marketing"], ["operations", "MAP Ops"], ["brand", "Brand & creative"], ["platforms", "Marketing technology & data platforms"], ["media", "Media & advertising"] ] as [TeamId, string][]).map(([id, name]) => ({ id, name, short: name, pattern: "shared" as const, contribution: TEAM_CONTRIBUTIONS[id] })),
  ...([ ["insights", "Insights & Analytics"], ["sales", "Sales"], ["legal", "Legal & Compliance"] ] as [TeamId, string][]).map(([id, name]) => ({ id, name, short: name, pattern: "partner" as const, contribution: TEAM_CONTRIBUTIONS[id] })),
];
export function teamById(id: TeamId): Team { const team = TEAMS.find(t => t.id === id); if (!team) throw new Error(`Unknown journey team: ${id}`); return team; }
export const AI_PROPOSAL = "AI can summarize the inputs, draft an output and flag missing information for the team to check. People verify accuracy and choose the next action; AI does not send, publish, approve content or determine consent or suitability.";
export const TEAM_AI = Object.fromEntries(TEAMS.map(t => [t.id, AI_PROPOSAL])) as Record<TeamId, string>;
export const ENABLERS = { platforms: "Architecture assessment: capability boundaries, ownership and connections remain proposed or open" } as const;
export type EnablerId = keyof typeof ENABLERS;
export interface Activity { open?: string; team?: TeamId; source?: string; ai?: string; work: string; input: string; output: string; dependency?: string; enablers?: EnablerId[]; track?: string; checkpoint?: string }
export interface Handoff { from?: TeamId; to?: TeamId; what: string; detail: string; source?: string; track?: string }
export interface Stage { label: string; kind?: string; summary: string; activities: Activity[]; handoffs: Handoff[] }
export type ArchStatus = "proposed" | "constraint" | "open" | "planned";
export const ARCH_STATUS: Record<ArchStatus, { label: string; hint: string }> = {
  proposed: { label: "Proposed", hint: "Alpha POV, not an approved CG decision or live capability" },
  constraint: { label: "Reported current-state constraint", hint: "Assessment/interview report; not yet validated with CG" },
  planned: { label: "Planned / not live", hint: "Planned, not live; timing is not a confirmed commitment" },
  open: { label: "Open decision / to validate", hint: "Unspecified or unresolved workshop question" },
};
export type ArchLayer = "Signal / trigger" | "Identity & profile" | "Consent & preferences" | "Audience & decisions" | "Content & activation" | "Sales return" | "Measurement" | "Cross-cutting";
export interface ArchNote { layer: ArchLayer; status: ArchStatus; text: string }
export const TEAM_TECHNOLOGY: Record<TeamId, { title: string; description: string; layers: ArchLayer[] }> = {
  audience: { title: "Profile & journey decisioning", description: "Available profile and interaction information helps connect this work to the journey. Proposed decisioning supports a human choice of the next play; learning returns to the journey backlog.", layers: ["Signal / trigger", "Identity & profile", "Audience & decisions", "Measurement"] },
  product: { title: "Product content & program context", description: "Versioned proposition, references and program plans connect the joint brief to reviewed content and broader paid activity. Readiness and repositories need validation.", layers: ["Content & activation", "Measurement"] },
  editorial: { title: "Reusable content & composition", description: "Content fragments and reusable core material support this activity’s resources and variants. Composition connects the material to review and delivery without treating a draft as approved content.", layers: ["Content & activation", "Cross-cutting"] },
  experiential: { title: "Event participation & follow-up", description: "Registration, attendance and resource interactions can inform this event work and the next useful touch. Event information needs a defined connection back to the ongoing journey.", layers: ["Signal / trigger", "Content & activation", "Measurement"] },
  operations: { title: "Journey build & delivery", description: "Channel activation capabilities support building, testing and delivering the planned experience. Identity, permission checks and delivery observations help prepare this activity; people retain release control.", layers: ["Content & activation", "Consent & preferences", "Audience & decisions", "Cross-cutting"] },
  brand: { title: "Creative assets & reusable components", description: "Reusable assets and composition capabilities support adapting reviewed material for this activity’s formats, keeping creative preparation connected to the review and delivery flow.", layers: ["Content & activation", "Cross-cutting"] },
  platforms: { title: "Identity, permissions & connections", description: "Profile, master data and permission capabilities provide the proposed foundation for joining this work to the journey. Connection design keeps identity, consent and preferences distinct rather than assuming they are already resolved.", layers: ["Identity & profile", "Consent & preferences", "Audience & decisions", "Cross-cutting", "Signal / trigger"] },
  media: { title: "Paid-channel activation", description: "Paid-channel capabilities support presenting the reviewed message and creative. Response observations can contribute to journey learning; audience connections and delivery controls still need agreed designs.", layers: ["Content & activation", "Audience & decisions", "Measurement"] },
  insights: { title: "Journey measurement & learning", description: "Journey observations, experiments and human feedback support this readout. A proposed shared metric tree connects content engagement with conversations and business outcomes, not opens alone.", layers: ["Measurement", "Sales return", "Cross-cutting"] },
  sales: { title: "Relationship context & feedback", description: "CRM relationship context and a useful topic/engagement summary can prepare this human conversation. Capturing what was heard and the outcome can help the next journey interaction.", layers: ["Sales return", "Identity & profile", "Cross-cutting"] },
  legal: { title: "Content review & approval flow", description: "The proposed content flow brings drafts and supporting references into human review, then carries the review outcome into composition and delivery. Technology does not make the approval decision.", layers: ["Content & activation", "Cross-cutting"] },
};
export interface Track { id: string; label: string; note: string }
export interface Scenario { id: string; letter: string; title: string; tagline: string; situation: string; signal: string; why: string; background: string[]; tracks?: Track[]; stageNoun: string; stages: Stage[]; outcomeNote?: string }
export const MODEL_CAVEAT = "Illustrative learning experience based on a proposed operating model—not an approved CG process, staffing plan or live integration.";
export const MAP_NORTH_STAR = "Every audience gets the right message in the right channel at the moment it matters, so each audience recognizes Capital Group as a relevant partner of choice, in service of business growth and retention.";
export const TRIGGER_CAVEAT = "A trigger is an observable action that can inform a useful next touch—not eligibility, suitability or product fit.";
export const GUIDING_PRINCIPLES = [
  { title: "Journeys over channels", meaning: "Organize around audiences and journeys, with teams working toward a shared client and business outcome." },
  { title: "One clear owner per journey", meaning: "Assign one accountable owner, with decision rights agreed up front." },
  { title: "Plan for always-on activation", meaning: "Run journeys continuously, responding to audience signals. Campaigns become bursts within those journeys." },
  { title: "Shared standards, local freedom", meaning: "Share audience definitions, data, brand and measurement standards, while giving teams freedom to tailor execution." },
  { title: "Guardrails by design", meaning: "Build compliance and AI controls into the work from the start, with humans retaining judgment and accountability." },
  { title: "Journey-level measurement", meaning: "Measure the whole journey and feed results back to Sales and Marketing to determine the next action." },
] as const;
// Each row aligns to a canonical stage; null means the principle is not a direct focus of this step.
export const PRINCIPLE_APPLICATIONS: Record<string, [string | null, string | null, string | null, string | null, string | null, string | null][]> = {
  "etf-launch": [
    [null, null, null, "Keep a shared core narrative and references; leave audience tailoring to the next step.", "Use supplied product material, retain references and have people verify any AI draft. A general narrative is not yet cleared content.", null],
    ["Use audience goals and Sales priorities to shape the launch brief before choosing formats.", "Client / Audience Marketing sets the proposed journey purpose; Content & editorial and Brand & creative contribute adaptations, not competing journey ownership.", "Decide how the update burst connects to education or conversation after launch; a standalone exception needs a deliberate choice.", "Tailor the learning moment and creative while retaining the core story, supporting references and shared brand standards.", null, null],
    [null, null, null, null, "Resolve review comments and retain the human review record; AI flags issues but cannot clear or release material.", null],
    ["Connect the update, resource and requested Sales discussion into one experience instead of separate channel launches.", null, "Treat launch as a burst: responses inform the continuing education or conversation play.", null, "Validate permissions, channel sequence and release controls before implementation; people retain release decisions.", null],
    [null, null, "End the update burst, not the relationship; learning shapes the next useful touch.", null, null, "Combine delivery, resource use and Sales conversation feedback, then return findings to the journey backlog."],
  ],
  "ria-model-portfolio": [
    ["Read Scott’s resource click in the context of journey movement and health—not as an isolated email result.", null, "Use the observable resource interaction to prepare a relevant next learning moment in the ongoing relationship.", null, "A person interprets the signal; no score, eligibility decision or automatic inclusion is implied.", null],
    [null, null, null, "Adapt approved core content and brand assets without losing shared references and review standards.", "Legal & Compliance makes the human review decision; AI-assisted adaptations do not bypass review.", null],
    ["Connect resource, newsletter, web and event possibilities as one proposed play—not a fixed channel checklist.", null, "Let expressed interests inform the next interaction; an announced update may be a burst within the relationship.", null, "Build and test before delivery; competing journeys, permissions and contact arrangements need agreed controls.", null],
    ["Bring the learning topic into a human Sales conversation and carry what was heard back into Marketing.", null, "Use the conversation to choose a relevant next resource or meeting preparation rather than ending the journey at handoff.", null, null, "Return what was heard, what content helped and the conversation or meeting outcome—not only digital engagement."],
    [null, null, "Feed the learning back into the next cycle instead of treating measurement as the final campaign report.", null, null, "Combine the two-version comparison with delivery health and business-outcome feedback to determine the next action."],
  ],
  "webinar-follow-up": [
    [null, null, null, "Use consistent event and registration information while tailoring the topic and acknowledgement.", null, null],
    [null, null, null, "Keep joining details consistent while tailoring the message to available registration context.", "Agree reminder timing and contact arrangements; do not assume automatic status updates or release controls.", null],
    [null, null, null, "Define consistent participation fields while allowing different attended and missed-session experiences.", null, "Keep participation context available alongside follow-up resource use and human feedback."],
    ["Connect a session resource or recording to further education or a requested Sales conversation.", null, "Return the event moment to the ongoing relationship with a useful next interaction, not an endless reminder play.", null, null, null],
    [null, null, "Close the focused event play while keeping the audience relationship open to the next useful moment.", null, null, "Combine participation, resource engagement and returned human feedback to shape the next action."],
  ],
  "schedule-meeting": [
    ["Treat the meeting request as a relationship need, with acknowledgement and topic context serving the conversation.", null, null, null, null, null],
    [null, null, null, "Keep identity, consent and preferences distinct and consistent; tailor coordination only from resolved context.", "Keep unknowns visible and validate permission handling; a proposed identity or consent service is not live authorization.", null],
    ["Coordinate the meeting request with other journey activity so the advisor receives one coherent response.", "Client / Audience Marketing connects the request to Sales; Marketing Operations prepares arrangements. Coordination and decision boundaries remain to agree.", null, null, null, null],
    [null, null, "Prepare relevant material and continue from what was heard instead of repeating an irrelevant follow-up play.", null, null, "Return what was heard, what helped and the meeting or conversation result to improve Marketing’s next action."],
    [null, null, "Use meeting learning to refine the continuing journey, with no guaranteed sales outcome or automatic opportunity.", null, null, "Combine interaction outcomes and useful-content feedback, then feed the learning back to Sales and Marketing."],
  ],
};
export const SOURCE_SCOPE = "Basis: seven uploaded core materials. Source examples, Alpha proposals and simulator interpretations are distinguished from reported constraints, future plans and open architecture decisions. Interpretations make the journeys concrete; they do not establish real client data, product facts or CG policy.";
export const SCENARIOS: Scenario[] = [
  {
    "id": "etf-launch",
    "letter": "A",
    "title": "Product launch within an ongoing journey",
    "tagline": "",
    "situation": "Introduce a product update within an ongoing advisor journey. Turn the supplied narrative into clear, audience-relevant content, review and share it, then use responses and Sales feedback to improve the next interaction.",
    "signal": "A product narrative is supplied for an upcoming launch or update, starting the work on the core story.",
    "why": "",
    "background": [],
    "stageNoun": "Journey step",
    "stages": [
      {
        "label": "Core story",
        "kind": "Journey step",
        "summary": "The product narrative is supplied to Content & editorial, which adapts it into a general narrative explaining the update. Audience-specific planning and adaptation happen in the next step.",
        "activities": [
          {
            "team": "editorial",
            "work": "Rewrite the supplied product narrative as a clear explanation of the update. Leave audience-specific versions for the next step.",
            "input": "Supplied product narrative and its supporting product/investment material.",
            "output": "Draft general narrative and supporting references, ready for audience-journey planning and adaptation in the next step.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "ai": "AI can draft a general narrative from the supplied product narrative and supporting material. Content & editorial checks accuracy and edits the draft; AI does not invent product facts, approve or publish."
          }
        ],
        "handoffs": [
          {
            "from": "editorial",
            "to": "audience",
            "what": "General narrative and supporting references",
            "detail": "The general narrative gives the Client / Audience Marketing the starting point for journey planning, before Content & editorial tailors it to the audience’s learning moment.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Audience adaptation",
        "kind": "Journey step",
        "summary": "Client / Audience Marketing uses the core story, audience business goals and Sales priorities to decide how the update fits the ongoing advisor journey. The launch brief guides Content & editorial’s audience adaptations and Brand & creative’s assets; the proposed variants then move into independent review.",
        "activities": [
          {
            "team": "audience",
            "work": "Decide where the update belongs in the advisor journey, then write a launch brief explaining its purpose and the next interaction to offer.",
            "input": "Core story and supporting references, audience business goals, Sales priorities and the current journey/backlog.",
            "output": "Proposed launch brief: purpose of the burst, audience context, intended journey moments and next-interaction options for Content & editorial.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Confirm whether the update belongs inside the ongoing journey or needs a standalone campaign. Use reviewed product facts."
          },
          {
            "team": "editorial",
            "work": "Write audience-facing messages that explain the update, introduce a related resource and offer a useful next step.",
            "input": "Core narrative, supporting references and the brief’s intended journey moments.",
            "output": "Draft audience-facing variants: update explanation, related resource copy and a possible next-interaction invitation for Legal & Compliance review.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "ai": "AI can draft step-specific variants from approved core content and the brief for Content & editorial to edit. Brand & creative checks presentation and Legal & Compliance makes the human review decision. AI does not publish or approve."
          },
          {
            "team": "brand",
            "work": "Design the layouts and visuals for the planned messages, using shared brand standards.",
            "input": "Draft content variants, brand standards and reusable design components.",
            "output": "Adapted email/web/enablement layouts and asset references to accompany the content review.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Agree which channel formats are needed for this activation."
          }
        ],
        "handoffs": [
          {
            "from": "editorial",
            "to": "legal",
            "what": "Draft audience variants and supporting references",
            "detail": "The proposed review bundle keeps each message linked to its core narrative and identifies what changed.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          },
          {
            "from": "brand",
            "to": "legal",
            "what": "Adapted layouts and asset references",
            "detail": "Visual context accompanies the copy so the proposed review considers the whole communication.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Review",
        "kind": "Journey step",
        "summary": "Legal & Compliance reviews the new or changed content and its supporting references. Content & editorial resolves feedback; reviewed variants and the human review record move to Marketing Operations for build, with release conditions still to validate.",
        "activities": [
          {
            "team": "legal",
            "work": "Check the draft messages, layouts and supporting references. Record required changes or confirm which versions are cleared.",
            "input": "Draft copy, creative layouts, core material, supporting references and identified changes.",
            "output": "Human review comments or clearance, with the material/version covered, for Content & editorial and Marketing Operations.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Review scope, reuse rules, approval evidence and release authority are CG decisions to validate; no approval guarantee or deadline.",
            "ai": "AI can compare drafts with approved core material and available claim/disclosure references, then explain review flags for Legal & Compliance. Missing references are flagged, not filled in. Only a person clears material."
          },
          {
            "team": "editorial",
            "work": "Edit the messages to address review comments, then return the revised versions for checking.",
            "input": "Human review comments, affected variants and their core references.",
            "output": "Revised content bundle and a record of resolved/open changes for Legal & Compliance to check before activation.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "ai": "AI can draft step-specific variants from approved core content and the brief for Content & editorial to edit. Brand & creative checks presentation and Legal & Compliance makes the human review decision. AI does not publish or approve."
          }
        ],
        "handoffs": [
          {
            "from": "legal",
            "to": "editorial",
            "what": "Review comments and required changes",
            "detail": "Comments linked to the affected variants, required changes and items that need another review.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          },
          {
            "from": "legal",
            "to": "operations",
            "what": "Reviewed content and human review record",
            "detail": "The proposed build input identifies which versions were reviewed; unresolved changes stay visible rather than implying automatic release.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Activation",
        "kind": "Journey step",
        "summary": "Marketing Operations builds and tests the update experience using reviewed material and Client / Audience Marketing’s proposed play. The audience can read the update and choose a useful resource or conversation; delivery observations return to learning rather than ending the journey at launch.",
        "activities": [
          {
            "team": "operations",
            "work": "Build the planned update messages with reviewed content, then test their content, links and delivery setup.",
            "input": "Reviewed content/layouts, human review record and proposed play/channel choices.",
            "output": "Tested communication set, proposed delivery sequence and delivery observations for Client / Audience Marketing and Insights & Analytics.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Agree channel sequence, permissions, release controls and connections before implementation."
          },
          {
            "team": "audience",
            "work": "Review what advisors explored or asked about, then choose relevant education, a session or a Sales conversation to offer next.",
            "input": "Update/resource engagement, expressed interests and any human conversation request.",
            "output": "Proposed next touch: related education, a session or relevant Sales discussion, carried within the existing relationship.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          }
        ],
        "handoffs": [
          {
            "from": "operations",
            "to": "insights",
            "what": "Delivery observations and update/resource responses",
            "detail": "Delivery observations and resource responses show what the audience encountered and chose to explore.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          },
          {
            "from": "audience",
            "to": "sales",
            "what": "Requested conversation and relevant topic",
            "detail": "The expressed discussion topic and relevant content help Sales prepare a useful conversation.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Learn",
        "kind": "Journey step",
        "summary": "Insights & Analytics interprets engagement, delivery health and returned Sales feedback. Client / Audience Marketing uses the readout to revise the content and next play; the time-bound update ends while the advisor relationship continues.",
        "activities": [
          {
            "team": "insights",
            "work": "Compare delivery results, resource use and Sales feedback to explain what the update achieved and what needs improvement.",
            "input": "Delivery observations, resource interactions, content reuse evidence and Sales conversation/meeting feedback.",
            "output": "Journey readout: what content helped, where interaction stalled and what to test next, for the Client / Audience Marketing.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Metric definitions and connected returns remain to agree.",
            "ai": "AI can summarize the journey readout, delivery observations and Sales feedback for Insights & Analytics and the Client / Audience Marketing to verify. People verify the findings and decide on changes."
          },
          {
            "team": "audience",
            "work": "Use the findings and Sales feedback to choose the next resource or conversation and request any content changes.",
            "input": "Reviewed journey findings and Sales feedback about audience needs and useful material.",
            "output": "Updated backlog, content refinements and a proposed next learning/resource/conversation play.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          }
        ],
        "handoffs": [
          {
            "from": "insights",
            "to": "audience",
            "what": "Reviewed findings and next-test suggestions",
            "detail": "Learning returns to the journey/backlog rather than creating a one-off campaign endpoint.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      }
    ]
  },
  {
    "id": "ria-model-portfolio",
    "letter": "B",
    "title": "RIA model portfolio engagement",
    "tagline": "",
    "situation": "Build on an RIA advisor’s interest in model portfolios. Choose useful follow-up education, adapt the content and support a relevant Sales conversation, then use what is learned to shape the next touch.",
    "signal": "An advisor clicks a model portfolio resource shared after a session, creating a starting point for educational follow-up.",
    "why": "",
    "background": [],
    "stageNoun": "Journey step",
    "stages": [
      {
        "label": "Signal received",
        "kind": "Journey step",
        "summary": "Client / Audience Marketing reviews journey entries, movement, stalls and delivery health, then consider Scott’s clicked follow-up resource. Profile information supports a human choice of a relevant play; the example uses observable behavior, not suitability or a qualifying score.",
        "activities": [
          {
            "team": "audience",
            "work": "Review journey progress and Scott’s resource click or session attendance, then choose a relevant educational follow-up.",
            "input": "Proposed journey scorecard, Scott’s resource click or session attendance, available profile context and audience definitions.",
            "output": "Human-confirmed intent/moment and proposed education play for content preparation and activation.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Actual trigger catalog, overlap ownership and classification rules remain open.",
            "ai": "AI can suggest a topic or play and flag overlaps using available interaction and profile information. Client / Audience Marketing verifies the evidence and confirm or override the suggestion; no autonomous classification or send."
          },
          {
            "team": "platforms",
            "work": "Bring together available advisor information and resource or session interactions. Flag information that cannot yet be linked reliably.",
            "input": "Available contact/profile information and observed resource/session interaction.",
            "output": "Proposed context package linking known information, interaction and unresolved identity items for the Client / Audience Marketing.",
            "source": "Source-informed interpretation · Architecture Assessment / Part 2 + RIA + Operating Model Designer · Alpha proposals",
            "open": "Party ID is the identity anchor in CG’s proposed architecture. Agree profile fields, identity matching and data contracts before implementation."
          },
          {
            "team": "experiential",
            "work": "Share the session topic and available attendance information so the follow-up reflects what the advisor explored.",
            "input": "A model portfolio session and its attendance observation in this example.",
            "output": "Session/topic and attendance indication to consider alongside the resource interaction.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Agree the event data source and information passed into the journey."
          }
        ],
        "handoffs": [
          {
            "from": "experiential",
            "to": "audience",
            "what": "Session topic and attendance observation",
            "detail": "A proposed event-to-journey input informs a useful resource follow-up.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          },
          {
            "from": "platforms",
            "to": "audience",
            "what": "Available profile/interaction context and unknowns",
            "detail": "Available profile information, the observed interaction and identity questions needing resolution. Profile connections remain to be designed.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Education touch",
        "kind": "Journey step",
        "summary": "Content & editorial maps approved core content to Scott’s model portfolio topic. Brand & creative adapts the assets, Marketing Operations copy edits, and Legal & Compliance makes the independent review decision before the proposed education touch is used.",
        "activities": [
          {
            "team": "editorial",
            "work": "Use approved core material to write a resource or newsletter message about the advisor’s model portfolio topic.",
            "input": "Approved core material, topic expressed through the session/resource and the proposed education play.",
            "output": "Step-specific resource/newsletter variants and supporting references for adaptation and human review.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "ai": "AI can draft step-specific variants from approved core content and the brief for Content & editorial to edit. Brand & creative checks presentation and Legal & Compliance makes the human review decision. AI does not publish or approve."
          },
          {
            "team": "brand",
            "work": "Create layouts and visuals for the educational messages using reusable assets and brand standards.",
            "input": "Draft variants, brand standards and reusable components.",
            "output": "Consistent layouts/assets accompanying the education review bundle.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          },
          {
            "team": "operations",
            "work": "Edit the draft resource and newsletter messages for clarity and consistency before review.",
            "input": "Draft variants and mapped resource/newsletter layouts.",
            "output": "Copy-edited material for Legal & Compliance review and later platform build.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          },
          {
            "team": "legal",
            "work": "Check the educational messages and their references. Record required edits or confirm the versions cleared for use.",
            "input": "Education variants, creative context, approved core material and available claims/disclosure references.",
            "output": "Human review comments/clearance identifying the material covered, for Marketing Operations to build.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Reuse rules, review scope and release evidence remain to validate.",
            "ai": "AI can compare drafts with approved core material and available claim/disclosure references, then explain review flags for Legal & Compliance. Missing references are flagged, not filled in. Only a person clears material."
          }
        ],
        "handoffs": [
          {
            "from": "editorial",
            "to": "legal",
            "what": "Education variants and supporting core references",
            "detail": "Adaptation, creative context and editing accompany the proposed independent review.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          },
          {
            "from": "legal",
            "to": "operations",
            "what": "Reviewed education bundle and human decision",
            "detail": "Proposed reviewed input for platform build; clearance is not guaranteed or automated.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Digital follow-up",
        "kind": "Journey step",
        "summary": "Client / Audience Marketing connects the resource, newsletter, web and event possibilities into a proposed play. Marketing Operations builds and tests it; expressed interests and observed engagement inform the next interaction, while competing journeys and contact arrangements are considered together.",
        "activities": [
          {
            "team": "audience",
            "work": "Choose the next content and channel options, then flag other planned messages that may overlap with this follow-up.",
            "input": "Human-confirmed topic, reviewed education material, expressed preferences and other proposed journey activity.",
            "output": "Proposed next-touch plan with relevant content/channel options and overlap questions for Marketing Operations.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Home of cross-audience coordination and contact rules remain open; channel examples do not establish a fixed sequence."
          },
          {
            "team": "operations",
            "work": "Build the agreed follow-up with reviewed content, then test it and prepare it for delivery.",
            "input": "Client / Audience Marketing’s next-touch plan and reviewed content/assets.",
            "output": "Prepared resource/newsletter/web/event experience and delivery observations for journey review.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Live platform connections, send timing and consent enforcement must be validated."
          }
        ],
        "handoffs": [
          {
            "from": "audience",
            "to": "operations",
            "what": "Next-touch plan and reviewed content",
            "detail": "A proposed build package connects the observed topic to the next education touch.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          },
          {
            "from": "operations",
            "to": "audience",
            "what": "Delivery observations and resource responses",
            "detail": "Observed resource responses and delivery issues help Client / Audience Marketing reviews the next useful interaction.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Sales touchpoint",
        "kind": "Journey step",
        "summary": "Scott can move from learning to a human conversation with Sales. A concise topic/engagement summary supports the discussion; what Sales heard, which content helped and the conversation or meeting result feed back to the Client / Audience Marketing.",
        "activities": [
          {
            "team": "sales",
            "work": "Talk with the advisor about the topic they explored, then share what they needed, what content helped and the conversation outcome.",
            "input": "Proposed summary of topic explored, useful content, observed engagement and any expressed conversation request.",
            "output": "Conversation/meeting outcome, what was heard and which content helped, for the Client / Audience Marketing to refine the relationship.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Minimum Sales fields, response arrangements and return path remain open."
          },
          {
            "team": "audience",
            "work": "Use Sales feedback to choose the next resource or meeting preparation instead of repeating the same educational messages.",
            "input": "Human Sales feedback, expressed needs/preferences and any meeting arrangement.",
            "output": "Proposed relevant follow-up or pre-meeting resource instead of continuing the same education play.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          }
        ],
        "handoffs": [
          {
            "from": "audience",
            "to": "sales",
            "what": "Topic and engagement summary for a human conversation",
            "detail": "The topic explored, relevant content, observed interaction and any expressed request to talk. Minimum CRM fields still need agreement.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          },
          {
            "from": "sales",
            "to": "audience",
            "what": "Conversation/meeting result and useful-content feedback",
            "detail": "What Sales heard, the conversation outcome and which content helped. The return mechanism still needs agreement.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Measure",
        "kind": "Journey step",
        "summary": "Insights & Analytics and Marketing Operations read the illustrative two-version resource-page test alongside journey health and Sales feedback. Client / Audience Marketing uses that learning to refine the next play and backlog; business outcomes matter beyond opens.",
        "activities": [
          {
            "team": "insights",
            "work": "Compare the two resource-page versions, journey results and Sales feedback to identify what helped and what to try next.",
            "input": "Illustrative two-version resource-page comparison, delivery/movement observations and Sales conversation/meeting feedback.",
            "output": "Reviewed findings about content usefulness, journey friction and next-test options for the Client / Audience Marketing.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Agree test measures and how findings will inform the next change. The resource-page comparison is illustrative.",
            "ai": "AI can summarize the journey readout, delivery observations and Sales feedback for Insights & Analytics and the Client / Audience Marketing to verify. People verify the findings and decide on changes."
          },
          {
            "team": "operations",
            "work": "Check delivery issues and test findings, then identify the build changes needed for the next test.",
            "input": "Resource-page variants, delivery observations and interpreted test findings.",
            "output": "Build/change considerations for a proposed follow-up test and play refinement.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Test timing and live-change authority remain to validate."
          },
          {
            "team": "audience",
            "work": "Use the findings to update the journey plan, choose the next content test and identify what advisor information needs improving.",
            "input": "Reviewed test/journey findings and human feedback.",
            "output": "Revised journey/backlog, proposed content experiment and profile/model learning requirements for the next cycle.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          }
        ],
        "handoffs": [
          {
            "from": "insights",
            "to": "audience",
            "what": "Reviewed journey/test learning",
            "detail": "The readout informs the next play, not automatic classification.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          },
          {
            "from": "audience",
            "to": "platforms",
            "what": "Profile/model learning requirements",
            "detail": "Proposed updates to information needed by the journey; field definitions and implemented data returns remain open.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      }
    ]
  },
  {
    "id": "webinar-follow-up",
    "letter": "C",
    "title": "Webinar registration to follow-up",
    "tagline": "",
    "situation": "Connect webinar registration, preparation and follow-up into one experience. Help an advisor attend, offer a useful resource or recording afterwards, and bring their interests back into the ongoing journey.",
    "signal": "An advisor submits a webinar registration, starting preparation and communication for that session.",
    "why": "",
    "background": [],
    "stageNoun": "Journey step",
    "outcomeNote": "Attendance can lead to a session resource; a missed webinar can lead to a recording offer. Participation information, permissions and routing still need agreement.",
    "stages": [
      {
        "label": "Registration",
        "kind": "Journey step",
        "summary": "Experiential Marketing prepares the webinar registration experience and its event information. Marketing Operations prepares the acknowledgement; the proposed registration input establishes an event interest, not product suitability or an automatic Sales qualification.",
        "activities": [
          {
            "team": "experiential",
            "work": "Prepare the webinar registration details, topic and joining information for the confirmation message.",
            "input": "Proposed webinar topic/brief, event details and registration and preference information.",
            "output": "Registration information and event-detail content for Marketing Operations to prepare the acknowledgement.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Agree registration fields, event details and acknowledgement content."
          },
          {
            "team": "operations",
            "work": "Draft a registration confirmation with the event details and instructions for joining.",
            "input": "Registration indication and event information from Experiential Marketing.",
            "output": "Proposed acknowledgement with event details and attendance/join instructions; delivery observation for event coordination.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          }
        ],
        "handoffs": [
          {
            "from": "experiential",
            "to": "operations",
            "what": "Webinar registration context, topic and joining details",
            "detail": "Marketing Operations uses this information to draft a registration confirmation explaining the event and how to join.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Reminders",
        "kind": "Journey step",
        "summary": "Experiential Marketing supplies the information needed to join the session. Marketing Operations prepares a reminder suited to the event and current registration status. Reminder timing and contact arrangements still need agreement.",
        "activities": [
          {
            "team": "experiential",
            "work": "Prepare the joining instructions and any useful resource attendees can read before the webinar.",
            "input": "Event topic, joining information, related resource and available registration status.",
            "output": "Proposed reminder content and event-preparation resource for Marketing Operations.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          },
          {
            "team": "operations",
            "work": "Build the webinar reminder and check its content, registration information and available contact permissions before delivery.",
            "input": "Reminder content, registration status and available permission/preference information.",
            "output": "Proposed reminder experience and delivery observations for Experiential Marketing.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Timing, contact coordination and permission handling are to validate; no fixed reminder cadence."
          }
        ],
        "handoffs": [
          {
            "from": "experiential",
            "to": "operations",
            "what": "Pre-event information and proposed reminder content",
            "detail": "The event topic, joining information and relevant preparation material. Reminder timing and contact arrangements still need agreement.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Attendance capture",
        "kind": "Journey step",
        "summary": "Experiential Marketing brings attendance or missed-event information into the journey. Marketing technology & data platforms helps define how that evidence is represented; Client / Audience Marketing can then consider a useful resource without assuming live automatic updates.",
        "activities": [
          {
            "team": "experiential",
            "work": "Record whether the advisor attended or missed the webinar, using the participation information available.",
            "input": "The webinar registration and available attended/missed-session evidence.",
            "output": "Proposed event/topic and participation observation for the Client / Audience Marketing to choose relevant follow-up.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          },
          {
            "team": "platforms",
            "work": "Specify how attendance and missed-session information should be recorded and linked to the advisor for follow-up.",
            "input": "Available registration/attendance evidence and the follow-up’s information need.",
            "output": "Proposed status definitions and a data-handoff design for the event-to-journey consideration.",
            "source": "Source-informed interpretation · Architecture Assessment / Part 2 + RIA + Operating Model Designer · Alpha proposals",
            "open": "Agree the event data source, status definitions and identity-linking approach."
          }
        ],
        "handoffs": [
          {
            "from": "experiential",
            "to": "audience",
            "what": "Event topic and participation observation",
            "detail": "The webinar topic and available attended or missed-session indication. The data feed and status definitions still need agreement.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Follow-up",
        "kind": "Journey step",
        "summary": "Client / Audience Marketing considers a session resource after attendance or a recording after a missed webinar. Content & editorial prepares the related material and Marketing Operations prepares delivery; further education or a requested Sales conversation reconnects the event with the ongoing journey.",
        "activities": [
          {
            "team": "audience",
            "work": "Choose a session resource for an attendee or a recording for someone who missed the webinar, based on available participation information.",
            "input": "Event topic, available participation observation and expressed content interest.",
            "output": "Proposed resource or recording offer and the next relationship option for content/delivery preparation.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          },
          {
            "team": "editorial",
            "work": "Write the follow-up message introducing the session resource or recording and related content.",
            "input": "Session resource or recording, reviewed core material and the proposed follow-up purpose.",
            "output": "Resource/recording message and related-content references for Marketing Operations; changed/new copy goes through human review.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "ai": "AI can draft step-specific variants from approved core content and the brief for Content & editorial to edit. Brand & creative checks presentation and Legal & Compliance makes the human review decision. AI does not publish or approve."
          },
          {
            "team": "operations",
            "work": "Build the follow-up with reviewed resource or recording content and check participation and preference information before delivery.",
            "input": "Reviewed resource message, participation context and available preferences.",
            "output": "Prepared follow-up experience and observed resource response for journey learning.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Agree follow-up routing and permission handling; use only observed interaction information."
          }
        ],
        "handoffs": [
          {
            "from": "editorial",
            "to": "operations",
            "what": "Reviewed resource/recording message",
            "detail": "The reviewed resource or recording message, its link and the related topic for follow-up.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          },
          {
            "from": "operations",
            "to": "audience",
            "what": "Delivery and observed resource response",
            "detail": "A clicked resource can inform the next useful touch.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Outcome & exit",
        "kind": "Journey step",
        "summary": "Insights & Analytics reviews event participation, resource engagement and any returned human feedback. Client / Audience Marketing closes the focused event play and propose relevant continuing content or conversation; the relationship does not exit with the webinar.",
        "activities": [
          {
            "team": "insights",
            "work": "Review attendance, resource use and Sales feedback to explain what the webinar contributed and what to improve.",
            "input": "Participation observation, follow-up delivery/resource responses and any Sales conversation feedback.",
            "output": "Proposed event-to-journey readout: useful content, friction and next-test ideas for the Client / Audience Marketing.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Outcome definitions and connected data returns remain to agree.",
            "ai": "AI can summarize the journey readout, delivery observations and Sales feedback for Insights & Analytics and the Client / Audience Marketing to verify. People verify the findings and decide on changes."
          },
          {
            "team": "audience",
            "work": "Use webinar findings and the advisor’s interests to choose the next educational resource or requested conversation.",
            "input": "Reviewed event learning and the advisor’s expressed interest or conversation request.",
            "output": "Proposed next education/resource/conversation play and updated journey backlog.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          }
        ],
        "handoffs": [
          {
            "from": "insights",
            "to": "audience",
            "what": "Event learning and continuing-topic suggestions",
            "detail": "Proposed event learning feeds the next cycle rather than terminating the relationship.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      }
    ]
  },
  {
    "id": "schedule-meeting",
    "letter": "D",
    "title": "Schedule a Meeting",
    "tagline": "",
    "situation": "Turn an advisor’s meeting request into a useful human conversation. Acknowledge the request, coordinate a Sales response and prepare relevant information, then use the conversation outcome to guide follow-up.",
    "signal": "An advisor submits a meeting request and names the topic they want to discuss.",
    "why": "",
    "background": [],
    "stageNoun": "Journey step",
    "stages": [
      {
        "label": "Intent signal",
        "kind": "Journey step",
        "summary": "Client / Audience Marketing interprets an expressed meeting request as a human conversation need. Marketing Operations prepares a request acknowledgement and a concise topic summary. The request and topic summary prepare the next coordination step.",
        "activities": [
          {
            "team": "audience",
            "work": "Review the advisor’s meeting request and note what they want to discuss. Summarize the request for Marketing Operations.",
            "input": "Proposed request indication, the topic the advisor wants to discuss and available relationship context.",
            "output": "Proposed conversation purpose and request summary for Marketing Operations to coordinate.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Agree the information needed to understand and respond to the conversation request."
          },
          {
            "team": "operations",
            "work": "Prepare an acknowledgement and organize the information needed for follow-up.",
            "input": "Proposed request summary and available contact/preference information.",
            "output": "Draft acknowledgement and concise request package for the next coordination step.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          }
        ],
        "handoffs": [
          {
            "from": "audience",
            "to": "operations",
            "what": "Conversation purpose and request summary",
            "detail": "The expressed request, discussion topic and available relationship information needed to prepare a human response.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Identify & check consent",
        "kind": "Journey step",
        "summary": "Marketing technology & data platforms identifies the available contact, identity and separate consent/preference information needed for follow-up. Marketing Operations uses resolved context to prepare coordination while unknowns remain visible; proposed architecture is not a live permission service.",
        "activities": [
          {
            "team": "platforms",
            "work": "Check the available contact details, consent information and communication preferences. Flag missing or conflicting information for resolution.",
            "input": "Available request/contact information, Party ID architecture anchor and distinct consent/subscription information.",
            "output": "Proposed context package distinguishing known information, unresolved identity and permission/preference questions for Marketing Operations.",
            "source": "Source-informed interpretation · Architecture Assessment / Part 2 + RIA + Operating Model Designer · Alpha proposals",
            "open": "Identity ladder, interim consent service and enforcement remain open. Unknown permission is not permission to send."
          },
          {
            "team": "operations",
            "work": "Check the request against the available contact and permission information, then prepare it for coordination or flag issues for a person to resolve.",
            "input": "Request summary and the proposed context package, including unresolved items.",
            "output": "Coordination-ready request or a visible issue requiring human resolution before outreach.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Agree how unresolved permission or preference information is handled before outreach."
          }
        ],
        "handoffs": [
          {
            "from": "platforms",
            "to": "operations",
            "what": "Known context and unresolved identity/permission items",
            "detail": "Known contact information, separate preference and consent information, and unresolved items requiring human attention.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Coordinate follow-up",
        "kind": "Journey step",
        "summary": "Client / Audience Marketing connects the request with the relevant Sales conversation and consider other journey activity. Marketing Operations prepares a practical acknowledgement or meeting arrangement; channel/enterprise boundaries and contact coordination remain open architecture decisions.",
        "activities": [
          {
            "team": "audience",
            "work": "Prepare a Sales brief with the advisor’s requested topic and relationship context, and flag other planned messages that may overlap.",
            "input": "Conversation purpose, resolved/unknown context and other proposed journey touches.",
            "output": "Proposed Sales discussion brief and next-touch coordination plan.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Cross-audience coordination, decision boundaries and contact rules remain to validate."
          },
          {
            "team": "operations",
            "work": "Prepare the response and any confirmed meeting details, with relevant preparation material for Sales to check.",
            "input": "Proposed coordination plan and any human-confirmed meeting arrangement.",
            "output": "Prepared acknowledgement or meeting information; if booked, a proposed pre-meeting resource for Sales to check.",
            "source": "Source-informed interpretation · Architecture Assessment / Part 2 + RIA + Operating Model Designer · Alpha proposals",
            "open": "Agree meeting arrangements, response expectations and any scheduling connection."
          }
        ],
        "handoffs": [
          {
            "from": "audience",
            "to": "sales",
            "what": "Conversation brief and expressed topic",
            "detail": "The expressed discussion topic and concise relationship information for Sales to review. Minimum CRM fields still need agreement.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          },
          {
            "from": "operations",
            "to": "sales",
            "what": "Prepared response/meeting information for human check",
            "detail": "The human-confirmed arrangement, relevant preparation material and response information for Sales to check.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Sales responds",
        "kind": "Journey step",
        "summary": "Sales discusses the requested topic and agrees a useful next step with the advisor. A meeting or conversation can use pre-meeting material and return what was heard and what helped; Client / Audience Marketing uses the outcome to avoid continuing an irrelevant follow-up play.",
        "activities": [
          {
            "team": "sales",
            "work": "Contact the advisor about their requested topic, agree a useful next step and record the conversation or meeting outcome.",
            "input": "Concise discussion brief, expressed topic and prepared response/meeting information.",
            "output": "Human response or conversation/meeting result, useful-content feedback and agreed next topic for the Client / Audience Marketing.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Minimum return fields and system path remain open."
          },
          {
            "team": "audience",
            "work": "Use Sales feedback and the advisor’s needs to choose the next resource or meeting preparation.",
            "input": "Sales feedback and the advisor’s expressed needs or meeting arrangement.",
            "output": "Proposed next resource, pre-meeting content or continuing education play.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          }
        ],
        "handoffs": [
          {
            "from": "sales",
            "to": "audience",
            "what": "Human outcome, useful-content feedback and next topic",
            "detail": "The conversation or meeting result, what content helped and the agreed next topic. Record fields and connections still need agreement.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      },
      {
        "label": "Outcome & measure",
        "kind": "Journey step",
        "summary": "Insights & Analytics reviews whether the request led to a useful human interaction and what content helped. Client / Audience Marketing refines the next play and request experience; meeting/call outcomes are learning categories, not guaranteed results or an automatic opportunity.",
        "activities": [
          {
            "team": "insights",
            "work": "Review whether meeting requests led to conversations, what helped and where follow-up stalled. Recommend improvements.",
            "input": "Request/delivery observations and human response, meeting/conversation outcome and usefulness feedback.",
            "output": "Proposed request-to-interaction readout and improvement ideas for the Client / Audience Marketing.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals",
            "open": "Metric tree, result definitions, ownership and Sales-return connection remain to agree.",
            "ai": "AI can summarize the journey readout, delivery observations and Sales feedback for Insights & Analytics and the Client / Audience Marketing to verify. People verify the findings and decide on changes."
          },
          {
            "team": "audience",
            "work": "Use the findings to improve the meeting-request experience and choose the advisor’s next resource or conversation.",
            "input": "Reviewed outcome learning and expressed relationship needs.",
            "output": "Updated journey backlog and proposed next resource or human interaction.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals"
          }
        ],
        "handoffs": [
          {
            "from": "insights",
            "to": "audience",
            "what": "Request-to-interaction learning",
            "detail": "The proposed readout returns to the ongoing journey; a focused meeting moment does not end the relationship.",
            "source": "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals · proposed sender/receiver mapping"
          }
        ]
      }
    ]
  }
];
export const RIA_LIFECYCLE = "Proposed lifecycle: Identify & Segment → Qualify & Classify → Activate & Execute → Engage & Deepen → Measure & Learn. Learning feeds the next cycle; these are conceptual stages, not CG-agreed process stages.";
export const JOURNEY_CONTEXT = Object.fromEntries(SCENARIOS.map(s => [s.id, `${s.situation} Learning returns to the next cycle—the relationship continues beyond a launch, webinar or meeting.`]));
export const scenarioById = (id: string) => SCENARIOS.find(s => s.id === id);
export type Reaction = "clear" | "discuss" | "missing";
export const REACTIONS: { id: Reaction; label: string }[] = [{ id: "clear", label: "Clear" }, { id: "discuss", label: "Needs discussion" }, { id: "missing", label: "Missing handoff" }];
const note = (layer: ArchLayer, status: ArchStatus, text: string): ArchNote => ({ layer, status, text });
export const ARCH_NOTES: ArchNote[] = [
  note("Content & activation", "planned", "AEP implementation is planned for early 2027, not live. Timing remains to confirm."),
  note("Identity & profile", "proposed", "Party ID IS the identity anchor in CG’s proposed architecture. Identity ladder, anonymous-to-known matching and SFMC key reconciliation remain unresolved."),
  note("Consent & preferences", "planned", "Consent records stay outside AEP with governed enforcement. Consent and subscription preferences are distinct; target date and interim design remain open."),
  note("Consent & preferences", "open", "interim consent approach and date remain open, as do the connected checks for this activity."),
  note("Audience & decisions", "proposed", "AEP/AJO local journey execution versus CCE enterprise decisions is the proposed boundary. Contracts and conflict handling remain unresolved."),
  note("Audience & decisions", "open", "the boundary contract and conflict handling are untested/open; segmentation and journey-rule ownership are unsettled."),
  note("Signal / trigger", "constraint", "Discovery findings report no trigger catalog or formal one-contact policy yet. Interview/assessment findings are not yet validated with CG."),
  note("Cross-cutting", "constraint", "Discovery findings report SFMC and AJO both send during transition; this does not establish shared automatic contact limits, suppression or routing controls."),
  note("Sales return", "open", "Sales return through STEP/FSC needs agreed minimum fields, ownership and a validated connection."),
  note("Measurement", "constraint", "Discovery findings report that journey events do not currently reach NADIA, reporting tools and metric definitions are fragmented, and readouts lag. Discovery findings remain to validate with CG."),
  note("Measurement", "proposed", "The recommendation is to define a minimum useful Sales signal and one journey metric tree. Exact fields and ownership remain open."),
  note("Cross-cutting", "proposed", "buy commodity platform capabilities and build differentiating decision logic/AI on top; retain CRM/master data as systems of record. Platform profile/consent/governed activation is a recommendation, not a CG selection, entitlement or deployment; AEP does not replace CRM, master data or the consent record."),
  note("Cross-cutting", "proposed", "The target reference architecture connects content fragments, composition, approval, delivery and measurement. These capability flows describe a design direction, not live CG connections."),
];
export const ARCHITECTURE: Record<string, ArchNote[][]> = {};
export const archFor = (id: string, i: number): ArchNote[] => ARCHITECTURE[id]?.[i] ?? [];
export type Capability = "Source-informed interpretation" | "Reference architecture";
export const capabilityOf = (a: Activity): Capability => a.team ? "Source-informed interpretation" : "Reference architecture";
export const isServiceTeam = (id?: TeamId) => id ? teamById(id).pattern === "shared" : false;
export interface LoopItem { to: number; learned: string; improve: string }
export const LEARNING_LOOP: Record<string, LoopItem[]> = {
 "etf-launch": [
  { to: 0, learned: "Journey data: delivery failures, update and resource interactions, and movement into a requested conversation show where the launch experience reached people and where it stalled. Opens alone do not explain usefulness.", improve: "Insights & Analytics separates delivery friction from content engagement. Marketing Operations addresses delivery issues; Content & editorial adjusts unclear material, then the next burst is compared with this readout." },
  { to: 1, learned: "Audience outcomes: resource choices and Sales feedback about what helped reveal which update explanations supported learning and which questions remain unanswered.", improve: "Client / Audience Marketing uses those questions to refine the next resource, audience brief and conversation preparation. Review subsequent interactions to see whether the changes helped." },
  { to: 1, learned: "Business outcomes: returned Sales conversation and meeting results help assess whether the burst supported the intended relationship outcome. Engagement is not proof of sales impact; without connected outcome evidence, that contribution remains unconfirmed.", improve: "The Client / Audience Marketing and Sales agree which outcomes matter for this journey, with Insights & Analytics defining the evidence needed. Use the readout to prioritize the next play and assess its contribution again." },
 ],
 "ria-model-portfolio": [
  { to: 0, learned: "Journey data: resource interactions, the two-version resource-page comparison, movement between touches and delivery health help identify useful content and points of friction. A stronger digital response does not by itself demonstrate a better business outcome.", improve: "Insights & Analytics interprets the comparison with journey context. Content & editorial refines the explanation, Marketing Operations addresses friction, and the next cycle checks whether movement improves." },
  { to: 1, learned: "Audience outcomes: Scott’s expressed interests and Sales feedback about useful content show whether the education prepared a relevant model portfolio discussion and what further information is needed.", improve: "Client / Audience Marketing updates the proposed next play and preparation from those needs. Sales and Marketing review whether the next resource or conversation is more useful." },
  { to: 0, learned: "Business outcomes: conversation and meeting results indicate whether education supported a meaningful relationship interaction. Resource clicks are supporting evidence, not proof of sales impact or product fit.", improve: "Sales returns the conversation outcome and agreed next step; Client / Audience Marketing uses it to prioritize the backlog. Insights & Analytics connects those outcomes to the journey where evidence is available and flags missing returns." },
 ],
 "webinar-follow-up": [
  { to: 0, learned: "Journey data: registration, reminder delivery, available attendance evidence and resource or recording interactions reveal where participation continued or stalled. Missing event connections limit what can be concluded.", improve: "Experiential Marketing and Marketing Operations use the readout to improve registration, joining information and follow-up. Validate the participation evidence before comparing the next event cycle." },
  { to: 3, learned: "Audience outcomes: follow-up resource choices, expressed questions and human feedback help show whether the session supported continued learning—not just whether someone attended.", improve: "Content & editorial adapts the resource to unanswered questions; the Client / Audience Marketing connects it to relevant ongoing education or a requested conversation. Review what helps in the next interaction." },
  { to: 3, learned: "Business outcomes: a useful Sales conversation, meeting result or agreed next step can show how the event contributed to the relationship. Attendance and registrations alone do not establish sales impact.", improve: "Sales returns available conversation outcomes. Insights & Analytics includes them in the event-to-journey readout, and the Client / Audience Marketing uses the findings to improve the next event topic and continuing play." },
 ],
 "schedule-meeting": [
  { to: 0, learned: "Journey data: request, acknowledgement and arrangement records, available conversation outcomes and missing topic or contact context reveal where the request-to-response flow breaks down. A booking alone does not confirm a useful conversation.", improve: "Marketing Operations improves the request and acknowledgement; the Client / Audience Marketing clarifies coordination with Sales. Compare the next cycle’s request-to-conversation evidence using agreed fields, not an invented response target." },
  { to: 2, learned: "Audience outcomes: what Sales heard, which preparation helped and the next step agreed with the advisor indicate whether the requested topic was addressed and what remains to resolve.", improve: "Sales returns the relevant questions and next step. Content & editorial refines preparation, and Client / Audience Marketing adjusts follow-up to the expressed need rather than repeating the same invitation." },
  { to: 2, learned: "Business outcomes: a completed conversation or meeting and its returned result help assess whether the request supported the intended relationship goal. A request or booking is not an automatic opportunity or a guaranteed sales result.", improve: "The Client / Audience Marketing and Sales use the outcome to choose the next relationship action. Insights & Analytics distinguishes requests, bookings and useful interactions, flags missing evidence, and checks whether the revised experience improves outcomes." },
 ],
};
export interface AudienceMoment { phase?: string; preparation?: string; continuity?: string; source?: string; boundary?: string; touch: boolean; title: string; channel?: string; sees: string; does: string; signal: string; preview?: { heading: string; body: string; cta?: string } }
export type AudienceStage = AudienceMoment | { mode: "pick" | "branch"; paths: Record<string, AudienceMoment> };
export const isPathed = (a: AudienceStage): a is { mode: "pick" | "branch"; paths: Record<string, AudienceMoment> } => "paths" in a;
const moment = (phase: string, title: string, sees: string, does: string, preparation: string, signal: string, source: string, boundary: string, touch = true): AudienceMoment => ({ phase, title, sees, does, preparation, signal, source, boundary, touch, continuity: "The relationship continues: useful content, events and Sales conversations build on what the audience does and what helps them next." });
export const AUDIENCE: Record<string, AudienceStage[]> = {
 "ria-model-portfolio": [
  moment("First engagement", "Scott explores the model portfolio topic", "A session resource, thought-leadership material or a model portfolio invitation connected to the model portfolio topic.", "Clicks the follow-up resource or attends the model portfolio session.", "Continue with a topic-relevant resource or education touch; Scott can express which topics they want to explore.", "The resource interaction helps connect Scott with the next useful piece of education.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("Useful education", "Scott gets content that builds on the interaction", "A resource-page explanation or personalized newsletter adapted from reviewed core material.", "Reads the material and can express which topic they want to explore through a preference form.", "Related web content or a hosted session can deepen the same topic; the experience does not restart as an unrelated campaign.", "Expressed interests and observed engagement shape the continuing play.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("Deepen engagement", "Scott continues across resources and events", "Connected resource-page content, a newsletter or hosted event carrying the same model portfolio topic.", "Explores the resource or event and can ask for a human discussion when useful.", "A relevant Sales conversation can build on the content already explored, at a time that suits Scott.", "A concise topic/engagement summary can prepare the human interaction.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("Human conversation", "Scott discusses the topic with Sales", "A response from Sales connected to the expressed interest, with pre-meeting content if a meeting is arranged.", "Discusses the topic, explains what was useful and agrees a next step with Sales.", "Review the relevant resource before an arranged conversation; afterwards, a related resource or another discussion can continue the relationship.", "Sales feedback about the conversation and useful content informs the next play.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("Learn & continue", "Scott’s next interaction reflects what helped", "A follow-up resource or relevant ongoing education informed by the discussion, rather than repetition of the same play.", "Continues exploring the topic, updates an expressed interest or returns to Sales as needs evolve.", "The next observable action starts another consideration of useful content or conversation; the relationship stays ongoing.", "Learning about useful content, friction and human outcomes returns to the first conceptual lifecycle stage.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules.")
 ],
 "etf-launch": [
  moment("Before the burst", "The advisor’s relationship continues before an update is released", "Existing topic-relevant resources or education; no unreleased launch communication.", "Explores current material or continues an existing conversation.", "A later update can connect to this learning context once reviewed and released.", "Internal story preparation does not appear as an audience touchpoint.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules.", false),
  moment("Before release · internal adaptation", "The advisor does not see content drafts", "The existing education experience continues while the update material is adapted internally.", "Continues with current resources or expresses a topic interest; there is no action on an unpublished variant.", "Consistent reviewed copy and creative will let the later update fit the established topic.", "No pre-launch notification, product detail or draft approval is exposed to the audience.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules.", false),
  moment("Before release · internal review", "The advisor’s experience stays separate from review", "Current resources and human relationships, not internal review comments or an approval promise.", "Continues their existing learning/conversation without needing to act on internal release work.", "The reviewed and released update becomes the next new communication.", "The advisor sees the update only once it has been reviewed and released.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules.", false),
  moment("Update activation", "The advisor can explore the released ETF launch", "An update explanation linked to a related resource and a way to request a discussion.", "Reads the update and chooses a resource or human conversation relevant to the topic.", "A session, related education or Sales conversation can build on the update rather than end at the announcement.", "The update connects back to the ongoing relationship, with a useful resource or human conversation as the next possibility.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("After the burst", "The advisor continues with what is useful", "A related resource or conversation that reflects expressed interest and feedback.", "Explores the follow-up topic or tells Sales what further information would help.", "Future learning or another human conversation follows evolving needs, not a compulsory one-off launch lifecycle.", "Delivery observations, resource responses and human feedback help improve the next experience.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules.")
 ],
 "webinar-follow-up": [
  moment("Registration", "The advisor chooses an educational event", "A webinar invitation/registration experience explaining the topic and practical event information.", "Registers interest in the event and provides the information needed to participate.", "An acknowledgement provides event details and how to join, ready for the session.", "Registration begins a focused event moment inside the continuing relationship, not a suitability decision.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("Before the event", "The advisor has practical information to join", "A reminder with joining information and an optional relevant preparation resource.", "Checks the event information and chooses whether to attend.", "Join the session or return to the material later.", "Practical information helps the advisor prepare; timing and contact arrangements remain to agree.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("Event participation", "The advisor can attend or miss the session", "The educational session and its topic resources.", "Attends or misses the event; either outcome can lead to a useful resource.", "After attendance, continue with the session resource; after a missed webinar, a recording can keep the topic accessible.", "The available participation observation helps the teams consider a useful resource.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("Resource follow-up", "The advisor can continue with the session material", "A resource after attendance or recording offer after a missed session.", "Explores the resource/recording or expresses a topic they would like to discuss.", "Related education or a requested Sales conversation can carry the same topic forward.", "Participation and expressed interest help the teams consider the most useful follow-up.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("Return to the relationship", "The event finishes while learning continues", "relevant ongoing content or a human response to an expressed discussion interest.", "Continues exploring a topic or arranges a conversation when useful.", "Future content or another event responds to evolving interest instead of repeatedly pushing the completed webinar.", "Event/resource observations and human feedback feed the ongoing journey; the relationship does not exit.", "Source-informed interpretation · RIA Pod Day in the Life + Marketing Operating Model Designer + Org on a Page · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules.")
 ],
 "schedule-meeting": [
  moment("Request a conversation", "The advisor signals they would like to talk", "A conversation request experience connected to the topic they are exploring.", "Expresses a wish to speak with Sales and the topic they want to discuss.", "A practical acknowledgement can explain that the request will receive a human response; this does not guarantee a booking.", "The expressed topic helps prepare a relevant human response.", "Source-informed interpretation · Architecture Assessment / Part 2 + RIA + Operating Model Designer · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("Prepare the response", "The advisor’s preferences remain part of the experience", "A request acknowledgement; internal identity and permission work remains behind the scenes.", "Can clarify contact information or expressed preferences if needed, without being asked to decide internal audience rules.", "Follow-up uses resolved context; unknown identity/permission items require human resolution rather than an assumed contact right.", "The teams resolve missing information before coordinating the human response.", "Source-informed interpretation · Architecture Assessment / Part 2 + RIA + Operating Model Designer · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("Coordinate the conversation", "The advisor can receive useful response information", "A human-checked response or meeting information if an arrangement is agreed.", "Responds to the human discussion arrangement or clarifies the topic.", "If booked, relevant pre-meeting content helps prepare for the conversation.", "A human-checked response connects the request to the conversation and relevant preparation.", "Source-informed interpretation · Architecture Assessment / Part 2 + RIA + Operating Model Designer · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("Sales conversation", "The advisor discusses the requested topic", "A human Sales response and relevant content for the discussion.", "Explains the need, discusses the topic and agrees a useful next interaction.", "A related resource or continuing conversation follows what was actually discussed.", "Sales returns what was heard, what content helped and the human outcome.", "Source-informed interpretation · Architecture Assessment / Part 2 + RIA + Operating Model Designer · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules."),
  moment("Continue the relationship", "The next touch builds on the conversation", "A follow-up resource or continuing education aligned to the expressed topic.", "Explores the material, updates an interest or returns to Sales when another discussion is useful.", "Another observable interaction can start the next cycle of education/conversation.", "Learning from the request and human response improves the next experience.", "Source-informed interpretation · Architecture Assessment / Part 2 + RIA + Operating Model Designer · Alpha proposals", "Source-informed interpretation / for discussion. Proposed communications, artifacts and next steps are inferred from core-source capabilities, not actual CG messages or approved delivery rules.")
 ]
};
export const audienceFor = (id: string, i: number): AudienceStage | null => AUDIENCE[id]?.[i] ?? null;
export interface Persona { name: string; role: string; trying: string; trigger: string; note: string; kind: "teaching" | "prompt" }
export const PERSONAS: Record<string, Persona> = {
  "ria-model-portfolio": {
    "name": "Scott",
    "role": "Principal at a mid-sized RIA",
    "trying": "Builds model portfolios for clients and explores related education before a human Sales conversation.",
    "trigger": "Scott clicks a model portfolio resource shared after a session. That click shows interest in the topic and gives the audience team a starting point for choosing a useful educational follow-up.",
    "note": "Illustrative persona—not a profile from CG data.",
    "kind": "teaching"
  },
  "etf-launch": {
    "name": "Alex",
    "role": "Advisor audience",
    "trying": "Understand an illustrative ETF launch in the context of ongoing learning and advisor conversations.",
    "trigger": "Alex opens the resource introducing the product update and clicks through to learn more. This gives the audience team a starting point for a relevant follow-up within the ongoing advisor journey.",
    "note": "An illustrative advisor exploring a generic ETF launch.",
    "kind": "prompt"
  },
  "webinar-follow-up": {
    "name": "Maya",
    "role": "Advisor audience",
    "trying": "Learn about a topic through a session and continue with a useful resource or recording.",
    "trigger": "Maya submits a webinar registration. Her request starts the preparation for that session; attendance and resource interactions can inform the follow-up afterwards.",
    "note": "An illustrative advisor learning through a webinar and related resources.",
    "kind": "prompt"
  },
  "schedule-meeting": {
    "name": "Priya",
    "role": "Advisor audience",
    "trying": "Discuss an expressed topic with Sales and receive relevant preparation or follow-up.",
    "trigger": "Priya submits a meeting request and names the topic she wants to discuss. The audience team uses that request to prepare a relevant response and coordinate a human conversation with Sales.",
    "note": "An illustrative advisor seeking a useful human conversation.",
    "kind": "prompt"
  }
};
export const personaFor = (id: string, _path?: string): Persona | null => PERSONAS[id] ?? null;

// Team View wording: refer to the audience by role, never by persona name.
export const TEAM_AUDIENCE_LABEL: Record<string, string> = {
  "ria-model-portfolio": "the advisor",
  "etf-launch": "the advisor",
  "webinar-follow-up": "the advisor",
  "schedule-meeting": "the advisor",
  "institutional-strategy": "the plan sponsor",
};
const PERSONA_NAMES = [...new Set(Object.values(PERSONAS).map((p) => p.name))].sort((a, b) => b.length - a.length);
export function deNamedText(id: string, text: string): string {
  const label = TEAM_AUDIENCE_LABEL[id];
  if (!label) return text;
  let out = text;
  for (const name of PERSONA_NAMES) {
    out = out.replace(new RegExp(`\\b${name}\\b`, "g"), (_m: string, offset: number, scanned: string) => {
      const before = scanned.slice(0, offset);
      const atStart = before === "" || /(?:[.!?]["'”]?\s+|\n|—\s+|:\s+)$/.test(before);
      return atStart ? label.charAt(0).toUpperCase() + label.slice(1) : label;
    });
  }
  return out;
}
export function deNamedScenario(sc: Scenario): Scenario {
  const t = (s: string) => deNamedText(sc.id, s);
  return {
    ...sc,
    tagline: t(sc.tagline),
    situation: t(sc.situation),
    signal: t(sc.signal),
    why: t(sc.why),
    background: sc.background.map(t),
    ...(sc.outcomeNote === undefined ? {} : { outcomeNote: t(sc.outcomeNote) }),
    stages: sc.stages.map((st) => ({
      ...st,
      summary: t(st.summary),
      activities: st.activities.map((a) => ({ ...a, work: t(a.work), input: t(a.input), output: t(a.output), ...(a.open === undefined ? {} : { open: t(a.open) }), ...(a.dependency === undefined ? {} : { dependency: t(a.dependency) }) })),
      handoffs: st.handoffs.map((h) => ({ ...h, what: t(h.what), detail: t(h.detail) })),
    })),
  };
}

// Approved leadership review: examples below are Alpha hypotheses for discussion.
const task = (team: TeamId, work: string, input: string, output: string, open?: string): Activity => ({team,work,input,output,...(open ? {open} : {}),source:"Supplied Nov 12 leadership/PISCES summary · Alpha hypothesis"});
const flow = (from: TeamId,to: TeamId,what: string,detail: string): Handoff => ({from,to,what,detail});
const launch = SCENARIOS.find(s=>s.id==="etf-launch");
if (launch && launch.stages[0] && launch.stages[1] && launch.stages[2] && launch.stages[3] && launch.stages[4]) {
 launch.title="ETF launch & ongoing product education";
 launch.situation="Create an ETF launch brief and learning experience, connect broader programs with targeted advisor activation, and improve the ongoing product relationship.";
 launch.signal="A proactive ETF launch priority brings Client / Audience Marketing and Product Marketing together, informed by Sales and Insights & Analytics.";
 const [core,adaptation,review,activation,learning]=launch.stages;
 if (!core || !adaptation || !review || !activation || !learning) throw new Error("Incomplete saved launch stages");
 launch.stages=[
 {label:"Joint brief",kind:"Design / setup",summary:"Client / Audience Marketing and Product Marketing co-create the business objective, client need, audience and intended experience. Sales contributes field context; Insights & Analytics interprets evidence, not raw-signal activation.",activities:[task("audience","Co-write the brief with Product Marketing, using audience needs and Sales priorities.","Business priority, audience context and relationship needs.","Joint brief with client/business outcomes and targeted activation/enablement needs.","Audience coordination vs journey outcome ownership and decision rights remain open."),task("product","Co-write the proposition and experience brief; connect the launch with broader programs.","Confirmed illustrative proposition, audience insight and broader program priorities.","Joint brief, core-content requirements and broader program/paid context."),task("sales","Bring advisor questions and relationship priorities into the brief.","Available field feedback and account context.","Client questions and enablement needs for both Marketing teams."),task("insights","Interpret available audience evidence and flag gaps in the joint brief.","Available analytical pipelines, journey evidence and field feedback.","Audience insight and proposed success measures, with evidence limits.")],handoffs:[flow("audience","product","Joint brief decision","Both teams agree the objective, need, audience and experience hypothesis; neither simply commissions the other."),flow("product","editorial","Shared experience brief","Product proposition and editorial firm perspectives remain distinct.")]},
 {label:"Plan the launch experience",kind:"Design / setup",summary:"The marketing and content teams plan, together, what the advisor will see and when: the broad launch program, paid ads, targeted education and the materials Sales will use, all telling one connected story.",activities:[task("audience","Map the audience need, next interaction and targeted activation with content teams.","Joint brief and relationship context.","Experience map and targeted activation/enablement plan."),task("product","Connect broader product education and paid programs to the same experience.","Joint brief, proposition and program context.","Broader program plan and core-story requirements."),task("editorial","Bring relevant firm perspectives and help design the learning experience.","Joint brief and available firm editorial perspectives.","Editorial contribution plan, separate from product proposition."),task("media","Align paid activity with broader programs and the targeted experience.","Program objectives and experience map.","Paid activity hypothesis and dependencies."),task("experiential","Design any educational session contribution with the Marketing teams.","Learning need and experience map.","Session concept and follow-up needs, if an event is useful.")],handoffs:[flow("product","editorial","Designed experience and story needs","Core product material and firm perspectives inform a coherent story.")]},
 {...core,label:"Core story & audience adaptation",kind:"Design / setup",summary:"Product Marketing supplies the confirmed proposition and core material. Editorial adds distinct firm perspectives; Client / Audience Marketing and Brand shape targeted adaptations together.",activities:[task("product","Develop the general ETF narrative from confirmed supplied material.","Supplied illustrative product material; no real product facts.","Core narrative and supporting references."),task("editorial","Connect firm perspectives to the product story and write the education variants.","Designed experience, core product narrative and firm editorial material.","Draft education variants and references for independent review."),task("audience","Adapt the education and Sales enablement to the audience context.","Joint brief, experience map and core narrative.","Targeted variants and Sales preparation linked to the broader program."),...adaptation.activities.filter(a=>a.team==="brand")],handoffs:adaptation.handoffs},
 {label:"Review, build & run",kind:"Run",summary:"Independently review new or changed material and validate the initial build. Once rules, reusable reviewed content and permission checks are validated, configured platforms can execute routine interactions; teams monitor exceptions rather than rebuild every message.",activities:[...review.activities.filter(a=>a.team==="legal"),task("operations","Validate the initial build, then monitor configured delivery and exceptions.","Reviewed versions, agreed rules and resolved permission checks.","Validated setup, execution/exception observations and change requests.","SFMC/AJO contact enforcement, release controls and live readiness remain to agree."),...activation.activities.filter(a=>a.team!=="operations")],handoffs:activation.handoffs},
 {...learning,kind:"Improve"}];
}
SCENARIOS.push({id:"institutional-strategy",letter:"E",title:"Institutional strategy education",tagline:"",situation:"A plan sponsor and consultant explore an educational strategy topic together, with shared account context and human relationship follow-up through a longer evaluation.",signal:"An institutional education priority or sponsor/consultant question initiates a shared account discussion.",why:"",background:[],stageNoun:"Journey step",stages:[
 {label:"Shared account brief",kind:"Design / setup",summary:"Client / Audience Marketing, Product Marketing and Sales agree a sponsor/consultant education hypothesis using shared account context—not a nominated institutional blueprint.",activities:[task("audience","Co-write the educational need and account experience with Product Marketing and Sales.","Sponsor question, consultant influence and available account context.","Joint account brief and client/business outcome hypothesis."),task("product","Contribute the educational proposition and core material to the joint brief.","Confirmed strategy-topic material and available audience insight.","Core education requirements and proposition references."),task("sales","Explain the sponsor and consultant relationship context.","Available account questions and relationship history.","Shared account context and human follow-up needs.")],handoffs:[flow("sales","audience","Sponsor and consultant context","Agree whose question is being addressed and which relationships need coordination.")]},
 {label:"Design education",kind:"Design / setup",summary:"Product Marketing, editorial and Experiential Marketing design useful strategy education with distinct sponsor and consultant needs.",activities:[task("product","Shape the strategy education story without inventing product claims.","Joint account brief and confirmed material.","Proposed educational narrative and references."),task("editorial","Add relevant firm perspectives and adapt the education experience.","Joint brief and reviewed firm perspectives.","Useful education resource and discussion outline."),task("experiential","Design a sponsor/consultant educational discussion if useful.","Account learning need and discussion outline.","Proposed session format and participant context."),task("legal","Independently review new or changed educational content.","Draft material and references.","Human review outcome tied to versions.")],handoffs:[flow("legal","operations","Reviewed education bundle","Only reviewed versions enter validated execution.")]},
 {label:"Education & evaluation",kind:"Run",summary:"Configured delivery supports reviewed education once validated. A sponsor and consultant evaluate together over time; the team monitors questions and exceptions, not a fixed conversion clock.",activities:[task("operations","Monitor the validated education delivery and resolve exceptions.","Reviewed material, agreed configuration and resolved permissions.","Delivery health and exception record."),task("sales","Listen to sponsor and consultant questions and clarify the next useful discussion.","Shared account context and educational questions.","Human interpretation of needs and evaluation context.")],handoffs:[flow("sales","audience","Evaluation questions","Longer evaluation and consultant influence shape relevant follow-up.")]},
 {label:"Relationship follow-up",kind:"Run",summary:"Sales coordinates human follow-up using shared account context, avoiding fragmented sponsor and consultant messages or implied automatic qualification.",activities:[task("sales","Agree a useful next discussion with the sponsor and consultant.","Expressed questions and account context.","Human follow-up outcome, open questions and next step."),task("audience","Coordinate education across the account’s focused journeys.","Sales outcome and other planned account activity.","Proposed coordinated next-touch plan.","Account permissions, relationship boundaries and contact rules need agreement.")],handoffs:[flow("sales","insights","Human outcome and remaining questions","Interpret relationship progress alongside education evidence.")]},
 {label:"Learn & evolve",kind:"Improve",summary:"Insights & Analytics interprets education usefulness and human relationship progress; Marketing and platform capability owners agree the next action, adoption needs and backlog.",activities:[task("insights","Interpret education and relationship evidence together.","Resource use, sponsor/consultant feedback and Sales returns.","Evidence-led decision options; no invented business results."),task("audience","Agree the next educational action and capability adoption priorities.","Interpreted readout and unresolved account needs.","Next action, business capability owner and adoption backlog."),task("platforms","Own the technical evolution backlog with the business capability owner.","Data gaps, readiness and user adoption feedback.","Technical backlog, validation plan and ownership proposal.")],handoffs:[flow("insights","audience","Evidence → decision → next action","Continue the relationship, not an assumed completed conversion.")]}
]});
PERSONAS["institutional-strategy"]={name:"Helen",role:"Plan sponsor working with a consultant",trying:"Understand a strategy topic with consultant input before a longer evaluation and human relationship discussion.",trigger:"Helen and her consultant raise a strategy education question; Sales brings their shared account context into the discussion.",note:"Fictional institutional example, not a real CG account or approved workflow.",kind:"prompt"};
const launchPersona = PERSONAS["etf-launch"];
if (launchPersona) launchPersona.trying="Understand an illustrative ETF launch through useful education and a relevant advisor conversation; no product name, ticker, claims, risks or expenses are supplied.";
for (const sc of SCENARIOS) {
 JOURNEY_CONTEXT[sc.id]=sc.situation+" Examples are Alpha hypotheses for discussion, not nominated or approved blueprints.";
 sc.stages.forEach((st,i)=>{ st.kind ??= i===sc.stages.length-1?"Improve":i<2?"Design / setup":"Run"; });
 const final=sc.stages[sc.stages.length-1];
 if(final&&!final.activities.some(a=>a.team==="platforms"))final.activities.push(task("platforms","Maintain the technical capability backlog with the business capability owner; validate changes and support adoption.","Interpreted evidence, delivery exceptions and user adoption feedback.","Technical evolution backlog and agreed validation/adoption next steps.","Name business and technical capability owners; do not diffuse ownership after launch."));
 for(const st of sc.stages)for(const a of st.activities){
 a.dependency ??="Agreed preceding outputs and decision rights; new or changed content requires independent review, routine reuse follows validated rules.";
 a.ai ??= `AI can create a working synthesis to help the team ${a.work.charAt(0).toLowerCase()+a.work.slice(1)} It uses the listed inputs; people verify the draft against the intended output.`;
 }
}
LEARNING_LOOP["institutional-strategy"]=[{to:0,learned:"Journey data: education use, account questions and missing connections show where evaluation needs support.",improve:"Insights & Analytics interprets evidence; Marketing and platforms prioritize the next validated capability change."},{to:1,learned:"Audience outcomes: sponsor and consultant feedback explains what helped and what remains unclear.",improve:"Product Marketing and editorial refine the education; Sales agrees the next human discussion."},{to:0,learned:"Business outcomes: returned relationship progress supports an assessment of growth/retention contribution, not proof from engagement alone.",improve:"The journey-accountable owner agrees a decision, next action and adoption owner; the account relationship continues."}];
AUDIENCE["institutional-strategy"]= [
 moment("Account context","Helen and her consultant explore a strategy question","Current strategy education and their existing relationship contact.","Clarifies the question with her consultant.","Gather evaluation questions for a useful education discussion.","A shared account need shapes education.","Supplied summary · illustrative hypothesis","Not a real account."),
 moment("Prepare education","Helen prepares with her consultant","Reviewed firm perspectives and strategy education.","Identifies topics and evidence needed for evaluation.","Prepare questions together rather than receiving separate conflicting messages.","Education supports their longer evaluation.","Illustrative","Not an approved workflow."),
 moment("Evaluate","Helen and her consultant consider the material","Useful strategy education and an optional human discussion.","Reviews with the consultant and raises questions.","Discuss unresolved questions with the relationship contact.","Human interpretation of needs shapes follow-up.","Illustrative","No automatic qualification."),
 moment("Human relationship","Helen discusses the evaluation context","A human response grounded in shared account questions.","Agrees a useful next discussion with consultant input.","Continue evaluation at an appropriate pace.","Sales returns useful-content feedback and the agreed next step.","Illustrative","No fixed evaluation timeline."),
 moment("Continue","Helen’s next interaction builds on feedback","Refined education or a further relationship discussion.","Continues evaluating with her consultant.","The account relationship continues as needs evolve.","Evidence informs the next education and capability improvement.","Illustrative","No invented outcome.")];
// Explicit scenario/activity alignment, never a shared stage-index template.
const layerMap: Record<string,ArchLayer[][]>={
 "etf-launch":[["Measurement","Signal / trigger"],["Audience & decisions","Content & activation"],["Content & activation"],["Consent & preferences","Identity & profile","Audience & decisions","Content & activation","Cross-cutting"],["Measurement","Sales return"]],
 "ria-model-portfolio":[["Identity & profile","Signal / trigger","Measurement"],["Content & activation"],["Consent & preferences","Audience & decisions","Content & activation","Cross-cutting"],["Sales return","Identity & profile"],["Measurement","Sales return"]],
 "webinar-follow-up":[["Signal / trigger","Content & activation"],["Consent & preferences","Content & activation","Cross-cutting"],["Identity & profile","Signal / trigger","Measurement"],["Audience & decisions","Consent & preferences","Content & activation"],["Measurement","Sales return"]],
 "schedule-meeting":[["Signal / trigger","Sales return"],["Identity & profile","Consent & preferences"],["Audience & decisions","Cross-cutting"],["Sales return","Identity & profile"],["Measurement","Sales return"]],
 "institutional-strategy":[["Identity & profile","Sales return"],["Content & activation"],["Consent & preferences","Content & activation"],["Sales return","Audience & decisions"],["Measurement","Cross-cutting"]]};
for(const sc of SCENARIOS){ARCHITECTURE[sc.id]=sc.stages.map((_,i)=>ARCH_NOTES.filter(n=>layerMap[sc.id]?.[i]?.includes(n.layer)));}
PRINCIPLE_APPLICATIONS["etf-launch"]=[
 ["Co-create client and business outcomes before choosing channels.","Agree a journey-accountable owner separately from audience coordination.",null,null,null,"Agree illustrative evidence needed for the business objective."],
 ["Content teams actively help design the experience.",null,"Connect broader product education and campaign bursts.","Share core standards while tailoring the experience.",null,null],
 [null,null,null,"Keep product proposition and firm perspectives distinct and reusable.","Review new or changed material independently.",null],
 [null,null,"Run routine validated interactions without rebuilding each touch.",null,"Configured permission checks and human exceptions are not autonomous AI.",null],
 [null,null,"Feed changes back into the ongoing product journey.",null,null,"Evidence → decision → next action, with business and technical capability owners."]];
PRINCIPLE_APPLICATIONS["institutional-strategy"]=[
 ["Organize around shared account needs and consultant influence.","Agree account coordination vs journey outcome accountability.",null,null,null,null],
 [null,null,null,"Tailor sponsor and consultant education from shared standards.","Independent human Compliance review.",null],
 ["Keep education connected to the longer account evaluation.",null,"Validated routine execution supports ongoing education.",null,null,null],
 ["Carry shared account context into human follow-up.",null,null,null,null,"Return human relationship outcomes, not just resource use."],
 [null,null,"Continue the relationship and evolve capability adoption.",null,null,"Use interpreted evidence to agree a decision and next action."]];

// Outcome framing is illustrative: these are measures to agree, not measured results.
export interface ScenarioOutcomes { client: string; business: string; entry: string; measures: string[] }
export const SCENARIO_OUTCOMES: Record<string, ScenarioOutcomes> = {
 "etf-launch": {client:"Understand an ETF education topic and choose a useful resource or conversation.",business:"Support relevant product relationships and contribute to growth and retention over time.",entry:"Proactive launch priority; an advisor may encounter the reviewed launch burst within ongoing product education.",measures:["Resource usefulness and questions answered", "Requested and completed conversations", "Sales-returned relationship outcomes", "Delivery health and ongoing education engagement"]},
 "ria-model-portfolio": {client:"Build understanding of model portfolios and prepare a useful advisor discussion.",business:"Deepen advisor relationships through connected education and human follow-up.",entry:"Scott clicks a post-session model portfolio resource; a human interprets that signal in relationship context.",measures:["Resource usefulness and journey movement", "Conversation or meeting outcomes", "Content comparison findings", "Evidence of relationship progress, not opens alone"]},
 "webinar-follow-up": {client:"Access useful education whether attending live or returning to the material later.",business:"Connect event participation to continuing relationship engagement.",entry:"Maya registers for an educational webinar, a focused play within an ongoing journey.",measures:["Registration-to-participation evidence", "Resource or recording usefulness", "Useful follow-up conversations", "Returned relationship outcomes"]},
 "schedule-meeting": {client:"Receive a relevant human response to the requested topic.",business:"Connect expressed needs with useful relationship conversations and next actions.",entry:"Priya requests a meeting; the request does not establish permission, suitability or a booking.",measures:["Request-to-human-response evidence", "Completed conversations and usefulness", "Returned next steps", "Missing context and coordination friction"]},
 "institutional-strategy": {client:"Help a plan sponsor and consultant evaluate a strategy topic together.",business:"Support longer-term account relevance, relationship growth and retention.",entry:"A proactive education priority or sponsor/consultant question; overlapping account relationships require coordination.",measures:["Sponsor and consultant feedback", "Questions resolved and remaining", "Sales-returned evaluation progress", "Shared account context and capability adoption"]},
};
export const OPERATING_HIERARCHY = [
 {title:"Broad audience",text:"A relationship group, such as intermediary advisors or institutional plan sponsors—not a single journey."},
 {title:"Overlapping segments",text:"Needs and interests can overlap. One advisor or account can participate in several focused journeys."},
 {title:"Lifecycle / relationship stage",text:"Context such as learning, evaluation or an established relationship shapes the experience; it is not automatic qualification."},
 {title:"Focused always-on journey",text:"Connected work toward a client and business outcome. Model education and product education can both continue over time."},
 {title:"Campaign burst",text:"A time-bound activation, such as an ETF launch, can sit within an ongoing journey."},
 {title:"Touchpoint / focused play",text:"A resource, webinar or meeting supports the relationship. A meeting is not the whole relationship."},
];
export const EXECUTION_PHASES = {
 "Design / setup":"Agree outcomes, reusable reviewed content, data/permission checks, decision rights and configuration. Validate readiness before routine execution.",
 "Run":"Validated deterministic configuration can execute routine interactions. Human teams interpret signals, monitor health and exceptions, and retain judgment; they do not rebuild or reapprove unchanged content each time.",
 "Improve":"Interpreted evidence → human decision → next action. Business and technical capability owners maintain adoption and evolution backlogs; changed content or rules return to appropriate validation.",
};
for (const sc of SCENARIOS) {
 sc.stages.forEach((st,i)=>{st.kind=i===sc.stages.length-1?"Improve":(sc.id==="etf-launch"?i<3:i<2)?"Design / setup":"Run";});
}
export interface AudiencePhase { label: string; step: number; covers: number[] }
export function audiencePhasesFor(scenario: Scenario): AudiencePhase[] {
 if(scenario.id==="etf-launch") return [{label:"Ongoing relationship",step:0,covers:[0,1,2]},{label:"Launch education",step:3,covers:[3]},{label:"Continue & learn",step:4,covers:[4]}];
 if(scenario.id==="institutional-strategy") return [{label:"Shared education need",step:0,covers:[0,1]},{label:"Evaluate together",step:2,covers:[2]},{label:"Human follow-up",step:3,covers:[3]},{label:"Continue & learn",step:4,covers:[4]}];
 return scenario.stages.map((_,step)=>({label:(AUDIENCE[scenario.id]?.[step] as AudienceMoment)?.phase??scenario.stages[step]?.label??"Audience moment",step,covers:[step]}));
}
const launchMoments=AUDIENCE["etf-launch"];
if(launchMoments){ const before=launchMoments[0]; if(before){launchMoments[1]=before;launchMoments[2]=before;} }
if (launchPersona) launchPersona.trigger="Alex explores the reviewed ETF launch education and asks what further material would help. This response informs the continuing product journey—not product fit or suitability.";
export interface ActivityAI { task: string; input: string; output: string; human: string; control: string; effort: string }
export function aiForActivity(a: Activity): ActivityAI {
 return {task:a.ai??"AI can prepare a working draft for the activity.",input:a.input,output:`Working draft / comparison supporting: ${a.output}`,human:a.team?teamById(a.team).name:"Activity owner to agree",control:"Use supplied evidence only; protect client data and verify accuracy. Humans decide, with independent Legal & Compliance approval for changed content. No autonomous sending, publishing, permission or suitability decisions.",effort:"First-pass synthesis, drafting and comparison; human interpretation and approval remain."};
}

// Keep business adoption ownership visible alongside the technical evolution backlog.
for (const scenario of SCENARIOS) {
 const final=scenario.stages.at(-1);
 if(final && !final.activities.some(a=>a.work.startsWith("Maintain business capability adoption"))) {
  final.activities.push(task("audience","Maintain business capability adoption with the technical capability owner; prioritize useful changes after interpreting outcomes.","Journey readout, user/field feedback, delivery exceptions and adoption gaps.","Proposed business capability owner, adoption priorities and a joint business/technical evolution backlog.","Confirm the named owners and decision forum with CG; no ownership or reporting arrangement is agreed."));
 }
}
