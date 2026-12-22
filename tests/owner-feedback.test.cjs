'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('js/owner-feedback.js','utf8').replace(' window.EsProfeOwnerFeedback=', ' window.__testFeedback={createRequest,addReply,select,refresh,render,get threads(){return threads}}; window.EsProfeOwnerFeedback=');
function boot({role='student',id='student',request}={}){
 const handlers={},nodes={},lang={value:'ru'};
 const document={readyState:'loading',visibilityState:'visible',documentElement:{lang:'ru'},body:{appendChild(n){nodes[n.id]=n;}},
 getElementById(id){return id==='language'?lang:id==='personalDictionaryButton'?{after(n){nodes[n.id]=n;}}:nodes[id]||null;},
 createElement(){return {id:'',open:false,hidden:false,innerHTML:'',setAttribute(){},showModal(){this.open=true},close(){this.open=false},querySelector(){return {addEventListener(){}}},querySelectorAll(){return []}};},
 addEventListener(type,fn){(handlers[type]||=[]).push(fn);}};
 const calls=[];
 const window={EsProfeStudentAccount:{user:id?{id}:null,feedback:{request:async args=>{calls.push(args);if(request)return request(args);if(!role)throw Error('denied');return {role,threads:[]}}}}};
 vm.runInNewContext(source,{document,window,Date,console});
 const dispatch=async(type,detail)=>{for(const fn of handlers[type]||[])await fn({detail});};
 return {dispatch,nodes,window,api:window.EsProfeOwnerFeedback,model:window.__testFeedback,lang,calls};
}
test('guest and denied student cannot open feedback or see navigation',async()=>{
 for(const args of [{id:null},{role:null}]){
  const x=boot(args);await x.dispatch('DOMContentLoaded');
  assert.equal(await x.api.open(),false);assert.equal(x.nodes.ownerFeedbackDialog,undefined);
  assert.equal(x.nodes.studentFeedbackButton,undefined);assert.equal(x.model.createRequest(0,'Test'),false);
 }
});
test('student sees navigation, sends to server, sees response, and clears on logout',async()=>{
 const thread={id:1,category:0,status:'open',unreadByStudent:false,unreadByOwner:true,posts:[{role:'student',body:'<img src=x onerror=alert(1)>',at:'2026-12-22T12:00:00Z'}]};
 let items=[];const x=boot({request:async args=>{
 if(args.p_action==='create'){items=[thread];return {role:'student',threads:items,selected:1};}
 return {role:'student',threads:items};
 }});
 await x.dispatch('DOMContentLoaded');assert.equal(x.nodes.studentFeedbackButton.hidden,false);
 assert.equal(await x.api.open(),true);assert.match(x.nodes.ownerFeedbackDialog.innerHTML,/Новое обращение/);
 assert.equal(await x.model.createRequest(0,thread.posts[0].body),true);
 assert.match(x.nodes.ownerFeedbackDialog.innerHTML,/&lt;img src=x onerror=alert\(1\)&gt;/);
 assert.doesNotMatch(x.nodes.ownerFeedbackDialog.innerHTML,/<img src=x/);
 assert.ok(x.calls.some(x=>x.p_action==='create'));
 for(const lang of ['ru','uk','en','es']){x.lang.value=lang;await x.dispatch('esprofe:languageChanged');assert.match(x.nodes.ownerFeedbackDialog.innerHTML,/&lt;img/)}
 x.window.EsProfeStudentAccount.user=null;await x.dispatch('esprofe:accountChanged');
 assert.equal(x.nodes.ownerFeedbackDialog.open,false);assert.equal(x.nodes.ownerFeedbackDialog.innerHTML,'');assert.equal(x.nodes.studentFeedbackButton.hidden,true);
});
test('teacher uses inbox, cannot create a student request, can reply at server',async()=>{
 const thread={id:1,category:0,status:'open',unreadByStudent:false,unreadByOwner:true,posts:[{role:'student',body:'Hola',at:'2026-12-22T12:00:00Z'}]};
 const x=boot({id:'owner',request:async args=>({role:'owner',threads:[thread],selected:args.p_thread||null})});
 await x.dispatch('DOMContentLoaded');assert.equal(x.nodes.studentFeedbackButton,undefined);assert.equal(x.api.unread(),1);
 assert.equal(await x.api.open(),true);assert.equal(x.model.createRequest(0,'Test'),false);
 await x.model.select(1);assert.equal(await x.model.addReply('Respuesta'),true);
 assert.ok(x.calls.some(a=>a.p_action==='reply'&&a.p_thread===1&&a.p_body==='Respuesta'));
 assert.doesNotMatch(x.nodes.ownerFeedbackDialog.innerHTML,/Как ученик/);
});
test('stale server verification after account switch cannot grant preview access',async()=>{
 let finish;const x=boot({request:()=>new Promise(r=>{finish=r})});
 const opening=x.api.open();x.window.EsProfeStudentAccount.user=null;await x.dispatch('esprofe:accountChanged');finish({role:'student',threads:[]});
 assert.equal(await opening,false);assert.equal(x.nodes.ownerFeedbackDialog,undefined);
});
test('pilot uses server feedback API, not public storage or email',()=>{
 assert.match(fs.readFileSync('js/owner-analytics.js','utf8'),/oaFeedback/);
 assert.match(fs.readFileSync('js/student-account.js','utf8'),/esprofe_feedback_pilot/);
 assert.match(fs.readFileSync('index.html','utf8'),/js\/owner-feedback\.js/);
 assert.doesNotMatch(source,/localStorage|sessionStorage|fetch\(|mailto:/);
 assert.match(fs.readFileSync('css/owner-feedback.css','utf8'),/#studentFeedbackButton\[hidden\]/);
});
