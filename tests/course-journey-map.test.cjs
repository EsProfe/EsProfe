'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let cleared=new Set(),session=new Set();
const window={isLessonCleared:(_level,id,progress)=>progress.has(id),EsProfeSessionProgress:{hasLessonCleared:(_level,id)=>session.has(id)}};
vm.runInNewContext(fs.readFileSync('js/course-journey-map.js','utf8'),{window});
const render=(entries,level,mode='course',lang='ru')=>window.EsProfeJourneyMap.render(entries,{level,mode,lang,progress:cleared});
const entries=[['a',{city:'Valencia',latitude:39.47,longitude:-0.38}],['b',{city:'VALENCIA',latitude:39.47,longitude:-0.38}],['c',{city:'Madrid',latitude:40.42,longitude:-3.7}],['planned',{status:'planned',city:'Bilbao',latitude:43.26,longitude:-2.93}]];
const city=(html,name)=>{const g=[...html.matchAll(/<g class="journey-city[^"]*"[^>]*>.*?<\/g>/g)].map(m=>m[0]).find(s=>s.includes('data-city="'+name+'"'));assert.ok(g,name);return g};
const counters={ru:'городов посещено',uk:'міст відвідано',en:'cities visited',es:'ciudades visitadas'};
for(const level of ['A1','A2','B1','B2']){
 for(const lang of Object.keys(counters)){
  cleared=new Set();session=new Set(['b','c']);
  let html=render(entries,level,'course',lang);
  assert.match(html,new RegExp('0/2 '+counters[lang]));assert.doesNotMatch(html,/journey-visited-city/);
  cleared.add('a');html=render(entries,level,'course',lang);
  assert.match(html,new RegExp('1/2 '+counters[lang]));
  assert.match(city(html,'Valencia'),/journey-visited-city.*journey-next-city/);
  assert.match(city(html,'Valencia'),/Valencia: 1\/2/);assert.match(city(html,'Valencia'),/is-partial/);
  assert.match(city(html,'Valencia'),/journey-next-ring/);assert.doesNotMatch(city(html,'Madrid'),/journey-visited-city/);
  cleared.add('b');html=render(entries,level,'course',lang);
  assert.match(city(html,'Valencia'),/is-done/);assert.match(city(html,'Madrid'),/is-current/);assert.match(html,new RegExp('1/2 '+counters[lang]));
  cleared.add('c');html=render(entries,level,'course',lang);assert.match(html,new RegExp('2/2 '+counters[lang]));assert.doesNotMatch(html,/course-map-focus/);
  session=new Set(['a']);html=render(entries,level,'free',lang);
  assert.match(city(html,'Valencia'),/journey-visited-city/);assert.doesNotMatch(city(html,'Madrid'),/journey-visited-city/);assert.doesNotMatch(html,/course-map-focus/);
 }
}
for(const [level,file] of [['A1','data/a1-catalog.json'],['A2','data/a2/catalog.json'],['B1','data/b1/catalog.json'],['B2','data/b2/catalog.json']]){
 const catalog=JSON.parse(fs.readFileSync(file,'utf8'));
 const ready=Object.entries(catalog.lessons).filter(([,e])=>e.status==='ready');
 for(const [id,e] of ready){
  assert.ok(e.city&&Number.isFinite(e.latitude)&&Number.isFinite(e.longitude),level+': '+id+' missing map metadata');
  cleared=new Set([id]);session=new Set([id]);
  for(const mode of ['course','free']){
   const html=render(ready,level,mode,'uk');
   const name=ready.find(([,x])=>x.city.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()===e.city.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase())[1].city;
   assert.match(city(html,name),/journey-visited-city/,level+': '+id+' '+mode);
  }
 }
 console.log(level+': '+ready.length+' published lessons verified in both modes');
}
const a2=Object.entries(JSON.parse(fs.readFileSync('data/a2/catalog.json','utf8')).lessons);
cleared=new Set(['a2-01']);const valencia=render(a2,'A2','course','uk');
assert.match(valencia,/1\/17 міст відвідано/);
assert.match(city(valencia,'VALENCIA'),/journey-visited-city.*journey-next-city/);
assert.match(city(valencia,'VALENCIA'),/VALENCIA: 1\/2/);
const css=fs.readFileSync('css/course-city-route.css','utf8');
assert.match(css,/\.journey-visited-city \.journey-city-label\{display:block/);
assert.match(css,/\.journey-visited-city \.journey-dot\.is-partial\{stroke:#f5bd49/);
console.log('First completed lesson reveals its city, grouped cities, locale counters, session isolation and B2-ready renderer verified');
