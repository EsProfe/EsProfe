'use strict';
const fs=require('node:fs');
const langs=['ru','uk','en','es'], local=a=>Object.fromEntries(langs.map((l,i)=>[l,a[i]])), same=s=>local(langs.map(()=>s));
const escape=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const labels={
 ru:['Правило','Примеры','Практика','Тренажёр','Контроль','Результат','Повторение','Текст и аудио','Применять конструкции и лексику темы в контексте.','Выберите значение','Выберите испанское выражение'],
 uk:['Правило','Приклади','Практика','Тренажер','Контроль','Результат','Повторення','Текст і аудіо','Застосовувати конструкції та лексику теми в контексті.','Оберіть значення','Оберіть іспанський вираз'],
 en:['Rule','Examples','Practice','Trainer','Assessment','Result','Review','Reading and listening','Use the structures and vocabulary of the topic in context.','Choose the meaning','Choose the Spanish expression'],
 es:['Regla','Ejemplos','Práctica','Entrenador','Control','Resultado','Repaso','Lectura y audio','Utilizar las estructuras y el vocabulario del tema en contexto.','Elige el significado','Elige la expresión española']
};
const units=[];
for(const line of fs.readFileSync('data/b2/authoring.txt','utf8').split(/\r?\n/)){
 if(!line||line.startsWith('#'))continue;
 const [kind,...cols]=line.split('|');
 if(kind.startsWith('@'))units.push({num:kind.slice(1),title:cols,R:[],V:[],Q:[],H:[],S:[]});
 else {const u=units.at(-1); if(!u||!Array.isArray(u[kind]))throw Error(line);u[kind].push(cols);}
}
const cityNames=['ALICANTE','VALENCIA','ZARAGOZA','Huesca','BILBAO','SANTANDER','Burgos','León','VIGO','SALAMANCA','VALLADOLID','Segovia','MADRID','TOLEDO','CUENCA','CÓRDOBA','SEVILLA','CÁDIZ','MÁLAGA','GRANADA','Zamora'];
const prior=JSON.parse(fs.readFileSync('data/b1/catalog.json')).lessons;
const cities=Object.fromEntries(Object.values(prior).map(m=>[m.city,m]));
// Zamora coordinates are reused from the A1 catalog.
cities.Zamora={latitude:41.5163,longitude:-5.8055};
const catalog={version:1,level:'B2',modules:{'b2-course':local(['Курс B2','Курс B2','B2 course','Curso B2'])},lessons:{}};
fs.mkdirSync('data/b2/lessons',{recursive:true});
const order=units.filter(u=>u.num!=='21');
const concordance=units.find(u=>u.num==='21');
if(concordance)order.splice(order.findIndex(u=>u.num==='11'),0,concordance);
const idFor=u=>'b2-'+u.num;
let previous=[];
for(const [routeIndex,u] of order.entries()){
 const i=Number(u.num)-1, id=idFor(u), extended=u.num==='21';if(u.title.length!==4||u.R.length!==(extended?7:3)||u.V.length!==8||u.Q.length!==(extended?20:14)||u.H.length!==(i===0?10:8))throw Error('Invalid authoring shape: '+id);
 const v=u.V.map(([word,...translations])=>({word,translations:local(translations)}));
 const text=u.S[0]?.[0];
 const q=(row,n,prefix)=>{const [prompt,answer,...wrong]=row;if(wrong.length!==2||new Set([answer,...wrong]).size!==3||!prompt||!answer)throw Error(id+' invalid '+row);return {id:id+'-'+prefix+String(n+1).padStart(2,'0'),tag:'topic',practiceKind:prompt.includes('___')?'fill':'choice',prompt:same(prompt),answer,options:[answer,...wrong]};};
 const base=u.Q.map((row,n)=>q(row,n,'q'));
 if(extended){const tags=['indPresent','indPresent','indPast','indPast','indPast','subPresent','subPresent','subPresent','subPast','subPast','subPast','indPast','indPast','exceptions','temporal','temporal','temporal','temporal','exceptions','exceptions'];base.forEach((question,j)=>question.tag=tags[j]);}
 if(text){for(const x of base.slice(0, i===16||i===19?4:i===17?0:3)){x.audio=text;x.practiceKind='listening';}
 if(i===17){for(const x of base.slice(2,5)){x.audio=text;x.practiceKind='listening';}}}
 const pairs=v.map((w,j)=>{const choices=[w,v[(j+3)%8],v[(j+5)%8]];return {id:id+'-v'+(j+1),tag:'vocab',practiceKind:'pair',prompt:same(w.word),answers:w.translations,optionsByLang:local(langs.map(l=>choices.map(x=>x.translations[l])))}});
 const reverse=v.map((w,j)=>({id:id+'-t'+(j+1),tag:'vocab',practiceKind:'translation',prompt:w.translations,answer:w.word,options:[w.word,v[(j+2)%8].word,v[(j+6)%8].word]}));
 const i18n={},explanationPages={};
 for(const [li,l] of langs.entries()){
  const a=labels[l],rules=u.R.map((r,j)=>extended?r[li].split('::'):[a[0]+' '+(j+1),r[li]]);rules.push([a[9],v.map(w=>w.word+' — '+w.translations[l]).join(' · ')]);
  i18n[l]={title:u.title[li],goal:extended?({ru:'Выбирать время главного и зависимого глагола по смыслу и точке отсчёта.',uk:'Обирати час головного й залежного дієслова за змістом і точкою відліку.',en:'Choose main and subordinate verb tenses by meaning and reference point.',es:'Elegir los tiempos del verbo principal y subordinado según el sentido y la referencia temporal.'})[l]:a[8],intro:'',rules,examplesTitle:a[1],practiceTitle:a[2],trainerTitle:a[3],assessmentTitle:a[4],resultTitle:a[5],reviewTitle:a[6]};
  const card=(h,p)=>'<div class="rule"><b>'+escape(h)+'</b><p>'+escape(p)+'</p></div>';
  const wrap=cards=>'<div class="content"><div class="lesson-three-rules b1-lesson7-vocab">'+cards.join('')+'</div></div>';
  explanationPages[l]=[wrap(rules.slice(0,2).map(([h,p])=>card(h,p))),wrap([card(...rules[2])])];
  if(extended){
   const compactCard=(h,p)=>'<div class="rule"><b>'+escape(h)+'</b>'+p.split(' · ').filter(Boolean).map(t=>'<p>'+escape(t)+'</p>').join('')+'</div>';
   explanationPages[l]=rules.slice(0,7).map(([h,p])=>wrap([compactCard(h,p)]));
   const headings=({ru:['Отношение','Сейчас','В прошлом','Раньше','Одновременно','Позже','Сводная таблица'],uk:['Відношення','Зараз','У минулому','Раніше','Одночасно','Пізніше','Зведена таблиця'],en:['Relation','Now','In the past','Earlier','Simultaneous','Later','Summary table'],es:['Relación','Ahora','En el pasado','Anterioridad','Simultaneidad','Posterioridad','Cuadro resumen']})[l];
   const table=(title,rows)=>'<div class="content"><div class="rule"><b>'+escape(headings[6]+' · '+title)+'</b><table><thead><tr>'+headings.slice(0,3).map(h=>'<th scope="col">'+escape(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((row,j)=>'<tr><th scope="row">'+escape(headings[j+3])+'</th>'+row.map(v=>'<td>'+escape(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></div>';
   explanationPages[l].push(table('Indicativo',[['Creo que ha llegado.','Creía que había llegado.'],['Creo que está aquí.','Creía que estaba allí.'],['Creo que vendrá.','Creía que vendría.']]),table('Subjuntivo',[['Me alegra que hayas llegado.','Me alegró que hubieras llegado.'],['Me alegra que estés aquí.','Me alegró que estuvieras allí.'],['Espero que vengas.','Esperaba que vinieras.']]));
  }
  if(text)explanationPages[l].push(wrap([card(a[7],text)]));
 }
 const lesson={level:'B2',moduleId:'b2-course',nextLessonId:order[routeIndex+1]?idFor(order[routeIndex+1]):null,ruleTags:extended?{topic:0,indPresent:1,indPast:2,subPresent:3,subPast:4,exceptions:5,temporal:6,vocab:7}:{topic:0,vocab:3},i18n,explanationPages,examples:v,questionBank:[...base,...pairs,...reverse],homeworkBank:u.H.map((row,n)=>q(row,n,'hw')),homeworkReview:routeIndex?previous.slice(0,2):[],homeworkVocabulary:v.slice(0,3)};
 if(text)lesson.storyAudio={pageIndex:2,text};
 previous=base;
 const city=cityNames[i],m=cities[city];if(!m||!Number.isFinite(m.latitude)||!Number.isFinite(m.longitude))throw Error('Missing city '+city);
 const image=m.image||(city==='León'?'a2/assets/a2-22-leon.webp':undefined);
 catalog.lessons[id]={file:'data/b2/lessons/'+id+'.json',status:'ready',icon:'📘',city,latitude:m.latitude,longitude:m.longitude,...(image?{image}:{}),...local(langs.map((l,j)=>[u.title[j],i18n[l].goal]))};
 fs.writeFileSync(catalog.lessons[id].file,JSON.stringify({[id]:lesson})+'\n');
}
fs.writeFileSync('data/b2/catalog.json',JSON.stringify(catalog,null,2)+'\n');
console.log('B2: '+units.length+' lessons');
