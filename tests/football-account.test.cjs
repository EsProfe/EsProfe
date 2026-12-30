const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../clase/lesson-account.js'), 'utf8');
const owner = {id:'f4eed01e-59cf-46f2-a515-fafbdf7b1430',email:'student@example.test'};
const attempt = {id:crypto.randomUUID(),score:40,total:47,language:'ru',complete:true};
function setup(options={}) {
  const calls=[], rows=new Map(), profiles=new Map();
  let session=options.guest?null:{user:owner},callback;
  const client={auth:{
    getSession:async()=>({data:{session},error:null}),
    getUser:async()=>({data:{user:session?.user},error:null}),
    signInWithPassword:async()=>{session={user:owner};return {data:{user:owner},error:null}},
    signOut:async()=>{session=null;return {error:null}},
    onAuthStateChange:fn=>{callback=fn}
  },from(table){
    const filters=[];let mode='read',inserted;
    const query={select(){return query},eq(k,v){filters.push([k,v]);return query},
      order(k,v){calls.push({order:[k,v]});return query},limit(n){calls.push({limit:n});return query},
      insert(row){mode='insert';inserted=row;return query},
      async maybeSingle(){const result=await query;return {...result,data:result.data?.[0]||null}},
      then(resolve,reject){return Promise.resolve().then(()=>{
        calls.push({table,mode,filters:[...filters],row:inserted});
        const db=table==='profiles'?profiles:rows;
        if(mode==='insert'){
          if(options.insertError&&table==='lesson_attempts')return {data:null,error:{code:'42501'}};
          if(db.has(inserted.id))return {data:null,error:{code:'23505'}};
          db.set(inserted.id,{...inserted,completed_at:'2026-10-13T07:00:00Z'});
          return {data:null,error:null};
        }
        return {data:[...db.values()].filter(row=>filters.every(([k,v])=>row[k]===v)),error:null};
      }).then(resolve,reject)}
    };return query;
  }};
  const context={window:{EsProfeSupabaseConfig:{url:'https://project.supabase.co',publishableKey:'sb_publishable_test',lessonId:'football-adjectives-a1'},supabase:options.noSdk?undefined:{createClient:()=>client}},setTimeout,AbortSignal,fetch};
  vm.runInNewContext(source,context);
  return {account:context.window.EsProfeLessonAccount,calls,rows,profiles,switchUser(next){session=next?{user:next}:null;callback('SIGNED_IN',session)}};
}
test('guest cannot write any result',async()=>{
  const s=setup({guest:true});await s.account.init();
  await assert.rejects(s.account.saveAttempt(attempt),{code:'signin'});
  assert.equal(s.calls.length,0);
});
test('only verified owner is used and missing student profile is created',async()=>{
  const s=setup();await s.account.init();await s.account.saveAttempt({...attempt,student_id:'someone-else'});
  assert.equal(s.profiles.get(owner.id).role,'student');
  const row=s.rows.get(attempt.id);
  assert.equal(row.student_id,owner.id);assert.equal(row.lesson_id,'football-adjectives-a1');
  assert.equal(row.score,40);assert.equal(row.total,47);
});
test('retry after lost response does not duplicate the completed attempt',async()=>{
  const s=setup();await s.account.init();await s.account.saveAttempt(attempt);await s.account.saveAttempt(attempt);
  assert.equal(s.rows.size,1);
  await assert.rejects(s.account.saveAttempt({...attempt,score:41}),{code:'conflict'});
});
test('incomplete, invalid and unsupported results never reach database',async()=>{
  const s=setup();await s.account.init();
  for(const invalid of [{complete:false},{score:48},{total:0},{language:'de'},{id:'bad'}]){
    await assert.rejects(s.account.saveAttempt({...attempt,...invalid}),{code:'incomplete'});
  }
  assert.equal(s.calls.length,0);
});
test('history is filtered by owner and lesson, with bounded size',async()=>{
  const s=setup();await s.account.init();await s.account.saveAttempt(attempt);
  s.rows.set('other',{id:'other',student_id:'someone-else',lesson_id:'football-adjectives-a1'});
  const rows=await s.account.history();assert.equal(rows.length,1);
  const query=s.calls.findLast(c=>c.table==='lesson_attempts'&&c.mode==='read');
  assert.deepEqual(query.filters,[['student_id',owner.id],['lesson_id','football-adjectives-a1']]);
  assert(s.calls.some(c=>c.limit===5));
});
test('RLS/write error is propagated, never reported as saved',async()=>{
  const s=setup({insertError:true});await s.account.init();
  await assert.rejects(s.account.saveAttempt(attempt),{code:'42501'});assert.equal(s.rows.size,0);
});
test('SDK failure leaves lesson guest mode usable',async()=>{
  const s=setup({noSdk:true});await s.account.init();assert.equal(s.account.available,false);
  await assert.rejects(s.account.signIn('student@example.test','unused'),{code:'unavailable'});
});
test('sign out clears owner and stops result writes',async()=>{
  const s=setup();await s.account.init();await s.account.signOut();assert.equal(s.account.user,null);
  await assert.rejects(s.account.saveAttempt(attempt),{code:'signin'});
});

