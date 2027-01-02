'use strict';
// A positive allowlist of public learning sources. Never scan local storage, account
// records, analytics, teacher reports, credentials, or arbitrary repository files.
const fs=require('node:fs');
const {cards,ui:questionsUI}=require('../question-trainer/questions.js');
const {copy:numberUI,number,modes,directions}=require('../number-trainer/trainer.js');
const numberWords=require('../number-trainer/number-locales.js');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const langs=['ru','uk','en','es'];
const skip=/^(id|tag|type|src|file|level|moduleId|nextLessonId|ruleTags|icon|image|city|audio|audioUrl|url|path|eyebrow|notice|sidebar|sub|steps|language|back|next|start|qtitle|of|task|review|correct|wrong|result|score|repeat|restart|again|done|demo|examplesTitle|practiceTitle|trainerTitle|assessmentTitle|resultTitle|reviewTitle|nextTitle)$/i;
function collector(){
 const matches=[],seen=new Set();
 function add(value,section){
  if(typeof value==='string'){
   const parts=value.includes('<')?value.replace(/<\/(?:p|div|h[1-6]|tr|li|section)>/gi,'\n').split('\n'):[value];
   for(const part of parts){
    const text=part.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
    if(text.length<2||/^https?:|^data\/|^assets\/|^[\w/-]+\.(?:mp3|wav|webp|jpg|json)$/i.test(text))continue;
    const key=section+'\0'+text;if(!seen.has(key)){seen.add(key);matches.push({section,text})}
   }
  }else if(Array.isArray(value))value.forEach(x=>add(x,section));
  else if(value&&typeof value==='object')for(const [k,v] of Object.entries(value))if(!skip.test(k))add(v,section);
 }
 return {matches,add};
}
const files=[];
function write(name,lessons){const path='data/search-public-'+name+'.json';fs.writeFileSync(path,JSON.stringify({version:1,lessons})+'\n');files.push(path);}
for(const [level,path] of [['A1','data/a1-catalog.json'],['A2','data/a2/catalog.json'],['B1','data/b1/catalog.json'],['B2','data/b2/catalog.json']]){
 const catalog=read(path),cache=new Map(),entries=[];
 for(const [id,meta] of Object.entries(catalog.lessons)){
  if(meta.status!=='ready')continue;
  if(!cache.has(meta.file))cache.set(meta.file,read(meta.file));
  const l=cache.get(meta.file)[id];if(!l)throw Error('Missing public lesson '+id);
  const {matches,add}=collector();
  for(const lang of langs){add(meta[lang],'topic');if(['B1','B2'].includes(level)){add(l.i18n?.[lang],'explanation');add(l.explanationPages?.[lang],'explanation')}}
  add(meta.city,'topic');
  if(['B1','B2'].includes(level)){
   for(const k of ['supplements','reference','stemDiagram'])add(l[k],'explanation');
   add(l.examples,'examples');add(l.listening?.words,'examples');add(l.listening?.notes,'examples');
   add(l.questionBank,'practice');add(l.flashcards,'vocabulary');
  }
  add(l.homeworkBank,'homework');add(l.homeworkVocabulary,'homework');add(l.homework,'homework');
  add(l.storyAudio?.text,'examples');add(l.storyAudio?.transcript,'examples');
  add(l.activeRecall,'practice');
  entries.push({id,level,title:meta,matches});
 }
 // Bounded chunks keep publication artifacts and browser downloads manageable.
 let batch=[],size=0,part=0;
 for(const item of entries){const length=JSON.stringify(item).length;if(batch.length&&size+length>145000){write(level.toLowerCase()+'-'+(++part),batch);batch=[];size=0;}batch.push(item);size+=length;}
 if(batch.length)write(level.toLowerCase()+'-'+(++part),batch);
}
const pages=[];
const title=(labels,subtitle='')=>Object.fromEntries(langs.map(lang=>[lang,[labels[lang]||labels.en,subtitle]]));
for(const [i,card] of cards.entries()){
 const {matches,add}=collector();
 add([card.es,card.ru,card.uk,card.en].join(' · '),'vocabulary');add(card.meaning,'explanation');add(card.example,'examples');add(card.trans,'examples');
 pages.push({id:'question-'+i,level:'trainer',title:title(Object.fromEntries(langs.map(l=>[l,questionsUI[l].title])),card.es),matches});
}
{
 const {matches,add}=collector();
 for(const lang of langs){add(numberUI[lang].title,'topic');add(numberUI[lang].intro,'explanation');add(numberUI[lang].rule,'explanation');add(numberUI[lang].ruleText,'explanation');add(modes[lang].slice(0,5),'practice');add(directions[lang].slice(0,3),'practice')}
 for(const num of [...Array.from({length:100},(_,i)=>i),100,101,200,300,400,500,600,700,800,900,1000,2000,10000,100000,1000000,2000000]){
  add([String(num),number(num),...['ru','uk','en'].map(lang=>numberWords(num,lang))].join(' · '),'vocabulary');
 }
 add('un millón · millones · mil · cien · ciento · doscientas · trescientas · cuatrocientas · quinientas · seiscientas · setecientas · ochocientas · novecientas','vocabulary');
 pages.push({id:'numbers',level:'trainer',title:title(Object.fromEntries(langs.map(l=>[l,numberUI[l].title]))),matches});
}
for(const topic of read('data/habla-search-topics.json')){
 const {matches,add}=collector();add('Habla paso a paso','topic');for(const lang of langs)add(topic[lang],'topic');
 pages.push({id:topic.id,level:'trainer',title:title(Object.fromEntries(langs.map(l=>[l,topic[l]])),'Habla paso a paso'),matches});
}
{
 const {matches,add}=collector();
 const labels={ru:'Главная',uk:'Головна',en:'Home',es:'Inicio'};
 add(['EsProfe','Испанский с EsProfe','Іспанська з EsProfe','Spanish with EsProfe','Español con EsProfe','Свободное обучение','Вільне навчання','Independent learning','Aprendizaje libre','Мой курс','Мій курс','My course','Mi curso','регистрация','реєстрація','registration','registro'],'topic');
 pages.push({id:'home',level:'page',title:title(labels),matches});
}
{
 const {matches,add}=collector();
 const labels={ru:'Библиотека',uk:'Бібліотека',en:'Library',es:'Biblioteca'};
 add(Object.values(labels),'topic');add(['Аудиобиблиотека','Аудіобібліотека','Audio library','Audioteca','аудиокниги','аудіокниги','audiobooks','audiolibros','lecturas graduadas'],'topic');
 pages.push({id:'audio-library',level:'library',title:title(labels,'A1–B2'),matches});
}
for(const book of read('data/audiobooks.json').books){
 const {matches,add}=collector();
 add([book.title,book.author,book.series,book.source],'topic');
 pages.push({id:book.id,level:'library',title:title(Object.fromEntries(langs.map(l=>[l,book.title])),book.level+(book.plus?'+':'')+' · '+book.series),matches});
}
write('pages',pages);
fs.writeFileSync('data/search-public-manifest.json',JSON.stringify({version:1,files})+'\n');
console.log('Indexed public content: '+files.length+' chunks.');

