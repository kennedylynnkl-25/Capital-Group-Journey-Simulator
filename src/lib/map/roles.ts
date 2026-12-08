import { SCENARIOS, LEARNING_LOOP, PRINCIPLE_APPLICATIONS, TEAMS, type Activity, type Scenario, type Stage, type TeamId } from "./data";

// Responsibility lenses derive from team work, not an organization or staffing plan.
export type RoleGroup = "core" | "seated" | "shared";
export const ROLE_GROUPS: { id: RoleGroup; label: string; description: string }[] = [
  { id: "core", label: "Audience coordination", description: "Coordinate overlapping journeys; accountability and decision rights remain open." },
  { id: "seated", label: "Marketing capabilities", description: "Distinct specialist work, with combinable responsibilities and shared capacity." },
  { id: "shared", label: "Partner contributions", description: "Analytical, relationship and independent review contributions; no reporting changes implied." },
];
const responsibilities: Record<TeamId, string> = {
  audience: "Audience coordination & journey accountability", product: "Product proposition & program design",
  editorial: "Firm perspectives & editorial design", experiential: "Event experience & participation",
  operations: "Execution readiness & monitoring", brand: "Brand & creative design", platforms: "Technical capability evolution",
  media: "Paid-program alignment", insights: "Signal interpretation & outcome learning", sales: "Relationship context & human follow-up", legal: "Independent Compliance review",
};
export const ROLES = TEAMS.map(team => ({ id: team.id, name: responsibilities[team.id], group: (team.pattern === "core" ? "core" : team.pattern === "shared" ? "seated" : "shared") as RoleGroup, home: team.name, contribution: team.contribution, team: team.id }));
export type RoleId = TeamId;
export const roleById = (id: RoleId) => ROLES.find(role => role.id === id);
export interface RoleActivity extends Activity { role: RoleId }
export interface RoleHandoff { from: RoleId; to: RoleId; what: string }
export interface RoleStage extends Omit<Stage, "activities" | "handoffs"> { activities: RoleActivity[]; handoffs: RoleHandoff[] }
export const ROLE_SCENARIOS: Record<string, RoleStage[]> = Object.fromEntries(SCENARIOS.map(scenario => [scenario.id, scenario.stages.map(stage => ({
  ...stage,
  activities: stage.activities.flatMap(activity => activity.team ? [{ ...activity, role: activity.team }] : []),
  handoffs: stage.handoffs.flatMap(h => h.from && h.to ? [{ from: h.from, to: h.to, what: h.what }] : []),
}))]));
export const roleStagesFor = (scenario: Scenario) => ROLE_SCENARIOS[scenario.id] ?? [];
export const ROLE_LEARNING = LEARNING_LOOP;
export const ROLE_PRINCIPLES = PRINCIPLE_APPLICATIONS;
