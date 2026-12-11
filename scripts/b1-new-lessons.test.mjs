import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile, access} from 'node:fs/promises';

const load = async path => JSON.parse(await readFile(path, 'utf8'));
test('new lessons are connected and every exercise has an unambiguous keyed option in each language', async () => {
  const catalog = await load('data/b1/catalog.json');
  for (const id of ['b1-24','b1-25']) {
    assert.equal(catalog.lessons[id].status, 'ready');
    const lesson = (await load(catalog.lessons[id].file))[id];
    assert.equal(lesson.questionBank.length, 30);
    assert.equal(new Set(lesson.questionBank.map(q => q.id)).size, 30);
    for (const lang of ['ru','uk','en','es']) {
      assert.ok(lesson.explanationPages[lang].length >= 3);
      for (const q of lesson.questionBank) {
        assert.ok(q.prompt[lang], `${id} ${q.id} ${lang}: prompt`);
        const answer = q.answers?.[lang] || q.answer;
        if (q.type === 'ordering') assert.equal(q.options.join(' '), answer);
        else {
          const options = q.optionsByLang?.[lang] || q.options;
          assert.equal(options.filter(o => o === answer).length, 1, `${id} ${q.id} ${lang}: answer`);
          assert.equal(new Set(options).size, options.length, `${id} ${q.id} ${lang}: options`);
        }
      }
    }
    assert.ok(lesson.storyAudio.text);
  }
  assert.equal((await load('data/b1/lessons/b1-23.json'))['b1-23'].nextLessonId, 'b1-24');
  assert.equal((await load('data/b1/lessons/b1-24.json'))['b1-24'].nextLessonId, 'b1-25');
  await access('a2/assets/b1-directions-cat.webp');
});
