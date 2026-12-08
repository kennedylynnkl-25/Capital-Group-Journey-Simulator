// The three worked-example journeys (one workshop session each). Illustrative, for validation:
// drafted from the Dec 7 notes and the "Three Journeys" / "Journey Types" / "Briefs" slides.
// They are not CG-approved journeys, staffing or live integrations.
import type { BuilderTeamId, Raci } from "./raci";
import type { Journey, JourneyStep, RoleAssignment, StageId, StepMode } from "./model";

const r = (team: BuilderTeamId, raci: Raci, does: string, tool: string): RoleAssignment => ({
  team,
  raci,
  does,
  tool,
});
const step = (
  id: string,
  stage: StageId,
  mode: StepMode,
  title: string,
  description: string,
  roles: RoleAssignment[],
  branches?: { label: string; to: string }[],
  next?: string,
): JourneyStep => ({
  id,
  stage,
  mode,
  title,
  description,
  roles,
  answers: {},
  kind: branches ? "decision" : "step",
  ...(branches ? { branches } : {}),
  ...(next ? { next } : {}),
});

const SHARED_DISCUSSION = [
  "Where does this journey wait, break or get done by hand today?",
  "Which step needs the most alignment between teams, and who settles it?",
  "What would need to be true for this to run in AEP?",
  "What should the brief say that it doesn't today?",
];

