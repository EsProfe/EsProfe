import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

test('lesson 7 has varied tasks and alternates available types', () => {
  const lesson = JSON.parse(readFileSync('data/b1/lessons/b1-07.json','utf8'))['b1-07'];
  const counts = Object.groupBy(lesson.questionBank, q => q.practiceKind);
  assert.deepEqual(Object.keys(counts).sort(), ['fill','meaning','ordering','translation']);
  const source = readFileSync('js/a1-lessons-v2.js','utf8');
  const fn = source.slice(source.indexOf('  function spreadPracticeKinds('), source.indexOf('  function runStage(', source.indexOf('  function spreadPracticeKinds(')));
  const context = {}; vm.runInNewContext(fn+'\nthis.mix = spreadPracticeKinds;',context);
  const ordered = context.mix(lesson.questionBank);
  for (let i=1;i<20;i++) assert.notEqual(ordered[i].practiceKind, ordered[i-1].practiceKind);
  assert.equal(ordered.length,30);
  assert.ok(lesson.explanationPages.ru[0].includes('fregar los platos'));
});