// A small DOM adapter checks lesson integration without substituting browser layout QA.
class Root {
  constructor(){this.elements=new Map();this.html='';this.classList={toggle(){}}}
  set innerHTML(html){this.html=html;this.elements=new Map();for(const m of html.matchAll(/<[^>]+\bid="([^"]+)"[^>]*>/g)){
    this.elements.set('#'+m[1],{disabled:/\sdisabled/.test(m[0]),value:m[0].match(/\bvalue="([^"]*)"/)?.[1]||'',focus(){}});
  }}
  get innerHTML(){return this.html}
  querySelector(selector){return this.elements.get(selector)||null}
  querySelectorAll(){return []}
  addEventListener(){}
}
const lessonData=JSON.parse(fs.readFileSync(path.join(__dirname,'../clase/lesson.json')));
const copyData=JSON.parse(fs.readFileSync(path.join(__dirname,'../clase/account-copy.json')));
const lessonSource=fs.readFileSync(path.join(__dirname,'../clase/lesson.js'),'utf8');
function completedState(){return {lang:'ru',stage:8,positions:{3:0,4:0,5:0,6:0},records:Object.fromEntries(Object.values(lessonData.groups).flat().map(q=>[q.id,{ok:true,last:{ok:true},resolved:true}])),drafts:{},tokens:{},own:['Leo es bueno.','Ana es mala.','España es fuerte.'],modelSeen:true,runId:attempt.id}}
async function lessonSetup(state,lessonId,options={}){
  const root=new Root(),storage=new Map(),saved=[];let subscriber;
  const selected=lessonId||'football-adjectives-a1';
  const selectedLesson=require('../clase/lesson-catalog.js').get(selected);
  const data=JSON.parse(fs.readFileSync(path.join(__dirname,'../clase',selectedLesson.file)));
  const key=selectedLesson.key+':'+owner.id;
  if(state)storage.set(key,JSON.stringify(state));
  const account={user:owner,available:true,init:async()=>owner,subscribe:fn=>{subscriber=fn},history:async()=>[],saveAttempt:async a=>{saved.push(a);return a.id}};
  const context={window:{EsProfeLessonAccount:account,location:{search:lessonId?'?lesson='+lessonId:''},addEventListener(){}},document:{getElementById:()=>root,fonts:null},fetch:async url=>({ok:true,json:async()=>require('../clase/lesson-catalog.js').lessons.some(l=>l.file===url.split('?')[0])?data:copyData}),crypto,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},URLSearchParams,console,setTimeout,confirm:()=>true};
  const spoken=[];if(options.captureSpeech){context.SpeechSynthesisUtterance=function(text){this.text=text};context.window.speechSynthesis={cancel(){},getVoices:()=>[{lang:'es-ES'}],speak:u=>spoken.push(u.text)}}
  for(const file of ['lesson-catalog.js','kit-visuals.js','scene-visuals.js','football-visuals.js','vocabulary-practice.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../clase/'+file),'utf8'),context);
  await vm.runInNewContext(lessonSource,context);
  return {root,storage,saved,account,key,spoken,switchUser(next){account.user=next;subscriber()}};
}
test('lesson saves complete score once and persists saved state across reload',async()=>{
  const s=await lessonSetup(completedState());assert.equal(s.root.querySelector('#ep-cloud-save').disabled,false);
  await s.root.querySelector('#ep-cloud-save').onclick();
  assert.equal(s.saved.length,1);assert.equal(s.saved[0].total,45);assert.equal(s.saved[0].score,45);
  assert.equal(s.root.querySelector('#ep-cloud-save').disabled,true);
  await s.root.querySelector('#ep-cloud-save').onclick();assert.equal(s.saved.length,1);
  const restored=await lessonSetup(JSON.parse(s.storage.get(s.key)));
  assert.equal(restored.root.querySelector('#ep-cloud-save').disabled,true);
});
test('lesson refuses unfinished result and preserves separate account and guest progress',async()=>{
  const state=completedState();delete state.records.w0;
  const s=await lessonSetup(state);assert.equal(s.root.querySelector('#ep-cloud-save').disabled,true);
  await s.root.querySelector('#ep-cloud-save').onclick();assert.equal(s.saved.length,0);
  assert(!s.root.innerHTML.includes('Матч завершён!'));
  const before=s.storage.get(s.key);s.switchUser(null);
  assert.equal(s.storage.get(s.key),before);assert(s.storage.has('esprofe_football_review_v3'));
  s.switchUser(owner);assert(s.root.innerHTML.includes('44 / 45'));
});

