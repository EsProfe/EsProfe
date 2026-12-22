'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('js/owner-feedback.js','utf8').replace(' window.EsProfeOwnerFeedback=', ' window.__testFeedback={createRequest,addReply,select,refresh,render,get threads(){return threads},set role(v){role=v}}; window.EsProfeOwnerFeedback=');
function boot({owner=true,id='owner',check}={}){
 const handlers={},nodes={},lang={value:'ru'};
 const document={readyState:'loading',visibilityState:'visible',documentElement:{lang:'ru'},body:{appendChild(n){nodes[n.id]=n;}},
 getElementById(id){return id==='language'?lang:nodes[id]||null;},
 createElement(){return {id:'',open:false,innerHTML:'',setAttribute(){},showModal(){this.open=true},close(){this.open=false},querySelector(){return {addEventListener(){}}},querySelectorAll(){return []}};},
 addEventListener(type,fn){(handlers[type]||=[]).push(fn);}};
 const window={EsProfeStudentAccount:{user:id?{id}:null,analytics:{isOwner:check|| (async()=>owner)}}};
 vm.runInNewContext(source,{document,window,Date,console});
 const dispatch=async(type,detail)=>{for(const fn of handlers[type]||[])await fn({detail});};
 return {dispatch,nodes,window,api:window.EsProfeOwnerFeedback,model:window.__testFeedback,lang};
}
test('guest and ordinary student cannot open the private preview or create messages',async()=>{
 for(const args of [{id:null},{owner:false},{check:async()=>{throw Error('offline')}}]){
  const x=boot(args);await x.dispatch('DOMContentLoaded');
  assert.equal(await x.api.open(),false);assert.equal(x.nodes.ownerFeedbackDialog,undefined);
  assert.equal(x.model.createRequest(0,'Test'),false);assert.equal(x.api.unread(),0);
 }
});
test('owner can simulate a message, reply, follow-up, and see unread count',async()=>{
 const x=boot();await x.dispatch('DOMContentLoaded');assert.equal(await x.api.open(),true);
 assert.match(x.nodes.ownerFeedbackDialog.innerHTML,/Закрытый тест/);
 x.model.role='student';assert.equal(x.model.createRequest(0,'<img src=x onerror=alert(1)>'),true);
 assert.equal(x.api.unread(),1);x.model.render();
 assert.match(x.nodes.ownerFeedbackDialog.innerHTML,/&lt;img src=x onerror=alert\(1\)&gt;/);
 assert.doesNotMatch(x.nodes.ownerFeedbackDialog.innerHTML,/<img src=x/);
 x.model.role='owner';x.model.select(1);assert.equal(x.api.unread(),0);
 assert.equal(x.model.addReply('Respuesta'),true);assert.equal(x.model.threads[0].status,'answered');
 x.model.role='student';x.model.select(1);assert.equal(x.model.addReply('Gracias'),true);assert.equal(x.api.unread(),1);assert.equal(x.model.threads[0].status,'open');
 for(const lang of ['ru','uk','en','es']){x.lang.value=lang;await x.dispatch('esprofe:languageChanged');assert.match(x.nodes.ownerFeedbackDialog.innerHTML,/Respuesta/)}
 x.window.EsProfeStudentAccount.user=null;await x.dispatch('esprofe:accountChanged');
 assert.equal(x.nodes.ownerFeedbackDialog.open,false);assert.equal(x.nodes.ownerFeedbackDialog.innerHTML,'');assert.equal(x.model.threads.length,0);assert.equal(x.api.unread(),0);
});
test('stale server verification after account switch cannot grant preview access',async()=>{
 let finish;const x=boot({check:()=>new Promise(r=>{finish=r})});
 const opening=x.api.open();x.window.EsProfeStudentAccount.user=null;await x.dispatch('esprofe:accountChanged');finish(true);
 assert.equal(await opening,false);assert.equal(x.nodes.ownerFeedbackDialog,undefined);
});
test('private preview integrated inside the existing statistics panel; no storage or mail delivery',()=>{
 assert.match(fs.readFileSync('js/owner-analytics.js','utf8'),/oaFeedback/);
 assert.match(fs.readFileSync('index.html','utf8'),/js\/owner-feedback\.js/);
 assert.doesNotMatch(source,/localStorage|sessionStorage|fetch\(|\.rpc\(|mailto:/);
 assert.match(fs.readFileSync('css/owner-feedback.css','utf8'),/@media\(max-width:650px\)/);
});
