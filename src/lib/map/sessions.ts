import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
export type SessionPayload = Record<string, string | number | Record<string,string>>;
export interface SessionEntry { id:string; kind:'feedback'|'decision'; scenario:string; step:number; payload:SessionPayload; created_at:string; mine?:boolean }
export interface WorkshopSession {code:string;title:string;closed:boolean;isHost:boolean;entries:SessionEntry[]}
export async function sessionAction(action:string,code='',data:SessionPayload={},host=''):Promise<WorkshopSession>{
 const {data:result,error}=await supabase.rpc('map_session_action',{_action:action,_code:code,_host:host,_data:data});
 if(error)throw new Error(error.message.includes('Host permission')?'Host permission required':error.message.includes('closed')?'This session is closed':'The session request could not be completed.');
 const response=result as unknown as WorkshopSession & {host?:string};
 if(action==='create'&&response.host){sessionStorage.setItem(`map-host:${response.code}`,response.host);}
 const {host:_secret,...safe}=response;return safe;
}
export function useWorkshopSession(code?:string){
 const [session,setSession]=useState<WorkshopSession|null>(null);const [error,setError]=useState('');
 const refresh=useCallback(async()=>{if(!code){setSession(null);return;}try{setSession(await sessionAction('read',code,{},sessionStorage.getItem(`map-host:${code}`)??''));setError('');}catch(e){setError(e instanceof Error?e.message:'Session unavailable');}},[code]);
 useEffect(()=>{setSession(null);void refresh();const t=setInterval(refresh,5000);return()=>clearInterval(t);},[refresh]);
 const act=useCallback(async(action:string,data:SessionPayload={})=>{if(!code)throw new Error('Join a session first');const result=await sessionAction(action,code,data,sessionStorage.getItem(`map-host:${code}`)??'');setSession(result);return result;},[code]);
 return {session,error,refresh,act};
}
const safeCell=(value:unknown)=>{const text=typeof value==='object'?JSON.stringify(value):String(value??'');return '"'+(/^[=+@\-\t\r]/.test(text)?"'"+text:text).replaceAll('"','""')+'"';};
export function exportSession(session:WorkshopSession,format:'json'|'csv'):string {
 const safe={title:session.title,closed:session.closed,scope:'Workshop discussion records — not CG project sign-off',entries:session.entries.map(e=>({kind:e.kind,scenario:e.scenario,step:e.step,created_at:e.created_at,name:e.payload['name']??'',text:e.payload['text']??'',status:e.payload['status']??'',rationale:e.payload['rationale']??'',owner:e.payload['owner']??'',next:e.payload['next']??'',date:e.payload['date']??'',path:e.payload['path']??{}}))};
 if(format==='json')return JSON.stringify(safe,null,2);
 const columns=['kind','scenario','step','created_at','name','text','status','rationale','owner','next','date','path'] as const;
 return [columns.join(','),...safe.entries.map(row=>columns.map(k=>safeCell(row[k])).join(','))].join('\r\n');
}
export function downloadSession(session:WorkshopSession,format:'json'|'csv'){const url=URL.createObjectURL(new Blob([exportSession(session,format)],{type:format==='json'?'application/json':'text/csv'}));const a=document.createElement('a');a.href=url;a.download=`workshop-records.${format}`;a.click();URL.revokeObjectURL(url);}
