CREATE TABLE public.workshop_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  scenario_id text NOT NULL CHECK (scenario_id ~ '^[a-z0-9-]{1,40}$'),
  stage integer NOT NULL CHECK (stage >= 0 AND stage < 20),
  participant_id text NOT NULL CHECK (length(participant_id) BETWEEN 16 AND 64),
  reaction text CHECK (reaction IN ('clear','discuss','missing')),
  comment text CHECK (comment IS NULL OR length(comment) <= 280),
  display_name text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (scenario_id, stage, participant_id)
);
GRANT ALL ON public.workshop_feedback TO service_role;
ALTER TABLE public.workshop_feedback ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.feedback_submit_named(_scenario text, _stage integer, _pid text, _reaction text, _comment text, _name text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF coalesce(btrim(_name), '') = '' OR length(btrim(_name)) > 80 THEN RAISE EXCEPTION 'Name required (up to 80 characters)'; END IF;
 IF _reaction IS NULL AND coalesce(btrim(_comment), '') = '' THEN RAISE EXCEPTION 'empty response'; END IF;
 INSERT INTO public.workshop_feedback(scenario_id, stage, participant_id, reaction, comment, display_name)
 VALUES (_scenario, _stage, _pid, _reaction, nullif(btrim(left(_comment,280)), ''), btrim(_name))
 ON CONFLICT (scenario_id, stage, participant_id) DO UPDATE SET reaction=EXCLUDED.reaction, comment=EXCLUDED.comment, display_name=EXCLUDED.display_name, updated_at=now();
END $$;

CREATE OR REPLACE FUNCTION public.feedback_mine(_scenario text, _pid text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT coalesce(jsonb_agg(jsonb_build_object('stage',stage,'reaction',reaction,'comment',comment,'name',display_name)), '[]'::jsonb)
 FROM public.workshop_feedback WHERE scenario_id=_scenario AND participant_id=_pid
$$;

CREATE OR REPLACE FUNCTION public.feedback_summary(_scenario text, _pid text DEFAULT NULL)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
 SELECT coalesce(jsonb_agg(jsonb_build_object('stage',stage,'clear',c,'discuss',d,'missing',m,'comments',cm) ORDER BY stage),'[]'::jsonb)
 FROM (
 SELECT stage, count(*) FILTER (WHERE reaction='clear') c, count(*) FILTER (WHERE reaction='discuss') d, count(*) FILTER (WHERE reaction='missing') m,
 coalesce((SELECT jsonb_agg(jsonb_build_object('text',x.comment,'reaction',x.reaction,'name',x.display_name,'mine',_pid IS NOT NULL AND x.participant_id=_pid) ORDER BY x.updated_at DESC)
 FROM (SELECT comment,reaction,display_name,participant_id,updated_at FROM public.workshop_feedback f2 WHERE f2.scenario_id=_scenario AND f2.stage=f.stage AND (f2.comment IS NOT NULL OR f2.display_name IS NOT NULL) ORDER BY updated_at DESC LIMIT 50) x),'[]'::jsonb) cm
 FROM public.workshop_feedback f WHERE scenario_id=_scenario GROUP BY stage
 ) s
$$;

CREATE OR REPLACE FUNCTION public.feedback_remove(_scenario text, _stage integer, _pid text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF _scenario !~ '^[a-z0-9-]{1,40}$' OR _stage IS NULL OR _stage NOT BETWEEN 0 AND 19 THEN RAISE EXCEPTION 'invalid scenario step'; END IF;
 IF _pid IS NULL OR length(_pid) NOT BETWEEN 16 AND 64 THEN RAISE EXCEPTION 'participant required'; END IF;
 DELETE FROM public.workshop_feedback WHERE scenario_id=_scenario AND stage=_stage AND participant_id=_pid;
END $$;

REVOKE ALL ON FUNCTION public.feedback_submit_named(text,integer,text,text,text,text), public.feedback_mine(text,text), public.feedback_summary(text,text), public.feedback_remove(text,integer,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.feedback_submit_named(text,integer,text,text,text,text), public.feedback_mine(text,text), public.feedback_summary(text,text), public.feedback_remove(text,integer,text) TO anon, authenticated, service_role;

CREATE TABLE public.map_sessions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, join_code text NOT NULL UNIQUE DEFAULT encode(extensions.gen_random_bytes(12),'hex'), host_hash text NOT NULL, closed boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.map_sessions TO service_role;
ALTER TABLE public.map_sessions ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.map_session_entries (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), session_id uuid NOT NULL REFERENCES public.map_sessions(id), kind text NOT NULL CHECK (kind IN ('feedback','decision')), scenario text NOT NULL, step integer NOT NULL CHECK(step >= 0 AND step < 30), payload jsonb NOT NULL, owner_token text, created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.map_session_entries TO service_role;
ALTER TABLE public.map_session_entries ENABLE ROW LEVEL SECURITY;
CREATE INDEX map_session_entries_scope ON public.map_session_entries(session_id,scenario,step);

CREATE OR REPLACE FUNCTION public.map_session_action(_action text, _code text DEFAULT '', _host text DEFAULT '', _data jsonb DEFAULT '{}'::jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions AS $$
DECLARE s public.map_sessions; secret text; result jsonb; authorized boolean := false; safe_path jsonb; owner text; target text;
BEGIN
 IF _action = 'create' THEN
  IF length(trim(coalesce(_data->>'title',''))) NOT BETWEEN 1 AND 120 THEN RAISE EXCEPTION 'Session title required'; END IF;
  secret := encode(extensions.gen_random_bytes(32),'hex');
  INSERT INTO public.map_sessions(title,host_hash) VALUES(trim(_data->>'title'),encode(extensions.digest(secret,'sha256'),'hex')) RETURNING * INTO s;
  RETURN jsonb_build_object('code',s.join_code,'title',s.title,'host',secret,'closed',false,'isHost',true,'entries','[]'::jsonb);
 END IF;
 SELECT * INTO s FROM public.map_sessions WHERE join_code = _code;
 IF s.id IS NULL THEN RAISE EXCEPTION 'Session not found'; END IF;
 authorized := coalesce(length(_host)=64 AND encode(extensions.digest(_host,'sha256'),'hex')=s.host_hash,false);
 owner := CASE WHEN coalesce(_data->>'_pid','') ~ '^[0-9a-f]{16,64}$' THEN _data->>'_pid' ELSE NULL END;
 IF _action IN ('decision','close','reopen','export') AND NOT authorized THEN RAISE EXCEPTION 'Host permission required'; END IF;
 IF _action IN ('close','reopen') THEN UPDATE public.map_sessions SET closed=(_action='close') WHERE id=s.id RETURNING * INTO s;
 ELSIF _action = 'remove' THEN
  target := CASE WHEN coalesce(_data->>'id','') ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' THEN _data->>'id' ELSE NULL END;
  IF target IS NULL THEN RAISE EXCEPTION 'Record required'; END IF;
  IF NOT authorized THEN
   IF owner IS NULL THEN RAISE EXCEPTION 'Host permission required'; END IF;
   IF s.closed THEN RAISE EXCEPTION 'This session is closed'; END IF;
  END IF;
  DELETE FROM public.map_session_entries WHERE id=target::uuid AND session_id=s.id AND (authorized OR owner_token=owner);
 ELSIF _action IN ('feedback','decision') THEN
  IF s.closed THEN RAISE EXCEPTION 'This session is closed'; END IF;
  IF coalesce(_data->>'scenario','') NOT IN ('etf-launch','ria-model-portfolio','webinar-follow-up','schedule-meeting','institutional-strategy','coordination') OR coalesce((_data->>'step')::integer,-1) NOT BETWEEN 0 AND 4 OR (_data->>'scenario' = 'coordination' AND (_data->>'step')::integer <> 0) THEN RAISE EXCEPTION 'Invalid scenario step'; END IF;
  SELECT coalesce(jsonb_object_agg(key,value),'{}'::jsonb) INTO safe_path FROM jsonb_each(CASE WHEN jsonb_typeof(_data->'path')='object' THEN _data->'path' ELSE '{}'::jsonb END) WHERE key IN ('attendance','relationship','response','permission','education','webinar','meeting','hypothesis') AND jsonb_typeof(value)='string' AND length(value #>> '{}')<=2000;
  IF _action='feedback' THEN
   IF length(trim(coalesce(_data->>'name',''))) NOT BETWEEN 1 AND 80 OR length(trim(coalesce(_data->>'text',''))) NOT BETWEEN 1 AND 1000 THEN RAISE EXCEPTION 'Name and reaction required'; END IF;
   _data := jsonb_build_object('name',trim(_data->>'name'),'text',trim(_data->>'text'),'path',safe_path,'scenario',_data->>'scenario','step',(_data->>'step')::integer);
  ELSE
   IF coalesce(_data->>'status','') NOT IN ('Agreed','Working assumption','Parked') OR length(trim(coalesce(_data->>'text',''))) NOT BETWEEN 1 AND 2000 OR length(coalesce(_data->>'rationale',''))>2000 OR length(coalesce(_data->>'owner',''))>120 OR length(coalesce(_data->>'next',''))>2000 THEN RAISE EXCEPTION 'Invalid decision'; END IF;
   IF nullif(_data->>'date','') IS NOT NULL THEN PERFORM (_data->>'date')::date; END IF;
   _data := jsonb_build_object('text',trim(_data->>'text'),'status',_data->>'status','rationale',coalesce(_data->>'rationale',''),'owner',coalesce(_data->>'owner',''),'next',coalesce(_data->>'next',''),'date',coalesce(_data->>'date',''),'path',safe_path,'scenario',_data->>'scenario','step',(_data->>'step')::integer);
  END IF;
  INSERT INTO public.map_session_entries(session_id,kind,scenario,step,payload,owner_token) VALUES(s.id,_action,_data->>'scenario',(_data->>'step')::integer,_data,CASE WHEN _action='feedback' THEN owner ELSE NULL END);
 ELSIF _action NOT IN ('read','export') THEN RAISE EXCEPTION 'Unknown action'; END IF;
 SELECT coalesce(jsonb_agg(jsonb_build_object('id',id,'kind',kind,'scenario',scenario,'step',step,'payload',payload,'created_at',created_at,'mine',coalesce(owner IS NOT NULL AND owner_token=owner,false)) ORDER BY created_at),'[]'::jsonb) INTO result FROM public.map_session_entries WHERE session_id=s.id;
 RETURN jsonb_build_object('code',s.join_code,'title',s.title,'closed',s.closed,'isHost',authorized,'entries',result);
END $$;
REVOKE ALL ON FUNCTION public.map_session_action(text,text,text,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.map_session_action(text,text,text,jsonb) TO anon, authenticated, service_role;