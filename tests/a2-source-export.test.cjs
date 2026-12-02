'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const base = fs.existsSync('a2/lesson2-data.js') ? 'a2' : 'site22/dist/a2';
const exporter = fs.existsSync('scripts/export-a2-source.cjs') ? 'scripts/export-a2-source.cjs' : 'a2-work/scripts/export-a2-source.cjs';
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'a2-export-'));
try {
 const out = path.join(dir,'source.json');
 execFileSync(process.execPath,[exporter,base,out]);
 const data = JSON.parse(fs.readFileSync(out,'utf8'));
 assert.equal(data.lessons.length,34);
 assert.equal(new Set(data.lessons.map(x=>x.sourceNumber)).size,34);
 assert.equal(data.lessons[23].sourceNumber,34);
 assert.match(data.lessons[23].lesson.i18n.ru.title,/mío/i);
 assert.match(data.lessons[8].lesson.i18n.uk.intro,/інфінітив/);
 for (const {displayNumber, lesson, additionalQuestions} of data.lessons) {
   const bank = lesson.questionBank || lesson.questions || [];
   assert.ok(bank.length > 0, `lesson ${displayNumber} is empty`);
   for (const language of ['ru','uk','en','es']) assert.ok(lesson.i18n[language].title, `missing ${language} title in ${displayNumber}`);
   const all = [...bank,...additionalQuestions];
   assert.ok(all.every(q=>q.id), `missing question id in ${displayNumber}`);
   const ids=all.map(q=>q.id);assert.equal(new Set(ids).size,ids.length,`duplicate question ID in ${displayNumber}`);
 }
 console.log('34 source lessons exported with languages, question IDs and original numbering.');
} finally { fs.rmSync(dir,{recursive:true,force:true}); }
