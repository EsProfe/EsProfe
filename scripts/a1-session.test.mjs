import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../js/a1-lessons-v2.js', import.meta.url), 'utf8');
const languages = ['ru', 'uk', 'en', 'es'];
function fixture(vocabulary = false) {
  return {
    id: 'session-test', ruleTags: { forms: 0, vocabulary: 0 },
    i18n: Object.fromEntries(languages.map(l => [l, {
      title: `title-${l}`, goal: '', intro: '', rules: [[`rule-${l}`, `text-${l}`]],
      examplesTitle: `examples-${l}`, practiceTitle: `practice-${l}`,
      trainerTitle: `trainer-${l}`, assessmentTitle: `assessment-${l}`,
      resultTitle: `result-${l}`, reviewTitle: `review-${l}`
    }])),
    examples: [{ word: 'hola' }],
    ...(vocabulary ? { flashcards: Array.from({ length: 15 }, (_, i) =>
      [`word-${i}`, `ru-${i}`, `uk-${i}`, `en-${i}`, `es-${i}`, '🧠']) } : {}),
    questionBank: Array.from({ length: 24 }, (_, i) => ({
      id: `q-${i}`, tag: 'forms',
      prompt: Object.fromEntries(languages.map(l => [l, `prompt-${i}-${l}`])),
      optionsByLang: Object.fromEntries(languages.map(l => [l, [`yes-${l}`, `no-${l}`]])),
      answers: Object.fromEntries(languages.map(l => [l, `yes-${l}`]))
    }))
  };
}

