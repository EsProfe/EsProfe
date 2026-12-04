-- Owner dashboard. Apply only as the project database owner, after review.
-- No account is granted access automatically. Bootstrap the owner's verified
-- auth.users UUID through the SQL Editor after this migration has succeeded.
create table if not exists public.owner_analytics_owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  granted_at timestamptz not null default now()
);
alter table public.owner_analytics_owners enable row level security;
revoke all on table public.owner_analytics_owners from public, anon, authenticated;

-- Server-managed switch: event metrics remain unavailable until collection is
-- installed, consented, tested and explicitly enabled by the database owner.
create table if not exists public.owner_analytics_sources (
  source text primary key check (source in ('consented_learning_events')),
  enabled boolean not null default false,
  enabled_at timestamptz
);
alter table public.owner_analytics_sources enable row level security;
revoke all on table public.owner_analytics_sources from public, anon, authenticated;
insert into public.owner_analytics_sources(source,enabled) values ('consented_learning_events',false)
on conflict (source) do nothing;

create or replace function public.owner_analytics_snapshot(period_days integer default 7)
returns jsonb language plpgsql stable security definer
set search_path = pg_catalog
as $$
declare
  start_at timestamptz;
  events_ready boolean;
  registrations bigint;
  active_students bigint := null;
  lesson_starts bigint := null;
  lessons jsonb := null;
  counts jsonb := null;
  users jsonb;
begin
  if auth.uid() is null or not exists (
    select 1 from public.owner_analytics_owners o where o.user_id = auth.uid()
  ) then
    raise exception 'owner_access_required' using errcode = '42501';
  end if;
  if period_days is null or period_days not in (1, 7, 30, 90) then
    raise exception 'invalid_period' using errcode = '22023';
  end if;
  start_at := (date_trunc('day', now() at time zone 'Europe/Madrid')
               - make_interval(days => period_days - 1)) at time zone 'Europe/Madrid';
  select count(*) into registrations from auth.users u where u.created_at >= start_at;
  events_ready := to_regclass('public.student_activity_events') is not null
              and to_regclass('public.student_consents') is not null
              and exists (select 1 from public.owner_analytics_sources where source='consented_learning_events' and enabled=true);
  if events_ready then
    -- Withdrawing consent removes the student's events from this dashboard.
    execute $q$
      select count(distinct e.student_id),
             count(*) filter (where e.event_name = 'lesson_started')
      from public.student_activity_events e
      join public.student_consents c on c.student_id=e.student_id and c.analytics=true
      where e.occurred_at >= $1
    $q$ into active_students, lesson_starts using start_at;
    execute $q$
      select coalesce(jsonb_agg(x.row order by x.opens desc, x.lesson_id),'[]'::jsonb)
      from (select jsonb_build_object('level',e.level,'lesson_id',e.lesson_id,'opens',count(*)) row,
                   count(*) opens,e.lesson_id
            from public.student_activity_events e
            join public.student_consents c on c.student_id=e.student_id and c.analytics=true
            where e.occurred_at >= $1 and e.event_name='lesson_started' and e.lesson_id is not null
            group by e.level,e.lesson_id order by count(*) desc,e.lesson_id limit 20) x
    $q$ into lessons using start_at;
    execute $q$
      select coalesce(jsonb_object_agg(x.student_id::text,x.n),'{}'::jsonb)
      from (select e.student_id,count(*) n from public.student_activity_events e
            join public.student_consents c on c.student_id=e.student_id and c.analytics=true
            where e.occurred_at >= $1 and e.event_name='lesson_started' group by e.student_id) x
    $q$ into counts using start_at;
  end if;
  select coalesce(jsonb_agg(jsonb_build_object('email',x.email,'created_at',x.created_at,
    'last_sign_in_at',x.last_sign_in_at,'lesson_opens',case when counts is null then null else (counts->>x.id::text)::bigint end)
    order by x.created_at desc),'[]'::jsonb) into users
  from (select u.id,u.email,u.created_at,u.last_sign_in_at from auth.users u order by u.created_at desc limit 100) x;
  return jsonb_build_object('allowed',true,'registrations',registrations,
    'active_students',active_students,'lesson_starts',lesson_starts,'lessons',lessons,'users',users);
end;
$$;
revoke all on function public.owner_analytics_snapshot(integer) from public, anon;
grant execute on function public.owner_analytics_snapshot(integer) to authenticated;
