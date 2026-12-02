'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const index=JSON.parse(fs.readFileSync('data/search-index.json','utf8'));
const c={fetch:async()=>({ok:true,json:async()=>index})};c.window=c;vm.runInNewContext(fs.readFileSync('js/course-catalog.js','utf8'),c);
(async()=>{
 let r=await c.EsProfeCourseCatalog.searchContent('pretÉrito');assert.ok(r.some(x=>x.level==='A2'&&x.id==='a2-01'));
 assert.ok(r.every(x=>x.matches.every(y=>y.text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().includes('preterito'))));
 r=await c.EsProfeCourseCatalog.searchContent('queso');assert.ok(r.some(x=>x.level==='A2'&&x.matches.some(y=>y.section==='practice'||y.section==='explanation')));
 r=await c.EsProfeCourseCatalog.searchContent('nunca');assert.ok(r.some(x=>x.id==='tambien-tampoco-nunca'));
 assert.equal((await c.EsProfeCourseCatalog.searchContent('x')).length,0);
 console.log('Search indexes A1 and A2 lesson content, sections and accented queries');
})().catch(e=>{console.error(e);process.exitCode=1});
