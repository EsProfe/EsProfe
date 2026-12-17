"use strict";

const ESPROFE_PROGRESS_KEY = "esprofe_progress_v1";
const ESPROFE_LESSON_PASS_PERCENT = 80;
const A1_LESSON_ORDER = [];

let catalogLessonNames = {};

function progressStorageKey() {
  const accountId = window.EsProfeStudentAccount?.user?.id;
  return accountId ? `${ESPROFE_PROGRESS_KEY}:${accountId}` : ESPROFE_PROGRESS_KEY;
}

function setA1LessonCatalog(catalog) {
  const ready = Object.entries(catalog?.lessons || {}).filter(([,meta]) => meta.status === "ready");
  if (!ready.length) return;
  A1_LESSON_ORDER.splice(0, A1_LESSON_ORDER.length, ...ready.map(([id]) => id));
  catalogLessonNames = Object.fromEntries(ready);
  if (document.readyState !== "loading") renderProgress();
}

function localizedLessonName(id, code) {
  return catalogLessonNames[id]?.[code]?.[0]
    || catalogLessonNames[id]?.ru?.[0]
    || id;
}

const progressLabels = {
  ru: { title:"Мой прогресс", course:"Прогресс A1", passed:"Пройдено уроков", weak:"Слабые места", review:"Повторить", noWeak:"Слабых мест нет", recommendation:"Рекомендация", continue:"Продолжить обучение", reviewNow:"Повторить сейчас", lesson:"Урок", journey:"Мой маршрут по Испании", journeyHint:"Каждая остановка — один урок A1", currentStop:"Сейчас", completedStop:"Пройдено", reviewStop:"Нужно повторить", openStop:"Следующий урок", lockedStop:"Откроется позже" },
  uk: { title:"Мій прогрес", course:"Прогрес A1", passed:"Пройдено уроків", weak:"Слабкі місця", review:"Повторити", noWeak:"Слабких місць немає", recommendation:"Рекомендація", continue:"Продовжити навчання", reviewNow:"Повторити зараз", lesson:"Урок", journey:"Мій маршрут Іспанією", journeyHint:"Кожна зупинка — один урок A1", currentStop:"Зараз", completedStop:"Пройдено", reviewStop:"Потрібно повторити", openStop:"Наступний урок", lockedStop:"Відкриється пізніше" },
  en: { title:"My progress", course:"A1 progress", passed:"Lessons completed", weak:"Weak spots", review:"Review", noWeak:"No weak spots", recommendation:"Recommendation", continue:"Continue learning", reviewNow:"Review now", lesson:"Lesson", journey:"My route across Spain", journeyHint:"Each stop is one A1 lesson", currentStop:"Now", completedStop:"Completed", reviewStop:"Review needed", openStop:"Next lesson", lockedStop:"Opens later" },
  es: { title:"Mi progreso", course:"Progreso A1", passed:"Lecciones superadas", weak:"Puntos débiles", review:"Repasar", noWeak:"No hay puntos débiles", recommendation:"Recomendación", continue:"Continuar aprendiendo", reviewNow:"Repasar ahora", lesson:"Lección", journey:"Mi ruta por España", journeyHint:"Cada parada es una lección de A1", currentStop:"Ahora", completedStop:"Completado", reviewStop:"Necesita repaso", openStop:"Siguiente lección", lockedStop:"Se abrirá más adelante" }
};