test('different gender endings of the same adjective trigger a repetition warning',async()=>{
  const state=completedState();state.own=['Leo es bueno.','Ana es buena.','España es fuerte.'];
  const s=await lessonSetup(state);assert.equal(s.root.querySelector('#ep-cloud-save').disabled,true);
  await s.root.querySelector('#ep-cloud-save').onclick();assert.equal(s.saved.length,0);
});
test('result shows exact missing count and continues at first unanswered exercise',async()=>{
  const state=completedState();delete state.records.w0;
  const s=await lessonSetup(state);assert(s.root.innerHTML.includes('осталось выполнить заданий: 1'));
  s.root.querySelector('#ep-incomplete').onclick();
  assert(s.root.querySelector('#ep-answer'));assert(s.root.innerHTML.includes('el jugador + pequeño'));
});
test('warmup accepts both an adjective and a full correct sentence',async()=>{
  for(const answer of ['pequeño','El jugador es pequeño.']){
    const state=completedState();state.stage=3;delete state.records.w0;
    const s=await lessonSetup(state);s.root.querySelector('#ep-answer').value=answer;
    s.root.querySelector('#ep-check').onclick();
    const record=JSON.parse(s.storage.get(s.key)).records.w0;
    assert.equal(record.ok,true);assert(s.root.innerHTML.includes('Правильно!'));
  }
});
test('incorrect full sentence is shown once without a repeated subject',async()=>{
  const state=completedState();state.stage=3;delete state.records.w0;
  const s=await lessonSetup(state);s.root.querySelector('#ep-answer').value='El jugador es pequeña.';
  s.root.querySelector('#ep-check').onclick();
  assert.equal(JSON.parse(s.storage.get(s.key)).records.w0.ok,false);
  assert(!s.root.innerHTML.includes('El jugador es El jugador'));
});
test('previously rejected correct full sentence is repaired on reload',async()=>{
  const state=completedState();state.records.w0={ok:false,picked:'el jugador es pequeño',last:{ok:false,picked:'el jugador es pequeño'},resolved:false,history:[{ok:false,picked:'el jugador es pequeño'}]};
  const s=await lessonSetup(state);const record=JSON.parse(s.storage.get(s.key)).records.w0;
  assert.equal(record.ok,true);assert.equal(record.last.ok,true);assert.equal(record.history[0].ok,true);
  assert.equal(s.root.querySelector('#ep-cloud-save').disabled,false);
});

test('second football lesson has separate local state, accepts short colour answers and retains first mistakes',async()=>{
 const state={...completedState(),stage:5,records:{},modelSeen:true,own:['La camiseta es roja.','Los pantalones cortos son rojos.','Los guantes son rojos.']};
 const s=await lessonSetup(state,'football-kit-a1');
 assert(s.root.innerHTML.includes('Neuer'));assert(s.root.innerHTML.includes('images/neuer.webp'));
 s.root.querySelector('#ep-answer').value='blanca';s.root.querySelector('#ep-check').onclick();
 assert.equal(JSON.parse(s.storage.get(s.key)).records['k2-q0'].ok,true);
 assert(!s.storage.has('esprofe_football_review_v3:'+owner.id));
 s.root.querySelector('#ep-task-next').onclick();s.root.querySelector('#ep-answer').value='rojo';s.root.querySelector('#ep-check').onclick();
 s.root.querySelector('#ep-retry').onclick();s.root.querySelector('#ep-answer').value='Es amarilla.';s.root.querySelector('#ep-check').onclick();
 const r=JSON.parse(s.storage.get(s.key)).records['k2-q1'];assert.equal(r.ok,false);assert.equal(r.last.ok,true);assert.equal(r.resolved,false,'an initial mistake still needs spaced review');
});
test('second lesson permits repeated colours in free examples and reports its own total',async()=>{
 const data=JSON.parse(fs.readFileSync(path.join(__dirname,'../clase/football-kit.json')));
 const state={...completedState(),own:['La camiseta es roja.','Los pantalones cortos son rojos.','Los guantes son rojos.'],records:Object.fromEntries(Object.values(data.groups).flat().map(q=>[q.id,{ok:true,last:{ok:true},resolved:true}]))};
 const s=await lessonSetup(state,'football-kit-a1');assert.equal(s.root.querySelector('#ep-cloud-save').disabled,false);
 await s.root.querySelector('#ep-cloud-save').onclick();assert.equal(s.saved[0].total,22);
});

