'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('js/owner-analytics.js','utf8').replace('  function openPanel(){','  window.__testMadridStart=madridDayStart; function openPanel(){');
function boot({consent='yes',owner=false,lang='ru'}={}){
  const handlers={},nodes={},calls=[],local=new Map(),session=new Map();
  if(consent)local.set('esprofe.analytics.consent.v1',consent);
  const nav={appendChild(node){nodes[node.id]=node;}};
  const document={readyState:'loading',visibilityState:'visible',body:{appendChild(n){nodes[n.id]=n;}},
    getElementById(id){return id==='language'?{value:lang}:nodes[id]||null;},
    querySelector(selector){return selector==='.platform-nav'?nav:null;},
    createElement(){return {id:'',hidden:false,textContent:'',innerHTML:'',className:'',setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false},querySelectorAll(selector){if(selector==='[data-consent]'){this.choices=['yes','no'].map(consent=>({dataset:{consent}}));return this.choices;}return []}};},
    addEventListener(type,fn){(handlers[type]||=[]).push(fn);}};
  const window={EsProfeStudentAccount:{user:{id:'s'},analytics:{
    isOwner:async()=>owner,record:async args=>{calls.push(args)},report:async()=>({})
  }}};
  const ctx={document,window,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v)},sessionStorage:{getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,v),removeItem:k=>session.delete(k)},crypto:{randomUUID:()=> 'e3e32e31-432a-48a5-babc-c00771b54ae3'},Intl,Date,console,setInterval:()=>1};
  vm.runInNewContext(source,ctx);
  const dispatch=(type,detail)=>{for(const fn of handlers[type]||[])fn({detail});};
  return {dispatch,nodes,calls,local,window,setLanguage(value){lang=value;dispatch('esprofe:languageChanged');}};
}
test('no events are sent without consent and ordinary students do not see the owner button',async()=>{
 const x=boot({consent:'no'});x.dispatch('DOMContentLoaded');await new Promise(r=>setImmediate(r));
 x.dispatch('esprofe:lessonOpened',{level:'A1',id:'articles'});
 assert.equal(x.calls.length,0);assert.equal(x.nodes.ownerAnalyticsButton,undefined);
});
test('an authorised account gets the button and activity records carry the lesson',async()=>{
 const x=boot({owner:true});x.dispatch('DOMContentLoaded');await new Promise(r=>setImmediate(r));
 assert.equal(x.nodes.ownerAnalyticsButton.hidden,false);
 assert.match(x.nodes.ownerAnalyticsButton.innerHTML,/<span[^>]*>📊<\/span><span>Статистика<\/span>/);
 assert.equal(x.nodes.ownerAnalyticsButton['aria-label'],'Статистика');
 x.dispatch('esprofe:lessonOpened',{level:'B1',id:'b1-01'});
 assert.equal(x.calls.length,2);assert.equal(x.calls[1].p_level,'B1');assert.equal(x.calls[1].p_lesson,'b1-01');
});
test('Madrid day boundaries handle daylight-saving changes',()=>{
 const x=boot();
 assert.equal(x.window.__testMadridStart(1,new Date('2026-03-29T12:00:00Z')).toISOString(),'2026-03-28T23:00:00.000Z');
 assert.equal(x.window.__testMadridStart(1,new Date('2026-10-25T12:00:00Z')).toISOString(),'2026-10-24T22:00:00.000Z');
 assert.equal(x.window.__testMadridStart(7,new Date('2026-04-02T12:00:00Z')).toISOString(),'2026-03-26T23:00:00.000Z');
});


test('owner navigation is hidden after logout and reappears after a fresh server check',async()=>{
 const x=boot({owner:true});x.dispatch('DOMContentLoaded');await new Promise(r=>setImmediate(r));
 const button=x.nodes.ownerAnalyticsButton;
 x.window.EsProfeStudentAccount.user=null;x.dispatch('esprofe:accountChanged');
 assert.equal(button.hidden,true);
 x.window.EsProfeStudentAccount.user={id:'s'};x.dispatch('esprofe:accountChanged');await new Promise(r=>setImmediate(r));
 assert.equal(button.hidden,false);
});
test('mobile CSS restores actual text, gives the controls space and explicitly hides unauthorized entry',()=>{
 const css=fs.readFileSync('css/owner-analytics.css','utf8');
 assert.match(css,/@media\(max-width:850px\)/);
 assert.match(css,/#ownerAnalyticsButton span:last-child[^{}]*\{display:inline;font-size:12px/);
 assert.match(css,/#ownerAnalyticsButton\[hidden\]\{display:none\}/);
});

test('welcome is localized, offers a free account and keeps equally available consent choices',()=>{
 const expected={ru:['бесплатный аккаунт','отслеживайте свой прогресс','Конечно, разрешить','Пока нет, спасибо'],uk:['безкоштовний акаунт','відстежуйте свій прогрес','Звісно, дозволити','Поки ні, дякую'],en:['free account','track your progress','Of course, allow','Not now, thanks'],es:['cuenta gratuita','sigue tu progreso','Sí, claro','Por ahora no, gracias']};
 const x=boot({consent:null});x.dispatch('DOMContentLoaded');
 const dialog=x.nodes.analyticsConsent;
 assert.equal(dialog.open,true);
 for(const [lang,strings] of Object.entries(expected)){
   x.setLanguage(lang);
   assert.match(dialog.innerHTML,/¡Bienvenido a EsProfe!/);
   for(const s of strings)assert.ok(dialog.innerHTML.includes(s),lang+': '+s);
   assert.equal(dialog.choices.length,2);
 }
 assert.equal(x.calls.length,0);
});
test('both decisions persist; a refusal suppresses tracking and can be changed in settings',()=>{
 const x=boot({consent:null});x.dispatch('DOMContentLoaded');
 const dialog=x.nodes.analyticsConsent;
 dialog.choices.find(b=>b.dataset.consent==='no').onclick();
 assert.equal(dialog.open,false);
 assert.equal(x.local.get('esprofe.analytics.consent.v1'),'no');
 x.dispatch('esprofe:lessonOpened',{level:'A1',id:'articles'});
 assert.equal(x.calls.length,0);
 const revisit=boot({consent:x.local.get('esprofe.analytics.consent.v1')});revisit.dispatch('DOMContentLoaded');
 assert.equal(revisit.nodes.analyticsConsent,undefined);
 revisit.nodes.analyticsSettingsButton.onclick();
 revisit.nodes.analyticsConsent.choices.find(b=>b.dataset.consent==='yes').onclick();
 assert.equal(revisit.local.get('esprofe.analytics.consent.v1'),'yes');
 assert.equal(revisit.calls.length,1);
 const accepted=boot({consent:'yes'});accepted.dispatch('DOMContentLoaded');
 assert.equal(accepted.nodes.analyticsConsent,undefined);
 accepted.nodes.analyticsSettingsButton.onclick();
 accepted.nodes.analyticsConsent.choices.find(b=>b.dataset.consent==='no').onclick();
 accepted.dispatch('esprofe:lessonOpened',{level:'A2',id:'perfecto'});
 assert.equal(accepted.calls.length,1);
});
