-- Students can inspect only the consented activity associated with auth.uid().
begin;
create or replace function public.esprofe_my_activity(p_from timestamptz,p_to timestamptz)
returns jsonb language plpgsql stable security definer set search_path=pg_catalog
as $$
declare result jsonb;
begin
  if auth.uid() is null then raise exception 'Sign in required' using errcode='42501'; end if;
  if p_from is null or p_to is null or p_from>p_to or p_to-p_from>interval '93 days' then
    raise exception 'Invalid period';
  end if;
  with my_events as (
    select e.session_id,e.occurred_at,e.level,e.lesson
      from esprofe_analytics_private.events e
      join esprofe_analytics_private.sessions s on s.session_id=e.session_id
      where s.user_id=auth.uid() and e.occurred_at>=p_from and e.occurred_at<=p_to
  ), my_lessons as (
    select level,lesson,count(*) views,max(occurred_at) last_view from my_events
      where lesson is not null group by level,lesson order by last_view desc
  )
  select jsonb_build_object(
    'visits',(select count(distinct session_id) from my_events),
    'lesson_views',(select count(*) from my_events where lesson is not null),
    'lessons',coalesce((select jsonb_agg(to_jsonb(x)) from my_lessons x),'[]'::jsonb)
  ) into result;
  return result;
end $$;
revoke all on function public.esprofe_my_activity(timestamptz,timestamptz) from public,anon;
grant execute on function public.esprofe_my_activity(timestamptz,timestamptz) to authenticated;
commit;