test('team question accepts el and un with or without Es and repairs a false error on reload',async()=>{
 for(const answer of ['el equipo','un equipo','Es el equipo.','Es un equipo.']){
  const state={...completedState(),stage:5,positions:{3:0,4:0,5:4,6:0},modelSeen:true,records:{},drafts:{},tokens:{}};
  const s=await lessonSetup(state,'football-kit-a1');s.root.querySelector('#ep-answer').value=answer;s.root.querySelector('#ep-check').onclick();
  assert.equal(JSON.parse(s.storage.get(s.key)).records['k2-q4'].ok,true,answer);
 }
 const bad={picked:'el equipo',ok:false,last:{picked:'el equipo',ok:false},resolved:false,wrongCount:1,history:[{picked:'el equipo',ok:false,phase:'first'}]};
 const state={...completedState(),stage:5,positions:{3:0,4:0,5:4,6:0},modelSeen:true,records:{'k2-q4':bad},retrying:['k2-q4']};
 const s=await lessonSetup(state,'football-kit-a1'),saved=JSON.parse(s.storage.get(s.key));
 assert.equal(saved.records['k2-q4'].ok,true);assert.equal(saved.records['k2-q4'].resolved,true);assert.equal(saved.records['k2-q4'].wrongCount,0);assert.equal(saved.records['k2-q4'].history[0].ok,true);assert(saved.reportDirty);assert(!saved.retrying.includes('k2-q4'));
});

test('both football lessons accept adjective, short sentence and full sentence consistently',async()=>{
 for(const lessonId of ['football-adjectives-a1','football-kit-a1']){
  const data=JSON.parse(fs.readFileSync(path.join(__dirname,'../clase/',lessonId==='football-kit-a1'?'football-kit.json':'lesson.json')));
  for(const [group,items] of Object.entries(data.groups))for(const [index,item] of items.entries()){
   if(item.type!=='input'||!item.accepted?.length)continue;
   for(const answer of item.accepted){
    const state={...completedState(),stage:Number(group),modelSeen:true,positions:{3:0,4:0,5:0,6:0,[group]:index},records:{},drafts:{},tokens:{}};
    const setup=await lessonSetup(state,lessonId);setup.root.querySelector('#ep-answer').value=answer;setup.root.querySelector('#ep-check').onclick();
    assert.equal(JSON.parse(setup.storage.get(setup.key)).records[item.id].ok,true,item.id+': '+answer);
   }
  }
 }
});
test('short answers still require the correct agreement and cannot bypass the article task',async()=>{
 for(const [lessonId,group,index,answer] of [
  ['football-kit-a1',6,0,'amarillo'],['football-kit-a1',6,0,'son amarilla'],['football-kit-a1',6,1,'es negros'],
  ['football-adjectives-a1',6,0,'bueno'],['football-adjectives-a1',6,4,'fuerte']]){
  const state={...completedState(),stage:group,modelSeen:true,positions:{3:0,4:0,5:0,6:0,[group]:index},records:{},drafts:{},tokens:{}};
  const setup=await lessonSetup(state,lessonId);setup.root.querySelector('#ep-answer').value=answer;setup.root.querySelector('#ep-check').onclick();
  assert.equal(Object.values(JSON.parse(setup.storage.get(setup.key)).records)[0].ok,false,answer);
 }
});
test('newly accepted short answers are repaired in either lesson without resolving real first mistakes',async()=>{
 for(const [lessonId,id,picked] of [['football-kit-a1','k2-q3','portera'],['football-kit-a1','k2-q3','una portera'],['football-kit-a1','k2-f0','es amarilla'],['football-adjectives-a1','f0','es buena']]){
  const record={picked,ok:false,last:{picked,ok:false},resolved:false,wrongCount:1,history:[{picked,ok:false,phase:'first'}]};
  const state={...completedState(),stage:6,records:{[id]:record},retrying:[id]};
  const setup=await lessonSetup(state,lessonId),saved=JSON.parse(setup.storage.get(setup.key));
  assert.equal(saved.records[id].ok,true);assert.equal(saved.records[id].wrongCount,0);assert.equal(saved.records[id].resolved,true);assert(saved.reportDirty);
 }
 const record={picked:'pequeña',ok:false,last:{picked:'pequeño',ok:true},resolved:false,wrongCount:1,history:[{picked:'pequeña',ok:false},{picked:'pequeño',ok:true}]};
 const setup=await lessonSetup({...completedState(),records:{w0:record}});
 assert.equal(JSON.parse(setup.storage.get(setup.key)).records.w0.resolved,false,'a real first mistake still needs spaced review');
});

test('goalkeeper question accepts feminine noun phrases and rejects masculine or unrelated nouns',async()=>{
 for(const [answer,ok] of [['portera',true],['una portera',true],['la portera',true],['Es una portera.',true],['portero',false],['un portera',false],['camiseta',false]]){
  const state={...completedState(),stage:5,modelSeen:true,positions:{3:0,4:0,5:3,6:0},records:{},drafts:{},tokens:{}};
  const setup=await lessonSetup(state,'football-kit-a1');setup.root.querySelector('#ep-answer').value=answer;setup.root.querySelector('#ep-check').onclick();
  assert.equal(JSON.parse(setup.storage.get(setup.key)).records['k2-q3'].ok,ok,answer);
 }
});

