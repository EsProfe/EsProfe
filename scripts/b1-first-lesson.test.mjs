import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = async path => JSON.parse(await readFile(new URL('../'+path,import.meta.url),'utf8'));
test('B1 pilot has a stable catalogue entry and complete teaching content', async () => {
  const catalog=await read('data/b1/catalog.json');
  const entry=catalog.lessons['b1-01'];
  assert.equal(catalog.level,'B1');
  assert.equal(entry.file,'data/b1/lessons/b1-01.json');
  const lesson=(await read(entry.file))['b1-01'];
  assert.equal(lesson.level,'B1');
  for(const locale of ['ru','uk','en','es']) {
    assert.ok(entry[locale]?.length===2);
    const t=lesson.i18n[locale];
    assert.ok(t.title && t.goal && t.intro && t.rules.length>=4);
    assert.ok(['examplesTitle','practiceTitle','trainerTitle','assessmentTitle','resultTitle','reviewTitle'].every(k=>t[k]));
    assert.ok(lesson.examples.every(e=>e.translations[locale]));
    assert.ok(lesson.questionBank.every(q=>q.prompt[locale]));
  }
  assert.ok(lesson.questionBank.length>=10);
  assert.equal(new Set(lesson.questionBank.map(q=>q.id)).size,lesson.questionBank.length);
  for(const q of lesson.questionBank){ assert.equal(q.options.filter(o=>o===q.answer).length,1); assert.ok(q.tag in lesson.ruleTags); }
  assert.equal(lesson.listening.words.length,3);
  for(const locale of ['ru','uk','en']) assert.equal(lesson.listening.notes[locale].length,3);
  await readFile(new URL('../'+lesson.illustration.src,import.meta.url));
});
