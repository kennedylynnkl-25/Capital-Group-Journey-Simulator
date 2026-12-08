import { describe, expect, it } from 'vitest';
import { SCENARIOS, TEAMS, SCENARIO_OUTCOMES, ARCHITECTURE, audiencePhasesFor, aiForActivity, PRINCIPLE_APPLICATIONS } from '@/lib/map/data';
import { roleStagesFor } from '@/lib/map/roles';

describe('Approved team-first tranche', () => {
  it('retains four journeys and adds the institutional example', () => {
    expect(SCENARIOS.map(s=>s.id)).toEqual(['etf-launch','ria-model-portfolio','webinar-follow-up','schedule-meeting','institutional-strategy']);
    for(const scenario of SCENARIOS) {
      expect(SCENARIO_OUTCOMES[scenario.id]?.measures.length).toBeGreaterThan(0);
      expect(ARCHITECTURE[scenario.id]).toHaveLength(scenario.stages.length);
      expect(PRINCIPLE_APPLICATIONS[scenario.id]).toHaveLength(scenario.stages.length);
      expect(roleStagesFor(scenario).flatMap(s=>s.activities)).toHaveLength(scenario.stages.flatMap(s=>s.activities).length);
    }
  });
  it('starts ETF work with joint Marketing briefing and field/analytical inputs', () => {
    const launch=SCENARIOS.find(s=>s.id==='etf-launch');
    expect(launch?.stages[0]?.activities.map(a=>a.team)).toEqual(['audience','product','sales','insights']);
    expect(launch?.stages.map(s=>s.kind)).toEqual(['Design / setup','Design / setup','Design / setup','Run','Improve']);
  });
  it('keeps Product Marketing, editorial and events distinct', () => {
    expect(TEAMS.find(t=>t.id==='product')?.name).toBe('Product Marketing');
    expect(TEAMS.find(t=>t.id==='editorial')?.name).toBe('Content & editorial');
    expect(TEAMS.find(t=>t.id==='experiential')?.name).toBe('Experiential Marketing');
  });
  it('groups launch setup into one audience phase without changing workflow steps', () => {
    const launch=SCENARIOS.find(s=>s.id==='etf-launch');
    if(!launch)throw new Error('Missing ETF scenario');
    expect(audiencePhasesFor(launch).map(p=>p.step)).toEqual([0,3,4]);
    expect(audiencePhasesFor(launch)[0]?.covers).toEqual([0,1,2]);
    expect(launch.stages).toHaveLength(5);
  });
  it('assigns sales architecture to human follow-up, not content review', () => {
    expect(ARCHITECTURE['schedule-meeting']?.[3]?.some(n=>n.layer==='Sales return')).toBe(true);
    expect(ARCHITECTURE['etf-launch']?.[2]?.some(n=>n.layer==='Sales return')).toBe(false);
    expect(ARCHITECTURE['schedule-meeting']?.[1]?.find(n=>n.layer==='Identity & profile')?.text).toContain('Party ID IS the identity anchor');
  });
  it('carries each actual activity input, output and human responsibility into AI detail', () => {
    for(const scenario of SCENARIOS)for(const stage of scenario.stages)for(const activity of stage.activities){
      const ai=aiForActivity(activity);
      expect(ai.input).toBe(activity.input);
      expect(ai.output).toContain(activity.output);
      expect(ai.human).toBe(TEAMS.find(t=>t.id===activity.team)?.name);
    }
  });
});