const A1_ROUTE_CITIES = ["A Coruña","Santiago","Vigo","Lugo","Ourense","Oviedo","Gijón","Santander","Bilbao","San Sebastián","Vitoria","Pamplona","Logroño","León","Burgos","Valladolid","Zamora","Salamanca","Segovia","Ávila","Madrid","Toledo","Guadalajara","Cuenca","Soria","Zaragoza","Huesca","Teruel","Lleida","Girona","Barcelona","Tarragona","Castellón","Valencia","Alicante","Murcia","Albacete","Ciudad Real","Córdoba","Jaén","Granada","Almería","Málaga","Cádiz","Sevilla","Huelva","Badajoz","Cáceres","Mérida","Plasencia","Alcalá de Henares","Getafe","Aranjuez","Alcázar de San Juan","Requena","Xàtiva","Gandia","Dénia","Elche","Cartagena","Lorca","Vera","Motril","Ronda","Jerez","Sanlúcar de Barrameda","Écija","Antequera","Úbeda","Baeza","Linares","Adra","Águilas","Torrevieja","Benidorm","Altea","Sagunto","Peñíscola","Tortosa","Reus","Sitges"];
const A1_ROUTE_POINTS = [[92,87],[112,102],[117,126],[126,87],[132,119],[174,75],[183,72],[218,79],[256,86],[279,87],[255,103],[291,110],[263,120],[198,120],[228,126],[203,145],[178,151],[181,170],[220,164],[206,180],[239,194],[227,215],[257,190],[279,213],[261,145],[299,151],[315,133],[310,190],[354,157],[403,134],[384,164],[366,181],[378,203],[369,224],[363,251],[344,269],[300,245],[251,245],[235,277],[266,276],[290,299],[329,303],[267,321],[201,332],[213,304],[188,309],[163,244],[172,218],[161,232],[180,196],[246,188],[236,202],[243,215],[266,242],[327,224],[345,237],[356,232],[371,241],[362,262],[350,278],[326,280],[337,290],[300,313],[255,313],[215,326],[210,321],[231,294],[253,303],[273,266],[276,270],[268,275],[322,309],[341,285],[363,271],[369,252],[373,246],[373,215],[377,194],[363,176],[373,178],[381,171]];

const A1_ROUTE_LANDMARKS=[
  {index:1,city:"Santiago",x:74,y:148,icon:"✦"},
  {index:5,city:"Oviedo",x:166,y:91,icon:"✦"},
  {index:8,city:"Bilbao",x:263,y:112,icon:"✦"},
  {index:20,city:"Madrid",x:354,y:151,icon:"✦"},
  {index:33,city:"Valencia",x:466,y:128,icon:"✦"},
  {index:40,city:"Granada",x:560,y:178,icon:"✦"},
  {index:44,city:"Sevilla",x:649,y:138,icon:"✦"}
];
const weakNames = {
  "alphabet-pronunciation": {
    vowels:{ru:"Гласные",uk:"Голосні",en:"Vowels",es:"Vocales"},
    h:{ru:"Немая h",uk:"Німа h",en:"Silent h",es:"H muda"},
    "ñ":{ru:"Звук ñ",uk:"Звук ñ",en:"The ñ sound",es:"El sonido ñ"},
    "j-g":{ru:"Произношение j / g",uk:"Вимова j / g",en:"Pronunciation of j / g",es:"Pronunciación de j / g"},
    "c-z":{ru:"Произношение c / z",uk:"Вимова c / z",en:"Pronunciation of c / z",es:"Pronunciación de c / z"},
    "r-rr":{ru:"Произношение r / rr",uk:"Вимова r / rr",en:"Pronunciation of r / rr",es:"Pronunciación de r / rr"},
    stress:{ru:"Ударение",uk:"Наголос",en:"Stress",es:"Acentuación"}
  },
  "greetings-farewells": {
    greeting:{ru:"Приветствия",uk:"Привітання",en:"Greetings",es:"Saludos"},
    daypart:{ru:"Приветствия по времени суток",uk:"Привітання за часом доби",en:"Greetings by time of day",es:"Saludos según la hora"},
    "how-are-you":{ru:"¿Qué tal? / ¿Cómo estás?",uk:"¿Qué tal? / ¿Cómo estás?",en:"¿Qué tal? / ¿Cómo estás?",es:"¿Qué tal? / ¿Cómo estás?"},
    farewell:{ru:"Прощания",uk:"Прощання",en:"Farewells",es:"Despedidas"},
    register:{ru:"tú / usted",uk:"tú / usted",en:"tú / usted",es:"tú / usted"}
  },
  "introductions-personal-data": {
    name:{ru:"Имя: Me llamo / Soy",uk:"Ім'я: Me llamo / Soy",en:"Name: Me llamo / Soy",es:"Nombre: Me llamo / Soy"},
    origin:{ru:"Происхождение: Soy de",uk:"Походження: Soy de",en:"Origin: Soy de",es:"Origen: Soy de"},
    residence:{ru:"Место жительства: Vivo en",uk:"Місце проживання: Vivo en",en:"Residence: Vivo en",es:"Residencia: Vivo en"},
    language:{ru:"Языки: Hablo",uk:"Мови: Hablo",en:"Languages: Hablo",es:"Idiomas: Hablo"},
    register:{ru:"tú / usted",uk:"tú / usted",en:"tú / usted",es:"tú / usted"}
  }
};

