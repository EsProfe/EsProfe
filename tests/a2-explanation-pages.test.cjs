'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const file=fs.existsSync('js/a1-lessons-v2.js')?'js/a1-lessons-v2.js':'a2-work/js/a1-lessons-v2.js';
let code=fs.readFileSync(file,'utf8');const marker='  window.openA1Lesson = open;';assert.ok(code.includes(marker));code=code.replace(marker,'  window.__testSanitize = sanitizeExplanationMarkup;\n'+marker);
function element(tag,attrs={},children=[]){return {nodeType:1,tagName:tag.toUpperCase(),attrs:{...attrs},childNodes:children,classList:{contains:name=>(attrs.class||'').split(' ').includes(name)},getAttribute(name){return this.attrs[name]||null},setAttribute(name,value){this.attrs[name]=value},appendChild(child){this.childNodes.push(child)}}}
function text(value){return {nodeType:3,nodeValue:value}}
let source=[element('div',{class:'rule',onclick:'evil()'},[text('ok'),element('script',{},[text('bad')]),element('img',{src:'assets/cafe.webp',onerror:'evil()',alt:'café'}),element('img',{src:'javascript:evil()'}),element('div',{class:'actions'},[text('button')])])];
const nodes={grammarSection:{innerHTML:'',style:{},querySelectorAll:()=>[],querySelector:()=>null},courseExplanation:{childNodes:[],appendChild(v){this.childNodes=[v]}},courseExplanationNext:{},courseExplanationPrev:{},a1Examples:{},a1Start:{}};
const document={documentElement:{dataset:{learningMode:'free'}},getElementById(id){return id==='language'?{value:'ru'}:nodes[id]||null},querySelector:()=>null,addEventListener(){},createDocumentFragment(){return {childNodes:[],appendChild(v){this.childNodes.push(v)}}},createTextNode:text,createElement(tag){if(tag==='template')return {content:{childNodes:source},set innerHTML(v){this._html=v}};return element(tag)}};
const lesson={id:'a2-01',level:'A2',i18n:{ru:{title:'Тема',goal:'',intro:'',rules:[],examplesTitle:'Примеры'}},examples:[],questionBank:[],explanationPages:{ru:['page1','page2']}};
const window={EsProfeCourseCatalogs:{A2:{lesson:async()=>lesson}}};
vm.runInNewContext(code,{document,window,console,setTimeout,clearTimeout,Map,Set});
const fragment=window.__testSanitize('ignored');const div=fragment.childNodes[0];assert.equal(div.attrs.class,'rule');assert.equal(div.attrs.onclick,undefined);assert.equal(div.childNodes.length,2);assert.equal(div.childNodes[1].attrs.src,'a2/assets/cafe.webp');assert.equal(div.childNodes[1].attrs.onerror,undefined);
(async()=>{await window.openCourseLesson('A2','a2-01');assert.match(nodes.grammarSection.innerHTML,/1 \/ 2/);nodes.courseExplanationNext.onclick();assert.match(nodes.grammarSection.innerHTML,/2 \/ 2/);nodes.courseExplanationPrev.onclick();assert.match(nodes.grammarSection.innerHTML,/1 \/ 2/);nodes.courseExplanationNext.onclick();nodes.courseExplanationNext.onclick();assert.match(nodes.grammarSection.innerHTML,/Примеры/);console.log('Explanation pagination and sanitized content passed');})().catch(e=>{console.error(e);process.exitCode=1});
