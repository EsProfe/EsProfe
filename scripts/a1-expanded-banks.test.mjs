import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
for(const [id,path] of [['numbers','data/a1-numbers.json'],['date-time','data/a1-date-time.json'],['countries-nationalities','data/a1-countries-nationalities.json']]) test(`${id} has a varied 25-question bank`,()=>{
 const lesson=JSON.parse(fs.readFileSync(path,'utf8'))[id],bank=lesson.questionBank;
 assert.equal(bank.length,25);assert.equal(new Set(bank.map(q=>q.id)).size,25);
 for(const q of bank.filter(q=>q.id.includes('extra-20261212'))){
  assert.ok(lesson.ruleTags[q.tag]!==undefined);assert.equal(new Set(q.options).size,q.options.length);assert.equal(q.options.filter(x=>x===q.answer).length,1);
  for(const lang of ['ru','uk','en','es'])assert.ok(q.prompt[lang]);
 }
});
