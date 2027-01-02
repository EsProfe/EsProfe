'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const test=require('node:test');
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const lesson=(level,id)=>read(`data/${level}/lessons/${id}.json`)[id];
test('all four course levels identify the indicative and subjunctive tenses in grammar explanations',()=>{
 const a1=read('data/a1-regular-present.json')['present-ar'],a2=lesson('a2','a2-07'),b1=lesson('b1','b1-08'),b2=lesson('b2','b2-04');
 for(const lang of ['ru','uk','es']){
  assert.match(a1.i18n[lang].title,/presente de indicativo/i);
  assert.match(a2.i18n[lang].title,/imperfecto de indicativo/i);
  assert.match(b1.i18n[lang].title,/pluscuamperfecto de indicativo/i);
  assert.match(b2.explanationPages[lang][0],/imperfecto de subjuntivo: Me pidió que viniera/i);
  assert.doesNotMatch(b2.explanationPages[lang][0],/imperfecto: Me pidió que viniera/i);
 }
 assert.match(b2.explanationPages.en[0],/imperfect subjunctive/i);
 assert.match(a2.i18n.en.title,/imperfecto de indicativo/i);
 assert.match(b1.i18n.en.title,/pluscuamperfecto de indicativo/i);
});
test('the B2 concordance distinguishes both imperfect tenses in actual examples',()=>{
 const l=lesson('b2','b2-21');
 for(const lang of ['ru','uk','es']){
  const pages=l.explanationPages[lang].join(' ');
  assert.match(pages,/pretérito imperfecto de indicativo: Dijo que trabajaba/i);
  assert.match(pages,/imperfecto de subjuntivo: Me alegró que estuvieras/i);
 }
});
