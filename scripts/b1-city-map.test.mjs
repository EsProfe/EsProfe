import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

test('B1 labels appear after the first completed lesson in a shared city', () => {
  const context = {window: {isLessonCleared: (_level, id, progress) => progress.includes(id)}};
  vm.runInNewContext(fs.readFileSync('js/course-journey-map.js', 'utf8'), context);
  const entries = [['a',{city:'Elche',latitude:38.27,longitude:-0.71}],['b',{city:'Elche',latitude:38.27,longitude:-0.71}],['c',{city:'Alicante',latitude:38.35,longitude:-0.48}]];
  const render = (level, mode, progress) => context.window.EsProfeJourneyMap.render(entries,{level,mode,progress});
  assert.match(render('B1','course',['a']), /b1-completed-city[^>]*data-city="Elche"/);
  assert.match(render('B1','course',['a','b']), /b1-completed-city[^>]*data-city="Elche"/);
  assert.match(render('A2','course',['a','b']), /b1-completed-city/);
  assert.doesNotMatch(render('B1','free',['a','b']), /b1-completed-city/);
});

test('B1 free route displays only completed cities', () => {
  const completed = new Set(['b1-01']);
  const context = {window: {EsProfeSessionProgress: {hasB1Cleared: id => completed.has(id)}}};
  vm.runInNewContext(fs.readFileSync('js/course-journey-map.js', 'utf8'), context);
  const entries = [['b1-01',{city:'Alicante',latitude:38.35,longitude:-0.48}],['b1-02',{city:'Valencia',latitude:39.47,longitude:-0.38}],['b1-03',{city:'Alicante',latitude:38.35,longitude:-0.48}]];
  const html = context.window.EsProfeJourneyMap.render(entries,{level:'B1',mode:'free'});
  assert.match(html,/b1-completed-city[^>]*data-city="Alicante"/);
  assert.doesNotMatch(html,/b1-completed-city[^>]*data-city="Valencia"/);
  assert.doesNotMatch(context.window.EsProfeJourneyMap.render(entries,{level:'A2',mode:'free'}),/b1-completed-city/);
});

test('free B1 city markers persist across tabs and migrate existing session markers', () => {
  const storage = () => { const data = new Map(); return {getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: key => data.delete(key)}; };
  const localStorage = storage(), sessionStorage = storage();
  sessionStorage.setItem('esprofe_b1_free_cities_v1', JSON.stringify(['b1-01']));
  const load = session => {
    const document = {addEventListener() {}};
    const context = {window: {}, document, localStorage, sessionStorage: session};
    vm.runInNewContext(fs.readFileSync('js/session-progress.js', 'utf8'), context);
    return context.window.EsProfeSessionProgress;
  };
  const first = load(sessionStorage);
  first.markB1Cleared('b1-02');
  const second = load(storage());
  assert.equal(second.hasB1Cleared('b1-01'), true);
  assert.equal(second.hasB1Cleared('b1-02'), true);
  assert.equal(second.hasB1Cleared('b1-03'), false);
});


test('A1 and A2 free cities persist independently after completed lessons', () => {
  const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}};
  const localStorage=storage(),sessionStorage=storage(),document={addEventListener(){}};
  const context={window:{},document,localStorage,sessionStorage};
  vm.runInNewContext(fs.readFileSync('js/session-progress.js','utf8'),context);
  const p=context.window.EsProfeSessionProgress;
  p.markCleared('A1','numbers');p.markCleared('A2','a2-01');
  assert.equal(p.hasCleared('A1','numbers'),true);assert.equal(p.hasCleared('A2','numbers'),false);assert.equal(p.hasCleared('A2','a2-01'),true);
  const other={window:{},document,localStorage,sessionStorage:storage()};vm.runInNewContext(fs.readFileSync('js/session-progress.js','utf8'),other);
  assert.equal(other.window.EsProfeSessionProgress.hasCleared('A1','numbers'),true);
  const map={window:{EsProfeSessionProgress:p}};vm.runInNewContext(fs.readFileSync('js/course-journey-map.js','utf8'),map);
  const entries=[['numbers',{city:'Elche',latitude:38.27,longitude:-0.71}],['else',{city:'Valencia',latitude:39.47,longitude:-0.38}]];
  const html=map.window.EsProfeJourneyMap.render(entries,{level:'A1',mode:'free'});assert.match(html,/b1-completed-city[^>]*data-city="Elche"/);assert.doesNotMatch(html,/b1-completed-city[^>]*data-city="Valencia"/);
});