function normalizeProgress(data) {
  data = data || {};
  data.updatedAt = typeof data.updatedAt === "string" ? data.updatedAt : null;
  data.correct = Number(data.correct) || 0;
  data.mistakes = Number(data.mistakes) || 0;
  data.weak = data.weak || {};
  data.tests = Array.isArray(data.tests) ? data.tests : [];
  data.grammar = data.grammar || {};
  data.lessons = data.lessons || {};
  data.reviewQueue = data.reviewQueue || {};
  data.personalWords = Array.isArray(data.personalWords) ? data.personalWords : [];
  data.spacedReview = data.spacedReview && typeof data.spacedReview === "object" && !Array.isArray(data.spacedReview) ? data.spacedReview : {};

  Object.entries(data.lessons).forEach(([level, lessons]) => {
    Object.entries(lessons || {}).forEach(([lessonId, lesson]) => {
      Object.entries(lesson.weakSpots || {}).forEach(([tag, count]) => {
        if (Number(count) <= 0) return;
        const key = `${level}:${lessonId}:${tag}`;
        if (!data.reviewQueue[key]) data.reviewQueue[key] = { key, level, lessonId, tag, mistakes:Number(count), active:true };
      });
    });
  });
  return data;
}

function getProgressData() {
  try { return normalizeProgress(JSON.parse(localStorage.getItem(progressStorageKey()))); }
  catch (_) { return normalizeProgress({}); }
}

function saveProgressData(data) {
  const normalized = normalizeProgress(data);
  normalized.updatedAt = new Date().toISOString();
  localStorage.setItem(progressStorageKey(), JSON.stringify(normalized));
  document.dispatchEvent(new CustomEvent("esprofe:progressChanged"));
}

function replaceProgressData(data) {
  localStorage.setItem(progressStorageKey(), JSON.stringify(normalizeProgress(data)));
  document.dispatchEvent(new CustomEvent("esprofe:progressChanged"));
  renderProgress();
}

function getLegacyProgressData() {
  try { return normalizeProgress(JSON.parse(localStorage.getItem(ESPROFE_PROGRESS_KEY))); }
  catch (_) { return normalizeProgress({}); }
}

function progressRecordAnswer(verb, person, isCorrect) {
  const data = getProgressData();
  const key = `${verb.id ?? verb.infinitive}:${person}`;
  if (isCorrect) {
    data.correct++;
    if (data.weak[key]) {
      data.weak[key].mistakes = Math.max(0, (data.weak[key].mistakes || 1) - 1);
      if (!data.weak[key].mistakes) delete data.weak[key];
    }
  } else {
    data.mistakes++;
    if (!data.weak[key]) data.weak[key] = { verb:verb.infinitive, person, mistakes:0 };
    data.weak[key].mistakes++;
  }
  saveProgressData(data);
  renderProgress();
}

function progressRecordTest(percent) {
  const data = getProgressData();
  data.tests.push({ percent:Number(percent)||0, date:new Date().toISOString() });
  if (data.tests.length > 20) data.tests.shift();
  saveProgressData(data);
  renderProgress();
}

function progressRecordGrammar(id, percent, personResults) {
  const data = getProgressData();
  data.grammar[id] = { percent:Number(percent)||0, date:new Date().toISOString(), persons:personResults || [] };
  saveProgressData(data);
  renderProgress();
}

function hasActiveLessonWeakSpots(level, lessonId, data=getProgressData()) {
  return Object.values(data.reviewQueue || {}).some(item => item.active !== false && item.level === level && item.lessonId === lessonId && Number(item.mistakes) > 0);
}

function isLessonPassed(level, id, data=getProgressData()) {
  return Number(data.lessons?.[level]?.[id]?.percent || 0) >= ESPROFE_LESSON_PASS_PERCENT;
}

