-- LEGION staging subset. Fresh Supabase project only.
SET search_path=public,extensions;
SET check_function_bodies=off;
CREATE SCHEMA IF NOT EXISTS private;
CREATE SCHEMA IF NOT EXISTS legion_private;
CREATE TYPE public.hlr_staff_role AS ENUM ('owner', 'station_manager', 'dj', 'contributor', 'a_and_r', 'artist_relations', 'chairman', 'producer');
CREATE TABLE public.hq_alerts (id uuid DEFAULT gen_random_uuid() NOT NULL,
recipient_user_id uuid,
alert_type text DEFAULT 'system'::text NOT NULL,
title text NOT NULL,
body text,
priority text DEFAULT 'normal'::text NOT NULL,
linked_type text,
linked_id text,
scheduled_for timestamp with time zone,
sent_at timestamp with time zone,
status text DEFAULT 'queued'::text NOT NULL,
created_by uuid DEFAULT auth.uid(),
created_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.hq_alerts FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.hq_contacts (id uuid DEFAULT gen_random_uuid() NOT NULL,
name text NOT NULL,
organization text,
email text,
phone text,
contact_type text DEFAULT 'other'::text NOT NULL,
relationship_status text DEFAULT 'new'::text NOT NULL,
last_contact_at timestamp with time zone,
next_followup_at timestamp with time zone,
notes text,
created_by uuid DEFAULT auth.uid(),
created_at timestamp with time zone DEFAULT now() NOT NULL,
updated_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.hq_contacts FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.hq_kpis (id uuid DEFAULT gen_random_uuid() NOT NULL,
source text NOT NULL,
metric text NOT NULL,
value numeric NOT NULL,
previous_value numeric,
period text,
snapshot_date date DEFAULT CURRENT_DATE NOT NULL,
notes text,
created_by uuid DEFAULT auth.uid(),
created_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.hq_kpis FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.hq_opportunities (id uuid DEFAULT gen_random_uuid() NOT NULL,
title text NOT NULL,
opportunity_type text DEFAULT 'other'::text NOT NULL,
contact_id uuid,
project_id uuid,
owner_user_id uuid,
stage text DEFAULT 'found'::text NOT NULL,
estimated_value numeric(12,2),
deadline timestamp with time zone,
next_action text,
next_action_at timestamp with time zone,
source text,
notes text,
created_by uuid DEFAULT auth.uid(),
created_at timestamp with time zone DEFAULT now() NOT NULL,
updated_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.hq_opportunities FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.hq_projects (id uuid DEFAULT gen_random_uuid() NOT NULL,
title text NOT NULL,
description text,
category text DEFAULT 'business'::text NOT NULL,
department text,
owner_user_id uuid,
status text DEFAULT 'planned'::text NOT NULL,
priority text DEFAULT 'normal'::text NOT NULL,
progress_percent integer DEFAULT 0 NOT NULL,
due_date date,
notes text,
created_by uuid DEFAULT auth.uid(),
created_at timestamp with time zone DEFAULT now() NOT NULL,
updated_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.hq_projects FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.hq_rights (id uuid DEFAULT gen_random_uuid() NOT NULL,
title text NOT NULL,
artist text,
master_owner text,
publisher text,
writers text,
master_split text,
publishing_split text,
isrc text,
iswc text,
upc text,
copyright_status text DEFAULT 'unknown'::text NOT NULL,
ascap_status text DEFAULT 'unknown'::text NOT NULL,
mlc_status text DEFAULT 'unknown'::text NOT NULL,
soundexchange_status text DEFAULT 'unknown'::text NOT NULL,
one_stop_status text DEFAULT 'unknown'::text NOT NULL,
clearance_flag text DEFAULT 'none'::text NOT NULL,
notes text,
created_by uuid DEFAULT auth.uid(),
created_at timestamp with time zone DEFAULT now() NOT NULL,
updated_at timestamp with time zone DEFAULT now() NOT NULL,
duration_seconds integer,
duration_source text,
track_number integer,
recording_version text,
lyrics_text text,
lyrics_source text,
master_split_source text);
REVOKE ALL ON public.hq_rights FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.hq_tasks (id uuid DEFAULT gen_random_uuid() NOT NULL,
title text NOT NULL,
description text,
project_id uuid,
assignee_user_id uuid,
assignee_name text,
department text,
status text DEFAULT 'todo'::text NOT NULL,
priority text DEFAULT 'normal'::text NOT NULL,
due_at timestamp with time zone,
approval_required boolean DEFAULT false NOT NULL,
notes text,
created_by uuid DEFAULT auth.uid(),
created_at timestamp with time zone DEFAULT now() NOT NULL,
updated_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.hq_tasks FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_action_intelligence (source_type text NOT NULL,
source_id uuid NOT NULL,
title text NOT NULL,
priority integer NOT NULL,
evidence text NOT NULL,
next_action text NOT NULL,
source_updated_at timestamp with time zone,
scanned_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.legion_action_intelligence FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_director_queue (id uuid DEFAULT gen_random_uuid() NOT NULL,
fingerprint text NOT NULL,
title text NOT NULL,
evidence text NOT NULL,
assignment text NOT NULL,
priority integer NOT NULL,
state text DEFAULT 'proposed'::text NOT NULL,
draft text,
created_at timestamp with time zone DEFAULT now() NOT NULL,
updated_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.legion_director_queue FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_directory (id text NOT NULL,
department text NOT NULL,
role_name text NOT NULL);
REVOKE ALL ON public.legion_directory FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_dispatches (source_type text NOT NULL,
source_id uuid NOT NULL,
task_id uuid,
approved_by uuid DEFAULT auth.uid() NOT NULL,
created_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.legion_dispatches FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_health_snapshots (bucket timestamp with time zone NOT NULL,
collected_at timestamp with time zone DEFAULT now() NOT NULL,
active_staff integer NOT NULL,
open_tasks integer NOT NULL,
overdue_tasks integer NOT NULL,
waiting_review integer NOT NULL,
missions_pending integer NOT NULL,
requests_pending integer NOT NULL,
memory_pending integer NOT NULL,
latest_signal_at timestamp with time zone);
REVOKE ALL ON public.legion_health_snapshots FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_memory (id uuid DEFAULT gen_random_uuid() NOT NULL,
author_id uuid DEFAULT auth.uid() NOT NULL,
title text NOT NULL,
body text NOT NULL,
category text NOT NULL,
review_status text DEFAULT 'pending'::text NOT NULL,
created_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.legion_memory FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_operation_steps (operation_id uuid NOT NULL,
"position" integer NOT NULL,
agent_id text NOT NULL,
assignment text NOT NULL,
draft text,
updated_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.legion_operation_steps FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_operations (id uuid DEFAULT gen_random_uuid() NOT NULL,
creator_id uuid DEFAULT auth.uid() NOT NULL,
objective text NOT NULL,
template text NOT NULL,
review_status text DEFAULT 'pending'::text NOT NULL,
created_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.legion_operations FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_requests (id uuid DEFAULT gen_random_uuid() NOT NULL,
requester_id uuid DEFAULT auth.uid() NOT NULL,
agent_id text NOT NULL,
brief text NOT NULL,
status text DEFAULT 'queued'::text NOT NULL,
created_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.legion_requests FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_runtime_control (singleton boolean DEFAULT true NOT NULL,
outbound_paused boolean DEFAULT false NOT NULL,
updated_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.legion_runtime_control FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_runtime_status (job_name text NOT NULL,
enabled boolean NOT NULL,
schedule text NOT NULL,
last_status text,
last_start timestamp with time zone,
last_end timestamp with time zone,
observed_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.legion_runtime_status FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_signals (id uuid DEFAULT gen_random_uuid() NOT NULL,
source text NOT NULL,
signal_key text NOT NULL,
title text NOT NULL,
detail text NOT NULL,
evidence_url text,
observed_at timestamp with time zone DEFAULT now() NOT NULL,
severity text DEFAULT 'info'::text NOT NULL);
REVOKE ALL ON public.legion_signals FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_social_queue (id uuid DEFAULT gen_random_uuid() NOT NULL,
platform text NOT NULL,
account_ref text NOT NULL,
publish_at timestamp with time zone NOT NULL,
caption text NOT NULL,
rationale text NOT NULL,
state text DEFAULT 'proposed'::text NOT NULL,
approved_by uuid,
approved_at timestamp with time zone,
claimed_at timestamp with time zone,
receipt text,
created_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.legion_social_queue FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.legion_work_products (id uuid DEFAULT gen_random_uuid() NOT NULL,
creator_id uuid DEFAULT auth.uid() NOT NULL,
objective text NOT NULL,
workflow text NOT NULL,
title text NOT NULL,
body text NOT NULL,
created_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.legion_work_products FROM PUBLIC,anon,authenticated,service_role;
CREATE TABLE public.staff_profiles (user_id uuid NOT NULL,
display_name text NOT NULL,
role hlr_staff_role DEFAULT 'contributor'::hlr_staff_role NOT NULL,
active boolean DEFAULT true NOT NULL,
created_at timestamp with time zone DEFAULT now() NOT NULL,
updated_at timestamp with time zone DEFAULT now() NOT NULL);
REVOKE ALL ON public.staff_profiles FROM PUBLIC,anon,authenticated,service_role;
CREATE OR REPLACE FUNCTION public.has_hlr_role(role_names text[])
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'pg_catalog'
AS $function$ select private.has_hlr_role(role_names); $function$
;
CREATE OR REPLACE FUNCTION public.hq_guard_task_approval()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog', 'public'
AS $function$
begin
  if old.approval_required is true
     and not coalesce(public.is_hlr_owner(),false)
     and (
       new.approval_required is distinct from old.approval_required
       or (new.status in ('completed','cancelled') and new.status is distinct from old.status)
     ) then
    raise exception 'CEO authorization required for this task'
      using errcode = '42501';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION public.is_active_hlr_staff()
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'pg_catalog'
AS $function$ select private.is_hlr_staff(); $function$
;
CREATE OR REPLACE FUNCTION public.is_hlr_owner()
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'pg_catalog'
AS $function$ select private.is_hlr_owner(); $function$
;
CREATE OR REPLACE FUNCTION public.legion_create_operation(p_objective text, p_template text)
 RETURNS uuid
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare op uuid;
begin
 insert into public.legion_operations(objective,template) values(trim(p_objective),p_template) returning id into op;
 insert into public.legion_operation_steps(operation_id,position,agent_id,assignment)
 select op,v.pos,v.agent,v.task from (values
 ('revenue',1,'L085','Identify revenue pathways and separate evidence from assumptions.'),
 ('revenue',2,'L045','Identify licensing opportunities to investigate, eligibility and missing evidence.'),
 ('revenue',3,'L034','Identify royalty audit steps and documents needed; do not assert missing money.'),
 ('revenue',4,'L042','Prepare practical merchandising and sales tests with no new spending.'),
 ('revenue',5,'L001','Develop an organic campaign and measurable outcomes.'),
 ('revenue',6,'L096','Review preceding drafts; deliver a prioritized plan, blockers and approval requirements.'),
 ('release',1,'L074','Plan release milestones and verify required metadata.'),
 ('release',2,'L060','Identify needed audio and visual assets.'),
 ('release',3,'L031','Identify rights and registration checks.'),
 ('release',4,'L028','Propose a content calendar and avoid duplicate publishing.'),
 ('release',5,'L001','Design a zero-cost promotional plan.'),
 ('release',6,'L096','Review handoffs and consolidate risks, deadlines and approvals.'),
 ('growth',1,'L002','Define audience hypotheses and evidence required.'),
 ('growth',2,'L011','Design distinct channel strategies and performance measurements.'),
 ('growth',3,'L021','Prepare original short-form content ideas.'),
 ('growth',4,'L003','Propose search and discovery improvements.'),
 ('growth',5,'L010','Define evaluation metrics and stop conditions.'),
 ('growth',6,'L096','Consolidate a compliant growth plan and verify assumptions.'),
 ('research',1,'L082','Define research questions and credible sources to consult.'),
 ('research',2,'L084','Assess market context and uncertainty.'),
 ('research',3,'L088','Identify comparative evidence and limitations.'),
 ('research',4,'L095','Assess risk and missing evidence.'),
 ('research',5,'L089','Define useful measurements.'),
 ('research',6,'L096','Consolidate findings and distinguish verified facts from research tasks.')
 ) v(t,pos,agent,task) where v.t=p_template;
 return op;
end;$function$
;
CREATE OR REPLACE FUNCTION public.legion_dispatch_action(p_source_type text, p_source_id uuid, p_assignee uuid, p_instruction text, p_due_at timestamp with time zone)
 RETURNS uuid
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare target record; item record; tid uuid;
begin
if not exists(select 1 from public.staff_profiles s where s.user_id=(select auth.uid()) and s.active and s.role::text='owner') then raise exception 'Owner access required';end if;
if char_length(trim(coalesce(p_instruction,''))) not between 1 and 3000 then raise exception 'Enter a staff-safe instruction';end if;
if p_due_at is not null and p_due_at<=now() then raise exception 'Due date must be future';end if;
perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_source_type||':'||p_source_id::text,0));
if exists(select 1 from public.legion_dispatches where source_type=p_source_type and source_id=p_source_id) then raise exception 'Already dispatched';end if;
select * into item from public.legion_action_intelligence where source_type=p_source_type and source_id=p_source_id;
if not found then raise exception 'Action unavailable';end if;
if item.priority<30 then raise exception 'Closed or low-priority action requires manual review';end if;
select user_id,display_name,role into target from public.staff_profiles where user_id=p_assignee and active;
if not found then raise exception 'Active assignee required';end if;
insert into public.hq_tasks(title,description,assignee_user_id,assignee_name,department,status,priority,due_at,approval_required,notes)
values('LEGION action: '||left(item.title,180),trim(p_instruction),target.user_id,target.display_name,case when item.source_type='rights' then 'Rights' else 'Business Development' end,'todo',case when item.priority>=85 then 'high' else 'normal' end,p_due_at,true,'Internal evidence collection only. No external outreach, spending, rights changes or commitments without separate CEO approval. Record evidence and submit for review.')
returning id into tid;
insert into public.legion_dispatches(source_type,source_id,task_id) values(p_source_type,p_source_id,tid);
return tid;
end;$function$
;
CREATE OR REPLACE FUNCTION public.legion_guard_draft()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if new.draft is null or char_length(trim(new.draft))=0 then raise exception 'A saved draft must be nonempty'; end if;
 new.updated_at=now(); return new;
end;$function$
;
CREATE OR REPLACE FUNCTION public.legion_guard_review()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if new.review_status='reviewed' and (select count(*) from public.legion_operation_steps s where s.operation_id=new.id and char_length(trim(coalesce(s.draft,'')))>0)<>6 then
 raise exception 'Six nonempty specialist drafts are required before internal review';
 end if;
 return new;
end;$function$
;
CREATE OR REPLACE FUNCTION public.legion_make_work_product(p_objective text, p_workflow text)
 RETURNS uuid
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare output_id uuid; content text; heading text; rows_text text; n integer;
begin
 if not exists(select 1 from public.staff_profiles s where s.user_id=(select auth.uid()) and s.active and s.role::text='owner') then raise exception 'Owner access required'; end if;
 if p_workflow='catalog' then
 heading:='Catalog reconciliation worksheet';
 select count(*),string_agg(format('%s | ISRC %s | ISWC %s | ASCAP %s | MLC %s | clearance %s | %s',title,coalesce(isrc,'Not recorded'),coalesce(iswc,'Not recorded'),coalesce(ascap_status,'Unknown'),coalesce(mlc_status,'Unknown'),coalesce(clearance_flag,'Unknown'),case when nullif(trim(iswc),'') is null then 'Confirm work identity, writers and splits against administrator; request assigned ISWC if available. Do not create duplicate works.' when clearance_flag='review' then 'Verify contributor, sample and AI permissions before licensing.' else 'Verify rights evidence before licensing.' end),E'\n' order by case when nullif(trim(iswc),'') is null then 0 when clearance_flag='review' then 1 else 2 end,title) into n,rows_text from public.hq_rights;
 content:=format('Source: HQ rights register; %s records. Generated at %s UTC. Internal status fields are not independently verified. This is a reconciliation worksheet, not a registration submission.',n,now() at time zone 'UTC')||E'\n\n'||coalesce(rows_text,'No accessible records.');
 elsif p_workflow='opportunity' then
 heading:='Accepted-opportunity follow-up packet';
 select count(*),string_agg(format(E'%s\nRecorded source: %s\nLast HQ update: %s\nRecorded next action: %s\nDraft for review: Hello, I am checking the status of our previously discussed opportunity, %s. Could you confirm whether it is still active, any remaining requirements, and a link or date if available? Please confirm whether there are any fees or commitments before we proceed. Thank you, Mark Allen / Hustle Legend Records.\nDo not send until newer correspondence has been checked.',title,coalesce(source,'Unknown'),coalesce(updated_at::text,'Unknown'),coalesce(next_action,'Not recorded'),title),E'\n\n---\n\n' order by case when opportunity_type='sync' then 0 else 1 end,title) into n,rows_text from public.hq_opportunities where stage='accepted';
 content:=format('Source: HQ accepted opportunity records; %s records. Generated at %s UTC. Historical acceptance is not current eligibility. Drafts are unsent and require original correspondence review.',n,now() at time zone 'UTC')||E'\n\n'||coalesce(rows_text,'No accessible accepted opportunities.');
 elsif p_workflow='briefing' then
 heading:='Executive operations action packet';
 select count(*),string_agg(format('%s | assignee: %s | status: %s | due: %s | action: confirm blocker and agree a revised deadline with CEO',title,coalesce(assignee_name,'Unassigned'),status,coalesce(due_at::text,'Not set')),E'\n' order by due_at,title) into n,rows_text from public.hq_tasks where due_at<now() and status not in ('completed','cancelled');
 content:=format('Source: HQ tasks; %s overdue. Generated at %s UTC. No assignments modified.',n,now() at time zone 'UTC')||E'\n\n'||coalesce(rows_text,'No overdue tasks recorded.');
 else raise exception 'Choose a supported work product';
 end if;
 insert into public.legion_work_products(objective,workflow,title,body) values(trim(p_objective),p_workflow,heading,left(content,100000)) returning id into output_id;
 return output_id;
end;$function$
;
CREATE OR REPLACE FUNCTION public.set_hq_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public', 'pg_temp'
AS $function$
begin
  new.updated_at = now();
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION private.has_hlr_role(role_names text[])
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
  select exists (
    select 1
    from public.staff_profiles s
    where s.user_id = auth.uid()
      and s.active = true
      and s.role::text = any(role_names)
  );
$function$
;
CREATE OR REPLACE FUNCTION private.is_hlr_manager()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
  select exists(select 1 from public.staff_profiles sp where sp.user_id = auth.uid() and sp.active and sp.role in ('owner','station_manager'));
$function$
;
CREATE OR REPLACE FUNCTION private.is_hlr_owner()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
  select exists(
    select 1
    from public.staff_profiles sp
    where sp.user_id = auth.uid()
      and sp.active
      and sp.role = 'owner'
  );
$function$
;
CREATE OR REPLACE FUNCTION private.is_hlr_staff()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
  select exists(select 1 from public.staff_profiles sp where sp.user_id = auth.uid() and sp.active);
$function$
;
CREATE OR REPLACE FUNCTION legion_private.guard_director()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if new.draft is distinct from old.draft and (old.state<>'approved' or new.state<>'approved' or old.draft is not null or nullif(trim(new.draft),'') is null) then raise exception 'Draft write requires an approved empty job';end if;
 if new.state='reviewed' and nullif(trim(new.draft),'') is null then raise exception 'Review requires a saved draft';end if;
 new.updated_at=now();return new;
end;$function$
;
CREATE OR REPLACE FUNCTION legion_private.guard_social_pause()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
if new.state='claimed' and old.state='approved' then
 if not exists(select 1 from public.legion_runtime_control where singleton and not outbound_paused for share) then raise exception 'Outbound operations paused or control unavailable';end if;
end if;
return new;
end;$function$
;
CREATE OR REPLACE FUNCTION legion_private.social_guard()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if new.caption is distinct from old.caption or new.platform is distinct from old.platform or new.account_ref is distinct from old.account_ref or new.publish_at is distinct from old.publish_at or new.rationale is distinct from old.rationale then raise exception 'Approved content is immutable; create a new proposal instead'; end if;
 if new.state='approved' and old.state='proposed' then
 if auth.uid() is null or not exists(select 1 from public.staff_profiles s where s.user_id=(select auth.uid()) and s.active and s.role::text='owner') or new.publish_at<=now()+interval '2 hours' then raise exception 'Owner approval and two hours lead time required';end if;
 new.approved_by=auth.uid();new.approved_at=now();
 elsif new.state='rejected' and old.state in ('proposed','approved') then null;
 elsif new.state='claimed' and old.state='approved' and old.approved_by is not null and old.publish_at>now()+interval '2 hours' then new.claimed_at=now();
 elsif new.state in ('scheduled','blocked') and old.state='claimed' then if nullif(trim(new.receipt),'') is null then raise exception 'Execution receipt required';end if;
 else raise exception 'Invalid social queue transition';
 end if;
 return new;
end;$function$
;
CREATE OR REPLACE FUNCTION legion_private.touch_runtime_control()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$begin new.updated_at=now();return new;end;$function$
;
ALTER TABLE hq_alerts ADD CONSTRAINT hq_alerts_pkey PRIMARY KEY (id);
ALTER TABLE hq_alerts ADD CONSTRAINT hq_alerts_priority_check CHECK ((priority = ANY (ARRAY['low'::text, 'normal'::text, 'high'::text, 'urgent'::text])));
ALTER TABLE hq_alerts ADD CONSTRAINT hq_alerts_status_check CHECK ((status = ANY (ARRAY['queued'::text, 'sent'::text, 'read'::text, 'dismissed'::text, 'failed'::text])));
ALTER TABLE hq_contacts ADD CONSTRAINT hq_contacts_pkey PRIMARY KEY (id);
ALTER TABLE hq_contacts ADD CONSTRAINT hq_contacts_relationship_status_check CHECK ((relationship_status = ANY (ARRAY['new'::text, 'active'::text, 'warm'::text, 'partner'::text, 'inactive'::text, 'do_not_contact'::text])));
ALTER TABLE hq_kpis ADD CONSTRAINT hq_kpis_pkey PRIMARY KEY (id);
ALTER TABLE hq_opportunities ADD CONSTRAINT hq_opportunities_pkey PRIMARY KEY (id);
ALTER TABLE hq_opportunities ADD CONSTRAINT hq_opportunities_stage_check CHECK ((stage = ANY (ARRAY['found'::text, 'contacted'::text, 'pitched'::text, 'waiting'::text, 'interested'::text, 'accepted'::text, 'rejected'::text, 'completed'::text])));
ALTER TABLE hq_projects ADD CONSTRAINT hq_projects_pkey PRIMARY KEY (id);
ALTER TABLE hq_projects ADD CONSTRAINT hq_projects_priority_check CHECK ((priority = ANY (ARRAY['low'::text, 'normal'::text, 'high'::text, 'urgent'::text])));
ALTER TABLE hq_projects ADD CONSTRAINT hq_projects_progress_percent_check CHECK (((progress_percent >= 0) AND (progress_percent <= 100)));
ALTER TABLE hq_projects ADD CONSTRAINT hq_projects_status_check CHECK ((status = ANY (ARRAY['idea'::text, 'planned'::text, 'active'::text, 'waiting'::text, 'blocked'::text, 'completed'::text, 'cancelled'::text])));
ALTER TABLE hq_rights ADD CONSTRAINT hq_rights_ascap_status_check CHECK ((ascap_status = ANY (ARRAY['unknown'::text, 'pending'::text, 'registered'::text])));
ALTER TABLE hq_rights ADD CONSTRAINT hq_rights_clearance_flag_check CHECK ((clearance_flag = ANY (ARRAY['none'::text, 'review'::text, 'restricted'::text])));
ALTER TABLE hq_rights ADD CONSTRAINT hq_rights_copyright_status_check CHECK ((copyright_status = ANY (ARRAY['unknown'::text, 'pending'::text, 'registered'::text])));
ALTER TABLE hq_rights ADD CONSTRAINT hq_rights_duration_seconds_check CHECK (((duration_seconds >= 1) AND (duration_seconds <= 86400)));
ALTER TABLE hq_rights ADD CONSTRAINT hq_rights_mlc_status_check CHECK ((mlc_status = ANY (ARRAY['unknown'::text, 'pending'::text, 'registered'::text])));
ALTER TABLE hq_rights ADD CONSTRAINT hq_rights_one_stop_status_check CHECK ((one_stop_status = ANY (ARRAY['unknown'::text, 'yes'::text, 'no'::text, 'conditional'::text])));
ALTER TABLE hq_rights ADD CONSTRAINT hq_rights_pkey PRIMARY KEY (id);
ALTER TABLE hq_rights ADD CONSTRAINT hq_rights_soundexchange_status_check CHECK ((soundexchange_status = ANY (ARRAY['unknown'::text, 'pending'::text, 'registered'::text])));
ALTER TABLE hq_rights ADD CONSTRAINT hq_rights_track_number_check CHECK (((track_number >= 1) AND (track_number <= 999)));
ALTER TABLE hq_tasks ADD CONSTRAINT hq_tasks_pkey PRIMARY KEY (id);
ALTER TABLE hq_tasks ADD CONSTRAINT hq_tasks_priority_check CHECK ((priority = ANY (ARRAY['low'::text, 'normal'::text, 'high'::text, 'urgent'::text])));
ALTER TABLE hq_tasks ADD CONSTRAINT hq_tasks_status_check CHECK ((status = ANY (ARRAY['todo'::text, 'in_progress'::text, 'waiting'::text, 'needs_review'::text, 'completed'::text, 'cancelled'::text])));
ALTER TABLE legion_action_intelligence ADD CONSTRAINT legion_action_intelligence_pkey PRIMARY KEY (source_type, source_id);
ALTER TABLE legion_action_intelligence ADD CONSTRAINT legion_action_intelligence_priority_check CHECK (((priority >= 1) AND (priority <= 100)));
ALTER TABLE legion_action_intelligence ADD CONSTRAINT legion_action_intelligence_source_type_check CHECK ((source_type = ANY (ARRAY['rights'::text, 'opportunity'::text])));
ALTER TABLE legion_director_queue ADD CONSTRAINT legion_director_queue_draft_check CHECK ((char_length(draft) <= 16000));
ALTER TABLE legion_director_queue ADD CONSTRAINT legion_director_queue_fingerprint_key UNIQUE (fingerprint);
ALTER TABLE legion_director_queue ADD CONSTRAINT legion_director_queue_pkey PRIMARY KEY (id);
ALTER TABLE legion_director_queue ADD CONSTRAINT legion_director_queue_priority_check CHECK (((priority >= 1) AND (priority <= 5)));
ALTER TABLE legion_director_queue ADD CONSTRAINT legion_director_queue_state_check CHECK ((state = ANY (ARRAY['proposed'::text, 'approved'::text, 'dismissed'::text, 'reviewed'::text])));
ALTER TABLE legion_directory ADD CONSTRAINT legion_directory_pkey PRIMARY KEY (id);
ALTER TABLE legion_dispatches ADD CONSTRAINT legion_dispatches_pkey PRIMARY KEY (source_type, source_id);
ALTER TABLE legion_health_snapshots ADD CONSTRAINT legion_health_snapshots_pkey PRIMARY KEY (bucket);
ALTER TABLE legion_memory ADD CONSTRAINT legion_memory_body_check CHECK (((char_length(TRIM(BOTH FROM body)) >= 1) AND (char_length(TRIM(BOTH FROM body)) <= 8000)));
ALTER TABLE legion_memory ADD CONSTRAINT legion_memory_category_check CHECK ((category = ANY (ARRAY['decision'::text, 'research'::text, 'procedure'::text, 'lesson'::text, 'other'::text])));
ALTER TABLE legion_memory ADD CONSTRAINT legion_memory_pkey PRIMARY KEY (id);
ALTER TABLE legion_memory ADD CONSTRAINT legion_memory_review_status_check CHECK ((review_status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])));
ALTER TABLE legion_memory ADD CONSTRAINT legion_memory_title_check CHECK (((char_length(TRIM(BOTH FROM title)) >= 1) AND (char_length(TRIM(BOTH FROM title)) <= 200)));
ALTER TABLE legion_operation_steps ADD CONSTRAINT legion_operation_steps_assignment_check CHECK (((char_length(assignment) >= 1) AND (char_length(assignment) <= 1000)));
ALTER TABLE legion_operation_steps ADD CONSTRAINT legion_operation_steps_draft_check CHECK ((char_length(draft) <= 12000));
ALTER TABLE legion_operation_steps ADD CONSTRAINT legion_operation_steps_pkey PRIMARY KEY (operation_id, "position");
ALTER TABLE legion_operation_steps ADD CONSTRAINT legion_operation_steps_position_check CHECK ((("position" >= 1) AND ("position" <= 6)));
ALTER TABLE legion_operations ADD CONSTRAINT legion_operations_objective_check CHECK (((char_length(TRIM(BOTH FROM objective)) >= 1) AND (char_length(TRIM(BOTH FROM objective)) <= 2000)));
ALTER TABLE legion_operations ADD CONSTRAINT legion_operations_pkey PRIMARY KEY (id);
ALTER TABLE legion_operations ADD CONSTRAINT legion_operations_review_status_check CHECK ((review_status = ANY (ARRAY['pending'::text, 'reviewed'::text, 'changes_requested'::text])));
ALTER TABLE legion_operations ADD CONSTRAINT legion_operations_template_check CHECK ((template = ANY (ARRAY['revenue'::text, 'release'::text, 'growth'::text, 'research'::text])));
ALTER TABLE legion_requests ADD CONSTRAINT legion_requests_brief_check CHECK (((char_length(TRIM(BOTH FROM brief)) >= 1) AND (char_length(TRIM(BOTH FROM brief)) <= 3000)));
ALTER TABLE legion_requests ADD CONSTRAINT legion_requests_pkey PRIMARY KEY (id);
ALTER TABLE legion_requests ADD CONSTRAINT legion_requests_status_check CHECK ((status = ANY (ARRAY['queued'::text, 'review'::text, 'resolved'::text, 'cancelled'::text])));
ALTER TABLE legion_runtime_control ADD CONSTRAINT legion_runtime_control_pkey PRIMARY KEY (singleton);
ALTER TABLE legion_runtime_control ADD CONSTRAINT legion_runtime_control_singleton_check CHECK (singleton);
ALTER TABLE legion_runtime_status ADD CONSTRAINT legion_runtime_status_pkey PRIMARY KEY (job_name);
ALTER TABLE legion_signals ADD CONSTRAINT legion_signals_detail_check CHECK (((char_length(detail) >= 1) AND (char_length(detail) <= 5000)));
ALTER TABLE legion_signals ADD CONSTRAINT legion_signals_pkey PRIMARY KEY (id);
ALTER TABLE legion_signals ADD CONSTRAINT legion_signals_severity_check CHECK ((severity = ANY (ARRAY['info'::text, 'attention'::text, 'urgent'::text])));
ALTER TABLE legion_signals ADD CONSTRAINT legion_signals_signal_key_check CHECK (((char_length(signal_key) >= 1) AND (char_length(signal_key) <= 180)));
ALTER TABLE legion_signals ADD CONSTRAINT legion_signals_source_check CHECK (((char_length(source) >= 1) AND (char_length(source) <= 120)));
ALTER TABLE legion_signals ADD CONSTRAINT legion_signals_source_signal_key_key UNIQUE (source, signal_key);
ALTER TABLE legion_signals ADD CONSTRAINT legion_signals_title_check CHECK (((char_length(title) >= 1) AND (char_length(title) <= 240)));
ALTER TABLE legion_social_queue ADD CONSTRAINT legion_social_queue_caption_check CHECK (((char_length(TRIM(BOTH FROM caption)) >= 1) AND (char_length(TRIM(BOTH FROM caption)) <= 2500)));
ALTER TABLE legion_social_queue ADD CONSTRAINT legion_social_queue_pkey PRIMARY KEY (id);
ALTER TABLE legion_social_queue ADD CONSTRAINT legion_social_queue_platform_account_ref_publish_at_key UNIQUE (platform, account_ref, publish_at);
ALTER TABLE legion_social_queue ADD CONSTRAINT legion_social_queue_platform_check CHECK ((platform = ANY (ARRAY['facebook'::text, 'linkedin'::text])));
ALTER TABLE legion_social_queue ADD CONSTRAINT legion_social_queue_rationale_check CHECK ((char_length(rationale) <= 2000));
ALTER TABLE legion_social_queue ADD CONSTRAINT legion_social_queue_receipt_check CHECK ((char_length(receipt) <= 2000));
ALTER TABLE legion_social_queue ADD CONSTRAINT legion_social_queue_state_check CHECK ((state = ANY (ARRAY['proposed'::text, 'approved'::text, 'rejected'::text, 'claimed'::text, 'scheduled'::text, 'blocked'::text])));
ALTER TABLE legion_work_products ADD CONSTRAINT legion_work_products_body_check CHECK (((char_length(body) >= 1) AND (char_length(body) <= 100000)));
ALTER TABLE legion_work_products ADD CONSTRAINT legion_work_products_objective_check CHECK (((char_length(TRIM(BOTH FROM objective)) >= 1) AND (char_length(TRIM(BOTH FROM objective)) <= 2000)));
ALTER TABLE legion_work_products ADD CONSTRAINT legion_work_products_pkey PRIMARY KEY (id);
ALTER TABLE legion_work_products ADD CONSTRAINT legion_work_products_title_check CHECK (((char_length(title) >= 1) AND (char_length(title) <= 240)));
ALTER TABLE legion_work_products ADD CONSTRAINT legion_work_products_workflow_check CHECK ((workflow = ANY (ARRAY['catalog'::text, 'opportunity'::text, 'briefing'::text, 'evidence_review'::text])));
ALTER TABLE staff_profiles ADD CONSTRAINT staff_profiles_pkey PRIMARY KEY (user_id);
CREATE INDEX idx_hq_alerts_created_by ON public.hq_alerts USING btree (created_by);
CREATE INDEX idx_hq_alerts_recipient ON public.hq_alerts USING btree (recipient_user_id);
CREATE INDEX idx_hq_contacts_created_by ON public.hq_contacts USING btree (created_by);
CREATE INDEX idx_hq_kpis_created_by ON public.hq_kpis USING btree (created_by);
CREATE INDEX idx_hq_kpis_date ON public.hq_kpis USING btree (snapshot_date DESC);
CREATE INDEX idx_hq_opps_contact ON public.hq_opportunities USING btree (contact_id);
CREATE INDEX idx_hq_opps_created_by ON public.hq_opportunities USING btree (created_by);
CREATE INDEX idx_hq_opps_owner ON public.hq_opportunities USING btree (owner_user_id);
CREATE INDEX idx_hq_opps_project ON public.hq_opportunities USING btree (project_id);
CREATE INDEX idx_hq_opps_stage ON public.hq_opportunities USING btree (stage, deadline);
CREATE INDEX idx_hq_projects_created_by ON public.hq_projects USING btree (created_by);
CREATE INDEX idx_hq_projects_owner ON public.hq_projects USING btree (owner_user_id);
CREATE INDEX idx_hq_projects_status ON public.hq_projects USING btree (status);
CREATE INDEX idx_hq_rights_created_by ON public.hq_rights USING btree (created_by);
CREATE INDEX idx_hq_tasks_assignee ON public.hq_tasks USING btree (assignee_user_id);
CREATE INDEX idx_hq_tasks_created_by ON public.hq_tasks USING btree (created_by);
CREATE INDEX idx_hq_tasks_project ON public.hq_tasks USING btree (project_id);
CREATE INDEX idx_hq_tasks_status_due ON public.hq_tasks USING btree (status, due_at);
CREATE INDEX legion_memory_time ON public.legion_memory USING btree (created_at DESC);
CREATE INDEX legion_operations_creator_idx ON public.legion_operations USING btree (creator_id, created_at DESC);
CREATE INDEX legion_requests_requester_idx ON public.legion_requests USING btree (requester_id, created_at DESC);
CREATE INDEX legion_signals_time ON public.legion_signals USING btree (observed_at DESC);
ALTER TABLE hq_alerts ADD CONSTRAINT hq_alerts_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE hq_alerts ADD CONSTRAINT hq_alerts_recipient_user_id_fkey FOREIGN KEY (recipient_user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE hq_contacts ADD CONSTRAINT hq_contacts_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE hq_kpis ADD CONSTRAINT hq_kpis_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE hq_opportunities ADD CONSTRAINT hq_opportunities_contact_id_fkey FOREIGN KEY (contact_id) REFERENCES hq_contacts(id) ON DELETE SET NULL;
ALTER TABLE hq_opportunities ADD CONSTRAINT hq_opportunities_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE hq_opportunities ADD CONSTRAINT hq_opportunities_owner_user_id_fkey FOREIGN KEY (owner_user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE hq_opportunities ADD CONSTRAINT hq_opportunities_project_id_fkey FOREIGN KEY (project_id) REFERENCES hq_projects(id) ON DELETE SET NULL;
ALTER TABLE hq_projects ADD CONSTRAINT hq_projects_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE hq_projects ADD CONSTRAINT hq_projects_owner_user_id_fkey FOREIGN KEY (owner_user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE hq_rights ADD CONSTRAINT hq_rights_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE hq_tasks ADD CONSTRAINT hq_tasks_assignee_user_id_fkey FOREIGN KEY (assignee_user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE hq_tasks ADD CONSTRAINT hq_tasks_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE hq_tasks ADD CONSTRAINT hq_tasks_project_id_fkey FOREIGN KEY (project_id) REFERENCES hq_projects(id) ON DELETE SET NULL;
ALTER TABLE legion_dispatches ADD CONSTRAINT legion_dispatches_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES auth.users(id);
ALTER TABLE legion_dispatches ADD CONSTRAINT legion_dispatches_task_id_fkey FOREIGN KEY (task_id) REFERENCES hq_tasks(id) ON DELETE SET NULL;
ALTER TABLE legion_memory ADD CONSTRAINT legion_memory_author_id_fkey FOREIGN KEY (author_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE legion_operation_steps ADD CONSTRAINT legion_operation_steps_agent_id_fkey FOREIGN KEY (agent_id) REFERENCES legion_directory(id);
ALTER TABLE legion_operation_steps ADD CONSTRAINT legion_operation_steps_operation_id_fkey FOREIGN KEY (operation_id) REFERENCES legion_operations(id) ON DELETE CASCADE;
ALTER TABLE legion_operations ADD CONSTRAINT legion_operations_creator_id_fkey FOREIGN KEY (creator_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE legion_requests ADD CONSTRAINT legion_requests_agent_id_fkey FOREIGN KEY (agent_id) REFERENCES legion_directory(id);
ALTER TABLE legion_requests ADD CONSTRAINT legion_requests_requester_id_fkey FOREIGN KEY (requester_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE legion_social_queue ADD CONSTRAINT legion_social_queue_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES auth.users(id);
ALTER TABLE legion_work_products ADD CONSTRAINT legion_work_products_creator_id_fkey FOREIGN KEY (creator_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE staff_profiles ADD CONSTRAINT staff_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE TRIGGER hq_task_owner_approval_guard BEFORE UPDATE OF status, approval_required ON public.hq_tasks FOR EACH ROW EXECUTE FUNCTION hq_guard_task_approval();
CREATE TRIGGER legion_director_guard BEFORE UPDATE ON public.legion_director_queue FOR EACH ROW EXECUTE FUNCTION legion_private.guard_director();
CREATE TRIGGER legion_nonempty_draft BEFORE UPDATE OF draft ON public.legion_operation_steps FOR EACH ROW EXECUTE FUNCTION legion_guard_draft();
CREATE TRIGGER legion_require_complete_review BEFORE UPDATE OF review_status ON public.legion_operations FOR EACH ROW EXECUTE FUNCTION legion_guard_review();
CREATE TRIGGER legion_runtime_touch BEFORE UPDATE ON public.legion_runtime_control FOR EACH ROW EXECUTE FUNCTION legion_private.touch_runtime_control();
CREATE TRIGGER legion_social_guard BEFORE UPDATE ON public.legion_social_queue FOR EACH ROW EXECUTE FUNCTION legion_private.social_guard();
CREATE TRIGGER legion_social_pause BEFORE UPDATE ON public.legion_social_queue FOR EACH ROW EXECUTE FUNCTION legion_private.guard_social_pause();
CREATE TRIGGER trg_hq_contacts_updated BEFORE UPDATE ON public.hq_contacts FOR EACH ROW EXECUTE FUNCTION set_hq_updated_at();
CREATE TRIGGER trg_hq_opps_updated BEFORE UPDATE ON public.hq_opportunities FOR EACH ROW EXECUTE FUNCTION set_hq_updated_at();
CREATE TRIGGER trg_hq_projects_updated BEFORE UPDATE ON public.hq_projects FOR EACH ROW EXECUTE FUNCTION set_hq_updated_at();
CREATE TRIGGER trg_hq_rights_updated BEFORE UPDATE ON public.hq_rights FOR EACH ROW EXECUTE FUNCTION set_hq_updated_at();
CREATE TRIGGER trg_hq_tasks_updated BEFORE UPDATE ON public.hq_tasks FOR EACH ROW EXECUTE FUNCTION set_hq_updated_at();
ALTER TABLE public.hq_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hq_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hq_kpis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hq_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hq_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hq_rights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hq_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_action_intelligence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_director_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_directory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_dispatches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_health_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_operation_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_runtime_control ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_runtime_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_social_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legion_work_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY hq_alerts_delete ON public.hq_alerts AS PERMISSIVE FOR DELETE TO authenticated USING (is_hlr_owner());
CREATE POLICY hq_alerts_insert ON public.hq_alerts AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (is_active_hlr_staff());
CREATE POLICY hq_alerts_read ON public.hq_alerts AS PERMISSIVE FOR SELECT TO authenticated USING ((is_hlr_owner() OR (recipient_user_id = ( SELECT auth.uid() AS uid)) OR (recipient_user_id IS NULL)));
CREATE POLICY hq_alerts_update ON public.hq_alerts AS PERMISSIVE FOR UPDATE TO authenticated USING ((is_hlr_owner() OR (recipient_user_id = ( SELECT auth.uid() AS uid)))) WITH CHECK ((is_hlr_owner() OR (recipient_user_id = ( SELECT auth.uid() AS uid))));
CREATE POLICY hq_contacts_owner_delete ON public.hq_contacts AS PERMISSIVE FOR DELETE TO authenticated USING (is_hlr_owner());
CREATE POLICY hq_contacts_staff_insert ON public.hq_contacts AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (is_active_hlr_staff());
CREATE POLICY hq_contacts_staff_select ON public.hq_contacts AS PERMISSIVE FOR SELECT TO authenticated USING (is_active_hlr_staff());
CREATE POLICY hq_contacts_staff_update ON public.hq_contacts AS PERMISSIVE FOR UPDATE TO authenticated USING (is_active_hlr_staff()) WITH CHECK (is_active_hlr_staff());
CREATE POLICY hq_kpis_owner_delete ON public.hq_kpis AS PERMISSIVE FOR DELETE TO authenticated USING (is_hlr_owner());
CREATE POLICY hq_kpis_staff_insert ON public.hq_kpis AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (is_active_hlr_staff());
CREATE POLICY hq_kpis_staff_select ON public.hq_kpis AS PERMISSIVE FOR SELECT TO authenticated USING (is_active_hlr_staff());
CREATE POLICY hq_kpis_staff_update ON public.hq_kpis AS PERMISSIVE FOR UPDATE TO authenticated USING (is_active_hlr_staff()) WITH CHECK (is_active_hlr_staff());
CREATE POLICY hq_opportunities_owner_delete ON public.hq_opportunities AS PERMISSIVE FOR DELETE TO authenticated USING (is_hlr_owner());
CREATE POLICY hq_opportunities_staff_insert ON public.hq_opportunities AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (is_active_hlr_staff());
CREATE POLICY hq_opportunities_staff_select ON public.hq_opportunities AS PERMISSIVE FOR SELECT TO authenticated USING (is_active_hlr_staff());
CREATE POLICY hq_opportunities_staff_update ON public.hq_opportunities AS PERMISSIVE FOR UPDATE TO authenticated USING (is_active_hlr_staff()) WITH CHECK (is_active_hlr_staff());
CREATE POLICY hq_projects_owner_delete ON public.hq_projects AS PERMISSIVE FOR DELETE TO authenticated USING (is_hlr_owner());
CREATE POLICY hq_projects_staff_insert ON public.hq_projects AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (is_active_hlr_staff());
CREATE POLICY hq_projects_staff_select ON public.hq_projects AS PERMISSIVE FOR SELECT TO authenticated USING (is_active_hlr_staff());
CREATE POLICY hq_projects_staff_update ON public.hq_projects AS PERMISSIVE FOR UPDATE TO authenticated USING (is_active_hlr_staff()) WITH CHECK (is_active_hlr_staff());
CREATE POLICY hq_rights_ar_write ON public.hq_rights AS PERMISSIVE FOR ALL TO authenticated USING (has_hlr_role(ARRAY['owner'::text, 'a_and_r'::text])) WITH CHECK (has_hlr_role(ARRAY['owner'::text, 'a_and_r'::text]));
CREATE POLICY hq_rights_staff_select ON public.hq_rights AS PERMISSIVE FOR SELECT TO authenticated USING (is_active_hlr_staff());
CREATE POLICY hq_tasks_owner_delete ON public.hq_tasks AS PERMISSIVE FOR DELETE TO authenticated USING (is_hlr_owner());
CREATE POLICY hq_tasks_staff_insert ON public.hq_tasks AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (is_active_hlr_staff());
CREATE POLICY hq_tasks_staff_select ON public.hq_tasks AS PERMISSIVE FOR SELECT TO authenticated USING (is_active_hlr_staff());
CREATE POLICY hq_tasks_staff_update ON public.hq_tasks AS PERMISSIVE FOR UPDATE TO authenticated USING (is_active_hlr_staff()) WITH CHECK (is_active_hlr_staff());
CREATE POLICY legion_action_owner_read ON public.legion_action_intelligence AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))));
CREATE POLICY legion_director_owner_edit ON public.legion_director_queue AS PERMISSIVE FOR UPDATE TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))));
CREATE POLICY legion_director_owner_read ON public.legion_director_queue AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))));
CREATE POLICY legion_directory_staff_read ON public.legion_directory AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active))));
CREATE POLICY legion_dispatch_owner_insert ON public.legion_dispatches AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((approved_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text))))));
CREATE POLICY legion_dispatch_owner_read ON public.legion_dispatches AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))));
CREATE POLICY legion_health_owner_read ON public.legion_health_snapshots AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))));
CREATE POLICY legion_memory_read ON public.legion_memory AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND (((s.role)::text = 'owner'::text) OR (legion_memory.author_id = s.user_id) OR (legion_memory.review_status = 'approved'::text))))));
CREATE POLICY legion_memory_review ON public.legion_memory AS PERMISSIVE FOR UPDATE TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))));
CREATE POLICY legion_memory_submit ON public.legion_memory AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((author_id = ( SELECT auth.uid() AS uid)) AND (review_status = 'pending'::text) AND (EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active)))));
CREATE POLICY legion_ops_create ON public.legion_operations AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((creator_id = ( SELECT auth.uid() AS uid)) AND (review_status = 'pending'::text) AND (EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active)))));
CREATE POLICY legion_ops_read ON public.legion_operations AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND (((s.role)::text = 'owner'::text) OR (legion_operations.creator_id = s.user_id))))));
CREATE POLICY legion_ops_review ON public.legion_operations AS PERMISSIVE FOR UPDATE TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text))))) WITH CHECK (((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))) AND (review_status = ANY (ARRAY['pending'::text, 'reviewed'::text, 'changes_requested'::text]))));
CREATE POLICY legion_products_owner_insert ON public.legion_work_products AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((creator_id = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text))))));
CREATE POLICY legion_products_owner_read ON public.legion_work_products AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))));
CREATE POLICY legion_requests_owner_status ON public.legion_requests AS PERMISSIVE FOR UPDATE TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))));
CREATE POLICY legion_requests_read ON public.legion_requests AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND (((s.role)::text = 'owner'::text) OR (legion_requests.requester_id = s.user_id))))));
CREATE POLICY legion_requests_submit ON public.legion_requests AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (((requester_id = ( SELECT auth.uid() AS uid)) AND (status = 'queued'::text) AND (EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active)))));
CREATE POLICY legion_runtime_owner_read ON public.legion_runtime_control AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))));
CREATE POLICY legion_runtime_owner_update ON public.legion_runtime_control AS PERMISSIVE FOR UPDATE TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))));
CREATE POLICY legion_runtime_status_owner_read ON public.legion_runtime_status AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))));
CREATE POLICY legion_signal_staff_read ON public.legion_signals AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active))));
CREATE POLICY legion_social_owner_decide ON public.legion_social_queue AS PERMISSIVE FOR UPDATE TO authenticated USING (((state = ANY (ARRAY['proposed'::text, 'approved'::text])) AND (EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))))) WITH CHECK (((state = ANY (ARRAY['approved'::text, 'rejected'::text])) AND (EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text))))));
CREATE POLICY legion_social_owner_read ON public.legion_social_queue AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM staff_profiles s
  WHERE ((s.user_id = ( SELECT auth.uid() AS uid)) AND s.active AND ((s.role)::text = 'owner'::text)))));
