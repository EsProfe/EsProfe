'use strict';
// Index active teacher lessons from their canonical catalog, never archived versions.
const fs=require('node:fs');
const {lessons}=require('../clase/lesson-catalog.js');

function buildTeacherIndex(lessons,read){
 const index={version:1,lessons:[]};
 for(const meta of lessons){
  const lesson=read(meta.file), matches=[], seen=new Set();
  function add(value,section){
   if(typeof value==='string'){
    const text=value.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
    if(text.length<2||/^https?:|^assets\/|^data\//i.test(text))return;
    const key=section+'\0'+text;
    if(!seen.has(key)){seen.add(key);matches.push({section,text})}
   }else if(Array.isArray(value))value.forEach(x=>add(x,section));
   else if(value&&typeof value==='object')Object.values(value).forEach(x=>add(x,section));
  }
  for(const row of [...(lesson.vocab||[]),...(lesson.football||[])])add(row.join(' · '),'vocabulary');
  for(const color of lesson.colors||[])add([color.word,color.uk,color.en,color.ru].filter(Boolean).join(' · '),'vocabulary');
  for(const lang of ['ru','uk','en']){
   const d=lesson.D?.[lang]||{};
   for(const k of ['title','intro','rule','formula','note','newintro','newmeaning','modelstart','modelQuestions','ownRule'])add(d[k],'explanation');
   add(lesson.X?.[lang],'explanation');
  }
  add(lesson.ruleExamples,'examples');
  add(lesson.startWords,'vocabulary');
  add(lesson.ownPrompts,'practice');
  for(const item of Object.values(lesson.groups||{}).flat()){
   for(const k of ['p','pByLanguage','a','o','accepted','sentence','meaning','instruction','tokens','pairs'])add(item[k],'practice');
  }
  const title=Object.fromEntries(Object.entries(meta.titles).map(([lang,t])=>[lang,[t,'']]));
  index.lessons.push({id:meta.id,level:'teacher',title,matches});
 }
 return index;
}
const index=buildTeacherIndex(lessons,file=>JSON.parse(fs.readFileSync('clase/'+file,'utf8')));
fs.writeFileSync('data/search-teacher-index.json',JSON.stringify(index)+'\n');
console.log('Indexed '+index.lessons.length+' active teacher lessons.');
