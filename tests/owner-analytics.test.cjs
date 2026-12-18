'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('js/owner-analytics.js','utf8').replace('  function openPanel(){','  window.__testMadridStart=madridDayStart; function openPanel(){');
function boot({consent='yes',owner=false}={}){
  const handlers={},nodes={},calls=[],local=new Map(),session=new Map();
  if(consent)local.set('esprofe.analytics.consent.v1',consent);
  const nav={appendChild(node){nodes[node.id]=node;}};
  const document={readyState:'loading',visibilityState:'visible',body:{appendChild(n){nodes[n.id]=n;}},
    getElementById(id){return id==='language'?{value:'ru'}:nodes[id]||null;},
    querySelector(selector){return selector==='.platform-nav'?nav:null;},
    createElement(){return {id:'',hidden:false,textContent:'',className:'',remove(){delete nodes[this.id]},showModal(){},close(){},querySelectorAll(){return []}};},
    addEventListener(type,fn){(handlers[type]||=[]).push(fn);}};
  const window={EsProfeStudentAccount:{user:{id:'s'},analytics:{
    isOwner:async()=>owner,record:async args=>{calls.push(args)},report:async()=>({})
  }}};
  const ctx={document,window,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)},sessionStorage:{getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},crypto:{randomUUID:()=> 'e3e32e31-432a-48a5-babc-c00771b54ae3'},Intl,Date,console,setInterval:()=>1};
  vm.runInNewContext(source,ctx);
  const dispatch=(type,detail)=>{for(const fn of handlers[type]||[])fn({detail});};
  return {dispatch,nodes,calls,local,window};
}
test('no events are sent without consent and ordinary students do not see the owner button',async()=>{
 const x=boot({consent:'no'});x.dispatch('DOMContentLoaded');await new Promise(r=>setImmediate(r));
 x.dispatch('esprofe:lessonOpened',{level:'A1',id:'articles'});
 assert.equal(x.calls.length,0);assert.equal(x.nodes.ownerAnalyticsButton,undefined);
 assert.ok(x.nodes.studentAnalyticsButton);
});
test('an authorised account gets the button and activity records carry the lesson',async()=>{
 const x=boot({owner:true});x.dispatch('DOMContentLoaded');await new Promise(r=>setImmediate(r));
 assert.equal(x.nodes.ownerAnalyticsButton.hidden,false);
 x.dispatch('esprofe:lessonOpened',{level:'B1',id:'b1-01'});
 assert.equal(x.calls.length,2);assert.equal(x.calls[1].p_level,'B1');assert.equal(x.calls[1].p_lesson,'b1-01');
 x.window.EsProfeStudentAccount.user=null;x.dispatch('esprofe:accountChanged');await new Promise(r=>setImmediate(r));
 assert.equal(x.nodes.ownerAnalyticsButton,undefined);assert.equal(x.nodes.studentAnalyticsButton,undefined);
});
test('Madrid day boundaries handle daylight-saving changes',()=>{
 const x=boot();
 assert.equal(x.window.__testMadridStart(1,new Date('2026-03-29T12:00:00Z')).toISOString(),'2026-03-28T23:00:00.000Z');
 assert.equal(x.window.__testMadridStart(1,new Date('2026-10-25T12:00:00Z')).toISOString(),'2026-10-24T22:00:00.000Z');
 assert.equal(x.window.__testMadridStart(7,new Date('2026-04-02T12:00:00Z')).toISOString(),'2026-03-26T23:00:00.000Z');
});

