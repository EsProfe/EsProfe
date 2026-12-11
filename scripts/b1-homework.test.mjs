import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const src=await readFile(new URL('../js/a1-lessons-v2.js',import.meta.url),'utf8');
const body=src.slice(src.indexOf('  function renderHomework(total, returnToExplanation = false) {'),src.indexOf('  function renderResult(total, save = true)'));
test('homework checks chosen and ordered answers, reveals only on request, and resets',()=>{
 let nodes=[], language='ru';
 const root={html:'',set innerHTML(v){this.html=v;nodes=[];for(const m of v.matchAll(/<(button|select)\b([^>]*)>/g)){const attrs=Object.fromEntries([...m[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]]));nodes.push({attrs,value:'',dataset:Object.fromEntries(Object.entries(attrs).filter(([k])=>k.startsWith('data-')).map(([k,v])=>[k.slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase()),v])),addEventListener(_,fn){this.onclick=fn;}})}},querySelectorAll(sel){const k=sel.slice(1,-1);return nodes.filter(n=>k in n.attrs)}};
 const qs=[{prompt:{ru:'Выбрать'},options:['да','нет'],answer:'да'},{type:'ordering',prompt:{ru:'Собрать'},options:['hola','mundo'],answer:'hola mundo'},{prompt:{ru:'Третий вопрос'},options:['да','нет'],answer:'да'}];
 const ctx=vm.createContext({root:()=>root,lesson:{questionBank:qs},remember(){},spreadPracticeKinds:x=>x,shuffle:x=>x,localizedOptions:q=>q.options,correctAnswer:q=>q.answer,lang:()=>language,esc:x=>String(x),document:{getElementById:id=>nodes.find(n=>n.attrs.id===id)||null},renderResult(){},currentView:null});
 vm.runInContext(body+'\nrenderHomework(10);',ctx);
 const choice=nodes.find(n=>'data-hw-choice' in n.attrs);choice.value='1';choice.onchange();
 const click=(attr,v)=>{const n=nodes.find(x=>x.attrs[attr]===String(v));assert.ok(n,attr);n.onclick()};
 click('data-hw-index',0);click('data-hw-index',1);click('id','homeworkCheck');
 assert.match(root.html,/Результат: 1 \/ 3/);assert.match(root.html,/Правильно: 1 · Неправильно: 1 · Без ответа: 1/);assert.match(root.html,/Третий вопрос/);assert.doesNotMatch(root.html,/homeworkNext/);assert.match(root.html,/b1-hw-item wrong/);assert.match(root.html,/b1-hw-item correct/);assert.doesNotMatch(root.html,/Правильный ответ:/);
 click('id','homeworkReveal');assert.match(root.html,/Правильный ответ:/);click('id','homeworkRetry');assert.doesNotMatch(root.html,/Результат: 1/);assert.match(root.html,/Выберите ответ/);
});

test('all ready B1 lessons offer ten checkable homework activities in four languages', async () => {
 const base = new URL('../', import.meta.url), langs=['ru','uk','en','es'];
 const catalog=JSON.parse(await readFile(new URL('data/b1/catalog.json',base),'utf8'));
 for (const [id,entry] of Object.entries(catalog.lessons)) {
  if(entry.status!=='ready')continue;
  const lesson=JSON.parse(await readFile(new URL(entry.file,base),'utf8'))[id];
  assert.ok(lesson.questionBank?.length>=10,`${id}: missing ten tasks`);
  for(const q of lesson.questionBank){
   const lengths=[];const answerIndices=[];
   for(const locale of langs){
    const opts=q.optionsByLang?.[locale] ?? q.options;
    const answer=q.answers?.[locale] ?? q.answer;
    assert.ok(Array.isArray(opts) && opts.length>0,`${id} ${q.id} ${locale}: no choices`);
    assert.ok(q.prompt?.[locale],`${id} ${q.id} ${locale}: no prompt`);
    lengths.push(opts.length);
    if(q.type==='ordering') assert.deepEqual([...opts].sort(),answer.split(' ').sort(),`${id} ${q.id} ${locale}`);
    else {assert.equal(opts.filter(x=>x===answer).length,1,`${id} ${q.id} ${locale}: answer`);answerIndices.push(opts.indexOf(answer));}
   }
   assert.equal(new Set(lengths).size,1,`${id} ${q.id}: options change length`);
   if(answerIndices.length)assert.equal(new Set(answerIndices).size,1,`${id} ${q.id}: language switch changes answer`);
  }
 }
});