async function environment(vocabulary = false, level = "A1") {
  const listeners = new Map(), timers = new Map(), saved = [], resolved = [], answers = [];
  let nextTimer = 0;
  const language = { value: 'ru' }, nodes = [];
  const root = {
    style: {}, html: '',
    set innerHTML(value) {
      this.html = value; nodes.length = 0;
      for (const match of value.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>|<p\b([^>]*)>([\s\S]*?)<\/p>/g)) {
        const attributes = match[1] ?? match[3], text = match[2] ?? match[4];
        const attrs = Object.fromEntries([...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(x => [x[1], x[2]]));
        nodes.push({ attrs, text, dataset: Object.fromEntries(Object.entries(attrs).filter(([key]) => key.startsWith('data-'))
          .map(([key, val]) => [key.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase()), val])),
          disabled: /\bdisabled\b/.test(attributes), addEventListener(name, fn) { if (name === 'click') this.onclick = fn; } });
      }
    },
    get innerHTML() { return this.html; },
    querySelector: selector => selector === ".a1-route" && root.html.includes('class="a1-route"') ? root : null,
    querySelectorAll(selector) {
      const attribute = /^\[([\w-]+)\]/.exec(selector)?.[1];
      return attribute ? nodes.filter(x => attribute in x.attrs) : [];
    }
  };
  const document = {
    documentElement: { dataset: { learningMode: 'course' } },
    getElementById: id => id === 'language' ? language : id === 'grammarSection' ? root : nodes.find(x => x.attrs.id === id) || null,
    querySelector: selector => selector === '.a1-lesson' && root.html.includes('class="a1-lesson"') ? root : null,
    addEventListener(name, fn) { if (!listeners.has(name)) listeners.set(name, []); listeners.get(name).push(fn); },
    dispatchEvent(event) { for (const fn of listeners.get(event.type) || []) fn(event); }
  };
  const lesson = vocabulary === 'numbers' ? JSON.parse(await readFile(new URL('../data/a1-numbers.json', import.meta.url),'utf8')).numbers : vocabulary === 'alphabet' ? JSON.parse(await readFile(new URL('../data/a1-lessons.json', import.meta.url),'utf8'))['alphabet-pronunciation'] : fixture(vocabulary);
  if (vocabulary === 'numbers') lesson.id = 'numbers';
  if(vocabulary === 'alphabet') lesson.id='alphabet-pronunciation';
  const c = vm.createContext({ document, console,
    setTimeout: (fn, delay) => { const id = ++nextTimer; timers.set(id, { fn, delay }); return id; },
    clearTimeout: id => timers.delete(id),
    EsProfeA1Catalog: { lesson: async () => lesson },
    EsProfeCourseCatalogs: { A2: { lesson: async () => lesson }, B2: { lesson: async () => lesson, entry: async () => ({ city: 'Zamora' }) }, B1: { lesson: async () => lesson, entry: async () => ({ city: 'Vigo' }) } },
    EsProfeLearningProgress: {
      recordLessonResult: (_, __, result) => saved.push(result),
      clearWeakSpot: (_, __, tag) => resolved.push(tag), recordPracticeAnswer: ok => answers.push(ok)
    },
    openA1Curriculum: () => root.innerHTML = '<div class="a1-route">route</div>',
    getProgressData: () => ({ reviewQueue: { test: { level: 'A1', lessonId: lesson.id, tag: 'forms', mistakes: 1 } } })
  });
  c.window = c; vm.runInContext(source, c);
  const dispatch = (type, detail) => document.dispatchEvent({ type, detail });
  if (level === "A1") await c.openA1Lesson(lesson.id);
  else await c.openCourseLesson(level, lesson.id);
  const clickId = id => { const n = document.getElementById(id); assert.ok(n?.onclick, id); n.onclick(); };
  function advance() {
    const manual = document.getElementById('a1FeedbackNext');
    if (manual) {
      assert.equal(timers.size, 0, 'Wrong answers never auto-advance');
      assert.match(root.html, /is-wrong/);
      assert.ok(manual.onclick, 'Explicit correction action is available');
      manual.onclick(); return;
    }
    const entry = [...timers].sort((a, b) => a[1].delay - b[1].delay)[0];
    assert.ok(entry, 'A pending transition exists'); timers.delete(entry[0]); entry[1].fn();
  }
  function change(l) { language.value = l; dispatch('esprofe:languageChanged'); }
  function answer(correct = true) {
    const options = nodes.filter(x => ['data-option-index', 'data-vocab', 'data-weak-index', 'data-final-index'].some(k => k in x.attrs));
    let expected = `yes-${language.value}`;
    if (root.html.includes('data-vocab') || (root.html.includes('data-final-index') && /<h2>(word|ru|uk|en|es)-\d+<\/h2>/.test(root.html))) {
      const prompt = /<h2>([^<]*)<\/h2>/.exec(root.html)[1];
      const index = prompt.split('-').at(-1);
      expected = prompt.startsWith('word-') ? `${language.value}-${index}` : `word-${index}`;
    }
    const button = options.find(x => correct ? x.text === expected : x.text !== expected);
    assert.ok(button && !button.disabled, `Answer ${expected}`); button.onclick();
    return button;
  }
  function route() {
    const target = { closest: selector => selector === '[data-a1-go-route]' ? {} : null };
    document.dispatchEvent({ type: 'click', target });
  }
  return { c, lesson, root, nodes, saved, resolved, timers, answers, clickId, advance, change, answer, route, dispatch };
}

test('language changes keep examples, question and answered state; one answer scores once', async () => {
  const e = await environment(); e.clickId('a1Examples'); e.change('uk');
  assert.match(e.root.html, /examples-uk/); e.clickId('a1Start');
  const number = /prompt-(\d+)-/.exec(e.root.html)[1];
  for (const l of languages) { e.change(l); assert.match(e.root.html, new RegExp(`prompt-${number}-${l}`)); }
  const oldButton = e.answer(); oldButton.onclick();
  e.change('en'); assert.match(e.root.html, /1 \/ 6/);
  assert.ok(e.nodes.filter(x => 'data-option-index' in x.attrs).every(x => x.disabled));
  assert.equal(e.answers.length, 1); e.advance(); assert.match(e.root.html, /2 \/ 6/);
});