test('champion banner requires completed core tasks, review and own sentences, not optional flashcards',async()=>{
 const data=JSON.parse(fs.readFileSync(path.join(__dirname,'../clase/football-kit.json')));
 const state={...completedState(),records:Object.fromEntries(Object.values(data.groups).flat().map(q=>[q.id,{ok:true,last:{ok:true},resolved:true}]))};
 const complete=await lessonSetup(state,'football-kit-a1');assert(complete.root.innerHTML.includes('Урок завершён! Ты — чемпион!'));
 const missing=await lessonSetup({...state,own:['','','']},'football-kit-a1');assert(!missing.root.innerHTML.includes('lesson-celebration'));
 const records={...state.records,'k2-q0':{picked:'roja',ok:false,last:{ok:true},resolved:false}};
 const review=await lessonSetup({...state,records},'football-kit-a1');assert(!review.root.innerHTML.includes('lesson-celebration'));
 const words=await lessonSetup({...state,stage:1},'football-kit-a1');assert(words.root.innerHTML.includes('Найди пары'));assert(words.root.innerHTML.includes('Карточки'));
});

test('third lesson accepts short location and hay answers but rejects wrong forms and wrong places',async()=>{
 const data=JSON.parse(fs.readFileSync(path.join(__dirname,'../clase/football-location.json')));
 for(const [stage,items] of Object.entries(data.groups))for(const [index,item] of items.entries()){
  if(item.type!=='input')continue;
  for(const answer of [item.a,...(item.accepted||[])]){
   const state={...completedState(),stage:Number(stage),modelSeen:true,positions:{3:0,4:0,5:0,6:0,[stage]:index},records:{},drafts:{},tokens:{}};
   const s=await lessonSetup(state,'football-location-a1');s.root.querySelector('#ep-answer').value=answer;s.root.querySelector('#ep-check').onclick();
   assert.equal(JSON.parse(s.storage.get(s.key)).records[item.id].ok,true,answer);
  }
 }
 for(const [index,answer] of [[0,'Están en el campo.'],[0,'Está en el banquillo.'],[1,'Está en el banquillo.'],[3,'Están un portero.']]){
  const state={...completedState(),stage:5,modelSeen:true,positions:{3:0,4:0,5:index,6:0},records:{},drafts:{},tokens:{}};
  const s=await lessonSetup(state,'football-location-a1');s.root.querySelector('#ep-answer').value=answer;s.root.querySelector('#ep-check').onclick();
  assert.equal(Object.values(JSON.parse(s.storage.get(s.key)).records)[0].ok,false,answer);
 }
 const state={...completedState(),stage:5,positions:{3:0,4:0,5:2,6:0},modelSeen:true,records:{},drafts:{},tokens:{'fl1-b0':[0,1,2,3,4,5,6]}};
 const built=await lessonSetup(state,'football-location-a1');built.root.querySelector('#ep-check').onclick();assert.equal(JSON.parse(built.storage.get(built.key)).records['fl1-b0'].ok,true);
});
test('third lesson uses its own progress, localized rule, scene and complete result',async()=>{
 const data=JSON.parse(fs.readFileSync(path.join(__dirname,'../clase/football-location.json')));
 const state={...completedState(),own:['Messi está en el campo.','Neuer está en la portería.','En el banquillo hay jugadores.'],records:Object.fromEntries(Object.values(data.groups).flat().map(q=>[q.id,{ok:true,last:{ok:true},resolved:true}]))};
 const s=await lessonSetup(state,'football-location-a1');assert(s.key.startsWith('esprofe_football_location_v1:'));assert(s.root.innerHTML.includes('Ты — чемпион!'));assert(s.root.innerHTML.includes('12 / 12'));
 for(const lang of ['ru','uk','en']){
  const rule=await lessonSetup({...state,lang,stage:2},'football-location-a1');assert(rule.root.innerHTML.includes('Messi está en el campo.'));assert(!rule.root.innerHTML.includes('La camiseta es roja.'));
  const scene=await lessonSetup({...state,lang,stage:5,modelSeen:true,records:{}},'football-location-a1');assert(scene.root.innerHTML.includes('pitch-map'));assert(scene.root.innerHTML.includes(data.scenes.training.title[lang]));
 }
});

