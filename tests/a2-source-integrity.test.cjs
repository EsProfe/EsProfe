'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const root = fs.existsSync('a2/lesson2-data.js') ? 'a2' : 'dist/a2';
const context = { window: {} };
vm.createContext(context);
for (let source = 2; source <= 34; source++) {
  const file = `${root}/lesson${source}-data.js`;
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
  const lesson = context.window[`A2_LESSON_${source}`];
  assert.ok(lesson, `Missing lesson source ${source}`);
  for (const language of ['ru', 'uk', 'en', 'es']) {
    assert.ok(lesson.i18n?.[language]?.title, `Missing ${language} title in ${source}`);
  }
}
vm.runInContext(fs.readFileSync(`${root}/a2-practice-extension.js`, 'utf8'), context);
for (let source = 2; source <= 34; source++) {
  const lesson = context.window[`A2_LESSON_${source}`];
  const questions = lesson.questionBank || lesson.questions || [];
  assert.ok(questions.length, `Missing question bank in ${source}`);
  const ids = questions.map(q => q.id);
  assert.ok(ids.every(Boolean), `Missing question ID in ${source}`);
  assert.equal(new Set(ids).size, ids.length, `Duplicate question ID in ${source}`);
}
vm.runInContext(fs.readFileSync(`${root}/extra-questions.js`, 'utf8'), context);
for (const [source, questions] of Object.entries(context.window.A2_EXTRA_QUESTIONS)) {
  const ids = questions.map(q => q.id);
  assert.ok(ids.every(Boolean), `Missing extension ID in ${source}`);
  assert.equal(new Set(ids).size, ids.length, `Duplicate extension ID in ${source}`);
}
const displayToSource = number => number === 24 ? 34 : number > 24 ? number - 1 : number;
const sources = Array.from({ length: 34 }, (_, index) => displayToSource(index + 1));
assert.equal(new Set(sources).size, 34, 'Display mapping must be one-to-one');
assert.deepEqual([...sources].sort((a, b) => a - b), Array.from({ length: 34 }, (_, i) => i + 1));
console.log('A2 lesson sources, translations, scoped IDs and display mapping verified.');
