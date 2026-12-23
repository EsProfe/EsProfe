const test=require('node:test');
const assert=require('node:assert/strict');
const {health}=require('../life-work/health-data.js');
const engine=require('../life-work/engine.js');
test('complete scenario catalogue and four languages',()=>{
 assert.equal(health.lessons.length,7);
 assert.equal(health.lessons.reduce((n,l)=>n+l.words.length,0),143);
 assert.equal(new Set(health.lessons.map(l=>l.id)).size,7);
 for(const l of health.lessons){
  assert.equal(l.title.length,4);assert.equal(l.roles.length,2);
  assert.equal(l.dialogue.length,6);
  assert.equal(new Set(l.words.map(r=>r[0])).size,l.words.length);
  for(const row of [...l.words,...l.dialogue]){assert.equal(row.length,5);assert.ok(row.every(Boolean));}
 }
});
test('all vocabulary in both directions and varied unique assessments',()=>{
 for(const lang of ['ru','uk','en','es'])for(const l of health.lessons){
  const practice=engine.practice(l,lang);assert.equal(practice.length,l.words.length*2);
  assert.equal(new Set(practice.map(q=>q.id)).size,practice.length);
  for(const q of [...practice,...engine.assessment(l,lang)]){
   assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.options.includes(q.answer));
  }
  assert.equal(engine.assessment(l,lang).length,15);
 }
});
test('first score remains unchanged during corrections',()=>{
 const q={id:'a'}, state={seen:new Set(),correct:0,wrong:new Map(),review:false};
 engine.record(state,q,false);assert.equal(state.wrong.size,1);state.review=true;engine.record(state,q,true);assert.equal(state.correct,0);assert.equal(state.wrong.size,0);
});
test('screen flow, guest boundary, signed-in result isolated from A1, dictionary and sign-out',()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 const handlers={}, panel={hidden:true,innerHTML:'',contains:()=>true};
 const language={value:'ru',addEventListener(){}};
 const state={lessons:{A1:{'a1-test':{cleared:true}}},personalWords:[]};
 let user=null, opened=0, saved=0;
 const account={get user(){return user},open(){opened++}};
 const doc={getElementById:id=>id==='lifeWork'?panel:id==='language'?language:null,addEventListener:(n,fn)=>{(handlers[n]||=[]).push(fn)}};
 const q={id:'q',type:'forward',prompt:'la cita',source:'la cita',answer:'запись',options:['запись','ответ','привет','банк']};
 const sandbox={document:doc,window:{EsProfeLifeWorkCatalog:{health},EsProfeLifeWorkEngine:{...engine,assessment:()=>[q]},EsProfeStudentAccount:account,getProgressData:()=>state,saveProgressData:()=>saved++,EsProfePersonalWords:{save:(w,t)=>{state.personalWords.push({word:w,translation:t});return true}}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../life-work/app.js'),'utf8'),sandbox);
 const app=sandbox.window.EsProfeLifeWork;
 const click=(action,attrs={})=>{const btn={dataset:{lw:action,...attrs}};for(const fn of handlers.click)fn({target:{closest:()=>btn}})};
 app.open({course:'health'});assert.match(panel.innerHTML,/143/);
 click('lesson',{id:'pharmacy'});assert.equal(opened,1);
 user={id:'test'};for(const fn of handlers['esprofe:accountChanged'])fn();assert.equal(app.resumeAccount(),true);assert.match(panel.innerHTML,/В аптеке/);
 click('save-word',{index:'0'});assert.equal(state.personalWords[0].word,'la farmacia');
 click('test');click('answer',{index:'0'});click('next-question');assert.equal(saved,1);
 assert.equal(state.specialCourses.health.pharmacy.cleared,true);assert.equal(state.lessons.A1['a1-test'].cleared,true);
 user=null;for(const fn of handlers['esprofe:accountChanged'])fn();assert.doesNotMatch(panel.innerHTML,/✓ Пройдено/);
 app.close();assert.equal(panel.hidden,true);
});
