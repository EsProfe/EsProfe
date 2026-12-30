const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {health}=require('../life-work/health-data.js');
const {parents}=require('../life-work/parents-data.js');
const {documents}=require('../life-work/documents-data.js');
const {housing}=require('../life-work/housing-data.js');
const engine=require('../life-work/engine.js');

test('housing: seven housing scenarios, localized vocabulary, valid practice batches and written homework',()=>{
 assert.equal(housing.lessons.length,7);
 assert.equal(housing.lessons.reduce((s,l)=>s+l.words.length,0),140);
 assert.equal(new Set(housing.lessons.map(l=>l.id)).size,7);
 assert.ok(fs.existsSync(housing.image));
 for(const l of housing.lessons){
  assert.ok(fs.existsSync(l.image));
  assert.equal(l.words.length,20);
  assert.equal(l.dialogue.length,6);
  assert.equal(l.title.length,4);
  assert.equal(l.roles.length,2);
  assert.equal(new Set(l.words.map(r=>r[0])).size,l.words.length);
  assert.ok([...l.words,...l.dialogue].every(r=>r.length===5&&r.every(Boolean)));
  for(const lang of ['ru','uk','en','es']){
   assert.equal(new Set(l.words.map(r=>engine.translation(r,lang))).size,l.words.length);
   const practice=engine.practice(l,lang),used=new Set();
   assert.equal(practice.length,52);
   for(const expected of [18,18,16]){
    const batch=engine.practiceBatch(practice,'mixed',used);
    assert.equal(batch.length,expected);
    for(const q of batch){assert.ok(!used.has(q.id));used.add(q.id);}
   }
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
});

test('housing: opens direct route, first lesson remains public, private progress and catalog are isolated',()=>{
 const handlers={},panel={hidden:true,innerHTML:'',contains:()=>true},language={value:'ru',addEventListener(){}};
 const doc={getElementById:id=>id==='lifeWork'?panel:id==='language'?language:null,addEventListener:(n,fn)=>{(handlers[n]||=[]).push(fn)}};
 let user=null, opened=0;
 const sandbox={document:doc,setTimeout:()=>1,clearTimeout(){},window:{EsProfeLifeWorkCatalog:{health,parents,documents,housing},EsProfeLifeWorkEngine:engine,EsProfeStudentAccount:{get user(){return user},open(){opened++}},getProgressData:()=>({specialCourses:{health:{appointment:{cleared:true}}}})}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../life-work/app.js'),'utf8'),sandbox);
 const click=(action,attrs={})=>{for(const fn of handlers.click)fn({target:{closest:()=>({dataset:{lw:action,...attrs}})}})};
 const app=sandbox.window.EsProfeLifeWork;
 app.open({course:'housing',lesson:'search-home'});
 assert.match(panel.innerHTML,/Поиск и просмотр жилья/);assert.match(panel.innerHTML,/el alquiler/);
 click('dialogue');assert.match(panel.innerHTML,/Арендатор/);assert.match(panel.innerHTML,/Агент недвижимости/);
 click('practice');assert.match(panel.innerHTML,/1 \/ 18/);
 click('homework');assert.equal((panel.innerHTML.match(/<textarea /g)||[]).length,3);
 click('programme');assert.match(panel.innerHTML,/Условия договора/);
 click('lesson',{id:'rent-contract'});assert.equal(opened,1);
 user={id:'test-document'};for(const fn of handlers['esprofe:accountChanged'])fn();assert.equal(app.resumeAccount(),true);
 assert.match(panel.innerHTML,/Договор аренды/);
 click('courses');assert.match(panel.innerHTML,/140/);
 assert.equal((panel.innerHTML.match(/Дом, жильё и коммунальные услуги/g)||[]).length,1);
 for(const l of ['ru','uk','en','es']){
  language.value=l;app.open({course:'housing',lesson:'search-home'});
  assert.ok(panel.innerHTML.includes(housing.lessons[0].title[['ru','uk','en','es'].indexOf(l)]));
 }
 const html=fs.readFileSync('index.html','utf8'), shell=fs.readFileSync('js/platform-shell.js','utf8');
 assert.ok(html.indexOf('life-work/housing-data.js')<html.indexOf('life-work/app.js'));
 assert.ok(shell.includes('["health","parents","documents","housing"].includes(url.get("special"))'));
 const aliases=housing.lessons[1].variants;
 assert.equal(aliases['el arrendador'][0].es,'el casero');
 assert.equal(aliases['el arrendatario'][0].es,'el inquilino');
});
