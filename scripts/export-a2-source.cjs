'use strict';
// Build-time extraction of the reviewed A2 source; no lesson script runs on the site.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const base = process.argv[2];
const destination = process.argv[3];
if (!base || !destination) throw new Error('Usage: node export-a2-source.cjs <a2-directory> <output-json>');
const ctx = { window: {} };
vm.createContext(ctx);
const execute = file => vm.runInContext(fs.readFileSync(path.join(base, file), 'utf8'), ctx, { filename: file, timeout: 5000 });
for (let n = 2; n <= 34; n++) execute(`lesson${n}-data.js`);
execute('a2-practice-extension.js');
execute('extra-questions.js');
const app = fs.readFileSync(path.join(base, 'app.js'), 'utf8');
const cutoff = app.indexOf('const displayLesson');
if (cutoff < 0) throw new Error('A2 lesson 1 source not found');
vm.runInContext(app.slice(0, cutoff) + '\nglobalThis.lessonOneSource = {copy, firstQuestions};', ctx, { timeout: 5000 });
function inlineArray(prefix) {
  const line = app.split('\n').find(item => item.startsWith(prefix));
  if (!line) throw new Error(`Missing inline source: ${prefix}`);
  return JSON.parse(line.slice(line.indexOf('['), line.lastIndexOf(']') + 1));
}
const listeningStart = app.indexOf('const listeningIntro=');
const listeningEnd = app.indexOf('const listeningLabels=', listeningStart);
if (listeningStart < 0 || listeningEnd < 0) throw new Error('A2 listening sources not found');
vm.runInContext(app.slice(listeningStart, listeningEnd) + '\nglobalThis.listeningSources = listeningIntro;', ctx, { timeout: 5000 });
const artStart = app.indexOf("$('city-name').textContent=");
const artEnd = app.indexOf("$('level-label').textContent=", artStart);
if (artStart < 0 || artEnd < 0) throw new Error('A2 lesson illustration sources not found');
const artSource = app.slice(artStart, artEnd);
function extractArt(number) {
 const artContext = {lessonNumber:number, secondLesson:number===2, extraLesson:number>=3, nodes:{'city-name':{},'lesson-art':{}}};
 artContext.$ = id => artContext.nodes[id];
 vm.runInNewContext(artSource, artContext, { timeout:5000 });
 return {city:artContext.nodes['city-name'].textContent, src:artContext.nodes['lesson-art'].src, alt:artContext.nodes['lesson-art'].alt};
}
const first = ctx.lessonOneSource;
first.firstQuestions.push(...inlineArray('firstQuestions.push(...['));
ctx.window.A2_LESSON_2.questions.push(...inlineArray('if(secondLesson) questions.push(...['));
const lessons = [];
for (let display = 1; display <= 34; display++) {
  const source = display === 24 ? 34 : display > 24 ? display - 1 : display;
  const lesson = source === 1 ? { i18n: first.copy, questions: first.firstQuestions } : ctx.window[`A2_LESSON_${source}`];
  if (!lesson) throw new Error(`Missing lesson ${source}`);
  const extra = ctx.window.A2_EXTRA_QUESTIONS[source] || [];
  lessons.push({ displayNumber: display, sourceNumber: source, lesson, additionalQuestions: extra, listening: ctx.listeningSources[source] || null, illustration: extractArt(source) });
}
const result = { version: 1, level: 'A2', lessons };
fs.mkdirSync(path.dirname(destination), { recursive: true });
fs.writeFileSync(destination, JSON.stringify(result, null, 2) + '\n');
console.log(`Exported ${lessons.length} lessons to ${destination}`);