test('personal weak spot needs three correct related answers and repeats wrong ones', async () => {
  const e=await environment();e.c.EsProfeStudentAccount={user:{id:'student'}};
  await e.c.openA1Lesson('session-test',{reviewTag:'forms'});
  assert.match(e.root.html,/1 \/ 3/);
  const seen=new Set();
  for(let i=0;i<3;i++){
    seen.add(/prompt-(\d+)-/.exec(e.root.html)[1]);
    if(i===0){e.answer(false);assert.equal(e.resolved.length,0);e.advance();assert.match(e.root.html,/1 \/ 3/);}
    e.answer(true);assert.equal(e.resolved.length,0);e.advance();
  }
  assert.equal(e.resolved.length,1);assert.equal(seen.size,3);
});

test('result survives translation without another saved attempt', async () => {
  const e = await environment(); e.clickId('a1Examples'); e.clickId('a1Start');
  for (let i = 0; i < 24; i++) { if (i === 7) e.change('uk'); e.answer(); e.advance(); }
  assert.equal(e.saved.length, 1); assert.equal(e.saved[0].percent, 100);
  assert.equal(e.saved[0].practice, 6); assert.equal(e.saved[0].trainer, 8);
  for (const l of languages) { e.change(l); assert.match(e.root.html, /a1-score">100%/); }
  assert.equal(e.saved.length, 1);
});

test('leaving a question cancels its delayed transition and does not overwrite the route', async () => {
  const e = await environment(); e.clickId('a1Examples'); e.clickId('a1Start'); e.answer();
  const callbacks = [...e.timers.values()].map(x => x.fn);
  e.route(); callbacks.forEach(fn => fn());
  assert.equal(e.timers.size, 0); assert.match(e.root.html, /a1-route/); assert.equal(e.saved.length, 0);
});

test('all vocabulary cards run in both directions; language preserves the current card and totals', async () => {
  const e = await environment(true); e.clickId('a1Examples'); e.clickId('a1Start');
  assert.match(e.root.html, /1 \/ 30/);
  const seen = new Set();
  for (let i = 0; i < 30; i++) {
    if (i === 5) e.change('uk');
    const prompt = /<h2>([^<]*)<\/h2>/.exec(e.root.html)[1];
    seen.add(`${prompt.startsWith('word-') ? 'forward' : 'reverse'}-${prompt.split('-').at(-1)}`);
    e.answer(); e.advance();
  }
  assert.equal(seen.size, 30);
  for (let i = 0; i < 18; i++) { e.answer(); e.advance(); }
  assert.equal(e.saved[0].practice, 30); assert.match(e.root.html, /30\/30/);
});

test('review retains its question across translations and resolves the tag once', async () => {
  const e = await environment();
  e.dispatch('esprofe:reviewWeakSpot', { level: 'A1', lessonId: e.lesson.id, tag: 'forms' });
  await new Promise(resolve => setImmediate(resolve));
  const number = /prompt-(\d+)-/.exec(e.root.html)[1];
  e.change('uk'); assert.match(e.root.html, new RegExp(`prompt-${number}-uk`));
  const oldButton = e.answer(); oldButton.onclick(); e.change('en');
  assert.deepEqual(e.resolved, []);
  assert.ok(e.nodes.filter(x => 'data-weak-index' in x.attrs).every(x => x.disabled));
  e.advance(); assert.deepEqual(e.resolved, ['forms']); assert.match(e.root.html, /review-en/); assert.equal(e.saved.length, 0);
});

test('a vocabulary mistake returns later, retains its first-attempt score and translates feedback', async () => {
  const e = await environment(true); e.clickId('a1Examples'); e.clickId('a1Start');
  e.answer(false); e.change('uk');
  assert.match(e.root.html, /Повторимо це слово/);
  assert.ok(e.nodes.filter(x => 'data-vocab' in x.attrs).every(x => x.disabled));
  e.advance();
  for (let i = 0; i < 30; i++) { e.answer(); e.advance(); }
  for (let i = 0; i < 18; i++) { e.answer(); e.advance(); }
  assert.match(e.root.html, /Повторення помилок/);
  assert.equal(e.saved.length, 0);
  e.answer();e.advance();
  assert.equal(e.saved.length, 1); assert.equal(e.saved[0].practice, 29);
  assert.equal(e.saved[0].weakSpots.vocabulary, undefined); assert.match(e.root.html, /29\/30/);
  assert.ok(e.saved[0].reviewTags.includes('vocabulary'));
});

for (const level of ['A1', 'A2', 'B1', 'B2']) test(`${level}: every wrong answer returns after other questions and scores the first attempt`, async () => {
  const e = await environment(false, level); e.clickId('a1Examples'); e.clickId('a1Start');
  for (let i=0; i<6; i++) { e.answer(); e.advance(); }
  assert.match(e.root.html, /trainer-ru/);
  const shown = [], wrong = [];
  for (let i=0; i<10; i++) {
    const id = /prompt-(\d+)-ru/.exec(e.root.html)?.[1]; assert.ok(id); shown.push(id);
    if (i<2) { wrong.push(id); e.answer(false); } else e.answer();
    if (i===1) { e.change('uk'); e.change('ru'); }
    e.advance();
  }
  assert.equal(new Set(wrong).size, 2);
  for (const id of wrong) {
    const first = shown.indexOf(id), second = shown.indexOf(id, first+1);
    assert.ok(second >= first+2, `retry ${id} follows at least one other question`);
  }
  assert.equal(shown.length,10); assert.match(e.root.html, /assessment-ru/);
  for (let i=0; i<10; i++) { e.answer(); e.advance(); }
  {
    assert.match(e.root.html, /Повторение ошибок/); assert.equal(e.saved.length, 0);
    const finalIds = [];
    for (let i=0; i<2; i++) { finalIds.push(/prompt-(\d+)-ru/.exec(e.root.html)?.[1]); e.answer(); e.advance(); }
    assert.deepEqual([...finalIds].sort(), [...wrong].sort());
  }
  assert.equal(e.saved.length, 1); assert.equal(e.saved[0].trainer, 6);
  assert.equal(e.saved[0].assessment, 10); assert.equal(e.saved[0].percent,100);
  assert.equal(Object.keys(e.saved[0].weakSpots).length,0);
  assert.ok(e.saved[0].reviewTags.includes('forms'));
});

test('a repeated wrong answer is retried during the stage and again at the end without changing its score', async () => {
  const e=await environment(false,'B1'); e.clickId('a1Examples');e.clickId('a1Start');
  for(let i=0;i<14;i++){e.answer();e.advance();}
  const wrong=/prompt-(\d+)-ru/.exec(e.root.html)[1]; e.answer(false);e.advance();
  let retries=0, shown=1;
  while(!e.root.html.includes('data-final-index') && shown<20){
    const id=/prompt-(\d+)-ru/.exec(e.root.html)?.[1];assert.ok(id);
    if(id===wrong && retries++===0)e.answer(false);else e.answer();
    e.advance();shown++;
  }
  assert.equal(retries,2);assert.equal(shown,12);assert.equal(e.saved.length,0);
  assert.match(e.root.html,new RegExp(`prompt-${wrong}-ru`));
  e.answer(false);e.advance();assert.match(e.root.html,new RegExp(`prompt-${wrong}-ru`));
  e.answer();e.advance();
  assert.equal(e.saved[0].assessment,9);assert.equal(e.saved[0].percent,90);
  assert.equal(Object.keys(e.saved[0].weakSpots).length,0);
});

test('five distinct mistakes sharing a topic are all repeated, not collapsed to one', async () => {
  const e=await environment(false,'B1'); e.clickId('a1Examples');e.clickId('a1Start');
  const failed=new Set(),retried=new Set();let shown=0;
  while(!e.root.html.includes('trainer-ru') && shown<20){
    const id=/prompt-(\d+)-ru/.exec(e.root.html)?.[1];assert.ok(id);
    if(!failed.has(id) && failed.size<5){failed.add(id);e.answer(false);}
    else {if(failed.has(id))retried.add(id);e.answer();}
    e.advance();shown++;
  }
  assert.equal(failed.size,5);assert.deepEqual([...retried].sort(),[...failed].sort());
  assert.equal(shown,11);assert.match(e.root.html,/trainer-ru/);
});

for(const level of ['A1','A2','B1']) test(`${level}: final review preserves every distinct failed question even with the same tag`, async () => {
  const e=await environment(false,level); e.clickId('a1Examples'); e.clickId('a1Start');
  const failed=new Set();let shown=0;
  while(!e.root.html.includes('trainer-ru') && shown<20){
    const id=/prompt-(\d+)-ru/.exec(e.root.html)?.[1];assert.ok(id);
    if(!failed.has(id) && failed.size<5){failed.add(id);e.answer(false);} else e.answer();
    e.advance();shown++;
  }
  for(let i=0;i<18;i++){e.answer();e.advance();}
  assert.match(e.root.html,/Повторение ошибок/); assert.equal(e.saved.length,0);
  const final=new Set();
  for(let i=0;i<5;i++){final.add(/prompt-(\d+)-ru/.exec(e.root.html)?.[1]);e.answer();e.advance();}
  assert.deepEqual([...final].sort(),[...failed].sort());assert.equal(e.saved.length,1);
  for (const id of failed) assert.match(e.root.html, new RegExp(`prompt-${id}-ru`));
  assert.match(e.root.html, /Задания с ошибками/);
  e.clickId('b1ReviewMistakes');
  const optional = new Set();
  for(let i=0;i<5;i++){optional.add(/prompt-(\d+)-ru/.exec(e.root.html)?.[1]);e.answer();e.advance();}
  assert.deepEqual([...optional].sort(), [...failed].sort());
  assert.equal(e.saved.length,1, 'optional review does not save another attempt');
  assert.match(e.root.html, /Задания с ошибками/);
});


test('B1 homework opens at the start and returns to the lesson without saving a result', async () => {
  const e = await environment(false, 'B1');
  e.clickId('b1HomeworkStart');
  assert.match(e.root.html, /Домашняя работа/);
  assert.match(e.root.html, /К уроку/);
  e.clickId('homeworkResult');
  assert.match(e.root.html, /title-ru/);
  assert.equal(e.saved.length, 0);
});


test('alphabet explanation preserves all seven pages and reaches examples', async () => {
 const e=await environment('alphabet','A1');
 for(let page=1;page<=7;page++){assert.match(e.root.html,new RegExp(page+' / 7'));e.clickId('alphabetNext')}
 assert.match(e.root.html,/Примеры|примеры/);
});


test('B1 header gets its city from the catalog without lesson illustration', async () => {
 const e=await environment(false,'B1');assert.match(e.root.html,/Vigo/);
});


test('passed free lessons record the city for the matching level', async () => {
  for (const level of ['A1', 'A2', 'B1']) {
    const e = await environment(false, level), marks = [];
    e.c.document.documentElement.dataset.learningMode = 'free';
    e.c.EsProfeSessionProgress = {markLessonCleared: (l, id) => marks.push([l, id])};
    e.clickId('a1Examples'); e.clickId('a1Start');
    for (let i=0; i<24; i++) { e.answer(); e.advance(); }
    assert.deepEqual(marks, [[level, 'session-test']]);
  }
});


test('personal course saves the current stage and restarts it on resume',async()=>{
  const e=await environment();let snapshot=null;e.c.EsProfeStudentAccount={user:{id:'student'}};
  e.c.EsProfePersonalResume={save:x=>{snapshot=x;}};
  e.clickId('a1Examples');e.clickId('a1Start');e.answer();e.advance();
  assert.equal(snapshot.stage,'practice');assert.equal(snapshot.id,'session-test');
  await e.c.openCourseLesson('A1','session-test',{resume:snapshot});
  assert.ok(e.root.html.includes('1 / 6'));
});




test('opening a personal lesson cannot refresh the old route over it', async () => {
  for (const level of ['A1', 'A2', 'B1']) {
    const e = await environment(false, level);
    let cancelled = 0, saved = 0;
    e.root.innerHTML = '<div class="a1-route">route</div>';
    e.c.EsProfeStudentAccount = { user: { id: 'student' } };
    e.c.EsProfeA1Curriculum = { cancel: () => cancelled++ };
    e.c.EsProfePersonalResume = { save: () => {
      saved++;
      if (e.root.querySelector('.a1-route')) Promise.resolve().then(() => { e.root.innerHTML = '<div class="a1-route">route</div>'; });
    }};
    await e.c.openCourseLesson(level, 'session-test');
    await Promise.resolve();
    assert.match(e.root.html, /title-ru/, level);
    assert.ok(saved && cancelled, level);
  }
});



test('numbers explanation has three navigable pages in both learning modes', async () => {
  for (const mode of ['free', 'course']) {
    const e = await environment('numbers');
    e.c.document.documentElement.dataset.learningMode = mode;
    await e.c.openA1Lesson('numbers');
    assert.match(e.root.html, /1 \/ 3/); assert.match(e.root.html, /0 — cero/); assert.doesNotMatch(e.root.html, /21 — veintiuno/);
    e.clickId('numbersNext'); assert.match(e.root.html, /2 \/ 3/); assert.match(e.root.html, /21 — veintiuno/);
    e.clickId('numbersNext'); assert.match(e.root.html, /3 \/ 3/); assert.match(e.root.html, /100 — cien/);
    e.clickId('numbersPrev'); assert.match(e.root.html, /2 \/ 3/);
    e.clickId('numbersNext'); e.clickId('numbersNext'); assert.match(e.root.html, /Послушай/);
  }
});


test('long example sets paginate without losing dictionary indices', async () => {
  const e = await environment();
  e.lesson.examples.splice(0, e.lesson.examples.length, ...Array.from({length: 12}, (_, i) => ({word: `word-${i}`})));
  e.clickId('a1Examples');
  assert.match(e.root.html, /word-9/);
  assert.doesNotMatch(e.root.html, /word-10/);
  e.clickId('exampleNext');
  assert.match(e.root.html, /word-10/);
  assert.match(e.root.html, /word-11/);
  e.clickId('examplePrev');
  assert.match(e.root.html, /word-0/);
});



test('Spanish prompts use Spanish without changing the English version', async () => {
  const e = await environment(false, 'A2');
  e.lesson.id = 'a2-01';
  e.lesson.questionBank.splice(0, e.lesson.questionBank.length, {id:'a2-src-01-base-022', tag:'forms', type:'translation', prompt:{es:'Traduce: We have eaten at home this week.', en:'Translate: We have eaten at home this week.'}, options:['Esta semana hemos comido en casa.','Esta semana hemos comado en casa.','Esta semana he comido en casa.'], answer:'Esta semana hemos comido en casa.'});
  await e.c.openCourseLesson('A2', 'a2-01');
  e.change('es'); e.clickId('a1Examples'); e.clickId('a1Start');
  assert.match(e.root.html, /esta semana, nosotros \(comer\) en casa/i);
  assert.doesNotMatch(e.root.html, /We have eaten/);
  e.change('en');
  assert.match(e.root.html, /We have eaten at home/);
});


test('examples show the selected language without Russian fallback', async () => {
  const e = await environment();
  e.lesson.examples[0].translations = {ru:'Русский перевод',en:'English meaning'};
  e.change('es'); e.clickId('a1Examples');
  assert.doesNotMatch(e.root.html, /Русский перевод/);
  assert.match(e.root.html, /hola/);
  e.change('uk'); assert.doesNotMatch(e.root.html, /Русский перевод/);
  e.change('ru'); assert.match(e.root.html, /Русский перевод/);
  e.change('es'); e.lesson.examples[0].translations.es = 'Explicación en español';
  e.change('ru'); e.change('es'); assert.match(e.root.html, /Explicación en español/);
});