test('new homework questions have unique keys and a single correct answer in every language', async () => {
 const base = new URL('../', import.meta.url);
 const catalog=JSON.parse(await readFile(new URL('data/b1/catalog.json',base),'utf8'));
 for(const [id,entry] of Object.entries(catalog.lessons)) {
  if(entry.status!=='ready')continue;
  const lesson=JSON.parse(await readFile(new URL(entry.file,base),'utf8'))[id];
  const ids=new Set((lesson.questionBank || []).map(q=>q.id));
  for(const q of lesson.homeworkBank || []) {
   assert.ok(q.id && !ids.has(q.id), `${id}: duplicate homework id`);ids.add(q.id);
   for(const locale of ['ru','uk','en','es']) {
    const opts=q.optionsByLang?.[locale] ?? q.options;
    const answer=q.answers?.[locale] ?? q.answer;
    assert.ok(q.prompt?.[locale],`${id} ${q.id}: missing prompt ${locale}`);
    assert.equal(opts.filter(o=>o===answer).length,1,`${id} ${q.id}: invalid answer ${locale}`);
   }
  }
 }
});

test('each B1 homework contains five new activities, vocabulary and review of the preceding lesson', async () => {
 const base=new URL('../',import.meta.url),langs=['ru','uk','en','es'];
 const catalog=JSON.parse(await readFile(new URL('data/b1/catalog.json',base),'utf8'));
 const ids=Object.keys(catalog.lessons).filter(id=>catalog.lessons[id].status==='ready').sort();
 for(let i=0;i<ids.length;i++){
  const id=ids[i],lesson=JSON.parse(await readFile(new URL(catalog.lessons[id].file,base),'utf8'))[id];
  assert.ok(lesson.homeworkBank?.length>=5,`${id}: new homework`);
  assert.ok(lesson.homeworkVocabulary?.length>=2,`${id}: vocabulary`);
  for(const entry of lesson.homeworkVocabulary) for(const lang of langs) assert.ok(entry.translations?.[lang],`${id}: ${entry.word} ${lang}`);
  if(i){
   const prevId=ids[i-1],prev=JSON.parse(await readFile(new URL(catalog.lessons[prevId].file,base),'utf8'))[prevId];
   const idsBefore=new Set(prev.questionBank.map(q=>q.id));
   assert.equal(lesson.homeworkReview?.length,2,`${id}: review count`);
   for(const q of lesson.homeworkReview)assert.ok(idsBefore.has(q.id),`${id}: review source`);
  }
 }
});

test('B1-14 homework does not repeat the doctor prompt and retains ten available questions', async () => {
 const all=JSON.parse(await readFile(new URL('../data/b1/lessons/b1-14.json',import.meta.url),'utf8'));
 const lesson=all['b1-14'];
 const doctor=lesson.homeworkBank.find(q=>q.id==='b1-14-hw02');
 assert.match(doctor.prompt.ru,/con el médico/);
 const candidate=lesson.questionBank.filter(q=>!(lesson.homeworkExcludedIds||[]).includes(q.id));
 assert.ok(candidate.length>=3);
 assert.ok(!candidate.some(q=>Object.values(q.prompt||{}).some(p=>p.includes('con el médico'))));
 const action=candidate.find(q=>q.id==='b1-14-q06');
 assert.match(action.prompt.ru,/no lo ___/);assert.equal(action.answer,'haría');
 assert.ok(lesson.homeworkBank.length+lesson.homeworkReview.length+candidate.length>=10);
});
