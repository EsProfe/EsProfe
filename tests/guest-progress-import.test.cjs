'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
function setup({accept=true,fail=false,remote=null}={}){
  const sessionStorage=store(),events={},saved=[],alerts=[];
  let state={progress:{lessons:{},reviewQueue:{}},profile:{}},guest=[];
  const document={documentElement:{dataset:{learningMode:'free'}},getElementById:id=>id==='language'?{value:'ru'}:null,addEventListener:(name,fn)=>(events[name]||=[]).push(fn),dispatchEvent:e=>(events[e.type]||[]).forEach(f=>f(e))};
  const account={user:{id:'owner'},loadA1State:async()=>remote,saveA1State:async x=>{if(fail)throw Error('offline');saved.push(JSON.parse(JSON.stringify(x)));}};
  const window={EsProfeStudentAccount:account,confirm:message=>{alerts.push(message);return accept;},getProgressData:()=>state.progress,getStudentProfile:()=>state.profile,getLegacyProgressData:()=>({}),getLegacyStudentProfile:()=>({}),replaceProgressData:p=>{state.progress=JSON.parse(JSON.stringify(p));},replaceStudentProfile:p=>{state.profile=JSON.parse(JSON.stringify(p));}};
  const context={window,document,sessionStorage,localStorage:store(),CustomEvent:class{constructor(type,options){this.type=type;this.detail=options?.detail}},setTimeout,clearTimeout,console};
  vm.runInNewContext(fs.readFileSync('js/session-progress.js','utf8'),context);
  vm.runInNewContext(fs.readFileSync('js/student-cloud-sync.js','utf8'),context);
  return {window,account,sessionStorage,saved,alerts,get state(){return state;}};
}
test('guest results stay in the current session and transfer only after approval',async()=>{
  const x=setup();x.window.EsProfeSessionProgress.recordGuestResult('A1','numbers',{percent:100,weakSpots:{}});
  await x.window.EsProfeCloudSync.restore();
  assert.equal(x.alerts.length,1);assert.equal(x.state.progress.lessons.A1.numbers.percent,100);
  assert.equal(x.saved.at(-1).progress.lessons.A1.numbers.cleared,true);
  assert.equal(x.window.EsProfeSessionProgress.readGuestResults().length,0);
});
test('declining leaves both account progress and guest results unchanged',async()=>{
  const x=setup({accept:false});x.window.EsProfeSessionProgress.recordGuestResult('A2','a2-01',{percent:100,weakSpots:{}});
  await x.window.EsProfeCloudSync.restore();assert.equal(x.saved.length,0);assert.equal(x.window.EsProfeSessionProgress.readGuestResults().length,1);assert.equal(x.state.progress.lessons.A2,undefined);
});
test('failed save keeps guest results for retry',async()=>{
  const x=setup({fail:true});x.window.EsProfeSessionProgress.recordGuestResult('A1','numbers',{percent:100,weakSpots:{}});
  await x.window.EsProfeCloudSync.restore();assert.equal(x.window.EsProfeSessionProgress.readGuestResults().length,1);assert.equal(x.window.EsProfeCloudSync.status,'waiting');
});
test('existing account result is preserved and guest attempt added to history',async()=>{
  const remote={progress:{lessons:{A1:{numbers:{percent:90,attempts:[{percent:90}]}}},reviewQueue:{}},profile:{},updated_at:'2026-12-01T00:00:00Z'};
  const x=setup({remote});x.window.EsProfeSessionProgress.recordGuestResult('A1','numbers',{percent:100,weakSpots:{}});
  await x.window.EsProfeCloudSync.restore();assert.equal(x.state.progress.lessons.A1.numbers.percent,90);assert.equal(x.state.progress.lessons.A1.numbers.attempts.length,2);
});