function isLessonCleared(level, id, data=getProgressData()) {
  return isLessonPassed(level, id, data) && !hasActiveLessonWeakSpots(level, id, data);
}

function progressRecordLesson(level, id, result) {
  const data = getProgressData();
  data.lessons[level] = data.lessons[level] || {};
  const percent = Number(result.percent) || 0;
  const weakSpots = result.weakSpots || {};

  const prefix = `${level}:${id}:`;
  Object.keys(data.reviewQueue).filter(k => k.startsWith(prefix)).forEach(k => delete data.reviewQueue[k]);
  Object.entries(weakSpots).forEach(([tag,count]) => {
    if (Number(count) <= 0) return;
    const key = `${level}:${id}:${tag}`;
    data.reviewQueue[key] = { key, level, lessonId:id, tag, mistakes:Number(count), active:true };
    data.spacedReview[key] = { key, level, lessonId:id, tag, repetitions:0, dueAt:new Date(Date.now()+86400000).toISOString() };
  });

  for(const tag of Array.isArray(result.reviewTags) ? result.reviewTags : []) {
    if(typeof tag!=="string" || !tag || tag.length>120)continue;
    const key=`${level}:${id}:${tag}`;
    data.spacedReview[key]={key,level,lessonId:id,tag,repetitions:0,dueAt:new Date(Date.now()+86400000).toISOString()};
  }
  const passed = percent >= ESPROFE_LESSON_PASS_PERCENT;
  const cleared = passed && !hasActiveLessonWeakSpots(level, id, data);
  const previous = data.lessons[level][id];
  const attempts = Array.isArray(previous?.attempts) ? [...previous.attempts] : previous ? [{ ...previous }] : [];
  const attempt = { ...result, weakSpots:{ ...weakSpots }, percent, date:new Date().toISOString() };
  attempts.push(attempt);
  data.lessons[level][id] = { ...previous, ...attempt, id, level, passed, cleared, attempts };

  saveProgressData(data);
  if (cleared && window.markStudentLessonComplete) window.markStudentLessonComplete(id, result.nextLessonId);
  renderProgress();
}

function progressResolveWeakSpot(level, lessonId, tag) {
  const data = getProgressData();
  const key = `${level}:${lessonId}:${tag}`, previousReview = data.reviewQueue[key], scheduled = data.spacedReview[key];
  if (previousReview || scheduled) {
    const n = Math.min(4, Math.max(0,Number(scheduled?.repetitions)||0)+1);
    const days = [0,1,3,7,14][n];
    data.spacedReview[key] = { key, level, lessonId, tag, repetitions:n, dueAt:new Date(Date.now()+days*86400000).toISOString() };
  }
  delete data.reviewQueue[key];
  if (data.lessons?.[level]?.[lessonId]?.weakSpots) delete data.lessons[level][lessonId].weakSpots[tag];
  const lesson = data.lessons?.[level]?.[lessonId];
  if (lesson) lesson.cleared = Number(lesson.percent || 0) >= ESPROFE_LESSON_PASS_PERCENT && !hasActiveLessonWeakSpots(level, lessonId, data);
  saveProgressData(data);
  if (lesson?.cleared && window.markStudentLessonComplete) window.markStudentLessonComplete(lessonId, lesson.nextLessonId);
  renderProgress();
}

function isLessonUnlocked(level, id, data=getProgressData()) {
  if (level !== "A1") return true;
  const i = A1_LESSON_ORDER.indexOf(id);
  if (i < 0) return false;
  if (i === 0) return true;
  return isLessonCleared(level, A1_LESSON_ORDER[i-1], data);
}

function getNextLearningStep(data=getProgressData()) {
  const activeReview = Object.values(data.reviewQueue || {})
    .filter(item => item.active !== false && item.level === "A1" && Number(item.mistakes) > 0)
    .sort((a,b) => A1_LESSON_ORDER.indexOf(a.lessonId) - A1_LESSON_ORDER.indexOf(b.lessonId))[0];
  if (activeReview) return { type:"review", topic:"a1", subtopic:activeReview.lessonId, tag:activeReview.tag };

  for (const id of A1_LESSON_ORDER) {
    if (!isLessonUnlocked("A1", id, data)) break;
    if (!isLessonCleared("A1", id, data)) return { type:"study", topic:"a1", subtopic:id };
  }
  return { type:"next", topic:"a1", subtopic:"route" };
}