test('Modrich is sent to Spanish speech while previous surname spellings remain accepted',async()=>{
 for(const spelling of ['Modrich','Modrić','Modric']){
  const state={...completedState(),stage:6,modelSeen:true,positions:{3:0,4:0,5:0,6:1},records:{},drafts:{},tokens:{}};
  const s=await lessonSetup(state,'football-location-a1',{captureSpeech:true});
  s.root.querySelector('#ep-answer').value='Messi y '+spelling+' están en el campo.';s.root.querySelector('#ep-check').onclick();
  assert.equal(JSON.parse(s.storage.get(s.key)).records['fl1-f1'].ok,true,spelling);
  assert.equal(s.spoken[0],'Messi y Modrich están en el campo.');
 }
});

test('goalkeeper identity accepts role, name and full sentences; hay stays in a separate yes/no model',async()=>{
 const data=JSON.parse(fs.readFileSync(path.join(__dirname,'../clase/football-location.json')));
 assert.equal(data.groups[5][3].p,'¿Quién está en la portería?');assert(data.D.ru.modelQuestions.includes('¿Hay un portero en la portería? — Sí, hay un portero.'));
 for(const answer of ['El portero','Neuer','Es el portero','Neuer está en la portería','Hay un portero']){
  const state={...completedState(),stage:5,modelSeen:true,positions:{3:0,4:0,5:3,6:0},records:{},drafts:{},tokens:{}};
  const s=await lessonSetup(state,'football-location-a1');s.root.querySelector('#ep-answer').value=answer;s.root.querySelector('#ep-check').onclick();
  assert.equal(JSON.parse(s.storage.get(s.key)).records['fl1-q2'].ok,true,answer);
 }
});

test('current illustrated lessons grade every supported response and keep independent completion',async()=>{
 for(const lessonId of ['football-kit-a1','football-location-a1','football-training-a1','football-stadium-a1','football-actions-a1','football-feelings-a1','football-numbers-a1','football-results-a1','football-cards-a1','football-self-training-a1','football-play-score-a1']){
  const meta=require('../clase/lesson-catalog.js').get(lessonId),data=JSON.parse(fs.readFileSync(path.join(__dirname,'../clase',meta.file)));
  for(const [stage,items] of Object.entries(data.groups))for(const [index,item] of items.entries())for(const answer of [item.a,...(item.accepted||[])]){
   const state={...completedState(),stage:Number(stage),modelSeen:true,positions:{3:0,4:0,5:0,6:0,[stage]:index},records:{},drafts:item.type==='choice'?{[item.id]:answer}:{},tokens:item.type==='build'?{[item.id]:item.o.map((_,i)=>i)}:{}};
   const s=await lessonSetup(state,lessonId);const input=s.root.querySelector('#ep-answer');if(input)input.value=answer;s.root.querySelector('#ep-check').onclick();assert.equal(JSON.parse(s.storage.get(s.key)).records[item.id].ok,true,item.id+': '+answer);
  }
  const state={...completedState(),records:Object.fromEntries(Object.values(data.groups).flat().map(q=>[q.id,{ok:true,last:{ok:true},resolved:true}]))};
  const s=await lessonSetup(state,lessonId);assert(s.key.startsWith(meta.key+':'));assert(s.root.innerHTML.includes('Ты — чемпион!'));const scoring=data.groups[4].length+data.groups[5].length,total=Object.values(data.groups).flat().length;assert(s.root.innerHTML.includes(scoring+' / '+scoring));assert(s.root.innerHTML.includes(total+' / '+total));
 }
});
test('new lessons reject wrong agreement and provide a localized World Cup question',async()=>{
 for(const [lessonId,group,index,answer] of [['football-training-a1',5,1,'Es azules.'],['football-training-a1',6,1,'está'],['football-stadium-a1',5,0,'el asiento'],['football-stadium-a1',6,0,'es']]){
  const state={...completedState(),stage:group,modelSeen:true,positions:{3:0,4:0,5:0,6:0,[group]:index},records:{},drafts:{},tokens:{}};const s=await lessonSetup(state,lessonId);s.root.querySelector('#ep-answer').value=answer;s.root.querySelector('#ep-check').onclick();assert.equal(Object.values(JSON.parse(s.storage.get(s.key)).records)[0].ok,false,answer);
 }
 for(const lang of ['ru','uk','en']){
  const state={...completedState(),lang,stage:5,modelSeen:true,positions:{3:0,4:0,5:0,6:0},records:{},drafts:{},tokens:{}};const s=await lessonSetup(state,'football-stadium-a1');const d=require('../clase/football-stadium.json');assert(s.root.innerHTML.includes(d.groups[5][0].pByLanguage[lang]));assert(s.root.innerHTML.includes(d.groups[5][0].instruction[lang]));assert(s.root.innerHTML.match(/<section class="photo-task">([\s\S]*?)<\/section>/)?.[1].includes('<img'),'translation keeps its illustration');
 }
});

