'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {PGlite}=require('@electric-sql/pglite');
const teacher='00000000-0000-4000-8000-000000000001',student='00000000-0000-4000-8000-000000000002',other='00000000-0000-4000-8000-000000000003',otherTeacher='00000000-0000-4000-8000-000000000004',otherStudent='00000000-0000-4000-8000-000000000005';
test('only paired student and teacher can access messages; server enforces role and private history',async()=>{
 const db=new PGlite();
 try{
  await db.exec(`create role anon;create role authenticated;create schema auth;
  create table auth.users(id uuid primary key,email_confirmed_at timestamptz);
  create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
  grant usage on schema auth to anon,authenticated;`);
  for(const id of [teacher,student,other,otherTeacher,otherStudent])await db.query('insert into auth.users values($1,now())',[id]);
  await db.exec(fs.readFileSync('supabase/migrations/20261222_feedback_pilot.sql','utf8'));
  await db.query('insert into esprofe_feedback_private.pairs values($1,$2),($3,$4)',[student,teacher,otherStudent,otherTeacher]);
  const as=async id=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id||'']);await db.exec('set role '+(id?'authenticated':'anon'));};
  const call=async(action='list',id=null,category=null,body=null,level=null,lesson=null)=>(await db.query('select public.esprofe_feedback_pilot($1,$2,$3,$4,$5,$6) as data',[action,id,category,body,level,lesson])).rows[0].data;
  await as(null);await assert.rejects(()=>call(),/permission denied/);
  await as(other);await assert.rejects(()=>call(),/Access denied/);
  await as(student);await assert.rejects(()=>db.query('select * from esprofe_feedback_private.posts'),/permission denied/);
  await assert.rejects(()=>call('create',null,4,'invalid'),/Invalid request/);
  const a=await call('create',null,0,'Hola','A1','articles');const id=a.selected;
  assert.equal(a.role,'student');assert.equal(a.threads[0].posts[0].body,'Hola');assert.equal(a.threads[0].unreadByOwner,true);
  await as(otherStudent);assert.equal((await call()).threads.length,0);await assert.rejects(()=>call('reply',id,null,'forbidden'),/Access denied/);
  await as(otherTeacher);assert.equal((await call()).threads.length,0);await assert.rejects(()=>call('read',id),/Access denied/);
  await as(teacher);assert.equal((await call()).threads[0].id,id);await assert.rejects(()=>call('create',null,0,'forbidden'),/Invalid request/);
  await call('read',id);const b=await call('reply',id,null,'Respuesta');assert.equal(b.threads[0].status,'answered');assert.equal(b.threads[0].unreadByStudent,true);
  await as(student);const c=await call();assert.equal(c.threads[0].posts[1].body,'Respuesta');assert.equal(c.threads[0].unreadByStudent,true);await call('read',id);
  await assert.rejects(()=>call('toggle',id),/Access denied/);
  await call('reply',id,null,'Gracias');await as(teacher);assert.equal((await call()).threads[0].unreadByOwner,true);
  await call('toggle',id);await as(student);await assert.rejects(()=>call('reply',id,null,'Closed'),/Invalid reply/);
  await db.exec('reset role');await db.query('delete from esprofe_feedback_private.pairs where student_id=$1',[student]);
  await as(student);await assert.rejects(()=>call(),/Access denied/);await as(teacher);await assert.rejects(()=>call(),/Access denied/);
 }finally{await db.close()}
});