function journeyStopState(id, index, data, currentId) {
  if (hasActiveLessonWeakSpots("A1", id, data)) return "review";
  if (isLessonCleared("A1", id, data)) return "done";
  if (id === currentId) return "current";
  if (isLessonUnlocked("A1", id, data)) return "open";
  return "locked";
}

function renderA1Journey(data,code,labels,currentId){
  return window.EsProfeJourneyMap?.render(A1_LESSON_ORDER.map(id=>[id,catalogLessonNames[id]]),{level:"A1",mode:"course",lang:code,progress:data}) || "";
}

function escapeProgressText(value) { return String(value ?? "").replace(/[&<>"\']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","\'":"&#39;"}[c])); }

const personalWordLabels = {
  ru:{title:"Мой словарь",empty:"Пока нет сохранённых слов и фраз.",show:"Показать перевод",next:"Следующее",listen:"Слушать",remove:"Удалить",count:"Слова и фразы",translation:"Введите перевод"},
  uk:{title:"Мій словник",empty:"Поки немає збережених слів і фраз.",show:"Показати переклад",next:"Далі",listen:"Слухати",remove:"Видалити",count:"Слова і фрази",translation:"Введіть переклад"},
  en:{title:"My vocabulary",empty:"No saved words or phrases yet.",show:"Show translation",next:"Next",listen:"Listen",remove:"Remove",count:"Words and phrases",translation:"Enter a translation"},
  es:{title:"Mi vocabulario",empty:"Todavía no hay palabras ni frases guardadas.",show:"Mostrar traducción",next:"Siguiente",listen:"Escuchar",remove:"Eliminar",count:"Palabras y frases",translation:"Introduce una traducción"}
};
let personalWordIndex=0, personalWordsOpen=false;
function savePersonalWord(word, translation, language) {
  if(!window.EsProfeStudentAccount?.user || document.documentElement.dataset.learningMode!=="course")return false;
  word=String(word||"").trim(); translation=String(translation||"").trim();
  if(!word||!translation||word.length>250||translation.length>250)return false;
  const data=getProgressData(), existing=data.personalWords.find(x=>x.word===word);
  if(existing){existing.translations ||= {};existing.translations[language]=translation;}
  else data.personalWords.push({word,translations:{[language]:translation},addedAt:new Date().toISOString()});
  saveProgressData(data);return true;
}
function duePersonalWords(data, now=Date.now()) {
  return (data.personalWords || []).filter(w=>!w.reviewDueAt || !Number.isFinite(Date.parse(w.reviewDueAt)) || Date.parse(w.reviewDueAt)<=now);
}
function gradePersonalWord(word, remembered, now=Date.now()) {
  if(!window.EsProfeStudentAccount?.user || document.documentElement.dataset.learningMode!=="course") return false;
  const data=getProgressData(),item=data.personalWords.find(x=>x.word===word);
  if(!item) return false;
  if(remembered) {
    const next=Math.min(5,Math.max(0,Number(item.reviewStreak)||0)+1), intervals=[0,1,3,7,14,30];
    item.reviewStreak=next;item.reviewDueAt=new Date(now+intervals[next]*86400000).toISOString();
    personalWordIndex=0;
  } else {
    item.reviewStreak=0;item.reviewDueAt=null;
    const due=duePersonalWords(data,now);
    personalWordIndex=due.length>1 ? (due.findIndex(x=>x.word===word)+1)%due.length : 0;
  }
  saveProgressData(data);return true;
}
function renderPersonalWords(panel,data,code) {
  const box=panel.querySelector?.("#personalWordBox"), details=panel.querySelector?.("#personalWordDetails");
  if(!box||!details)return;
  const l=personalWordLabels[code]||personalWordLabels.ru,words=duePersonalWords(data);
  const x=({ru:{due:"Осталось повторить",done:"На сегодня карточек нет. Выученные вернутся позже.",again:"Повторить ещё",known:"Помню"},uk:{due:"Залишилось повторити",done:"На сьогодні карток немає. Вивчені повернуться пізніше.",again:"Повторити ще",known:"Пам’ятаю"},en:{due:"Cards to review",done:"No cards due today. Learned cards will return later.",again:"Review again",known:"I remember"},es:{due:"Tarjetas pendientes",done:"No hay tarjetas pendientes. Las aprendidas volverán más tarde.",again:"Repetir",known:"Lo recuerdo"}})[code]||{due:"Cards to review",done:"No cards due today.",again:"Review again",known:"I remember"};
  details.open=personalWordsOpen;details.addEventListener("toggle",()=>{personalWordsOpen=details.open;});
  if(!words.length){box.textContent=data.personalWords.length?x.done:l.empty;return;}
  personalWordIndex=Math.max(0,Math.min(personalWordIndex,words.length-1));
  const item=words[personalWordIndex],tr=item.translations?.[code]||item.translations?.ru||Object.values(item.translations||{})[0]||"";
  box.innerHTML=`<div class="personal-word-card"><small>${x.due}: ${words.length}</small><strong>${escapeProgressText(item.word)}</strong><span class="personal-word-translation" hidden>${escapeProgressText(tr)}</span><div class="personal-word-actions"><button type="button" data-word-show>${l.show}</button><button type="button" data-word-listen>🔊 ${l.listen}</button><button type="button" data-word-again hidden>${x.again}</button><button type="button" data-word-known hidden>${x.known}</button><button type="button" data-word-next>${l.next}</button><button type="button" data-word-remove>${l.remove}</button></div></div>`;
  box.querySelector("[data-word-show]")?.addEventListener("click",()=>{box.querySelector(".personal-word-translation").hidden=false;box.querySelector("[data-word-again]").hidden=false;box.querySelector("[data-word-known]").hidden=false;});
  box.querySelector("[data-word-listen]")?.addEventListener("click",()=>{if(!window.speechSynthesis||typeof SpeechSynthesisUtterance!=="function")return;const u=new SpeechSynthesisUtterance(item.word);u.lang="es-ES";window.speechSynthesis.cancel();window.speechSynthesis.speak(u);});
  box.querySelector("[data-word-known]")?.addEventListener("click",()=>gradePersonalWord(item.word,true));
  box.querySelector("[data-word-again]")?.addEventListener("click",()=>gradePersonalWord(item.word,false));
  box.querySelector("[data-word-next]")?.addEventListener("click",()=>{personalWordIndex=(personalWordIndex+1)%words.length;renderPersonalWords(panel,data,code);});
  box.querySelector("[data-word-remove]")?.addEventListener("click",()=>{const current=getProgressData();current.personalWords=current.personalWords.filter(x=>x.word!==item.word);saveProgressData(current);});
}
window.EsProfePersonalWords={save:savePersonalWord,grade:gradePersonalWord,due:duePersonalWords,labels:personalWordLabels};

