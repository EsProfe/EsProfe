'use strict';
// Build a searchable index of learner-visible A1/A2 lesson text, independent of UI language.
const fs=require('node:fs');
const index={version:1,lessons:[]};
function clean(s){return String(s).replace(/<[^>]*>/g,'\n').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim()}
for(const level of ['A1','A2']){
 const catalog=JSON.parse(fs.readFileSync(level==='A1'?'data/a1-catalog.json':'data/a2/catalog.json','utf8'));
 const cache=new Map();
 for(const [id,meta] of Object.entries(catalog.lessons)){
  if(meta.status!=='ready')continue;
  if(!cache.has(meta.file))cache.set(meta.file,JSON.parse(fs.readFileSync(meta.file,'utf8')));
  const lesson=cache.get(meta.file)[id];if(!lesson)throw Error('Missing lesson '+id);
  const matches=[],seen=new Set();
  function collect(value,section){
   if(typeof value==='string'){
    const parts=value.includes('<')?value.replace(/<\/(?:p|div|h[1-6]|tr|li|section)>/gi,'\n').split('\n'):[value];
    for(const part of parts){const text=clean(part);if(text.length<2||/^https?:|^data\/|^assets\//i.test(text))continue;const key=section+'\0'+text;if(!seen.has(key)){seen.add(key);matches.push({section,text})}}
   }else if(Array.isArray(value))value.forEach(x=>collect(x,section));
   else if(value&&typeof value==='object')for(const [k,v] of Object.entries(value))if(!/^(id|tag|type|src|file|level|moduleId|nextLessonId|ruleTags|icon|image|city|audio|eyebrow|notice|sidebar|sub|steps|language|back|next|start|qtitle|of|task|review|correct|wrong|result|score|repeat|restart|again|done|demo|examplesTitle|practiceTitle|trainerTitle|assessmentTitle|resultTitle|reviewTitle|nextTitle)$/i.test(k))collect(v,section);
  }
  for(const lang of ['ru','uk','en','es']){const t=lesson.i18n?.[lang]||{};collect(t,'explanation');collect(lesson.explanationPages?.[lang],'explanation')}
  collect(lesson.supplements,'explanation');collect(lesson.reference,'explanation');collect(lesson.stemDiagram,'explanation');collect(lesson.examples,'examples');collect(lesson.listening?.words,'examples');collect(lesson.listening?.notes,'examples');collect(lesson.questionBank,'practice');collect(lesson.flashcards,'vocabulary');
  index.lessons.push({id,level,title:meta,matches});
 }
}
fs.writeFileSync('data/search-index.json',JSON.stringify(index)+'\n');
console.log(`Indexed ${index.lessons.length} lessons and ${index.lessons.reduce((n,x)=>n+x.matches.length,0)} text entries.`);

require('./build-teacher-search-index.cjs');

require('./build-public-search-index.cjs');
