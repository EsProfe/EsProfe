'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const file = fs.existsSync('js/course-route.js') ? 'js/course-route.js' : 'a2-work/js/course-route.js';
let buttons=[], html='', routeNode=null;const handlers={};
const root={style:{},set innerHTML(value){html=value;const match=value.match(/data-route-level="([^"]+)"/);routeNode=match?{dataset:{routeLevel:match[1]}}:null;buttons=[];for(const m of value.matchAll(/<button[^>]*data-course-topic="([^"]+)"([^>]*)>/g)){if(!/\bdisabled\b/.test(m[2]))buttons.push({dataset:{courseTopic:m[1]},addEventListener(_,fn){this.click=fn}})}},get innerHTML(){return html},querySelectorAll(){return buttons},querySelector(selector){return selector==='[data-route-level]'?routeNode:null}};
const back={};const document={documentElement:{dataset:{learningMode:'free'}},getElementById:id=>id==='grammarSection'?root:id==='language'?{value:'ru'}:id==='courseRouteBack'?back:null,querySelector:()=>null,dispatchEvent(){},addEventListener(name,fn){handlers[name]=fn}};
let opened=[],cleared=new Set(),passed=new Set(),queue={};
const data={level:'A2',lessons:{one:{status:'ready',city:'VALENCIA',image:'a2/assets/valencia.webp',ru:['Первый','']},two:{status:'ready',ru:['Второй','']},later:{status:'planned',ru:['Третий','']}}};
const window={EsProfeStudentAccount:{user:{id:'student'}},EsProfeCourseCatalogs:{A2:{catalog:async()=>data}},getProgressData:()=>({reviewQueue:queue}),isLessonCleared:(_,id)=>cleared.has(id),isLessonPassed:(_,id)=>passed.has(id),openCourseLesson:(...x)=>opened.push(x)};
const context={window,document,console,CustomEvent:class{constructor(type,options){this.type=type;this.detail=options.detail}}};vm.runInNewContext(fs.readFileSync(file,'utf8'),context);
(async()=>{
 window.EsProfeCourseRoute.register('A2');
 assert.throws(()=>window.EsProfeCourseRoute.register('A2'),/already registered/);
 await window.EsProfeCourseRoutes.A2({mode:'free'});assert.deepEqual(buttons.map(b=>b.dataset.courseTopic),['one','two']);assert.match(html,/VALENCIA/);assert.match(html,/a2\/assets\/valencia.webp/);buttons[1].click();assert.deepEqual(opened.pop(),['A2','two']);
 document.documentElement.dataset.learningMode='course';await window.EsProfeCourseRoutes.A2({mode:'course'});assert.deepEqual(buttons.map(b=>b.dataset.courseTopic),['one']);assert.match(html,/предыдущего/);
 cleared.add('one');await window.EsProfeCourseRoutes.A2({mode:'course'});assert.deepEqual(buttons.map(b=>b.dataset.courseTopic),['one','two']);
 passed.add('two');queue={q:{level:'A2',lessonId:'two',tag:'topic',mistakes:1,active:true}};await window.EsProfeCourseRoutes.A2({mode:'course'});buttons[1].click();const call=opened.pop();assert.equal(call[0],'A2');assert.equal(call[1],'two');assert.equal(call[2].reviewTag,'topic');
 assert.doesNotMatch(html,/<script>/);
 let prompted = false; window.EsProfeStudentAccount = { user:null, open:()=>{prompted=true} };
 await window.EsProfeCourseRoutes.A2({mode:'course'}); assert.equal(prompted,true);
 await assert.rejects(window.EsProfeCourseRoutes.A2({mode:'free'}),/mode does not match/);
 window.EsProfeStudentAccount={user:{id:'student'}};
 window.EsProfeCourseCatalogs.B1={catalog:async()=>({...data,level:'B1'})};
 window.EsProfeCourseRoute.register('B1');
 cleared.clear();passed.clear();queue={};opened=[];
 await window.EsProfeCourseRoutes.B1({mode:'course'});
 assert.deepEqual(buttons.map(b=>b.dataset.courseTopic),['one']);
 assert.equal(document.documentElement.dataset.personalLevel,'B1');
 buttons[0].click();assert.deepEqual(opened.pop(),['B1','one']);
 cleared.add('one');await window.EsProfeCourseRoutes.B1({mode:'course'});
 assert.deepEqual(buttons.map(b=>b.dataset.courseTopic),['one','two']);
 // A cloud restore may complete after the B1 route was drawn; refresh only B1.
 passed.add('two');cleared.add('two');handlers['esprofe:progressChanged']();await new Promise(setImmediate);
 assert.match(html,/data-route-level="B1"/);assert.match(html,/Пройдено/);
 // If navigation to a lesson happens before refresh resolves, don't replace it.
 handlers['esprofe:progressChanged']();root.innerHTML='<div class="a1-lesson">lesson</div>';await new Promise(setImmediate);
 assert.match(html,/a1-lesson/);
 console.log('Free and sequential routes, review, authentication and mode isolation passed');
})().catch(e=>{console.error(e);process.exitCode=1});