function savePersonalResume(snapshot) {
  if(!window.EsProfeStudentAccount?.user || document.documentElement.dataset.learningMode!=="course")return;
  const data=getProgressData();
  data.resume=snapshot && ["explanation","examples","practice","trainer","assessment"].includes(snapshot.stage) ? snapshot : null;
  saveProgressData(data);
}
window.EsProfePersonalResume={save:savePersonalResume};
function renderProgress() {
  const panel = document.getElementById("progressPanel");
  if (!panel) return;
  const code = document.getElementById("language")?.value || "ru";
  const t = progressLabels[code] || progressLabels.ru;
  const data = getProgressData();
  const level = document.documentElement.dataset.personalLevel || "A1";
  const catalog = window.EsProfePersonalCatalogs?.[level];
  const built = level === "A1" ? A1_LESSON_ORDER : Object.entries(catalog?.lessons || {}).filter(([,entry])=>entry.status==="ready").map(([id])=>id);
  const cleared = built.filter(id => isLessonCleared(level, id, data)).length;
  const results = built.map(id => Number(data.lessons?.[level]?.[id]?.percent || 0)).filter(v => v > 0);
  const latest = results.length ? results[results.length - 1] : 0;
  const reviews = Object.values(data.reviewQueue).filter(x => x.active !== false && Number(x.mistakes) > 0);
  const due = Object.values(data.spacedReview).filter(x => x && Date.parse(x.dueAt) <= Date.now() && !data.reviewQueue[x.key]?.active);
  const step = level === "A1" ? getNextLearningStep(data) : { type:"study", topic:level, subtopic:built.find(id=>!isLessonCleared(level,id,data)) || "route" };

  const reviewHtml = reviews.length ? reviews.map(w => {
    const lesson = localizedLessonName(w.lessonId, code);
    const name = weakNames[w.lessonId]?.[w.tag]?.[code] || weakNames[w.lessonId]?.[w.tag]?.ru || w.tag;
    return `<button type="button" class="progress-review-card" data-review-level="${w.level}" data-review-lesson="${w.lessonId}" data-review-tag="${w.tag}"><span><small>${t.lesson}: ${lesson}</small><strong>${name}</strong><em>${w.mistakes}</em></span><b>${t.reviewNow} →</b></button>`;
  }).join("") : `<span class="progress-empty">${t.noWeak}</span>`;

  const spacedTitle = ({ru:"Пора повторить",uk:"Час повторити",en:"Time to review",es:"Es hora de repasar"})[code] || "Time to review";
  const spacedHtml = due.length ? `<details class="personal-word-details"><summary>⏱ ${spacedTitle} · ${due.length}</summary>${due.slice(0,5).map((w,i) => `<button type="button" class="progress-review-card" data-scheduled-index="${i}"><span><small>${escapeProgressText(w.level)} · ${escapeProgressText(localizedLessonName(w.lessonId, code))}</small><strong>${escapeProgressText(weakNames[w.lessonId]?.[w.tag]?.[code] || w.tag)}</strong></span><b>${t.reviewNow} →</b></button>`).join("")}</details>` : "";
  const copy = ({ru:{resume:"Продолжить урок",restart:"Текущий раздел начнётся заново",history:"История занятий"},uk:{resume:"Продовжити урок",restart:"Поточний розділ почнеться знову",history:"Історія занять"},en:{resume:"Continue lesson",restart:"The current section will restart",history:"Lesson history"},es:{resume:"Continuar lección",restart:"La sección actual empezará de nuevo",history:"Historial de lecciones"}})[code] || {resume:"Continue lesson",restart:"The current section will restart",history:"Lesson history"};
  const resume = data.resume && ["A1","A2","B1","B2"].includes(data.resume.level) && typeof data.resume.id==="string" ? data.resume : null;
  const resumeHtml = resume ? `<div class="progress-route"><div><strong>${copy.resume}</strong><br><span>${escapeProgressText(resume.level)} · ${escapeProgressText(localizedLessonName(resume.id,code))}<br><small>${copy.restart}</small></span></div><button type="button" id="personalResume">${copy.resume} →</button></div>` : "";
  const history=Object.entries(data.lessons||{}).flatMap(([level,lessons])=>Object.entries(lessons||{}).flatMap(([id,entry])=>(Array.isArray(entry.attempts)?entry.attempts:[entry]).map(attempt=>({level,id,...attempt})))).filter(x=>x.date).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,5);
  const historyHtml=history.length?`<details class="personal-word-details"><summary>🗓 ${copy.history}</summary>${history.map(x=>`<p>${escapeProgressText(x.level)} · ${escapeProgressText(localizedLessonName(x.id,code))} — ${Number(x.percent)||0}% · ${escapeProgressText(String(x.date).slice(0,10))}</p>`).join("")}</details>`:"";
  const nextName = step.subtopic === "route" ? level : (level === "A1" ? localizedLessonName(step.subtopic,code) : (catalog?.lessons?.[step.subtopic]?.[code] || catalog?.lessons?.[step.subtopic]?.ru || [step.subtopic])[0]);
  const actionLabel = step.type === "review" ? t.reviewNow : t.continue;
  const journey = level === "A1" && built.length ? renderA1Journey(data, code, t, step.subtopic === "route" ? built[built.length - 1] : step.subtopic) : "";
  panel.innerHTML = `<div class="progress-top"><div class="progress-title">📊 ${t.title}</div><strong>${latest}%</strong></div><div class="progress-bar"><span style="width:${latest}%"></span></div><div class="progress-stats"><span>🎓 ${escapeProgressText(level)}: ${latest}%</span><span>✅ ${t.passed}: ${cleared}/${built.length}</span><span>🔴 ${t.weak}: ${reviews.length}</span></div>${journey}${resumeHtml}${spacedHtml}<div class="progress-review-now"><strong>🔁 ${t.review}</strong>${reviewHtml}</div><div class="progress-route"><div><strong>${t.recommendation}</strong><br><span>${nextName}</span></div><button type="button" id="progressNextAction">${actionLabel} →</button></div>${historyHtml}<details id="personalWordDetails" class="personal-word-details"><summary>📚 ${personalWordLabels[code]?.title || personalWordLabels.ru.title} · ${spacedTitle}: ${duePersonalWords(data).length}</summary><div id="personalWordBox"></div></details>`;
  renderPersonalWords(panel,data,code);

  document.getElementById("personalResume")?.addEventListener("click", () => document.dispatchEvent(new CustomEvent("esprofe:resumeLesson", { detail:resume })));
  document.getElementById("progressNextAction")?.addEventListener("click", () => { if(level !== "A1" && step.subtopic !== "route") document.dispatchEvent(new CustomEvent("esprofe:personalCourseContinue",{detail:{level,id:step.subtopic}})); else if(level === "A1") document.dispatchEvent(new CustomEvent("esprofe:progressAction",{detail:step})); });
  panel.querySelectorAll("[data-scheduled-index]").forEach(btn => btn.addEventListener("click", () => { const w=due[Number(btn.dataset.scheduledIndex)]; if(!w)return; const current=getProgressData(); current.reviewQueue[w.key]={key:w.key,level:w.level,lessonId:w.lessonId,tag:w.tag,mistakes:1,active:true}; saveProgressData(current); document.dispatchEvent(new CustomEvent("esprofe:reviewWeakSpot", { detail:{level:w.level,lessonId:w.lessonId,tag:w.tag} })); }));
  panel.querySelectorAll("[data-review-lesson]").forEach(btn => btn.addEventListener("click", () => document.dispatchEvent(new CustomEvent("esprofe:reviewWeakSpot", { detail:{ level:btn.dataset.reviewLevel, lessonId:btn.dataset.reviewLesson, tag:btn.dataset.reviewTag } }))));
  panel.querySelectorAll("[data-journey-lesson]:not(:disabled)").forEach(btn => btn.addEventListener("click", () => document.dispatchEvent(new CustomEvent("esprofe:progressAction", { detail:{ topic:"a1", subtopic:btn.dataset.journeyLesson } }))));
}

