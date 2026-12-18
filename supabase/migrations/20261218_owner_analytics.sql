-- REVIEW DRAFT ONLY: apply after identifying the project and testing on staging.
-- Private tables are not exposed through the public REST API. Only security-definer
-- functions below can write aggregate data or return reports to approved accounts.
begin;
create schema if not exists esprofe_analytics_private;
revoke all on schema esprofe_analytics_private from public, anon, authenticated;

create table if not exists esprofe_analytics_private.admins (
  email text primary key,
  granted_at timestamptz not null default now()
);
create table if not exists esprofe_analytics_private.sessions (
  session_id uuid primary key,
  user_id uuid references auth.users(id) on delete set null,
  started_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  level text, lesson text, source text
);
create table if not exists esprofe_analytics_private.events (
  id bigint generated always as identity primary key,
  session_id uuid not null references esprofe_analytics_private.sessions(session_id) on delete cascade,
  occurred_at timestamptz not null default now(),
  level text, lesson text
);
create index if not exists ea_sessions_started on esprofe_analytics_private.sessions(started_at);
create index if not exists ea_sessions_last_seen on esprofe_analytics_private.sessions(last_seen);
create index if not exists ea_events_time on esprofe_analytics_private.events(occurred_at);
create index if not exists ea_events_session on esprofe_analytics_private.events(session_id);
alter table esprofe_analytics_private.admins enable row level security;
alter table esprofe_analytics_private.sessions enable row level security;
alter table esprofe_analytics_private.events enable row level security;
revoke all on esprofe_analytics_private.admins, esprofe_analytics_private.sessions,
  esprofe_analytics_private.events from public, anon, authenticated;

-- The allowlist supports multiple accounts. No account is trusted unless Supabase
-- Auth identifies its actual user id and confirms ownership of the email address.
insert into esprofe_analytics_private.admins(email)
  values('5179619@gmail.com') on conflict do nothing;

create or replace function public.esprofe_analytics_is_owner()
returns boolean language sql stable security definer
set search_path = pg_catalog
as $$ select auth.uid() is not null and exists
  (select 1 from esprofe_analytics_private.admins a join auth.users u on lower(u.email)=lower(a.email)
   where u.id=auth.uid() and u.email_confirmed_at is not null); $$;
revoke all on function public.esprofe_analytics_is_owner() from public, anon;
grant execute on function public.esprofe_analytics_is_owner() to authenticated;

create or replace function public.esprofe_analytics_record(
  p_session uuid, p_level text default null, p_lesson text default null, p_view boolean default false, p_source text default null
) returns void language plpgsql security definer
set search_path = pg_catalog
as $$
declare existing_user uuid;
begin
  if p_session is null or (p_level is not null and p_level not in ('A1','A2','B1','B2'))
     or (p_lesson is not null and p_lesson !~ '^[A-Za-z0-9_-]{1,80}$')
     or (p_source is not null and (length(p_source)>253 or p_source !~ '^[A-Za-z0-9.-]+$')) then
    raise exception 'Invalid activity';
  end if;
  select user_id into existing_user from esprofe_analytics_private.sessions where session_id=p_session;
  if found and existing_user is distinct from auth.uid() then raise exception 'Invalid session owner'; end if;
  insert into esprofe_analytics_private.sessions as s(session_id,user_id,level,lesson,source)
    values(p_session,auth.uid(),p_level,p_lesson,p_source)
    on conflict(session_id) do update set last_seen=now(),level=excluded.level,lesson=excluded.lesson
      where s.user_id is not distinct from auth.uid();
  if p_view then
    insert into esprofe_analytics_private.events(session_id,level,lesson) values(p_session,p_level,p_lesson);
  end if;
end $$;
revoke all on function public.esprofe_analytics_record(uuid,text,text,boolean,text) from public;
grant execute on function public.esprofe_analytics_record(uuid,text,text,boolean,text) to anon,authenticated;

create or replace function public.esprofe_analytics_report(
  p_from timestamptz,p_to timestamptz,p_level text default null,p_lesson text default null,p_audience text default 'all'
) returns jsonb language plpgsql stable security definer
set search_path = pg_catalog
as $$
declare output jsonb;
begin
  if not public.esprofe_analytics_is_owner() then raise exception 'Access denied' using errcode='42501'; end if;
  if p_from is null or p_to is null or p_from>p_to or p_to-p_from>interval '93 days'
     or p_audience not in ('all','registered','guest')
     or (p_level is not null and p_level not in ('A1','A2','B1','B2'))
     or (p_lesson is not null and p_lesson !~ '^[A-Za-z0-9_-]{1,80}$') then raise exception 'Invalid filters'; end if;
  with selected_events as (
    select e.*,s.user_id from esprofe_analytics_private.events e
    join esprofe_analytics_private.sessions s on s.session_id=e.session_id
    where e.occurred_at>=p_from and e.occurred_at<=p_to
      and (p_level is null or e.level=p_level) and (p_lesson is null or e.lesson=p_lesson)
      and (p_audience='all' or (p_audience='registered' and s.user_id is not null) or (p_audience='guest' and s.user_id is null))
  ), active as (
    select s.user_id,s.level,s.lesson from esprofe_analytics_private.sessions s
    where s.last_seen>=now()-interval '5 minutes'
      and (p_level is null or s.level=p_level) and (p_lesson is null or s.lesson=p_lesson)
      and (p_audience='all' or (p_audience='registered' and s.user_id is not null) or (p_audience='guest' and s.user_id is null))
  ), top_lessons as (
    select level,lesson,count(*) views from selected_events where lesson is not null
    group by level,lesson order by views desc,level,lesson
  ), sources as (
    select coalesce(s.source,'direct') source,count(distinct e.session_id) visits
    from selected_events e join esprofe_analytics_private.sessions s on s.session_id=e.session_id
    group by s.source order by visits desc
  ), recent_users as (
    select u.email,max(e.occurred_at) last_seen from selected_events e
    join auth.users u on u.id=e.user_id group by u.email order by last_seen desc
  )
  select jsonb_build_object(
    'visits',(select count(distinct session_id) from selected_events),
    'students',(select count(distinct user_id) from selected_events where user_id is not null),
    'guest_sessions',(select count(distinct session_id) from selected_events where user_id is null),
    'lesson_views',(select count(*) from selected_events where lesson is not null),
    'registrations',case when p_level is null and p_lesson is null and p_audience='all'
      then (select count(*) from auth.users where created_at>=p_from and created_at<=p_to and email_confirmed_at is not null) else null end,
    'registered_accounts',case when p_level is null and p_lesson is null and p_audience='all'
      then (select count(*) from auth.users where email_confirmed_at is not null) else null end,
    'online',(select count(*) from active),
    'online_students',(select count(distinct user_id) from active where user_id is not null),
    'lessons',coalesce((select jsonb_agg(to_jsonb(x)) from top_lessons x),'[]'::jsonb),
    'sources',coalesce((select jsonb_agg(to_jsonb(x)) from sources x),'[]'::jsonb),
    'recent',coalesce((select jsonb_agg(to_jsonb(x)) from recent_users x),'[]'::jsonb),
    'people',coalesce((select jsonb_agg(jsonb_build_object('email',u.email,'level',a.level,'lesson',a.lesson))
      from active a left join auth.users u on u.id=a.user_id),'[]'::jsonb)
  ) into output;
  return output;
end $$;
revoke all on function public.esprofe_analytics_report(timestamptz,timestamptz,text,text,text) from public,anon;
grant execute on function public.esprofe_analytics_report(timestamptz,timestamptz,text,text,text) to authenticated;
commit;
