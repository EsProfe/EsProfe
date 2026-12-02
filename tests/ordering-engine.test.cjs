'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const file = fs.existsSync('js/a1-lessons-v2.js') ? 'js/a1-lessons-v2.js' : 'a2-work/js/a1-lessons-v2.js';
let code=fs.readFileSync(file,'utf8');
const closing='  window.openA1Lesson = open;';
assert.ok(code.includes(closing));
code=code.replace(closing,'  window.__testOrdering = {orderingState, orderingMarkup, bindOrdering};\n'+closing);
const document={getElementById:id=>id==='language'?{value:'ru'}:null,addEventListener(){},documentElement:{dataset:{}}};
const window={};vm.runInNewContext(code,{document,window,console,setTimeout,clearTimeout,Map,Set});
const {orderingState,orderingMarkup,bindOrdering}=window.__testOrdering;
const q={id:'q1',options:['Hoy','no','trabajo.'],answer:'Hoy no trabajo.'};
const state=orderingState(q);let result=null,redraws=0;
function wire(){let buttons=state.choices.map((_,i)=>({dataset:{orderIndex:String(i)}}));let clear={};const root={querySelectorAll:()=>buttons,querySelector:()=>clear};bindOrdering(root,state,()=>{redraws++},value=>{result=value});return {buttons,clear};}
let ui=wire();ui.buttons[state.choices.indexOf('Hoy')].onclick();assert.equal(redraws,1);assert.match(orderingMarkup(state,null),/Hoy/);
ui=wire();ui.clear.onclick();assert.equal(state.selected.length,0);
for (const word of q.options){ui=wire();ui.buttons[state.choices.indexOf(word)].onclick()}
assert.equal(result,q.answer);
const repeated=orderingState({id:'repeat',options:['no','no','es'],answer:'no no es'});let answers=[];for(let i=0;i<repeated.choices.length;i++){const btns=repeated.choices.map((_,j)=>({dataset:{orderIndex:String(j)}}));bindOrdering({querySelectorAll:()=>btns,querySelector:()=>null},repeated,()=>{},value=>answers.push(value));btns[i].onclick();}assert.equal(answers.length,1);
console.log('Ordering input, clearing, completion and repeated words passed');
