import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('B1 question banks have at least 25% reserve for a full 24-question run', async () => {
  const root = new URL('../', import.meta.url);
  const catalog=JSON.parse(await readFile(new URL('data/b1/catalog.json',root),'utf8'));
  for(const [id,entry] of Object.entries(catalog.lessons)) {
    if(entry.status!=='ready')continue;
    const lesson=JSON.parse(await readFile(new URL(entry.file,root),'utf8'))[id];
    const bank=lesson.questionBank;
    assert.ok(bank.length>=30,`${id}: reserve too small`);
    assert.equal(new Set(bank.map(q=>q.id)).size,bank.length,`${id}: duplicate IDs`);
    for(const q of bank) for(const locale of ['ru','uk','en','es']) {
      const opts=q.optionsByLang?.[locale] ?? q.options;
      const answer=q.answers?.[locale] ?? q.answer;
      if (q.type === 'ordering') { assert.deepEqual([...opts].sort(), answer.split(' ').sort(), `${id} ${q.id} ${locale}`); }
      else assert.equal(opts.filter(o=>o===answer).length,1,`${id} ${q.id} ${locale}`);
    }
  }
});
