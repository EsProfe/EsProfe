'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const handlers = {};
const root = { innerHTML: '', style: {}, querySelectorAll: () => [], querySelector: () => null };
const button = {};
const document = {
  documentElement: { dataset: { learningMode: 'course' } },
  getElementById(id) { return id === 'grammarSection' ? root : id === 'language' ? {value:'ru'} : id === 'a1Examples' ? button : null; },
  querySelector() { return null; },
  addEventListener(name, fn) { (handlers[name] ||= []).push(fn); }
};
let route = '';
const lesson = (level, id) => ({level,id,i18n:{ru:{title:'Test',goal:'',intro:'',rules:[],examplesTitle:'Examples'}},examples:[],questionBank:[]});
const window = { EsProfeA1Catalog:{lesson: async id=>lesson('A1',id)}, EsProfeCourseCatalogs:{A2:{lesson: async id=>lesson('A2',id)}}, openA1Curriculum:()=>{route='A1'}, EsProfeCourseRoutes:{A2:()=>{route='A2'}} };
vm.runInNewContext(fs.readFileSync(fs.existsSync('js/a1-lessons-v2.js') ? 'js/a1-lessons-v2.js' : 'a2-work/js/a1-lessons-v2.js','utf8'), {window,document,console,setTimeout,clearTimeout,Map,Set});
async function test(){
 await window.openA1Lesson('one'); assert.match(root.innerHTML,/A1 · Test/);
 await window.openCourseLesson('A2','two'); assert.match(root.innerHTML,/A2 · Test/);
 const click=handlers.click[0];click({target:{closest:s=>s==='[data-a1-go-route]'?{}:null}});assert.equal(route,'A2');
 await window.openA1Lesson('one');click({target:{closest:s=>s==='[data-a1-go-route]'?{}:null}});assert.equal(route,'A1');
 console.log('A1 and A2 lesson opening and route selection passed');
}
test().catch(e=>{console.error(e);process.exitCode=1});