test('actions and feelings reject a different action or incorrect agreement',async()=>{
 for(const [lessonId,stage,index,answer] of [['football-actions-a1',5,0,'Para el balón.'],['football-actions-a1',6,0,'la'],['football-feelings-a1',5,0,'contenta'],['football-feelings-a1',5,1,'cansado'],['football-feelings-a1',6,1,'está']]){
 const state={...completedState(),stage,modelSeen:true,positions:{3:0,4:0,5:0,6:0,[stage]:index},records:{},drafts:{},tokens:{}};const s=await lessonSetup(state,lessonId);s.root.querySelector('#ep-answer').value=answer;s.root.querySelector('#ep-check').onclick();assert.equal(Object.values(JSON.parse(s.storage.get(s.key)).records)[0].ok,false,lessonId+': '+answer);
 }
});

test('all teacher speech replaces slash separators with pauses and preserves lesson text',()=>{
 const spoken=[],ctx={window:{speechSynthesis:{cancel(){},getVoices:()=>[{lang:'es-ES'}],speak:u=>spoken.push(u.text)}},SpeechSynthesisUtterance:function(text){this.text=text},setTimeout};
 const source=lessonSource.slice(lessonSource.indexOf('function speakSpanish('),lessonSource.indexOf('function feedback('));
 vm.runInNewContext("let audioStatus='',audioRequest=0;"+source,ctx);
 for(const [written,heard] of [['el balón / la pelota','el balón. la pelota'],['contento/contenta','contento. contenta'],['el jugador ／ la jugadora','el jugador. la jugadora'],['un/una','un. una'],['Messi y Modrich están en el campo.','Messi y Modrich están en el campo.']]){ctx.written=written;vm.runInNewContext('speakSpanish(written)',ctx);assert.equal(spoken.at(-1),heard);assert.equal(ctx.written,written);assert(!spoken.at(-1).includes('/'));}
});

test('shirt number questions reject a different number and singular tener rejects tienen',async()=>{
 for(const [stage,index,answer] of [[5,0,'11'],[5,1,'10'],[6,0,'diez'],[4,0,'tienen']]){
 const state={...completedState(),stage,modelSeen:true,positions:{3:0,4:0,5:0,6:0,[stage]:index},records:{},drafts:{},tokens:{}};if(stage===4)state.drafts={'fn1-m0':answer};const s=await lessonSetup(state,'football-numbers-a1');if(stage!==4)s.root.querySelector('#ep-answer').value=answer;s.root.querySelector('#ep-check').onclick();assert.equal(Object.values(JSON.parse(s.storage.get(s.key)).records)[0].ok,false,answer);
 }
});

test('plural football practice rejects singular verbs and mismatched shirt endings',async()=>{
 for(const [lessonId,id,wrong] of [['football-numbers-a1','fn1-m3','tiene'],['football-numbers-a1','fn1-m4','amarilla'],['football-numbers-a1','fn1-m5','camiseta'],['football-actions-a1','fa1-m5','pasa']]){
  const meta=require('../clase/lesson-catalog.js').get(lessonId),data=require('../clase/'+meta.file);
  const state={...completedState(),stage:4,modelSeen:true,positions:{3:0,4:data.groups[4].findIndex(q=>q.id===id),5:0,6:0},records:{},drafts:{[id]:wrong}};
  const s=await lessonSetup(state,lessonId);s.root.querySelector('#ep-check').onclick();
  assert.equal(JSON.parse(s.storage.get(s.key)).records[id].ok,false,id);
 }
});

test('new results and card questions reject wrong outcomes, verbs, gender and sending off after a yellow card',async()=>{
 for(const [lessonId,stage,index,answer] of [
 ['football-results-a1',5,0,'Pierde.'],['football-results-a1',5,1,'Gana.'],['football-results-a1',5,2,'Gana.'],
 ['football-results-a1',4,0,'ganan'],['football-results-a1',4,3,'empata'],
 ['football-cards-a1',5,0,'roja'],['football-cards-a1',5,1,'amarilla'],['football-cards-a1',5,2,'Está expulsada.'],
 ['football-cards-a1',4,0,'reciben'],['football-cards-a1',4,2,'recibe'],['football-cards-a1',6,1,'expulsado']]){
  const meta=require('../clase/lesson-catalog.js').get(lessonId),d=require('../clase/'+meta.file),item=d.groups[stage][index];
  const state={...completedState(),stage,modelSeen:true,positions:{3:0,4:0,5:0,6:0,[stage]:index},records:{},drafts:item.type==='choice'?{[item.id]:answer}:{},tokens:{}};
  const s=await lessonSetup(state,lessonId),input=s.root.querySelector('#ep-answer');if(input)input.value=answer;s.root.querySelector('#ep-check').onclick();assert.equal(JSON.parse(s.storage.get(s.key)).records[item.id].ok,false,lessonId+': '+answer);
 }
 for(const lessonId of ['football-results-a1','football-cards-a1'])for(const lang of ['ru','uk','en']){
  const d=require('../clase/'+require('../clase/lesson-catalog.js').get(lessonId).file);
  const s=await lessonSetup({...completedState(),lang,stage:2,records:{}},lessonId);assert(s.root.innerHTML.includes(d.D[lang].rule));assert(s.root.innerHTML.includes(d.D[lang].note));
 }
});

