'use strict';
// Converts the verified source snapshot to the common catalog contract.
// Publish lessons supported by the shared course engine.
const fs = require('node:fs');
const path = require('node:path');
const input = process.argv[2], output = process.argv[3], explanationFile = process.argv[4];
if (!input || !output || !explanationFile) throw new Error('Usage: node build-a2-lessons.cjs <source-export.json> <output-directory> <explanations.json>');
const explanationPages = JSON.parse(fs.readFileSync(explanationFile, 'utf8'));
const source = JSON.parse(fs.readFileSync(input, 'utf8'));
const languages = ['ru','uk','en','es'];
const cityCoordinates = JSON.parse(fs.readFileSync('data/city-coordinates.json','utf8')).cities;
const stages = {
 ru:['Примеры','Практика','Тренажёр','Контроль','Результат','Повторение'],
 uk:['Приклади','Практика','Тренажер','Контроль','Результат','Повторення'],
 en:['Examples','Practice','Trainer','Assessment','Result','Review'],
 es:['Ejemplos','Práctica','Entrenador','Control','Resultado','Repaso']
};
const moduleTitles = {ru:'Курс A2',uk:'Курс A2',en:'A2 course',es:'Curso A2'};
const catalog = {version:1,level:'A2',modules:{'a2-course':moduleTitles},lessons:{}};
fs.mkdirSync(path.join(output,'lessons'),{recursive:true});
for (const item of source.lessons) {
 const {displayNumber, lesson, additionalQuestions} = item;
 const id = `a2-${String(displayNumber).padStart(2,'0')}`;
 const nextLessonId = displayNumber < 34 ? `a2-${String(displayNumber+1).padStart(2,'0')}` : null;
 const i18n = {}, ruleTags = {...(lesson.ruleTags || {})};
 for (const language of languages) {
   const t = lesson.i18n[language];
   if (!t?.title) throw new Error(`${id}: missing ${language} title`);
   const ruleList = (t.rules || []).map(x => [...x]);
   if (displayNumber === 1) {
     ruleList.push([t.formula, t.intro], [t.formation, t.part], [t.note || t.formula, t.regional]);
   }
   const genericIndex = ruleList.length;
   ruleList.push([t.title, t.intro || t.goal || '']);
   if (ruleTags.topic !== undefined && ruleTags.topic !== genericIndex) throw new Error(`${id}: topic tag collision`);
   ruleTags.topic = genericIndex;
   const [examplesTitle,practiceTitle,trainerTitle,assessmentTitle,resultTitle,reviewTitle] = stages[language];
   i18n[language] = {...t, rules:ruleList, examplesTitle:t.examplesTitle||examplesTitle,practiceTitle:t.practiceTitle||practiceTitle,trainerTitle:t.trainerTitle||trainerTitle,assessmentTitle:t.assessmentTitle||assessmentTitle,resultTitle:t.resultTitle||resultTitle,reviewTitle:t.reviewTitle||reviewTitle};
 }
 const original = [...(lesson.questionBank || lesson.questions || []),...additionalQuestions];
 const questionBank = original.map(q => {
   const prompt = q.prompt || q.q;
   if (!q.id || !prompt || !Array.isArray(q.options)) throw new Error(`${id}: malformed question ${q.id}`);
   const answer = q.answer || (q.type === 'ordering' ? '' : q.options[0]);
   if (!answer) throw new Error(`${id}/${q.id}: missing answer`);
   const result = {...q, prompt, tag:q.tag || 'topic', answer};
   if (q.translations) {
     result.optionsByLang = q.translations;
     const answerIndex = q.options.indexOf(answer);
     if (answerIndex < 0) throw new Error(`${id}/${q.id}: answer not found`);
     result.answers = Object.fromEntries(languages.map(lang => {
       const options = q.translations[lang] || q.translations.ru;
       if (!Array.isArray(options) || !options[answerIndex]) throw new Error(`${id}/${q.id}: missing translation ${lang}`);
       return [lang, options[answerIndex]];
     }));
   }
   return result;
 });
 if (new Set(questionBank.map(q=>q.id)).size !== questionBank.length) throw new Error(`${id}: duplicate question ID`);
 const originalExamples = lesson.examples || (item.listening?.words || []).map(word => ({word}));
 const exampleNotes = lesson.exampleNotes || item.listening?.notes;
 const examples = originalExamples.map((value,index) => ({...value, translations:exampleNotes ? Object.fromEntries(languages.map(lang=>[lang,exampleNotes[lang]?.[index]||''])) : undefined}));
 const illustration = item.illustration?.src ? {src:`a2/${item.illustration.src}`,alt:Object.fromEntries(languages.map(lang=>[lang,item.illustration.alt || item.illustration.city || ''])),caption:Object.fromEntries(languages.map(lang=>[lang,item.illustration.city || '']))} : undefined;
 const pages = explanationPages[displayNumber];
 if (!pages || languages.some(lang => !Array.isArray(pages[lang]) || !pages[lang].length)) throw new Error(`${id}: missing explanation pages`);
 const simplify = value => {
   const text = String(value || '');
   return [12,13,14].includes(item.sourceNumber) ? text.replace(' → ',' ') : text.split(' → ')[0];
 };
 const listening = item.listening || (lesson.examples && lesson.exampleNotes ? {
   words:lesson.examples.slice(0,3).map(example => simplify(example.word)),
   notes:Object.fromEntries(['ru','uk','en'].map(lang => [lang,(lesson.exampleNotes[lang] || []).slice(0,3).map(simplify)]))
 } : null);
 if (!listening || listening.words.length !== 3 || ['ru','uk','en'].some(lang => listening.notes?.[lang]?.length !== 3)) throw new Error(`${id}: missing listening data`);
 const entry = {level:'A2',moduleId:'a2-course',nextLessonId,ruleTags,i18n,examples,questionBank,listening,illustration,explanationPages:pages};
 fs.writeFileSync(path.join(output,'lessons',id+'.json'),JSON.stringify({[id]:entry},null,2)+'\n');
 catalog.lessons[id] = {file:`data/a2/lessons/${id}.json`,status:'ready',icon:'📘',city:item.illustration?.city || '',latitude:cityCoordinates[item.illustration?.city]?.[0],longitude:cityCoordinates[item.illustration?.city]?.[1],image:illustration?.src || '',...Object.fromEntries(languages.map(lang=>[lang,[i18n[lang].title,i18n[lang].goal||'']]))};
}
fs.writeFileSync(path.join(output,'catalog.json'),JSON.stringify(catalog,null,2)+'\n');
console.log(`Built ${Object.keys(catalog.lessons).length} A2 lesson files`);
