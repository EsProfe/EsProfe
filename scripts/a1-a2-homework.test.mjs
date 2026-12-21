import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const langs=['ru','uk','en','es'];
const root=new URL('../',import.meta.url);
const read=async p=>JSON.parse(await readFile(new URL(p,root),'utf8'));
const skip=new Set(['alphabet-pronunciation','listening','grammar-check','vocabulary-check','skills-check','final-test']);
function valid(q,id){
 for(const l of langs){
  const prompt=typeof q.prompt==='string'?q.prompt:q.prompt?.[l];
  const options=q.optionsByLang?.[l]??q.options,answer=q.answers?.[l]??q.answer;
  assert.ok(prompt && Array.isArray(options) && options.length>1, id+' '+q.id+' '+l);
  if(q.type==='ordering')assert.deepEqual([...options].sort(),answer.split(' ').sort(),id+' '+q.id);
  else assert.equal(options.filter(o=>o===answer).length,1,id+' '+q.id+' '+l);
 }
}
test('A1 and A2 written homework has ten usable tasks, new content and review',async()=>{
 for(const level of ['A1','A2']){
  const catalog=await read(level==='A1'?'data/a1-catalog.json':'data/a2/catalog.json');
  let count=0,previousIds=new Set();
  for(const [id,meta] of Object.entries(catalog.lessons)){
   if(meta.status!=='ready')continue;
   const lesson=(await read(meta.file))[id],bank=lesson.questionBank;
   if(level==='A1'&&skip.has(id)){assert.ok(!lesson.homeworkBank?.length,id);for(const q of bank)if(!q.audio)previousIds.add(q.id);continue;}
   count++;
   const fresh=lesson.homeworkBank,review=lesson.homeworkReview||[],excluded=new Set(lesson.homeworkExcludedIds||[]);
   const usable=bank.filter(q=>!excluded.has(q.id));
   assert.ok(fresh.length>=5,id);
   assert.ok(fresh.length+review.length+usable.length>=10,id);
   assert.equal(review.length,id==='a2-01'?0:2,id);
   assert.ok(lesson.homeworkVocabulary?.length>=2,id);
   for(const v of lesson.homeworkVocabulary)for(const l of langs)assert.ok(v.word&&v.translations[l],id+' '+l);
   const ids=new Set(bank.map(q=>q.id));
   for(const q of fresh){assert.ok(!ids.has(q.id),id);ids.add(q.id);valid(q,id);}
   for(const q of review){assert.ok(previousIds.has(q.id),id+' review '+q.id);valid(q,id);}
   for(const q of [...usable,...review])assert.ok(!q.audio&&!q.speakOut,id+' audio-dependent homework');
   for(const q of bank)previousIds.add(q.id);
  }
  assert.equal(count,level==='A1'?76:34);
 }
});
test('shared renderer exposes prepared homework and retains B1 support',async()=>{
 const src=await readFile(new URL('js/a1-lessons-v2.js',root),'utf8');
 assert.match(src,/function hasHomework\(\)[\s\S]*?lesson\?\.homeworkBank\?\.length/);
 assert.match(src,/const homeworkShortcut = hasHomework\(\)/);
 assert.match(src,/\$\{hasHomework\(\) \? `<button class="grammar-primary" id="b1Homework"/);
 assert.match(src,/id="numbersNext"[\s\S]*?\$\{homeworkShortcut\}/);
});