CREATE POLICY legion_steps_draft ON public.legion_operation_steps AS PERMISSIVE FOR UPDATE TO authenticated USING ((EXISTS ( SELECT 1
   FROM legion_operations o
  WHERE ((o.id = legion_operation_steps.operation_id) AND (o.creator_id = ( SELECT auth.uid() AS uid)) AND (o.review_status = ANY (ARRAY['pending'::text, 'changes_requested'::text])))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM legion_operations o
  WHERE ((o.id = legion_operation_steps.operation_id) AND (o.creator_id = ( SELECT auth.uid() AS uid)) AND (o.review_status = ANY (ARRAY['pending'::text, 'changes_requested'::text]))))));
CREATE POLICY legion_steps_insert ON public.legion_operation_steps AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((EXISTS ( SELECT 1
   FROM legion_operations o
  WHERE ((o.id = legion_operation_steps.operation_id) AND (o.creator_id = ( SELECT auth.uid() AS uid)) AND (o.review_status = 'pending'::text)))));
CREATE POLICY legion_steps_read ON public.legion_operation_steps AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM legion_operations o
  WHERE (o.id = legion_operation_steps.operation_id))));
CREATE POLICY "owner can delete staff profiles" ON public.staff_profiles AS PERMISSIVE FOR DELETE TO authenticated USING (private.is_hlr_owner());
CREATE POLICY "owner can insert staff profiles" ON public.staff_profiles AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK (private.is_hlr_owner());
CREATE POLICY "owner can update staff profiles" ON public.staff_profiles AS PERMISSIVE FOR UPDATE TO authenticated USING (private.is_hlr_owner()) WITH CHECK (private.is_hlr_owner());
CREATE POLICY "staff profiles readable by self or active staff" ON public.staff_profiles AS PERMISSIVE FOR SELECT TO authenticated USING (((user_id = ( SELECT auth.uid() AS uid)) OR private.is_hlr_staff()));
GRANT INSERT,DELETE,UPDATE,SELECT ON public.hq_alerts TO authenticated;
GRANT TRIGGER,REFERENCES,DELETE,TRUNCATE,UPDATE,SELECT,INSERT ON public.hq_alerts TO service_role;
GRANT INSERT,UPDATE,DELETE,SELECT ON public.hq_contacts TO authenticated;
GRANT UPDATE,INSERT,REFERENCES,TRIGGER,TRUNCATE,SELECT,DELETE ON public.hq_contacts TO service_role;
GRANT INSERT,SELECT,UPDATE,DELETE ON public.hq_kpis TO authenticated;
GRANT DELETE,TRUNCATE,REFERENCES,TRIGGER,SELECT,INSERT,UPDATE ON public.hq_kpis TO service_role;
GRANT SELECT,DELETE,UPDATE,INSERT ON public.hq_opportunities TO authenticated;
GRANT TRIGGER,REFERENCES,TRUNCATE,DELETE,UPDATE,SELECT,INSERT ON public.hq_opportunities TO service_role;
GRANT DELETE,UPDATE,SELECT,INSERT ON public.hq_projects TO authenticated;
GRANT SELECT,INSERT,TRIGGER,UPDATE,DELETE,TRUNCATE,REFERENCES ON public.hq_projects TO service_role;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.hq_rights TO authenticated;
GRANT DELETE,TRIGGER,REFERENCES,TRUNCATE,INSERT,SELECT,UPDATE ON public.hq_rights TO service_role;
GRANT DELETE,UPDATE,SELECT,INSERT ON public.hq_tasks TO authenticated;
GRANT REFERENCES,TRIGGER,SELECT,INSERT,UPDATE,TRUNCATE,DELETE ON public.hq_tasks TO service_role;
GRANT SELECT ON public.legion_action_intelligence TO authenticated;
GRANT TRUNCATE,DELETE,UPDATE,SELECT,INSERT,TRIGGER,REFERENCES ON public.legion_action_intelligence TO service_role;
GRANT SELECT ON public.legion_director_queue TO authenticated;
GRANT TRIGGER,TRUNCATE,DELETE,UPDATE,INSERT,SELECT,REFERENCES ON public.legion_director_queue TO service_role;
GRANT SELECT ON public.legion_directory TO authenticated;
GRANT UPDATE,TRIGGER,REFERENCES,TRUNCATE,DELETE,SELECT,INSERT ON public.legion_directory TO service_role;
GRANT SELECT ON public.legion_dispatches TO authenticated;
GRANT SELECT,UPDATE,INSERT,TRUNCATE,REFERENCES,TRIGGER,DELETE ON public.legion_dispatches TO service_role;
GRANT SELECT ON public.legion_health_snapshots TO authenticated;
GRANT SELECT,INSERT,TRIGGER,REFERENCES,TRUNCATE,DELETE,UPDATE ON public.legion_health_snapshots TO service_role;
GRANT SELECT ON public.legion_memory TO authenticated;
GRANT UPDATE,INSERT,TRIGGER,REFERENCES,TRUNCATE,DELETE,SELECT ON public.legion_memory TO service_role;
GRANT SELECT ON public.legion_operation_steps TO authenticated;
GRANT INSERT,SELECT,UPDATE,DELETE,TRUNCATE,TRIGGER,REFERENCES ON public.legion_operation_steps TO service_role;
GRANT SELECT ON public.legion_operations TO authenticated;
GRANT INSERT,SELECT,UPDATE,TRIGGER,DELETE,REFERENCES,TRUNCATE ON public.legion_operations TO service_role;
GRANT SELECT ON public.legion_requests TO authenticated;
GRANT TRIGGER,TRUNCATE,REFERENCES,INSERT,SELECT,UPDATE,DELETE ON public.legion_requests TO service_role;
GRANT SELECT ON public.legion_runtime_control TO authenticated;
GRANT INSERT,SELECT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON public.legion_runtime_control TO service_role;
GRANT SELECT ON public.legion_runtime_status TO authenticated;
GRANT INSERT,TRUNCATE,REFERENCES,TRIGGER,DELETE,SELECT,UPDATE ON public.legion_runtime_status TO service_role;
GRANT SELECT ON public.legion_signals TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON public.legion_signals TO service_role;
GRANT SELECT ON public.legion_social_queue TO authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON public.legion_social_queue TO service_role;
GRANT SELECT ON public.legion_work_products TO authenticated;
GRANT DELETE,INSERT,SELECT,UPDATE,TRUNCATE,REFERENCES,TRIGGER ON public.legion_work_products TO service_role;
GRANT INSERT,SELECT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER ON public.staff_profiles TO anon;
GRANT TRUNCATE,TRIGGER,REFERENCES,DELETE,UPDATE,SELECT,INSERT ON public.staff_profiles TO authenticated;
GRANT TRUNCATE,INSERT,SELECT,UPDATE,DELETE,REFERENCES,TRIGGER ON public.staff_profiles TO service_role;
grant UPDATE (draft,state) on public.legion_director_queue to authenticated;
grant INSERT (task_id,source_id,source_type) on public.legion_dispatches to authenticated;
grant INSERT (category,body,title) on public.legion_memory to authenticated;
grant UPDATE (review_status) on public.legion_memory to authenticated;
grant INSERT ("position",agent_id,operation_id,assignment) on public.legion_operation_steps to authenticated;
grant UPDATE (draft) on public.legion_operation_steps to authenticated;
grant INSERT (template,objective) on public.legion_operations to authenticated;
grant UPDATE (review_status) on public.legion_operations to authenticated;
grant INSERT (brief,agent_id) on public.legion_requests to authenticated;
grant UPDATE (status) on public.legion_requests to authenticated;
grant UPDATE (outbound_paused) on public.legion_runtime_control to authenticated;
grant UPDATE (state) on public.legion_social_queue to authenticated;
grant INSERT (title,workflow,body,objective) on public.legion_work_products to authenticated;
revoke all on function has_hlr_role(text[]) from public,anon,authenticated,service_role; grant execute on function has_hlr_role(text[]) to authenticated,service_role;
revoke all on function hq_guard_task_approval() from public,anon,authenticated,service_role; grant execute on function hq_guard_task_approval() to service_role;
revoke all on function is_active_hlr_staff() from public,anon,authenticated,service_role; grant execute on function is_active_hlr_staff() to authenticated,service_role;
revoke all on function is_hlr_owner() from public,anon,authenticated,service_role; grant execute on function is_hlr_owner() to authenticated,service_role;
revoke all on function legion_create_operation(text,text) from public,anon,authenticated,service_role; grant execute on function legion_create_operation(text,text) to authenticated,service_role;
revoke all on function legion_dispatch_action(text,uuid,uuid,text,timestamp with time zone) from public,anon,authenticated,service_role; grant execute on function legion_dispatch_action(text,uuid,uuid,text,timestamp with time zone) to authenticated,service_role;
revoke all on function legion_guard_draft() from public,anon,authenticated,service_role; grant execute on function legion_guard_draft() to authenticated,service_role;
revoke all on function legion_guard_review() from public,anon,authenticated,service_role; grant execute on function legion_guard_review() to authenticated,service_role;
revoke all on function legion_make_work_product(text,text) from public,anon,authenticated,service_role; grant execute on function legion_make_work_product(text,text) to authenticated,service_role;
revoke all on function set_hq_updated_at() from public,anon,authenticated,service_role; grant execute on function set_hq_updated_at() to anon,authenticated,service_role;
GRANT USAGE ON SCHEMA private TO authenticated;
ALTER TABLE legion_runtime_control ALTER COLUMN outbound_paused SET DEFAULT true;
INSERT INTO legion_runtime_control(outbound_paused) VALUES(true);
REVOKE ALL ON public.staff_profiles FROM anon;
REVOKE TRUNCATE,REFERENCES,TRIGGER ON ALL TABLES IN SCHEMA public FROM authenticated,anon;
REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA legion_private FROM PUBLIC,anon,authenticated;
