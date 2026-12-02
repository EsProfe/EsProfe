'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function env(initial){let location={href:initial},listeners={},opened=[],homes=0;let history={pushState(_s,_t,u){location.href=String(u)}};let doc={readyState:'complete',addEventListener(n,f){(listeners[n]??=[]).push(f)}};let w={location,history,addEventListener(n,f){(listeners[n]??=[]).push(f)},EsProfePlatform:{openSharedLesson:(level,id)=>opened.push([level,id]),openHome:()=>homes++}};vm.runInNewContext(fs.readFileSync('js/lesson-links.js','utf8'),{window:w,document:doc,URL});return {location,opened,emit:(n,detail)=>{for(const f of listeners[n]||[])f({detail})},homes:()=>homes}}
let e=env('https://esprofe.es/');e.emit('esprofe:lessonOpened',{level:'A1',id:'tambien-tampoco-nunca'});assert.equal(e.location.href,'https://esprofe.es/?level=A1&lesson=tambien-tampoco-nunca');
e=env('https://esprofe.es/?level=A1&lesson=tambien-tampoco-nunca');assert.deepEqual(e.opened,[['A1','tambien-tampoco-nunca']]);
e=env('https://esprofe.es/?level=A2&lesson=a2-17');assert.deepEqual(e.opened,[['A2','a2-17']]);e.location.href='https://esprofe.es/';e.emit('popstate');assert.equal(e.homes(),1);
e=env('https://esprofe.es/?level=A1&lesson=../secret');assert.equal(e.opened.length,0);
console.log('Shareable A1 and A2 lesson URLs, history and validation passed');