export const TEMPLATES: Journey[] = [
  {
    id: "tpl-unknown-to-known",
    templateId: "tpl-unknown-to-known",
    title: "Unknown to known: CI Pro registration",
    audience: "Known advisors and unknown web visitors (all audiences)",
    outcome: "Unknown visitors become known, and known advisors keep engaging.",
    type: "nurture",
    tests: [
      "What changes once AEP runs it",
      "How audience and journey rules handle cross-audience overlap",
    ],
    audienceContext: [
      "Example: market outlook content, always on, across web and paid social.",
      "Unknown visitors and known advisors both engage with the same content.",
      "Entry: engaging with outlook content. Registering for CI Pro makes a visitor known.",
    ],
    brief: {
      businessContext: "Grow the known advisor base from always-on market outlook content.",
      communicationObjective:
        "Visitors see enough value in the outlook to register for CI Pro; known advisors keep coming back.",
      audienceContext:
        "Unknown web visitors and known advisors engaging with market outlook content.",
      journeyTestDesign:
        "Outlook engagement → CI Pro registration → orientation → outlook nurture → Sales alert at an engagement threshold.",
      rulesDataConsent:
        "Consent and preferences captured at registration; known advisors in other journeys follow global frequency and priority rules.",
    },
    steps: [
      step(
        "u1",
        1,
        "push",
        "Engage with market outlook content",
        "Unknown visitors and known advisors find the outlook on web and paid social.",
        [
          r("content", "A/R", "Editorial: Publish and refresh the outlook content", "AEM"),
          r("content", "R", "Media: Run paid social to the outlook", "Paid social"),
          r("martech", "R", "Capture anonymous and known behavior", "AEP"),
        ],
      ),
      step(
        "u2",
        2,
        "pull",
        "Registers for CI Pro?",
        "The visitor is offered a CI Pro profile to keep reading.",
        [r("audience", "A/R", "Set the registration offer and placement", "AEM")],
        [
          { label: "Registers", to: "u3" },
          { label: "Does not register", to: "u1" },
        ],
      ),
      step(
        "u3",
        2,
        "pull",
        "Becomes known",
        "The new profile is matched to the visitor's earlier behavior.",
        [
          r("martech", "A/R", "Match the anonymous profile to the new known profile", "AEP"),
          r("ops", "R", "Check the profile reaches the journey tool", "AJO"),
        ],
      ),
      step(
        "u4",
        3,
        "pull",
        "Orientation journey starts",
        "A same-day welcome introduces CI Pro and asks for preferences.",
        [
          r("ops", "A/R", "Build and run the orientation journey", "AJO"),
          r("content", "R", "Editorial: Write the orientation content", "AEM"),
          r("compliance", "C", "Review new content", "Workfront"),
        ],
      ),
      step(
        "u5",
        4,
        "push",
        "Outlook nurture",
        "Time-based follow-up on the outlook topics the advisor read.",
        [
          r("audience", "A/R", "Set the nurture sequence and cadence", "AJO"),
          r("content", "R", "Editorial: Supply follow-up content", "AEM"),
        ],
      ),
      step(
        "u6",
        4,
        "push",
        "Engagement threshold reached?",
        "Engagement across touches is scored against a threshold.",
        [
          r("ia", "A/R", "Define the threshold", "CJA"),
          r("martech", "R", "Run the scoring as a rule", "AEP"),
        ],
        [
          { label: "Reached", to: "u7" },
          { label: "Not yet", to: "u5" },
        ],
      ),
      step(
        "u7",
        4,
        "push",
        "Sales gets an alert",
        "The wholesaler receives the advisor and the topics they engaged with.",
        [
          r("sales", "A/R", "Act on the alert and record the outcome", "Salesforce"),
          r("audience", "R", "Agree what the alert contains with Sales", "Salesforce"),
        ],
      ),
      step(
        "u8",
        5,
        "push",
        "Measure and learn",
        "Registration, orientation and Sales outcomes feed the next cycle.",
        [
          r("ia", "A/R", "Report the journey and recommend changes", "CJA"),
          r("audience", "R", "Update the brief", "Workfront"),
        ],
      ),
    ],
    rules: {
      entry: ["Engaged with market outlook content on web or paid social"],
      exit: ["Unsubscribes or withdraws consent", "Sales opens an opportunity"],
      business: [
        "Consent and preferences always apply",
        "Frequency cap across all journeys the advisor is in",
        "A known advisor already in a Sales-led journey takes that journey's priority",
      ],
    },
    whatIfs: [
      {
        title: "A competing signal comes in",
        description:
          "A known advisor in the outlook nurture is also in a Sales-led follow-up after a wholesaler meeting.",
        prompt: "Which journey wins, who decides, and what does the advisor see this week?",
      },
    ],
    kpis: [
      { name: "Registration rate from outlook visits", source: "CJA" },
      { name: "Orientation completion", source: "AJO" },
      { name: "Sales alerts acted on", source: "Salesforce" },
    ],
    discussion: SHARED_DISCUSSION,
    updatedAt: "2026-12-08T00:00:00.000Z",
  },
  {
    id: "tpl-global-investment-summit",
    templateId: "tpl-global-investment-summit",
    title: "Institutional: Global Investment Summit",
    audience: "Top plan sponsors and their consultants (NACG and EACG)",
    outcome: "Event invitations turn into attendance and months of follow-up.",
    type: "nurture",
    tests: ["An event feeding months of follow-up", "Retention as well as acquisition"],
    audienceContext: [
      "Top plan sponsors and the consultants who advise them.",
      "Entry: an invitation to the Summit. Registration (pull) leads into follow-up (push).",
      "Existing relationships matter as much as new ones.",
    ],
    brief: {
      businessContext:
        "Use the Summit to deepen existing institutional relationships and open new ones.",
      communicationObjective:
        "Sponsors and consultants attend, and stay engaged with Summit themes for months after.",
      journeyTestDesign:
        "Invitation → registration → attendance → attended and missed paths → follow-up nurture → Sales follow-up.",
    },
    steps: [
      step(
        "g1",
        1,
        "push",
        "Select invitees",
        "Sponsors and consultants are chosen with relationship teams.",
        [
          r("audience", "A/R", "Draft the invite list", "Salesforce"),
          r("sales", "R", "Agree the list for their accounts", "Salesforce"),
        ],
      ),
      step("g2", 3, "push", "Send invitations", "Personal and digital invitations go out.", [
        r("content", "A/R", "Experiential: Run invitations and registration", "Event platform"),
        r("ops", "R", "Build the invitation emails", "AJO"),
        r("compliance", "C", "Review invitation content", "Workfront"),
      ]),
      step(
        "g3",
        3,
        "pull",
        "Registers?",
        "The invitee registers or does not respond.",
        [r("content", "A/R", "Experiential: Track registrations", "Event platform")],
        [
          { label: "Registers", to: "g4" },
          { label: "No response", to: "g2" },
        ],
      ),
      step(
        "g4",
        3,
        "pull",
        "Pre-event reminders",
        "Logistics and agenda reminders before the Summit.",
        [
          r("ops", "A/R", "Run reminders", "AJO"),
          r("content", "R", "Experiential: Supply event details", "Event platform"),
        ],
      ),
      step(
        "g5",
        4,
        "pull",
        "Attended?",
        "Attendance is recorded after the event.",
        [
          r("content", "A/R", "Experiential: Record attendance", "Event platform"),
          r("martech", "R", "Bring attendance into the profile", "AEP"),
        ],
        [
          { label: "Attended", to: "g6" },
          { label: "Missed", to: "g7" },
        ],
      ),
      step(
        "g6",
        4,
        "push",
        "Attended follow-up",
        "Session content and themes the attendee chose.",
        [
          r("content", "A/R", "Editorial: Package session content", "AEM"),
          r("ops", "R", "Run the follow-up", "AJO"),
        ],
        undefined,
        "g8",
      ),
      step(
        "g7",
        4,
        "push",
        "Missed follow-up",
        "Recordings and highlights for those who missed it.",
        [
          r("content", "A/R", "Editorial: Package recordings and highlights", "AEM"),
          r("ops", "R", "Run the follow-up", "AJO"),
        ],
      ),
      step("g8", 4, "push", "Months of follow-up nurture", "Always-on content on Summit themes.", [
        r("audience", "A/R", "Set the nurture and cadence", "AJO"),
        r("content", "R", "Product marketing: Supply strategy content", "AEM"),
      ]),
      step(
        "g9",
        4,
        "push",
        "Sales follow-up",
        "Relationship managers follow up with engaged sponsors and consultants.",
        [r("sales", "A/R", "Follow up and record outcomes", "Salesforce")],
      ),
      step(
        "g10",
        5,
        "push",
        "Measure and learn",
        "Attendance, engagement and relationship outcomes feed next year's Summit.",
        [r("ia", "A/R", "Report acquisition and retention", "CJA")],
      ),
    ],
    rules: {
      entry: ["On the agreed invite list"],
      exit: [
        "Declines and asks not to be contacted about the event",
        "Relationship team asks to pause",
      ],
      business: [
        "Consultant and sponsor from the same plan are coordinated, not messaged separately",
        "Relationship team can hold any touch",
      ],
    },
    whatIfs: [
      {
        title: "Compliance blocks a step",
        description: "Compliance won't clear the recording for sharing with consultants.",
        prompt: "What does the missed path send instead, and who agrees the change?",
      },
    ],
    kpis: [
      { name: "Registration to attendance", source: "Event platform" },
      { name: "Follow-up engagement at 90 days", source: "CJA" },
      { name: "Meetings from follow-up", source: "Salesforce" },
    ],
    discussion: SHARED_DISCUSSION,
    updatedAt: "2026-12-08T00:00:00.000Z",
  },
  {
    id: "tpl-sales-led-advisor",
    templateId: "tpl-sales-led-advisor",
    title: "Advisor: Sales-led journey",
    audience: "Advisors with a recent wholesaler touch",
    outcome: "Sales conversations start sooner, and results flow back to Sales.",
    type: "nurture",
    tests: ["How Marketing supports a sales conversation", "Lead alignment in both directions"],
    audienceContext: [
      "Advisors who have just met a wholesaler.",
      "Entry: the meeting is logged in CRM with the topic discussed.",
      "Marketing follows up on that topic until the advisor is ready for the next conversation.",
    ],
    brief: {
      businessContext: "Shorten the time from first meeting to the next sales conversation.",
      communicationObjective:
        "The advisor gets useful follow-up on the topic they discussed and asks for the next meeting.",
      journeyTestDesign:
        "Meeting logged → topic follow-up (e.g. model portfolios) → threshold → wholesaler alert and Schedule a Meeting prompt → outcome reported back.",
    },
    steps: [
      step(
        "s1",
        1,
        "push",
        "Wholesaler meeting logged",
        "The wholesaler logs the meeting and topic in CRM.",
        [
          r("sales", "A/R", "Log the meeting and topic", "Salesforce"),
          r("martech", "R", "Bring the meeting into the profile", "AEP"),
        ],
      ),
      step(
        "s2",
        2,
        "push",
        "Classify the topic",
        "The topic picks the follow-up track, e.g. model portfolios.",
        [r("audience", "A/R", "Map topics to follow-up tracks", "AJO")],
      ),
      step("s3", 3, "push", "Post-meeting follow-up", "Content on the topic discussed.", [
        r("ops", "A/R", "Run the follow-up", "AJO"),
        r("content", "R", "Product marketing: Supply topic content", "AEM"),
        r("compliance", "C", "Review content", "Workfront"),
      ]),
      step(
        "s4",
        4,
        "push",
        "Threshold reached?",
        "Engagement with the follow-up is scored.",
        [r("ia", "A/R", "Define the threshold", "CJA")],
        [
          { label: "Reached", to: "s5" },
          { label: "Not yet", to: "s3" },
        ],
      ),
      step(
        "s5",
        4,
        "push",
        "Wholesaler alert and Schedule a Meeting prompt",
        "The wholesaler gets an alert and the advisor sees a Schedule a Meeting prompt.",
        [
          r("sales", "A/R", "Act on the alert", "Salesforce"),
          r("ops", "R", "Show the Schedule a Meeting prompt", "AJO"),
        ],
      ),
      step(
        "s6",
        5,
        "push",
        "Outcome reported back",
        "The wholesaler records the outcome so the journey can continue or stop.",
        [
          r("sales", "A/R", "Record the meeting outcome", "Salesforce"),
          r("ia", "R", "Report time to next conversation", "CJA"),
        ],
      ),
    ],
    rules: {
      entry: ["Wholesaler meeting logged in CRM with a topic"],
      exit: ["Meeting booked", "Wholesaler asks to stop", "Unsubscribes or withdraws consent"],
      business: [
        "Contact limit while in the journey",
        "Sales-led journey takes priority over general nurture",
      ],
    },
    whatIfs: [
      {
        title: "A competing signal comes in",
        description:
          "During the follow-up, the advisor registers for a product webinar on a different topic.",
        prompt: "Does the follow-up pause, merge or continue, and who decides?",
      },
    ],
    kpis: [
      { name: "Days from meeting to next conversation", source: "Salesforce" },
      { name: "Alerts acted on", source: "Salesforce" },
      { name: "Outcomes reported back", source: "Salesforce" },
    ],
    discussion: SHARED_DISCUSSION,
    updatedAt: "2026-12-08T00:00:00.000Z",
  },
];

export const templateById = (id: string) => TEMPLATES.find((t) => t.id === id);
