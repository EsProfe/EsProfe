-- Closed pilot. Do not enrol accounts by display name or expose email addresses.
-- After applying, the project owner must separately insert one verified pair
-- into esprofe_feedback_private.pairs using the two confirmed auth.users UUIDs.
begin;
create schema if not exists esprofe_feedback_private;
revoke all on schema esprofe_feedback_private from public, anon, authenticated;
create table if not exists esprofe_feedback_private.pairs(
 student_id uuid primary key references auth.users(id) on delete cascade,
 teacher_id uuid not null references auth.users(id) on delete cascade,
 check(student_id <> teacher_id)
);
create table if not exists esprofe_feedback_private.threads(
 id bigint generated always as identity primary key,
 student_id uuid not null references auth.users(id) on delete cascade,
 teacher_id uuid not null references auth.users(id) on delete cascade,
 category integer not null check(category between 0 and 3),
 level text check(level in ('A1','A2','B1','B2')),
 lesson_id text check(lesson_id ~ '^[A-Za-z0-9_-]{1,80}$'),
 check((level is null)=(lesson_id is null)),
 status text not null default 'open' check(status in ('open','answered','done')),
 unread_student boolean not null default false,
 unread_teacher boolean not null default true,
 updated_at timestamptz not null default now()
);
create table if not exists esprofe_feedback_private.posts(
 id bigint generated always as identity primary key,
 thread_id bigint not null references esprofe_feedback_private.threads(id) on delete cascade,
 author_id uuid not null references auth.users(id) on delete cascade,
 author_role text not null check(author_role in ('student','owner')),
 body text not null check(char_length(btrim(body)) between 1 and 2000),
 created_at timestamptz not null default now()
);
create index if not exists feedback_threads_student_idx on esprofe_feedback_private.threads(student_id,updated_at desc);
create index if not exists feedback_threads_teacher_idx on esprofe_feedback_private.threads(teacher_id,updated_at desc);
create index if not exists feedback_posts_thread_idx on esprofe_feedback_private.posts(thread_id,id);
alter table esprofe_feedback_private.pairs enable row level security;
alter table esprofe_feedback_private.threads enable row level security;
alter table esprofe_feedback_private.posts enable row level security;
revoke all on all tables in schema esprofe_feedback_private from public, anon, authenticated;
revoke all on all sequences in schema esprofe_feedback_private from public, anon, authenticated;

-- One endpoint, caller identity taken exclusively from Supabase Auth.
-- A teacher never gets analytics or access to other accounts through this API.
create or replace function public.esprofe_feedback_pilot(
 p_action text default 'list', p_thread bigint default null, p_category integer default null,
 p_body text default null, p_level text default null, p_lesson text default null
) returns jsonb language plpgsql security definer set search_path=pg_catalog
as $$
declare
 me uuid := auth.uid();
 my_role text;
 paired_teacher uuid;
 th esprofe_feedback_private.threads%rowtype;
 new_id bigint;
 clean_body text := btrim(p_body);
 result jsonb;
begin
 if me is null or not exists(select 1 from auth.users u where u.id=me and u.email_confirmed_at is not null) then
   raise exception 'Access denied' using errcode='42501';
 end if;
 select p.teacher_id into paired_teacher from esprofe_feedback_private.pairs p where p.student_id=me;
 if paired_teacher is not null then my_role:='student';
 elsif exists(select 1 from esprofe_feedback_private.pairs p where p.teacher_id=me) then my_role:='owner';
 else raise exception 'Access denied' using errcode='42501'; end if;

 if p_action='create' then
   if my_role<>'student' or p_category is null or p_category not between 0 and 3
     or clean_body is null or char_length(clean_body) not between 1 and 2000
     or (p_level is null)<>(p_lesson is null)
     or (p_level is not null and (p_level not in ('A1','A2','B1','B2') or p_lesson !~ '^[A-Za-z0-9_-]{1,80}$')) then
     raise exception 'Invalid request';
   end if;
   -- Serialize creation per pilot student; protect against runaway test submission.
   perform 1 from esprofe_feedback_private.pairs p where p.student_id=me for update;
   if (select count(*) from esprofe_feedback_private.threads t where t.student_id=me)>=100 then
     raise exception 'Pilot request limit reached';
   end if;
   insert into esprofe_feedback_private.threads(student_id,teacher_id,category,level,lesson_id)
    values(me,paired_teacher,p_category,p_level,p_lesson) returning id into new_id;
   insert into esprofe_feedback_private.posts(thread_id,author_id,author_role,body) values(new_id,me,my_role,clean_body);
 elsif p_action in ('reply','read','toggle') then
   select t.* into th from esprofe_feedback_private.threads t
   join esprofe_feedback_private.pairs p on p.student_id=t.student_id and p.teacher_id=t.teacher_id
   where t.id=p_thread and ((my_role='student' and t.student_id=me) or (my_role='owner' and t.teacher_id=me))
   for update of t;
   if not found then raise exception 'Access denied' using errcode='42501'; end if;
   if p_action='reply' then
     if th.status='done' or clean_body is null or char_length(clean_body) not between 1 and 2000 then raise exception 'Invalid reply'; end if;
     if (select count(*) from esprofe_feedback_private.posts p where p.thread_id=th.id)>=200 then raise exception 'Pilot reply limit reached'; end if;
     insert into esprofe_feedback_private.posts(thread_id,author_id,author_role,body) values(th.id,me,my_role,clean_body);
     update esprofe_feedback_private.threads set status=case when my_role='owner' then 'answered' else 'open' end,
      unread_student=(my_role='owner'),unread_teacher=(my_role='student'),updated_at=now() where id=th.id;
   elsif p_action='read' then
     update esprofe_feedback_private.threads set unread_student=case when my_role='student' then false else unread_student end,
      unread_teacher=case when my_role='owner' then false else unread_teacher end where id=th.id;
   else
     if my_role<>'owner' then raise exception 'Access denied' using errcode='42501'; end if;
     update esprofe_feedback_private.threads set status=case when th.status='done' then
       case when (select p.author_role from esprofe_feedback_private.posts p where p.thread_id=th.id order by p.id desc limit 1)='owner' then 'answered' else 'open' end
       else 'done' end,unread_student=true,unread_teacher=false,updated_at=now() where id=th.id;
   end if;
   new_id:=th.id;
 elsif p_action<>'list' or p_action is null then raise exception 'Invalid action';
 end if;
 select coalesce(jsonb_agg(jsonb_build_object('id',t.id,'category',t.category,
   'lesson',case when t.level is null then null else jsonb_build_object('level',t.level,'id',t.lesson_id) end,
   'status',t.status,'unreadByStudent',t.unread_student,'unreadByOwner',t.unread_teacher,
   'posts',(select coalesce(jsonb_agg(jsonb_build_object('role',p.author_role,'body',p.body,'at',p.created_at) order by p.id),'[]'::jsonb)
            from esprofe_feedback_private.posts p where p.thread_id=t.id)
 ) order by t.updated_at desc,t.id desc),'[]'::jsonb) into result
 from esprofe_feedback_private.threads t join esprofe_feedback_private.pairs pair
 on pair.student_id=t.student_id and pair.teacher_id=t.teacher_id
 where (my_role='student' and t.student_id=me) or (my_role='owner' and t.teacher_id=me);
 return jsonb_build_object('role',my_role,'threads',result,'selected',new_id);
end $$;
revoke all on function public.esprofe_feedback_pilot(text,bigint,integer,text,text,text) from public, anon;
grant execute on function public.esprofe_feedback_pilot(text,bigint,integer,text,text,text) to authenticated;
commit;
