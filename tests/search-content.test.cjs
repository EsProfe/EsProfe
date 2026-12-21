'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const index=JSON.parse(fs.readFileSync('data/search-index.json','utf8'));
const teacher=JSON.parse(fs.readFileSync('data/search-teacher-index.json','utf8'));
const c={fetch:async url=>({ok:true,json:async()=>url.includes('teacher')?teacher:index})};c.window=c;vm.runInNewContext(fs.readFileSync('js/course-catalog.js','utf8'),c);
(async()=>{
 let r=await c.EsProfeCourseCatalog.searchContent('pretÉrito');assert.ok(r.some(x=>x.level==='A2'&&x.id==='a2-01'));
 assert.ok(r.every(x=>x.matches.every(y=>y.text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().includes('preterito'))));
 r=await c.EsProfeCourseCatalog.searchContent('queso');assert.ok(r.some(x=>x.level==='A2'&&x.matches.some(y=>y.section==='practice'||y.section==='explanation')));
 r=await c.EsProfeCourseCatalog.searchContent('nunca');assert.ok(r.some(x=>x.id==='tambien-tampoco-nunca'));
 r=await c.EsProfeCourseCatalog.searchContent('DELANTERO');assert.ok(r.some(x=>x.level==='teacher'&&x.id==='football-adjectives-a1'&&x.matches.some(y=>y.section==='vocabulary'&&y.text.includes('нападник'))));
 r=await c.EsProfeCourseCatalog.searchContent('нападник');assert.ok(r.some(x=>x.level==='teacher'&&x.id==='football-adjectives-a1'));
 assert.equal(teacher.lessons.length,require('../clase/lesson-catalog.js').lessons.length);
 assert.equal((await c.EsProfeCourseCatalog.searchContent('x')).length,0);
 console.log('Search indexes A1 and A2 lesson content, sections and accented queries');
})().catch(e=>{console.error(e);process.exitCode=1});
