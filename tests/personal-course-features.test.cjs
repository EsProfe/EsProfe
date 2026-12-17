'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function setup(){
 const records=new Map(), listeners={};
 const document={readyState:'loading',documentElement:{dataset:{learningMode:'course'}},getElementById:()=>null,addEventListener:(name,fn)=>(listeners[name]||=[]).push(fn),dispatchEvent:e=>(listeners[e.type]||[]).forEach(f=>f(e))};
 const context={document,console,localStorage:{getItem:k=>records.get(k)||null,setItem:(k,v)=>records.set(k,v)},CustomEvent:class{constructor(type,options={}){this.type=type;this.detail=options.detail}},setTimeout,clearTimeout};
 context.window=context;context.EsProfeStudentAccount={user:{id:'student-a'}};
 vm.runInNewContext(fs.readFileSync('js/progress.js','utf8'),context);
 return context;
}
test('a corrected mistake is scheduled and the existing next lesson stays unlocked',()=>{
 const c=setup();c.setA1LessonCatalog({lessons:{first:{status:'ready'},second:{status:'ready'}}});
 c.progressRecordLesson('A1','first',{percent:90,weakSpots:{grammar:1}});
 c.progressResolveWeakSpot('A1','first','grammar');
 const x=c.getProgressData();assert.equal(c.isLessonUnlocked('A1','second'),true);assert.equal(x.reviewQueue['A1:first:grammar'],undefined);
 assert.equal(x.spacedReview['A1:first:grammar'].repetitions,1);
 const days=(Date.parse(x.spacedReview['A1:first:grammar'].dueAt)-Date.now())/86400000;assert.ok(days>.99&&days<=1);
 c.progressResolveWeakSpot('A1','first','grammar');assert.equal(c.getProgressData().spacedReview['A1:first:grammar'].repetitions,2);
});
test('personal vocabulary and resume belong to the signed-in account only',()=>{
 const c=setup();assert.equal(c.EsProfePersonalWords.save('hola','привет','ru'),true);
 c.EsProfePersonalResume.save({level:'A1',id:'first',stage:'practice'});
 assert.equal(c.getProgressData().personalWords[0].word,'hola');assert.equal(c.getProgressData().resume.stage,'practice');
 c.EsProfeStudentAccount.user={id:'student-b'};assert.equal(c.getProgressData().personalWords.length,0);assert.equal(c.getProgressData().resume,undefined);
 c.document.documentElement.dataset.learningMode='free';assert.equal(c.EsProfePersonalWords.save('casa','дом','ru'),false);
});

test('mistakes corrected during a lesson are still queued for later review',()=>{
 const c=setup();c.progressRecordLesson('A1','first',{percent:100,weakSpots:{},reviewTags:['grammar']});
 const data=c.getProgressData();assert.ok(data.spacedReview['A1:first:grammar']);assert.equal(data.reviewQueue['A1:first:grammar'],undefined);
});

test('known cards return later and forgotten cards remain due without leaking to another account',()=>{
 const c=setup(),now=Date.parse('2026-12-17T12:00:00Z');
 c.EsProfePersonalWords.save('hola','привет','ru');
 c.EsProfePersonalWords.save('casa','дом','ru');
 assert.equal(c.EsProfePersonalWords.grade('hola',true,now),true);
 let p=c.getProgressData();assert.equal(p.personalWords[0].reviewStreak,1);
 assert.deepEqual(Array.from(c.EsProfePersonalWords.due(p,now),x=>x.word),['casa']);
 assert.deepEqual(Array.from(c.EsProfePersonalWords.due(p,now+86400000),x=>x.word),['hola','casa']);
 c.EsProfePersonalWords.grade('hola',false,now);
 p=c.getProgressData();assert.equal(p.personalWords[0].reviewStreak,0);
 assert.equal(c.EsProfePersonalWords.due(p,now).length,2);
 c.EsProfeStudentAccount.user={id:'student-b'};assert.equal(c.EsProfePersonalWords.grade('hola',true,now),false);
});


