const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {health}=require('../life-work/health-data.js');
const {parents}=require('../life-work/parents-data.js');
const engine=require('../life-work/engine.js');

test('parents course: seven illustrated scenarios, 142 vocabulary entries, four languages, full exercise banks',()=>{
 assert.equal(parents.lessons.length,7);
 assert.equal(parents.lessons.reduce((s,l)=>s+l.words.length,0),142);
 assert.equal(new Set(parents.lessons.map(l=>l.id)).size,7);
 assert.ok(fs.existsSync(parents.image));
 for(const l of parents.lessons){
  assert.ok(fs.existsSync(l.image));
  assert.equal(l.words.length,l.id==='pediatric'?22:20);
  assert.equal(l.dialogue.length,6);
  assert.equal(l.roles.length,2);
  assert.equal(l.title.length,4);
  assert.equal(new Set(l.words.map(r=>r[0])).size,l.words.length);
  assert.ok([...l.words,...l.dialogue].every(r=>r.length===5&&r.every(Boolean)));
  for(const lang of ['ru','uk','en','es']){
   assert.equal(new Set(l.words.map(r=>engine.translation(r,lang))).size,l.words.length);
   const practice=engine.practice(l,lang);
   assert.equal(practice.length,2*(l.words.length+6));
   assert.equal(new Set(practice.map(q=>q.id)).size,practice.length);
   const used=new Set();
   for(let remaining=practice.length;remaining>0;remaining-=Math.min(18,remaining)){
    const size=Math.min(18,remaining);
    const batch=engine.practiceBatch(practice,'mixed',used);
    assert.equal(batch.length,size);
    for(const q of batch){assert.ok(!used.has(q.id));used.add(q.id);}
   }
   assert.equal(used.size,practice.length);
   assert.equal(engine.practiceBatch(practice,'mixed',used).length,0);
   const assessment=engine.assessment(l,lang);
   assert.equal(assessment.length,15);
   for(const q of [...practice,...assessment]){assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.options.includes(q.answer));}
   const hw=engine.homeworkRows(l,lang);
   assert.equal(hw.length,3);
   for(const q of hw){
    assert.ok(q.prompt&&q.answers.length>=2);
    assert.equal(engine.homeworkCheck(q.answers[0],q.answers),'correct');
    if(lang==='es')assert.equal(engine.homeworkCheck(q.prompt,q.answers),'compare');
   }
  }
 }
 assert.equal(parents.lessons.find(l=>l.id==='nursery').variants['la escuela infantil'][0].es,'la guardería');
});
test('catalog selects parents, guest restriction, localized dialogue and homework, personal progress isolation',()=>{
 const handlers={},panel={hidden:true,innerHTML:'',contains:()=>true},language={value:'ru',addEventListener(){}};
 const doc={getElementById:id=>id==='lifeWork'?panel:id==='language'?language:null,addEventListener:(n,fn)=>{(handlers[n]||=[]).push(fn)}};
 let user=null, opened=0, timer=null, saves=0;
 const state={specialCourses:{health:{appointment:{cleared:true,score:100}}},personalWords:[]};
 const q={id:'test-q',type:'forward',prompt:'el bebé',source:'el bebé',answer:'малыш',options:['малыш','школа','учитель','рюкзак']};
 const sandbox={document:doc,setTimeout:fn=>{timer=fn;return 1},clearTimeout:()=>{timer=null},window:{EsProfeLifeWorkCatalog:{health,parents},EsProfeLifeWorkEngine:{...engine,assessment:()=>[q]},EsProfeStudentAccount:{get user(){return user},open(){opened++}},getProgressData:()=>state,saveProgressData:()=>saves++}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../life-work/app.js'),'utf8'),sandbox);
 const click=(action,attrs={})=>{for(const fn of handlers.click)fn({target:{closest:()=>({dataset:{lw:action,...attrs}})}})};
 const app=sandbox.window.EsProfeLifeWork;
 app.open();
 assert.match(panel.innerHTML,/Врач и аптека/);assert.match(panel.innerHTML,/Родители и дети/);assert.match(panel.innerHTML,/142/);
 click('select-course',{course:'parents'});
 assert.match(panel.innerHTML,/Ясли и детский сад/);
 click('lesson',{id:'baby'});assert.match(panel.innerHTML,/Малыш: быт и покупки/);
 click('dialogue');assert.match(panel.innerHTML,/Родитель/);assert.match(panel.innerHTML,/Продавец/);
 click('practice');assert.match(panel.innerHTML,/1 \/ 18/);
 click('homework');assert.equal((panel.innerHTML.match(/<textarea /g)||[]).length,3);
 click('programme');click('lesson',{id:'nursery'});assert.equal(opened,1);
 user={id:'test-parent'};for(const fn of handlers['esprofe:accountChanged'])fn();assert.equal(app.resumeAccount(),true);
 assert.match(panel.innerHTML,/Ясли и детский сад/);assert.match(panel.innerHTML,/la guardería/);
 click('test');click('answer',{index:'0'});assert.ok(timer);timer();
 assert.equal(saves,1);assert.equal(state.specialCourses.parents.nursery.cleared,true);assert.equal(state.specialCourses.health.appointment.score,100);
 click('courses');click('select-course',{course:'health'});assert.match(panel.innerHTML,/✓ Пройдено/);
 app.open({course:'parents',lesson:'baby'});assert.match(panel.innerHTML,/Малыш: быт и покупки/);
});

test('skin symptoms are consistent across medical and pediatric lessons, with a single rash variant',()=>{
 const med=health.lessons.find(l=>l.id==='symptoms'), ped=parents.lessons.find(l=>l.id==='pediatric');
 const terms=['la erupción cutánea','el enrojecimiento de la piel','las manchas rojas en la piel'];
 for(const term of terms){
  const m=med.words.find(r=>r[0]===term), p=ped.words.find(r=>r[0]===term);
  assert.ok(m&&p);assert.deepEqual(m,p);
 }
 for(const l of [med,ped]){
  assert.equal(l.variants['la erupción cutánea'][0].es,'el sarpullido');
  assert.equal(l.words.filter(r=>r[0]==='el sarpullido').length,0);
  for(const lang of ['ru','uk','en','es']){
   const questions=engine.practice(l,lang);
   for(const term of terms){
    const i=l.words.findIndex(r=>r[0]===term);
    const qs=questions.filter(q=>q.id.startsWith(l.id+'-v-'+i+'-'));
    assert.equal(qs.length,2);
    for(const q of qs){assert.equal(q.options.length,4);assert.ok(q.options.includes(q.answer));assert.ok(!(q.options.includes('la erupción cutánea')&&q.options.includes('el sarpullido')));}
   }
  }
 }
 assert.match(ped.dialogue[0][0],/le ha salido un sarpullido/);
});
