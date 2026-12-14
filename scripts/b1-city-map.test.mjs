import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const storage = () => {
  const data = new Map();
  return {getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key)};
};
const createProgress = (sessionStorage, localStorage) => {
  const context = {window: {}, document: {addEventListener() {}}, localStorage, sessionStorage};
  vm.runInNewContext(fs.readFileSync('js/session-progress.js', 'utf8'), context);
  return context.window.EsProfeSessionProgress;
};
test('guest cities persist on reload in the same tab, not in a new session', () => {
  const session = storage(), local = storage();
  local.setItem('esprofe_b1_free_cities_v1', JSON.stringify(['b1-old']));
  const first = createProgress(session, local);
  for (const [level, id] of [['A1','definite-articles'],['A2','a2-01'],['B1','b1-01'],['B2','b2-01']]) {
    first.markLessonCleared(level, id);
    assert.equal(first.hasLessonCleared(level, id), true);
  }
  assert.equal(createProgress(session, local).hasLessonCleared('A1', 'definite-articles'), true);
  const next = createProgress(storage(), local);
  for (const [level, id] of [['A1','definite-articles'],['A2','a2-01'],['B1','b1-01'],['B2','b2-01'],['B1','b1-old']]) {
    assert.equal(next.hasLessonCleared(level, id), false);
  }
});
test('completed cities appear in the free map for each level', () => {
  const context = {window:{EsProfeSessionProgress:{hasLessonCleared:(_level,id)=>id==='a'}}};
  vm.runInNewContext(fs.readFileSync('js/course-journey-map.js', 'utf8'), context);
  const entries = [['a',{city:'Elche',latitude:38.27,longitude:-0.71}],['b',{city:'Elche',latitude:38.27,longitude:-0.71}],['c',{city:'Alicante',latitude:38.35,longitude:-0.48}]];
  for(const level of ['A1','A2','B1','B2']) {
    const html=context.window.EsProfeJourneyMap.render(entries,{level,mode:'free'});
    assert.match(html,/b1-completed-city[^>]*data-city="Elche"/);
    assert.doesNotMatch(html,/b1-completed-city[^>]*data-city="Alicante"/);
  }
});
test('personal course city state uses account progress, not the guest session', () => {
  const context = {window:{isLessonCleared:(_level,id,progress)=>progress.includes(id), EsProfeSessionProgress:{hasLessonCleared:()=>true}}};
  vm.runInNewContext(fs.readFileSync('js/course-journey-map.js', 'utf8'), context);
  const entries=[['a',{city:'Elche',latitude:38.27,longitude:-0.71}],['b',{city:'Alicante',latitude:38.35,longitude:-0.48}]];
  const html=context.window.EsProfeJourneyMap.render(entries,{level:'A1',mode:'course',progress:['a']});
  assert.match(html,/b1-completed-city[^>]*data-city="Elche"/);
  assert.doesNotMatch(html,/b1-completed-city[^>]*data-city="Alicante"/);
});