window.ESPROFE_LESSON_PASS_PERCENT = ESPROFE_LESSON_PASS_PERCENT;
window.A1_LESSON_ORDER = A1_LESSON_ORDER;
window.setA1LessonCatalog = setA1LessonCatalog;
window.getA1LessonCity = id => catalogLessonNames[id]?.city || "";
window.getA1LessonCityImage = id => catalogLessonNames[id]?.cityImage || "";
window.getProgressData = getProgressData;
window.getLegacyProgressData = getLegacyProgressData;
window.replaceProgressData = replaceProgressData;
window.getNextLearningStep = getNextLearningStep;
window.renderProgress = renderProgress;
window.progressRecordAnswer = progressRecordAnswer;
window.progressRecordTest = progressRecordTest;
window.progressRecordGrammar = progressRecordGrammar;
window.progressRecordLesson = progressRecordLesson;
window.progressResolveWeakSpot = progressResolveWeakSpot;
window.isLessonPassed = isLessonPassed;
window.isLessonCleared = isLessonCleared;
window.isLessonUnlocked = isLessonUnlocked;
window.hasActiveLessonWeakSpots = hasActiveLessonWeakSpots;

document.addEventListener("DOMContentLoaded", renderProgress);
document.addEventListener("esprofe:languageChanged", renderProgress);
document.addEventListener("esprofe:progressChanged", renderProgress);
document.addEventListener("esprofe:accountChanged", renderProgress);

