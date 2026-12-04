'use strict';
const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const {PGlite}=require('@electric-sql/pglite');
const migration=fs.readFileSync('supabase/owner-analytics-dashboard.sql','utf8');
const owner='11111111-1111-4111-8111-111111111111', student='22222222-2222-4222-8222-222222222222';
test('only the provisioned owner can read analytics, with consent and unavailable data respected',async()=>{
 const db=new PGlite();
 try{
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users(id uuid primary key,email text,created_at timestamptz,last_sign_in_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    insert into auth.users values ('${owner}','owner@example.test',now(),now()),('${student}','student@example.test',now(),null);`);
  await db.exec(migration);
  await db.exec(`insert into public.owner_analytics_owners(user_id) values ('${owner}'); set role authenticated; select set_config('request.jwt.claim.sub','${student}',false);`);
  await assert.rejects(db.query('select public.owner_analytics_snapshot(7)'),/owner_access_required/);
  await assert.rejects(db.query(`insert into public.owner_analytics_owners(user_id) values ('${student}')`),/permission denied/);
  await db.exec(`select set_config('request.jwt.claim.sub','${owner}',false);`);
  let res=await db.query('select public.owner_analytics_snapshot(7) snapshot');let snap=res.rows[0].snapshot;
  assert.equal(snap.allowed,true);assert.equal(snap.registrations,2);assert.equal(snap.lesson_starts,null);assert.equal(snap.lessons,null);
  await db.exec(`reset role;create table public.student_consents(student_id uuid primary key,analytics boolean);
    create table public.student_activity_events(student_id uuid,event_name text,level text,lesson_id text,occurred_at timestamptz);
    insert into public.student_consents values ('${student}',true);
    insert into public.student_activity_events values ('${student}','lesson_started','A1','family',now()),('${student}','lesson_started','A1','family',now());
    set role authenticated; select set_config('request.jwt.claim.sub','${owner}',false);`);
  res=await db.query('select public.owner_analytics_snapshot(7) snapshot');assert.equal(res.rows[0].snapshot.lesson_starts,null);
  await db.exec("reset role; update public.owner_analytics_sources set enabled=true,enabled_at=now() where source='consented_learning_events'; set role authenticated;");
  res=await db.query('select public.owner_analytics_snapshot(7) snapshot');snap=res.rows[0].snapshot;
  assert.equal(snap.lesson_starts,2);assert.equal(snap.active_students,1);assert.equal(snap.lessons[0].lesson_id,'family');assert.equal(snap.users.find(x=>x.email==='student@example.test').lesson_opens,2);
  await db.exec(`reset role;update public.student_consents set analytics=false where student_id='${student}';set role authenticated;`);
  res=await db.query('select public.owner_analytics_snapshot(7) snapshot');snap=res.rows[0].snapshot;
  assert.equal(snap.lesson_starts,0);assert.equal(snap.users.find(x=>x.email==='student@example.test').lesson_opens,null);
  await assert.rejects(db.query('select public.owner_analytics_snapshot(500)'),/invalid_period/);
  await db.exec(`reset role;set role anon;`);await assert.rejects(db.query('select public.owner_analytics_snapshot(7)'),/permission denied/);
 } finally {await db.close();}
});
