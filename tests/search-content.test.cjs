'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const index=JSON.parse(fs.readFileSync('data/search-index.json','utf8'));
const teacher=JSON.parse(fs.readFileSync('data/search-teacher-index.json','utf8'));
const manifest=JSON.parse(fs.readFileSync('data/search-public-manifest.json','utf8'));
const c={fetch:async url=>({ok:true,json:async()=>url.includes('teacher')?teacher:url.includes('search-public-')?JSON.parse(fs.readFileSync(url.split('?')[0],'utf8')):index})};c.window=c;vm.runInNewContext(fs.readFileSync('js/course-catalog.js','utf8'),c);
(async()=>{
 let r=await c.EsProfeCourseCatalog.searchContent('pretÉrito');assert.ok(r.some(x=>x.level==='A2'&&x.id==='a2-01'));
 assert.ok(r.every(x=>x.matches.every(y=>y.text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().includes('preterito'))));
 r=await c.EsProfeCourseCatalog.searchContent('queso');assert.ok(r.some(x=>x.level==='A2'&&x.matches.some(y=>y.section==='practice'||y.section==='explanation')));
 r=await c.EsProfeCourseCatalog.searchContent('nunca');assert.ok(r.some(x=>x.id==='tambien-tampoco-nunca'));
 r=await c.EsProfeCourseCatalog.searchContent('DELANTERO');assert.ok(r.some(x=>x.level==='teacher'&&x.id==='football-adjectives-a1'&&x.matches.some(y=>y.section==='vocabulary'&&y.text.includes('нападник'))));
 r=await c.EsProfeCourseCatalog.searchContent('нападник');assert.ok(r.some(x=>x.level==='teacher'&&x.id==='football-adjectives-a1'));
 assert.equal(teacher.lessons.length,require('../clase/lesson-catalog.js').lessons.length);
 r=await c.EsProfeCourseCatalog.searchContent('residuos');assert.ok(r.some(x=>x.level==='B1'&&x.id==='b1-01'&&x.matches.some(y=>y.section==='homework')));
 r=await c.EsProfeCourseCatalog.searchContent('Adónde');assert.ok(r.some(x=>x.id==='question-4'&&x.level==='trainer'));
 r=await c.EsProfeCourseCatalog.searchContent('quinientas');assert.ok(r.some(x=>x.id==='numbers'&&x.level==='trainer'));
 r=await c.EsProfeCourseCatalog.searchContent('Habla paso a paso');assert.ok(r.some(x=>x.id==='habla-0'));
 const expanded=manifest.files.flatMap(p=>JSON.parse(fs.readFileSync(p,'utf8')).lessons);
 for(const [level,path] of [['A1','data/a1-catalog.json'],['A2','data/a2/catalog.json'],['B1','data/b1/catalog.json']]){
   const ready=Object.entries(JSON.parse(fs.readFileSync(path,'utf8')).lessons).filter(([,m])=>m.status==='ready').map(([id])=>id);
   assert.deepEqual(expanded.filter(x=>x.level===level).map(x=>x.id),ready);
 }
 assert.ok(expanded.every(x=>['A1','A2','B1','trainer','page','library'].includes(x.level)));
 assert.ok(expanded.filter(x=>x.level==='page').every(x=>x.id==='home'));
 r=await c.EsProfeCourseCatalog.searchContent('La cena en Sevilla');assert.ok(r.some(x=>x.level==='library'&&x.id==='ssi-la-cena-en-sevilla'));
 r=await c.EsProfeCourseCatalog.searchContent('Cuentos de la selva');assert.ok(r.some(x=>x.level==='library')); r=await c.EsProfeCourseCatalog.searchContent('Lola Lago');assert.ok(!r.some(x=>x.level==='library'));
 r=await c.EsProfeCourseCatalog.searchContent('Garcia Marquez');assert.ok(r.some(x=>x.level==='library'&&x.id==='educar-algo-muy-grave'));
 r=await c.EsProfeCourseCatalog.searchContent('Библиотека');assert.ok(r.some(x=>x.id==='audio-library'&&x.title.ru[0]==='Библиотека'));
 r=await c.EsProfeCourseCatalog.searchContent('Marianela');assert.ok(r.some(x=>x.id==='pg-marianela'&&x.level==='library'));
 const books=JSON.parse(fs.readFileSync('data/audiobooks.json','utf8')).books;
 assert.deepEqual([...new Set(books.map(b=>b.level))].sort(),['A1','A2','B1','B2']);
 assert.equal(new Set(books.map(b=>b.id)).size,books.length);
 assert.ok(books.every(b=>expanded.some(x=>x.id===b.id&&x.level==='library')&&/^https:\/\/(www\.shortstoriesin\.com|yakyacker\.com|bibooks\.org|librivox\.org|refuerzoeducativo\.es|global-asp\.github\.io|www\.educ\.ar|es\.wikisource\.org|www\.gutenberg\.org)\//.test(b.url)));
 assert.ok(books.every(b=>b.access==='online'&&(!b.textUrl||/^https:\/\/(es\.wikisource\.org|www\.gutenberg\.org|www\.educ\.ar)\//.test(b.textUrl))));
 assert.ok(books.every(b=>!b.downloadUrl||/^https:\/\/(refuerzoeducativo\.es|globalstorybooks\.net|www\.gba\.gob\.ar|www\.gutenberg\.org)\//.test(b.downloadUrl)));
 assert.equal((await c.EsProfeCourseCatalog.searchContent('x')).length,0);
 console.log('Search indexes A1 and A2 lesson content, sections and accented queries');
})().catch(e=>{console.error(e);process.exitCode=1});
