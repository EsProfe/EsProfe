'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {PGlite}=require('@electric-sql/pglite');
const owner='00000000-0000-4000-8000-000000000001',student='00000000-0000-4000-8000-000000000002',other='00000000-0000-4000-8000-000000000003';
const sess1='11111111-1111-4111-8111-111111111111',sess2='22222222-2222-4222-8222-222222222222',sess3='33333333-3333-4333-8333-333333333333';
test('only approved users see consented activity and other accounts cannot overwrite sessions',async()=>{
 const db=new PGlite();
 try {
  await db.exec(`create role anon;create role authenticated;create schema auth;
    create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,created_at timestamptz default now());
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    grant usage on schema auth to anon,authenticated;`);
  for(const [id,email] of [[owner,'5179619@gmail.com'],[student,'first@example.test'],[other,'second@example.test']])
    await db.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())',[id,email]);
  await db.exec(fs.readFileSync('supabase/migrations/20261218_owner_analytics.sql','utf8'));
  await db.exec(fs.readFileSync('supabase/migrations/20261218_student_activity.sql','utf8'));
  async function as(id){await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id||'']);await db.exec('set role '+(id?'authenticated':'anon'));}
  await as(null);
  await assert.rejects(()=>db.query('select * from esprofe_analytics_private.sessions'),/permission denied/);
  await assert.rejects(()=>db.query("select public.esprofe_analytics_report(now()-interval '1 day',now())"),/permission denied/);
  await assert.rejects(()=>db.query("select public.esprofe_my_activity(now()-interval '1 day',now())"),/permission denied/);
  await db.query('select public.esprofe_analytics_record($1,$2,$3,$4,$5)',[sess1,'A1','articles',true,'example.test']);
  await as(student);
  await assert.rejects(()=>db.query("select public.esprofe_analytics_report(now()-interval '1 day',now())"),/Access denied/);
  await assert.rejects(()=>db.query('select public.esprofe_analytics_record($1,$2,$3,$4,$5)',[sess1,'A1','articles',true,null]),/Invalid session owner/);
  await db.query('select public.esprofe_analytics_record($1,$2,$3,$4,$5)',[sess2,'A1','articles',true,null]);
  await as(other);
  await db.query('select public.esprofe_analytics_record($1,$2,$3,$4,$5)',[sess3,'A1','articles',true,null]);
  const myOther=(await db.query("select public.esprofe_my_activity(now()-interval '1 day',now()) as data")).rows[0].data;
  assert.equal(myOther.visits,1);assert.equal(myOther.lesson_views,1);assert.equal(myOther.lessons[0].lesson,'articles');
  await as(student);
  await db.query('select public.esprofe_analytics_record($1,$2,$3,$4,$5)',[sess2,'A2','different',true,null]);
  const myStudent=(await db.query("select public.esprofe_my_activity(now()-interval '1 day',now()) as data")).rows[0].data;
  assert.equal(myStudent.visits,1);assert.equal(myStudent.lesson_views,2);
  await as(other);
  const stillOther=(await db.query("select public.esprofe_my_activity(now()-interval '1 day',now()) as data")).rows[0].data;
  assert.equal(stillOther.lesson_views,1);assert.equal(stillOther.lessons.some(x=>x.lesson==='different'),false);
  await as(owner);
  const report=(await db.query("select public.esprofe_analytics_report(now()-interval '1 day',now()) as data")).rows[0].data;
  assert.equal(report.visits,3);assert.equal(report.students,2);assert.equal(report.guest_sessions,1);
  assert.equal(report.online_students,2);assert.equal(report.lesson_views,4);
  assert.deepEqual(report.recent.map(x=>x.email).sort(),['first@example.test','second@example.test']);
  const filtered=(await db.query("select public.esprofe_analytics_report(now()-interval '1 day',now(),'A1','articles','registered') as data")).rows[0].data;
  assert.equal(filtered.visits,2);assert.equal(filtered.registrations,null);
 } finally {await db.close();}
});