test('new first-person football lessons reject wrong persons, including irregular jugar, on each interface language',async()=>{
 for(const lessonId of ['football-self-training-a1','football-play-score-a1']){
  const d=require('../clase/'+require('../clase/lesson-catalog.js').get(lessonId).file);
  for(const lang of ['ru','uk','en']){
   for(const [index,item] of d.groups[4].entries()){
    const wrong=item.o.find(x=>x!==item.a);
    const state={...completedState(),lang,stage:4,modelSeen:true,positions:{3:0,4:index,5:0,6:0},records:{},drafts:{[item.id]:wrong},tokens:{}};
    const s=await lessonSetup(state,lessonId);s.root.querySelector('#ep-check').onclick();assert.equal(JSON.parse(s.storage.get(s.key)).records[item.id].ok,false,lang+': '+item.id);
   }
   for(const [index,item] of d.groups[5].entries())if(item.translation){
    const s=await lessonSetup({...completedState(),lang,stage:5,modelSeen:true,positions:{3:0,4:0,5:index,6:0},records:{},drafts:{},tokens:{}},lessonId);
    assert(s.root.innerHTML.includes(item.meaning[lang]));assert(s.root.innerHTML.includes('images/'),'translation keeps its illustration');assert(!s.root.innerHTML.includes('>'+item.a+'<'),'Spanish answer stays hidden before checking');
   }
  }
  for(const [index,answer] of [[4,lessonId==='football-self-training-a1'?'Corre en el campo.':'Juega al fútbol.'],[5,lessonId==='football-self-training-a1'?'Entreno en el campo.':'Yo marco un gol.']]){
   const item=d.groups[5][index];const s=await lessonSetup({...completedState(),stage:5,modelSeen:true,positions:{3:0,4:0,5:index,6:0},records:{},drafts:{},tokens:{}},lessonId);s.root.querySelector('#ep-answer').value=answer;s.root.querySelector('#ep-check').onclick();assert.equal(JSON.parse(s.storage.get(s.key)).records[item.id].ok,false,item.id+': '+answer);
  }
 }
});

test('lesson 11 translation pictures remain visible before and after checking, with the answer hidden until checked',async()=>{
 const d=require('../clase/football-self-training.json');
 for(const lang of ['ru','uk','en'])for(const index of [4,5]){
  const item=d.groups[5][index];const s=await lessonSetup({...completedState(),lang,stage:5,modelSeen:true,positions:{3:0,4:0,5:index,6:0},records:{},drafts:{},tokens:{}},'football-self-training-a1');
  const file=d.illustrations[item.visual.illustration].file;
  assert(s.root.innerHTML.includes('images/'+file));assert(!s.root.innerHTML.includes('>'+item.a+'<'));
  s.root.querySelector('#ep-answer').value=item.a;s.root.querySelector('#ep-check').onclick();
  assert(s.root.innerHTML.includes('images/'+file));assert(s.root.innerHTML.includes(item.a));assert(s.root.querySelector('#ep-task-next'));
 }
});


test('training cone translation accepts both word orders and numerals and repairs an earlier false error',async()=>{
 const position={...completedState(),stage:5,modelSeen:true,positions:{3:0,4:0,5:5,6:0},records:{},drafts:{},tokens:{}};
 for(const [answer,ok] of [['En el campo hay 2 conos',true],['en el campo hay dos conos.',true],['Hay 2 conos en el campo.',true],['Hay dos conos en el campo.',true],['En el campo hay 3 conos',false],['En el campo no hay 2 conos',false],['En el campo hay 2 balones',false]]){
  const s=await lessonSetup(position,'football-training-a1');s.root.querySelector('#ep-answer').value=answer;s.root.querySelector('#ep-check').onclick();
  assert.equal(JSON.parse(s.storage.get(s.key)).records['ft1-tr1'].ok,ok,answer);
 }
 const answer='en el campo hay 2 conos';
 const bad={picked:answer,ok:false,last:{picked:answer,ok:false},resolved:false,wrongCount:1,history:[{picked:answer,ok:false,phase:'first'}]};
 const s=await lessonSetup({...position,records:{'ft1-tr1':bad}},'football-training-a1');
 const record=JSON.parse(s.storage.get(s.key)).records['ft1-tr1'];
 assert.equal(record.ok,true);assert.equal(record.last.ok,true);assert.equal(record.wrongCount,0);assert.equal(record.resolved,true);
});
