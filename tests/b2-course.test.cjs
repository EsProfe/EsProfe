'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const catalog=read('data/b2/catalog.json'), entries=Object.entries(catalog.lessons),langs=['ru','uk','en','es'];
test('B2: 21 linked and ready lessons, unique cities, reserve, independent homework and four languages',()=>{
 assert.equal(entries.length,21);
 assert.equal(new Set(entries.map(([,m])=>m.city)).size,21);
 const allIds=new Set();
 for(const [i,[id,m]] of entries.entries()){
  assert.equal(m.status,'ready');assert.ok(Number.isFinite(m.latitude)&&Number.isFinite(m.longitude));
  if(m.image&&fs.existsSync('a2/assets'))assert.ok(fs.existsSync(m.image),m.image);
  const x=read(m.file)[id];assert.equal(x.level,'B2');assert.equal(x.nextLessonId,entries[i+1]?.[0]??null);
  assert.ok(x.questionBank.length>=30);assert.ok(x.homeworkBank.length>=8);assert.equal(x.homeworkReview.length,i?2:0);
  assert.equal(x.examples.length,8);
  assert.ok(new Set(x.questionBank.map(q=>q.practiceKind)).size>=3);
  for(const l of langs){assert.ok(m[l][0]&&x.i18n[l].title&&x.explanationPages[l].length>=2);assert.ok(x.examples.every(e=>e.translations[l]));}
  for(const q of [...x.questionBank,...x.homeworkBank]){
   assert.ok(!allIds.has(q.id),q.id);allIds.add(q.id);assert.ok(q.prompt);
   for(const l of langs){const opts=q.optionsByLang?.[l]??q.options,answer=q.answers?.[l]??q.answer;assert.equal(new Set(opts).size,opts.length,q.id);assert.ok(opts.includes(answer),q.id);assert.ok(q.prompt[l],q.id);}
  }
  if(i)assert.ok(x.homeworkReview.every(q=>q.id.startsWith(entries[i-1][0]+'-')));
 }
});
test('B2: route registry, public search, free and personal actions, direct links',()=>{
 const registrations=[],r={EsProfeCourseCatalogRegistry:{register:opts=>(registrations.push(opts),opts)},EsProfeCourseRoute:{register:l=>registrations.push(l)}};
 for(const file of ['js/b2-catalog.js','js/b2-route.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),{window:r});
 assert.equal(registrations[0].level,'B2');assert.equal(registrations[1],'B2');
 const html=fs.readFileSync('index.html','utf8');assert.ok(html.indexOf('js/b2-catalog.js')<html.indexOf('js/b2-route.js'));
 const shell=fs.readFileSync('js/platform-shell.js','utf8');assert.match(shell,/data-action="free-b2"/);assert.match(shell,/data-action="course-b2"/);
 const manifest=read('data/search-public-manifest.json');const found=manifest.files.filter(p=>p.includes('search-public-b2-')).flatMap(p=>read(p).lessons);
 assert.deepEqual(found.map(l=>l.id),entries.map(([id])=>id));assert.ok(found.some(l=>l.matches.some(m=>m.text.includes('el sesgo'))));
 assert.match(fs.readFileSync('js/lesson-links.js','utf8'),/'A1','A2','B1','B2'/);
 assert.equal(read('data/course-structure.json').catalogSources.find(x=>x.level==='B2').status,'active');
});

test('B2: dedicated tense concordance after relatives and before reported speech',()=>{
 const ids=entries.map(([id])=>id);
 assert.deepEqual(ids.slice(9,12),['b2-10','b2-21','b2-11']);
 assert.equal(ids.at(-1),'b2-20');
 const lesson=read(catalog.lessons['b2-21'].file)['b2-21'];
 assert.equal(lesson.questionBank.length,36);
 for(const l of langs){
  assert.equal(lesson.explanationPages[l].length,9);
  assert.equal(lesson.explanationPages[l].filter(page=>page.includes('<table>')).length,2);
  assert.ok(lesson.explanationPages[l].some(page=>page.includes('había llegado')&&page.includes('vendría')));
  assert.ok(lesson.explanationPages[l].some(page=>page.includes('hubieras llegado')&&page.includes('vinieras')));
 }
 assert.ok(lesson.questionBank.some(q=>q.tag==='exceptions'));
 assert.ok(lesson.questionBank.some(q=>q.tag==='temporal'));
 const manifest=read('data/search-public-manifest.json');
 const result=manifest.files.filter(p=>p.includes('search-public-b2-')).flatMap(p=>read(p).lessons).find(x=>x.id==='b2-21');
 assert.ok(result.matches.some(m=>m.text.includes('Concordancia de tiempos')));
});
