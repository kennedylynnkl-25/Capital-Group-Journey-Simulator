import { describe, expect, it, vi } from 'vitest';
import { SCENARIOS } from '@/lib/map/data';
import { branchScenario, branchAudience, branchLearning, choicesFor } from '@/lib/map/branches';
vi.mock('@/integrations/supabase/client',()=>({supabase:{rpc:vi.fn()}}));
import { supabase } from '@/integrations/supabase/client';
import { sessionAction, exportSession, type WorkshopSession } from '@/lib/map/sessions';
const webinar=SCENARIOS.find(s=>s.id==='webinar-follow-up');
if(!webinar)throw new Error('Missing webinar');
describe('Connected branch work',()=>{
 it('changes webinar material and handoffs for attended versus missed',()=>{
  const attended=branchScenario(webinar,{attendance:'attended'}),missed=branchScenario(webinar,{attendance:'missed'});
  expect(attended.stages[3]?.handoffs[0]?.what).toBe('Attended-session context and resource');
  expect(missed.stages[3]?.handoffs[0]?.what).toBe('Missed-session context and recording');
  expect(missed.stages[3]?.activities.some(a=>a.output.includes('Recording/topic resource'))).toBe(true);
  expect(branchAudience(webinar.id,3,{attendance:'missed'})).toMatchObject({title:'Maya can catch up on the missed session'});
 });
 it('uses distinct client versus prospect context without qualification',()=>{
  const ria=SCENARIOS.find(s=>s.id==='ria-model-portfolio');if(!ria)throw new Error('Missing RIA');
  expect(branchScenario(ria,{relationship:'prospect'}).stages[0]?.summary).toContain('without assuming an established client relationship');
  expect(branchScenario(ria,{relationship:'client'}).stages[0]?.summary).toContain('known relationship needs');
  expect(choicesFor(webinar.id).some(c=>c.key==='relationship')).toBe(false);
 });
 it('routes a requested meeting to actual Sales work and human outcomes',()=>{
  const flow=branchScenario(webinar,{response:'meeting'});
  expect(flow.stages[3]?.handoffs.some(h=>h.to==='sales'&&h.what==='Requested meeting topic and coordinated context')).toBe(true);
  expect(branchLearning(webinar.id,{response:'meeting'})[0]?.improve).toContain('Sales returns the outcome');
 });
 it('does not escalate no response or assume whole-relationship exit',()=>{
  expect(branchScenario(webinar,{response:'silent'}).stages[3]?.activities.some(a=>a.team==='sales'||a.team==='operations')).toBe(false);
  expect(branchLearning(webinar.id,{response:'silent'})[0]?.improve).toContain('do not escalate automatically');
  expect(branchAudience(webinar.id,3,{response:'not-now'})).toMatchObject({title:'The topic is not useful right now'});
 });
 it('holds all contact-dependent execution when identity/permission is unresolved',()=>{
  const held=branchScenario(webinar,{response:'meeting',permission:'unresolved'});
  for(const stage of held.stages){expect(stage.activities.some(a=>['sales','operations','media','experiential'].includes(a.team??''))).toBe(false);expect(stage.handoffs[0]?.detail).toContain('does not grant permission');}
  expect(branchAudience(webinar.id,3,{permission:'unresolved'})).toMatchObject({title:'A safe pause while context is resolved'});
 });
});
describe('Session capabilities and exports',()=>{
 it('keeps the creation capability private in same-origin tab storage and strips it from returned data',async()=>{
  vi.mocked(supabase.rpc).mockResolvedValueOnce({data:{code:'qa-code',host:'private-test-capability',title:'QA',closed:false,isHost:true,entries:[]},error:null} as never);
  const created=await sessionAction('create','',{title:'QA'});
  expect(created).not.toHaveProperty('host');expect(sessionStorage.getItem('map-host:qa-code')).toBe('private-test-capability');
 });
 it('passes server denials through rather than granting UI-derived host access',async()=>{
  vi.mocked(supabase.rpc).mockResolvedValueOnce({data:null,error:{message:'Host permission required'}} as never);
  await expect(sessionAction('close','qa-code',{},'fake')).rejects.toThrow('Host permission required');
 });
 it('exports decisions/feedback and context without host permissions or join identifiers',()=>{
  const session:WorkshopSession={code:'private-join-code',title:'QA',closed:false,isHost:true,entries:[{id:'id',kind:'decision',scenario:webinar.id,step:3,created_at:'2026-11-13',payload:{text:'=SUM(A1)',status:'Working assumption',path:{attendance:'missed'},owner:'Owner to agree',next:'Review evidence',date:'2026-11-20'}}]};
  const json=exportSession(session,'json'),csv=exportSession(session,'csv');
  expect(json).not.toContain('private-join-code');expect(json).not.toContain('isHost');expect(json).toContain('attendance');expect(csv).toContain('"\'=SUM(A1)"');expect(csv).toContain('Working assumption');
 });
});
