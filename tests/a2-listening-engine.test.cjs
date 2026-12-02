'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const file=fs.existsSync('js/a1-lessons-v2.js')?'js/a1-lessons-v2.js':'a2-work/js/a1-lessons-v2.js';
let html='',options=[];const root={style:{},set innerHTML(value){html=value;options=[];for(const m of value.matchAll(/<button[^>]*data-listening-index="(\d+)"([^>]*)>/g)){const b={dataset:{listeningIndex:m[1]},disabled:/disabled/.test(m[2])};options.push(b)}},get innerHTML(){return html},querySelectorAll(selector){return selector==='[data-listening-index]'?options:[]},querySelector(){return null}};
const controls={a1Examples:{},a1Start:{},courseListen:{},courseRead:{},courseListenNext:{}};
const document={documentElement:{dataset:{learningMode:'free'}},getElementById(id){return id==='grammarSection'?root:id==='language'?{value:'ru'}:controls[id]||null},querySelector:()=>null,addEventListener(){}};
let events=[],timers=new Map(),nextTimer=0;
const speechSynthesis={getVoices:()=>[{lang:'es-ES',name:'Spanish'}],addEventListener(){},cancel(){events.push('cancel')},speak(x){events.push({text:x.text,lang:x.lang})}};
class Utterance {constructor(text){this.text=text}}
const lesson={id:'a2-31',level:'A2',i18n:{ru:{title:'Тема',goal:'',intro:'',rules:[],examplesTitle:'Примеры'}},examples:[],questionBank:[],listening:{words:['¿A qué hora sale?','Estoy cansado / cansada.','Hola.'],notes:{ru:['Когда отправляется?','Я устал(а).','Привет.']}}};
const window={speechSynthesis,SpeechSynthesisUtterance:Utterance,EsProfeCourseCatalogs:{A2:{lesson:async()=>lesson}}};
const later=(fn)=>{const id=++nextTimer;timers.set(id,fn);return id},cancel=id=>timers.delete(id);
vm.runInNewContext(fs.readFileSync(file,'utf8'),{document,window,console,SpeechSynthesisUtterance:Utterance,setTimeout:later,clearTimeout:cancel,Map,Set});
(async()=>{await window.openCourseLesson('A2','a2-31');controls.a1Examples.onclick();controls.a1Start.onclick();assert.match(html,/Послушай/);assert.ok(options.every(x=>x.disabled));
controls.courseListen.onclick();assert.equal(events.at(-1).text,'¿A qué hora sále?');assert.equal(events.at(-1).lang,'es-ES');assert.ok(options.every(x=>!x.disabled));
options.find(x=>x.dataset.listeningIndex==='0').onclick();assert.match(html,/Испанская фраза/);assert.match(html,/¿A qué hora sale/);assert.equal(timers.size,1);const advance=[...timers.values()][0];timers.clear();advance();assert.match(html,/2 \/ 3/);
controls.courseListen.onclick();assert.equal(events.at(-1).text,'Estoy cansado. cansada.');console.log('Listening choice, progression and Spanish speech normalization passed');})().catch(e=>{console.error(e);process.exitCode=1});
