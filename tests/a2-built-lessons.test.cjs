'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const os = require('node:os');
const root = fs.existsSync('a2/lesson2-data.js') ? '.' : 'site22/dist';
const exporter = fs.existsSync('scripts/export-a2-source.cjs') ? 'scripts/export-a2-source.cjs' : 'a2-work/scripts/export-a2-source.cjs';
const capture = fs.existsSync('scripts/capture-a2-explanations.cjs') ? 'scripts/capture-a2-explanations.cjs' : 'a2-work/scripts/capture-a2-explanations.cjs';
const builder = fs.existsSync('scripts/build-a2-lessons.cjs') ? 'scripts/build-a2-lessons.cjs' : 'a2-work/scripts/build-a2-lessons.cjs';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'a2-built-'));
try {
 const source = path.join(tmp,'source.json'), pages = path.join(tmp,'pages.json'), out = path.join(tmp,'output');
 execFileSync(process.execPath,[exporter,path.join(root,'a2'),source]);
 execFileSync(process.execPath,[capture,path.join(root,'a2'),pages]);
 execFileSync(process.execPath,[builder,source,out,pages]);
 const raw = JSON.parse(fs.readFileSync(source)); const cat = JSON.parse(fs.readFileSync(path.join(out,'catalog.json')));
 assert.equal(Object.keys(cat.lessons).length,34);
 for (const [i,rawLesson] of raw.lessons.entries()) {
   const id=`a2-${String(i+1).padStart(2,'0')}`; const entry=cat.lessons[id];
   assert.equal(entry.status,'ready');
   assert.ok(entry.city && entry.image, `${id}: city and image in route`);
   const file=JSON.parse(fs.readFileSync(path.join(out,'lessons',id+'.json')))[id];
   const original=[...(rawLesson.lesson.questionBank||rawLesson.lesson.questions||[]),...rawLesson.additionalQuestions];
   assert.ok(file.illustration?.src && fs.existsSync(path.join(root,file.illustration.src)), `${id}: missing city illustration`);
   for(const lang of ['ru','uk','en','es']) assert.ok(file.explanationPages[lang].length,`${id}: missing explanation pages ${lang}`);
   if (i===9) assert.match(file.explanationPages.ru.join(' '),/У некоторых глаголов основа будущего времени/);
   if (i===15) assert.match(file.explanationPages.ru[0],/Личная обязанность/);
   if (i === 23) assert.match(file.illustration.caption.ru,/CUENCA/);
   if (i === 28) assert.match(file.illustration.caption.ru,/SALAMANCA/);
   if (i < 2) { assert.ok(file.examples.length >= 3, `${id}: listening examples`); assert.ok(file.listening?.notes?.ru?.length >= 3, `${id}: translations`); }
   assert.equal(file.questionBank.length,original.length,`${id}: question count`);
   assert.deepEqual(file.questionBank.map(q=>q.id),original.map(q=>q.id),`${id}: question IDs`);
   for(const q of file.questionBank) {
     assert.ok(q.prompt && q.tag && q.answer,`${id}/${q.id}`);
     if(q.type!=='ordering') assert.ok(q.options.includes(q.answer),`${id}/${q.id}: missing answer option`);
     if(q.optionsByLang) for(const lang of ['ru','uk','en','es']) assert.ok(q.optionsByLang[lang].includes(q.answers[lang]),`${id}/${q.id}/${lang}`);
   }
 }
 console.log('34 catalog entries and all source questions validated.');
} finally {fs.rmSync(tmp,{recursive:true,force:true});}
