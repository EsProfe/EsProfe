"use strict";
(function () {
  const PASS = () => Number(window.ESPROFE_LESSON_PASS_PERCENT || 80);
  let lesson = null,
    stage = "",
    stageTrail = [],
    suppressTrail = false,
    practiceScore = 0,
    trainerScore = 0,
    assessmentScore = 0,
    weak = {},
    finalReviewItems = new Map(),
    lessonMistakes = new Map(),
    reviewTags = new Set(),
    usedQuestionIds = new Set(),
    lastOpen = "",
    explanationPageIndex = 0,
    examplePageIndex = 0,
    listeningState = null,
    currentView = null,
    viewEpoch = 0,
    practiceTotal = 6,
    trainerTotal = 8;
  const pendingTimers = new Set();
  function leaveView() {
    viewEpoch++;
    currentView = null;
    for (const timer of pendingTimers) clearTimeout(timer);
    pendingTimers.clear();
    window.speechSynthesis?.cancel?.();
  }
  function schedule(callback, delay) {
    const epoch = viewEpoch;
    const timer = setTimeout(() => {
      pendingTimers.delete(timer);
      if (epoch === viewEpoch) callback();
    }, delay);
    pendingTimers.add(timer);
  }
  const root = () => document.getElementById("grammarSection"),
    lang = () => document.getElementById("language")?.value || "ru",
    esc = (v) =>
      String(v ?? "").replace(
        /[&<>\"]/g,
        (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
      );
  function lessonIllustrationHTML(t) {
    const art = lesson?.illustration;
    if (!art?.src) return "";
    const translation = art.alt?.[lang()] || art.alt?.ru || t?.title || "";
    const caption = art.caption?.[lang()] || art.caption?.ru || "";
    return '<figure class="a1-lesson-illustration"><img src="' + esc(art.src) + '" alt="' + esc(translation) + '" loading="lazy" decoding="async">' + (caption ? '<figcaption>' + esc(caption) + '</figcaption>' : '') + '</figure>';
  }
  const ui = {
    ru: {
      back: "← Маршрут A1",
      previous: "← Назад",
      listen: "🔊 Слушать",
      examples: "Перейти к примерам",
      start: "Начать практику",
      correct: "Правильно",
      wrong: "Неправильно",
      practice: "Практика",
      trainer: "Тренажёр",
      assessment: "Контроль",
      result: "Результат",
      repeat: "Повторить урок",
      reviewErrors: "Разобрать ошибки",
      reviewing: "Повторяем",
      route: "Вернуться к маршруту A1",
      mastered: "Урок пройден",
      almost: "Урок пройден, но ошибки нужно закрыть",
      again: "Нужно закрепить материал перед следующим уроком",
      weak: "Слабые места",
      noWeak: "Активных слабых мест нет",
      fix: "Закрепить это правило",
      fixed: "Слабое место закрыто",
      notFixed: "Пока не закрыто — повтори правило и попробуй ещё раз",
    },
    uk: {
      back: "← Маршрут A1",
      previous: "← Назад",
      listen: "🔊 Слухати",
      examples: "Перейти до прикладів",
      start: "Почати практику",
      correct: "Правильно",
      wrong: "Неправильно",
      practice: "Практика",
      trainer: "Тренажер",
      assessment: "Контроль",
      result: "Результат",
      repeat: "Повторити урок",
      reviewErrors: "Розібрати помилки",
      reviewing: "Повторюємо",
      route: "Повернутися до маршруту A1",
      mastered: "Урок пройдено",
      almost: "Урок пройдено, але помилки треба закрити",
      again: "Потрібно закріпити матеріал перед наступним уроком",
      weak: "Слабкі місця",
      noWeak: "Активних слабких місць немає",
      fix: "Закріпити це правило",
      fixed: "Слабке місце закрито",
      notFixed: "Поки не закрито — повтори правило й спробуй ще раз",
    },
    en: {
      back: "← A1 route",
      previous: "← Back",
      listen: "🔊 Listen",
      examples: "Go to examples",
      start: "Start practice",
      correct: "Correct",
      wrong: "Incorrect",
      practice: "Practice",
      trainer: "Trainer",
      assessment: "Assessment",
      result: "Result",
      repeat: "Repeat lesson",
      reviewErrors: "Review mistakes",
      reviewing: "Reviewing",
      route: "Back to A1 route",
      mastered: "Lesson passed",
      almost: "Lesson passed, but mistakes still need review",
      again: "Review the material before the next lesson",
      weak: "Weak spots",
      noWeak: "No active weak spots",
      fix: "Practise this point",
      fixed: "Weak spot cleared",
      notFixed: "Not cleared yet — review the rule and try again",
    },
    es: {
      back: "← Ruta A1",
      previous: "← Atrás",
      listen: "🔊 Escuchar",
      examples: "Ir a los ejemplos",
      start: "Empezar práctica",
      correct: "Correcto",
      wrong: "Incorrecto",
      practice: "Práctica",
      trainer: "Entrenador",
      assessment: "Evaluación",
      result: "Resultado",
      repeat: "Repetir lección",
      reviewErrors: "Revisar errores",
      reviewing: "Repasamos",
      route: "Volver a la ruta A1",
      mastered: "Lección superada",
      almost: "Lección superada, pero hay errores que corregir",
      again: "Conviene reforzar el contenido antes de la siguiente lección",
      weak: "Puntos débiles",
      noWeak: "No hay puntos débiles activos",
      fix: "Practicar este punto",
      fixed: "Punto débil superado",
      notFixed:
        "Todavía no está superado: repasa la regla e inténtalo de nuevo",
    },
  };
  const STEP_LABELS = {
    ru: [
      "Объяснение",
      "Примеры",
      "Практика",
      "Тренажёр",
      "Контроль",
      "Результат",
      "Повторение",
    ],
    uk: [
      "Пояснення",
      "Приклади",
      "Практика",
      "Тренажер",
      "Контроль",
      "Результат",
      "Повторення",
    ],
    en: [
      "Explanation",
      "Examples",
      "Practice",
      "Trainer",
      "Assessment",
      "Result",
      "Review",
    ],
    es: [
      "Explicación",
      "Ejemplos",
      "Práctica",
      "Entrenador",
      "Evaluación",
      "Resultado",
      "Repaso",
    ],
  };
  const BOOT_UI = {
    ru: {
      changed: "Внутри красного контура: изменение основы или особая форма yo.",
      unchanged: "Nosotros и vosotros сохраняют гласную основы.",
    },
    uk: {
      changed:
        "Усередині червоного контуру: зміна основи або особлива форма yo.",
      unchanged: "Nosotros і vosotros зберігають голосну основи.",
    },
    en: {
      changed: "Inside the red outline: a stem change or a special yo form.",
      unchanged: "Nosotros and vosotros keep the original stem vowel.",
    },
    es: {
      changed:
        "Dentro del contorno rojo: cambio de raíz o forma especial de yo.",
      unchanged: "Nosotros y vosotros mantienen la vocal original de la raíz.",
    },
  };
  const U = () => ui[lang()] || ui.ru;
  function shuffle(a) {
    a = [...a];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  let spanishVoice = null;
  function selectSpanishVoice() {
    if (!window.speechSynthesis) return null;
    const voices = window.speechSynthesis.getVoices();
    const locale = (voice) =>
      String(voice.lang || "").replace("_", "-").toLowerCase();
    const name = (voice) => String(voice.name || "").toLowerCase();
    const isSpanish = (voice) => {
      const language = locale(voice);
      return language === "es" || language.startsWith("es-");
    };
    spanishVoice =
      // Use an installed Spanish male voice when it is available. Microsoft Pablo
      // is the standard Spanish (Spain) male Windows voice; all fallbacks remain Spanish.
      voices.find((v) => isSpanish(v) && /microsoft\s+pablo|\bpablo\b/.test(name(v))) ||
      voices.find((v) => isSpanish(v) && /microsoft\s+raul|\braul\b/.test(name(v))) ||
      // Microsoft Laura is the Spanish (Spain) female Windows voice installed here.
      voices.find((v) => isSpanish(v) && /microsoft\s+laura|\blaura\b/.test(name(v))) ||
      voices.find((v) => locale(v) === "es-es") ||
      voices.find((v) => locale(v).startsWith("es-")) ||
      voices.find((v) => locale(v) === "es") ||
      null;
    return spanishVoice;
  }
  if (window.speechSynthesis) {
    selectSpanishVoice();
    window.speechSynthesis.addEventListener?.(
      "voiceschanged",
      selectSpanishVoice,
    );
  }
  function speak(word, { syllable = false } = {}) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const teachingSyllables = { ca: "cá", co: "có", cu: "cú", que: "qué", qui: "quí", ce: "cé", ci: "cí" };
    // Windows can interpret "sale" as English, including inside a Spanish phrase.
    // The accent is a TTS-only Spanish phonetic cue; text shown to the learner is never changed.
    const rawText = String(word ?? "").trim();
    const spokenSpanish = rawText.replace(
      /(^|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ])sale(?=$|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ])/gi,
      "$1sále",
    ).replace(/\s*\/\s*/g, ". ");
    const text = syllable
      ? teachingSyllables[rawText.toLowerCase()] || rawText
      : spokenSpanish;
    const x = new SpeechSynthesisUtterance(text);
    // Do not inherit the browser/UI language: every lesson utterance is Spanish
    // from Spain, even when the Windows and platform interfaces are Russian.
    x.lang = "es-ES";
    x.rate = 0.78;
    const voice = spanishVoice || selectSpanishVoice();
    if (voice) {
      x.voice = voice;
    }
    else {
      // Never silently use the computer's default English voice for Spanish.
      // A delayed retry covers browsers that load voices only after the first click.
      schedule(() => {
        const delayedVoice = spanishVoice || selectSpanishVoice();
        if (!delayedVoice) return;
        const retry = new SpeechSynthesisUtterance(text);
        retry.rate = 0.78;
        retry.lang = "es-ES";
        retry.voice = delayedVoice;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(retry);
      }, 120);
      return;
    }
    window.speechSynthesis.speak(x);
  }
  function setView() {
    document.querySelector(".trainer")?.style.setProperty("display", "none");
    if (root()) root().style.display = "block";
  }
  const STEPS = [
    "explanation",
    "examples",
    "practice",
    "trainer",
    "assessment",
    "result",
    "review",
  ];
  function remember(next) {
    leaveView();
    if (!suppressTrail && stage && stage !== next) stageTrail.push(stage);
    stage = next;
    saveResume(next);
  }
  function saveResume(next) {
    if(document.documentElement.dataset.learningMode==="course" && window.EsProfeStudentAccount?.user && lesson) {
      const snapshot=["explanation","examples","practice","trainer","assessment"].includes(next)
        ? {level:currentLevel(),id:lesson.id,stage:next,practiceScore,trainerScore,practiceTotal,trainerTotal,weak:{...weak},usedQuestionIds:[...usedQuestionIds],finalReviewItems:[...finalReviewItems],lessonMistakes:[...lessonMistakes],reviewTags:[...reviewTags]}
        : next==="result" ? null : undefined;
      if(snapshot !== undefined)window.EsProfePersonalResume?.save(snapshot);
    }
  }
  // Keep the full set of missed questions independently of in-stage retries.
  // Question IDs deduplicate repeated mistakes, not their grammar tags.
  function rememberMistake(q, value, trackWeak = true) {
    if (finalReviewItems.has(q.id)) return;
    if (trackWeak && typeof q.tag === "string" && q.tag) {
      reviewTags.add(q.tag);
      weak[q.tag] = (weak[q.tag] || 0) + 1;
    }
    const entry = { question: q, wrongAnswer: value, trackWeak };
    finalReviewItems.set(q.id, entry);
    if (!lessonMistakes.has(q.id)) lessonMistakes.set(q.id, entry);
    saveResume(stage);
  }
  function stepper(active) {
    const labels = STEP_LABELS[lang()] || STEP_LABELS.ru,
      current = STEPS.indexOf(active);
    const city = lesson?.routeCity || (currentLevel() === "A1" ? window.getA1LessonCity?.(lesson?.id) : lesson?.illustration?.caption?.[lang()]);
    const cityImage = lesson?.routeCity ? lesson.routeCityImage : (currentLevel() === "A1" ? window.getA1LessonCityImage?.(lesson?.id) : lesson?.illustration?.src);
    if (city && !cityImage) Promise.resolve().then(() => { const r = root(); if (r?.isConnected) window.EsProfeCityImages?.apply(r, lang()); });
    return `<div class="a1-lesson-navigation"><button type="button" class="a1-previous" data-a1-go-back ${stageTrail.length ? "" : "disabled"}>${esc(U().previous)}</button><button type="button" class="a1-route-link" data-a1-go-route>${esc(U().back.replace("A1", currentLevel()))}</button>${city ? `<span class="course-current-city">${cityImage ? `<img class="course-city-thumb" src="${esc(cityImage)}" alt="" decoding="async">` : `<span class="course-city-photo-fallback" data-city-photo="${esc(city)}" data-city-photo-header>📍</span>`}${esc(city)}</span>` : ""}</div><div class="a1-stepper a1-stepper-seven">${STEPS.map((s, i) => `<button type="button" class="${s === active ? "active" : ""}" data-a1-step="${s}" title="${esc(labels[i])}" aria-label="${esc(labels[i])}" ${i > current || s === "result" || s === "review" ? "disabled" : ""}>${esc(labels[i])}</button>`).join("")}</div>`;
  }
  function openStage(next) {
    if (next === "explanation") return renderExplanation();
    if (next === "examples") return renderExamples();
    if (next === "practice") return lesson.flashcards ? runVocabularyDrill() : runStage("practice", 6);
    if (next === "trainer") return runStage("trainer", 8);
    if (next === "assessment") return runStage("assessment", 10);
    if (next === "review") return renderReview();
  }
  function currentLevel() { return lesson?.level || "A1"; }
  function openCurrentRoute() {
    const mode = document.documentElement.dataset.learningMode;
    if (currentLevel() === "A1") return window.openA1Curriculum?.({ mode });
    return window.EsProfeCourseRoutes?.[currentLevel()]?.({ mode });
  }
  function goBack() {
    const previous = stageTrail.pop();
    if (!previous)
      return openCurrentRoute();
    suppressTrail = true;
    openStage(previous);
    suppressTrail = false;
  }
  function markedForm(form, mark) {
    const value = String(form || ""),
      needle = String(mark || "");
    if (!needle) return esc(value);
    const at = value.indexOf(needle);
    return at < 0
      ? esc(value)
      : `${esc(value.slice(0, at))}<span class="stem-highlight">${esc(needle)}</span>${esc(value.slice(at + needle.length))}`;
  }
  function bootDiagramHTML() {
    const d = lesson?.stemDiagram;
    if (!d || !Array.isArray(d.forms) || d.forms.length !== 6) return "";
    const b = BOOT_UI[lang()] || BOOT_UI.ru,
      persons = [
        "yo",
        "nosotros / nosotras",
        "tú",
        "vosotros / vosotras",
        "él / ella / usted",
        "ellos / ellas / ustedes",
      ],
      order = [0, 3, 1, 4, 2, 5];
    return `<section class="a1-boot-section" aria-label="Esquema del zapato"><div class="a1-boot-title"><span>👢</span><div><h3>Esquema del «zapato»: ${esc(d.infinitive)} · ${esc(d.from)} → ${esc(d.to)}</h3><p>${esc(b.changed)}</p></div></div><div class="stem-diagram a1-boot-visual stem-color-diagram"><div class="stem-infinitive"><span>${markedForm(d.infinitive, d.from)}</span><small>infinitivo</small></div><div class="boot-grid"><div class="boot-heading">Singular</div><div class="boot-heading">Plural</div>${order.map((sourceIndex, position) => `<div class="boot-cell ${position === 1 || position === 3 ? "unchanged-cell" : "changed-cell"}"><span class="stem-person">${esc(persons[position])}</span><strong class="stem-form">${markedForm(d.forms[sourceIndex], d.marks?.[sourceIndex])}</strong></div>`).join("")}</div><p class="boot-note"><strong>${esc(b.unchanged)}</strong><br>${esc(d.note?.[lang()] || d.note?.ru || "")}</p></div></section>`;
  }
  function reflexiveVisualHTML() {
    if (!["reflexive-pronouns", "reflexive-present"].includes(lesson?.id))
      return "";
    const text = {
      ru: [
        "Lavar и lavarse: что меняется?",
        "Глагол спрягается по той же модели. Возвратное местоимение согласуется с лицом: yo → me, tú → te, nosotros/as → nos; в 3-м лице — se.",
      ],
      uk: [
        "Lavar і lavarse: що змінюється?",
        "Дієслово відмінюється за тією самою моделлю. Зворотний займенник узгоджується з особою: yo → me, tú → te, nosotros/as → nos; у 3-й особі — se.",
      ],
      en: [
        "Lavar and lavarse: what changes?",
        "The verb follows the same conjugation pattern. The reflexive pronoun matches the person: yo → me, tú → te, nosotros/as → nos; third person uses se.",
      ],
      es: [
        "Lavar y lavarse: ¿qué cambia?",
        "El verbo sigue el mismo modelo de conjugación. El pronombre reflexivo concuerda con la persona: yo → me, tú → te, nosotros/as → nos; en tercera persona, se.",
      ],
    }[lang()] || [
      "Lavar и lavarse: что меняется?",
      "Глагол спрягается по той же модели. Возвратное местоимение согласуется с лицом: yo → me, tú → te, nosotros/as → nos; в 3-м лице — se.",
    ];
    const rows = [
      ["yo", "lavo", "me"],
      ["tú", "lavas", "te"],
      ["él, ella, usted", "lava", "se"],
      ["nosotros/as", "lavamos", "nos"],
      ["vosotros/as", "laváis", "os"],
      ["ellos, ellas, ustedes", "lavan", "se"],
    ];
    return `<section class="a1-reflexive-visual" aria-label="Lavar y lavarse"><div class="a1-reflexive-visual-head"><h3>${esc(text[0])}</h3><p>${esc(text[1])}</p></div><div class="a1-reflexive-table-wrap"><table class="a1-reflexive-table"><thead><tr><th></th><th><em>lavar</em></th><th><em>lavar<span>se</span></em></th></tr></thead><tbody>${rows.map(([person, plain, pronoun]) => `<tr><th scope="row">${esc(person)}</th><td>${esc(plain)}</td><td><b>${esc(pronoun)}</b> ${esc(plain)}</td></tr>`).join("")}</tbody></table></div></section>`;
  }
  function possessiveVisualHTML() {
    if (lesson?.id !== "possessives") return "";
    const text = {
      ru: [
        "¿Su o sus?",
        "Форма зависит от количества предметов, а не от владельцев.",
      ],
      uk: [
        "¿Su o sus?",
        "Форма залежить від кількості предметів, а не від власників.",
      ],
      en: [
        "¿Su o sus?",
        "The form depends on the number of things, not on the number of owners.",
      ],
      es: [
        "¿Su o sus?",
        "La forma depende del número de cosas, no del número de propietarios.",
      ],
    }[lang()] || [
      "¿Su o sus?",
      "Форма зависит от количества предметов, а не от владельцев.",
    ];
    const rows = [
      ["él / ella", "su libro", "sus libros"],
      ["ellos / ellas", "su libro", "sus libros"],
    ];
    return `<section class="a1-possessive-visual" aria-label="${esc(text[0])}"><h3>${esc(text[0])}</h3><p>${esc(text[1])}</p><div class="a1-reflexive-table-wrap"><table class="a1-possessive-table"><thead><tr><th>propietario</th><th>1 cosa</th><th>varias cosas</th></tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell, i) => `<${i ? "td" : 'th scope="row"'}>${esc(cell)}</${i ? "td" : "th"}>`).join("")}</tr>`).join("")}</tbody></table></div></section>`;
  }
  function possessiveFormsHTML() {
    if (lesson?.id !== "possessives") return "";
    const h = {
        ru: ["Лицо", "Единственное число", "Множественное число"],
        uk: ["Особа", "Однина", "Множина"],
        en: ["Person", "Singular", "Plural"],
        es: ["Persona", "Singular", "Plural"],
      }[lang()] || ["Лицо", "Единственное число", "Множественное число"],
      rows = [
        ["yo", "mi", "mis"],
        ["tú", "tu", "tus"],
        ["él / ella / usted", "su", "sus"],
        ["nosotros/as", "nuestro / nuestra", "nuestros / nuestras"],
        ["vosotros/as", "vuestro / vuestra", "vuestros / vuestras"],
        ["ellos / ellas / ustedes", "su", "sus"],
      ];
    return `<section class="a1-possessive-visual"><div class="a1-reflexive-table-wrap"><table class="a1-possessive-table"><thead><tr>${h.map((x) => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((x, i) => `<${i ? "td" : 'th scope="row"'}>${esc(x)}</${i ? "td" : "th"}>`).join("")}</tr>`).join("")}</tbody></table></div></section>`;
  }
  function demonstrativeVisualHTML() {
    if (lesson?.id !== "demonstratives") return "";
    const t = {
        ru: [
          "Расстояние: aquí, ahí, allí",
          "На схеме — близко ко мне, на среднем расстоянии и далеко.",
          "рядом со мной",
          "у собеседника / среднее расстояние",
          "далеко",
        ],
        uk: [
          "Відстань: aquí, ahí, allí",
          "На схемі — близько до мене, на середній відстані й далеко.",
          "біля мене",
          "біля співрозмовника / середня відстань",
          "далеко",
        ],
        en: [
          "Distance: aquí, ahí, allí",
          "The diagram shows near me, at medium distance and far away.",
          "near me",
          "near the listener / medium distance",
          "far away",
        ],
        es: [
          "Distancia: aquí, ahí, allí",
          "El esquema muestra cerca de mí, a distancia media y lejos.",
          "cerca de mí",
          "cerca del oyente / distancia media",
          "lejos",
        ],
      }[lang()] || [
        "Расстояние: aquí, ahí, allí",
        "На схеме — близко ко мне, на среднем расстоянии и далеко.",
        "рядом со мной",
        "у собеседника / среднее расстояние",
        "далеко",
      ],
      cells = [
        ["AQUÍ", t[2], "Este coche", "🚗"],
        ["AHÍ", t[3], "Ese coche", "🚘"],
        ["ALLÍ", t[4], "Aquel coche", "🚙"],
      ];
    return `<section class="a1-image-visual"><h3>${esc(t[0])}</h3><p>${esc(t[1])}</p><div class="a1-distance-visual">${cells.map(([place, meaning, model, icon]) => `<article><strong>${esc(place)}</strong><small>${esc(meaning)}</small><b>${esc(model)}</b><span>${icon}</span></article>`).join("")}</div></section>`;
  }
  function tenerExpressionVisualHTML() {
    if (lesson?.id !== "tener") return "";
    const t = {
      ru: ["TENER: ощущения и возраст", "В испанском с tener говорят о голоде, жажде, сне, жаре, холоде и возрасте.", "быть голодным", "хотеть пить", "хотеть спать", "испытывать жару", "испытывать холод", "быть в возрасте … лет"],
      uk: ["TENER: відчуття й вік", "Іспанською з tener говорять про голод, спрагу, сон, спеку, холод і вік.", "бути голодним", "відчувати спрагу", "хотіти спати", "відчувати спеку", "відчувати холод", "мати … років"],
      en: ["TENER: sensations and age", "Spanish uses tener for hunger, thirst, sleepiness, heat, cold and age.", "be hungry", "be thirsty", "be sleepy", "feel hot", "feel cold", "be … years old"],
      es: ["TENER: sensaciones y edad", "En español usamos tener para hablar de hambre, sed, sueño, calor, frío y edad.", "tener hambre", "tener sed", "tener sueño", "tener calor", "tener frío", "tener … años"],
    }[lang()] || [];
    const cards = [
      ["🍽️", "tener hambre", t[2]],
      ["💧", "tener sed", t[3]],
      ["😴", "tener sueño", t[4]],
      ["☀️", "tener calor", t[5]],
      ["❄️", "tener frío", t[6]],
      ["🎂", "tener … años", t[7]],
    ];
    const moreTitle = { ru: "Другие частые выражения", uk: "Інші часті вирази", en: "Other common expressions", es: "Otras expresiones frecuentes" }[lang()] || "Otras expresiones frecuentes";
    const extra = {
      ru: [["🩹", "tener dolor de + часть тела", "испытывать боль"], ["🤧", "tener gripe", "болеть гриппом"], ["📌", "tener necesidad de + nombre / infinitivo", "нуждаться в чём-либо"], ["🧘", "tener paciencia", "быть терпеливым"], ["😨", "tener miedo de + infinitivo / a + nombre", "бояться"], ["⏱️", "tener prisa", "торопиться"], ["💚", "tener celos de", "ревновать"], ["🤝", "tener confianza en", "доверять"], ["😳", "tener vergüenza de", "стыдиться"], ["✅", "tener razón", "быть правым"], ["⚖️", "tener derecho a", "иметь право на"], ["⚠️", "tener cuidado con", "быть осторожным с"], ["🏆", "tener éxito", "добиться успеха"], ["🙋", "tener la culpa", "быть виноватым"], ["🍀", "tener suerte", "иметь удачу"], ["📝", "tener en cuenta", "принимать во внимание"], ["📍", "tener lugar", "происходить, иметь место"]],
      uk: [["🩹", "tener dolor de + parte del cuerpo", "відчувати біль"], ["🤧", "tener gripe", "хворіти на грип"], ["📌", "tener necesidad de + nombre / infinitivo", "потребувати чогось"], ["🧘", "tener paciencia", "бути терплячим"], ["😨", "tener miedo de + infinitivo / a + nombre", "боятися"], ["⏱️", "tener prisa", "поспішати"], ["💚", "tener celos de", "ревнувати"], ["🤝", "tener confianza en", "довіряти"], ["😳", "tener vergüenza de", "соромитися"], ["✅", "tener razón", "мати рацію"], ["⚖️", "tener derecho a", "мати право на"], ["⚠️", "tener cuidado con", "бути обережним з"], ["🏆", "tener éxito", "досягати успіху"], ["🙋", "tener la culpa", "бути винним"], ["🍀", "tener suerte", "мати удачу"], ["📝", "tener en cuenta", "брати до уваги"], ["📍", "tener lugar", "відбуватися, мати місце"]],
      en: [["🩹", "tener dolor de + body part", "feel pain"], ["🤧", "tener gripe", "have the flu"], ["📌", "tener necesidad de + noun / infinitive", "need something"], ["🧘", "tener paciencia", "be patient"], ["😨", "tener miedo de + infinitive / a + noun", "be afraid of"], ["⏱️", "tener prisa", "be in a hurry"], ["💚", "tener celos de", "be jealous of"], ["🤝", "tener confianza en", "trust"], ["😳", "tener vergüenza de", "be ashamed of"], ["✅", "tener razón", "be right"], ["⚖️", "tener derecho a", "have the right to"], ["⚠️", "tener cuidado con", "be careful with"], ["🏆", "tener éxito", "be successful"], ["🙋", "tener la culpa", "be to blame"], ["🍀", "tener suerte", "be lucky"], ["📝", "tener en cuenta", "take into account"], ["📍", "tener lugar", "take place"]],
      es: [["🩹", "tener dolor de + parte del cuerpo", "sentir dolor"], ["🤧", "tener gripe", "estar enfermo de gripe"], ["📌", "tener necesidad de + nombre / infinitivo", "necesitar algo"], ["🧘", "tener paciencia", "ser paciente"], ["😨", "tener miedo de + infinitivo / a + nombre", "sentir miedo"], ["⏱️", "tener prisa", "ir con prisa"], ["💚", "tener celos de", "estar celoso"], ["🤝", "tener confianza en", "confiar"], ["😳", "tener vergüenza de", "avergonzarse"], ["✅", "tener razón", "estar en lo cierto"], ["⚖️", "tener derecho a", "tener derecho"], ["⚠️", "tener cuidado con", "ir con cuidado"], ["🏆", "tener éxito", "triunfar"], ["🙋", "tener la culpa", "ser culpable"], ["🍀", "tener suerte", "ser afortunado"], ["📝", "tener en cuenta", "considerar"], ["📍", "tener lugar", "suceder"]],
    }[lang()] || [];
    return `<section class="a1-tener-visual" aria-label="${esc(t[0])}"><h3>${esc(t[0])}</h3><p>${esc(t[1])}</p><div class="a1-tener-pictures">${cards.map(([, phrase, meaning], index) => `<figure><div class="a1-tener-picture a1-tener-picture-${index}" role="img" aria-label="${esc(phrase)}"><img src="data/images/tener-expresiones.png" alt="" loading="lazy" decoding="async"></div>${lang() === "es" ? "" : `<figcaption>${esc(meaning)}</figcaption>`}</figure>`).join("")}</div><h4>${esc(moreTitle)}</h4><div class="a1-tener-extra">${[extra.slice(0, 9), extra.slice(9)].map((group) => `<section>${group.map(([icon, phrase, meaning]) => `<div><span aria-hidden="true">${icon}</span><b>${esc(phrase)}</b><small>${esc(meaning)}</small></div>`).join("")}</section>`).join("")}</div></section>`;
  }

  function prepositionVisualHTML() {
    if (lesson?.id !== "prepositions-basic") return "";
    const t = {
        ru: [
          "A, en, de: как увидеть разницу",
          "Думай о доме как о точке на карте: к нему, внутри него или от него.",
          "направление — куда?",
          "место — где?",
          "происхождение / движение — откуда?",
          "a casa",
          "en casa",
          "de casa",
          "дом",
        ],
        uk: [
          "A, en, de: як побачити різницю",
          "Уяви дім як точку на карті: до нього, усередині нього або від нього.",
          "напрямок — куди?",
          "місце — де?",
          "походження / рух — звідки?",
          "a casa",
          "en casa",
          "de casa",
          "дім",
        ],
        en: [
          "A, en, de: see the difference",
          "Think of a house as a point on a map: towards it, inside it or away from it.",
          "direction — where to?",
          "place — where?",
          "origin / movement — where from?",
          "a casa",
          "en casa",
          "de casa",
          "house",
        ],
        es: [
          "A, en, de: ve la diferencia",
          "Piensa en una casa como un punto en el mapa: hacia ella, dentro de ella o desde ella.",
          "dirección — ¿adónde?",
          "lugar — ¿dónde?",
          "origen / movimiento — ¿de dónde?",
          "a casa",
          "en casa",
          "de casa",
          "casa",
        ],
      }[lang()] || [
        "A, en, de: как увидеть разницу",
        "Думай о доме как о точке на карте: к нему, внутри него или от него.",
        "направление — куда?",
        "место — где?",
        "происхождение / движение — откуда?",
        "a casa",
        "en casa",
        "de casa",
        "дом",
      ],
      cells = [
        ["A", t[2], t[5], "→"],
        ["EN", t[3], t[6], "⌂"],
        ["DE", t[4], t[7], "←"],
      ];
    return `<section class="a1-preposition-visual" aria-label="A, en, de"><h3>${esc(t[0])}</h3><p>${esc(t[1])}</p><div class="a1-preposition-flow">${cells.map(([prep, meaning, example, symbol]) => `<article class="a1-preposition-${prep.toLowerCase()}"><strong>${esc(prep)}</strong><span aria-hidden="true">${esc(symbol)}</span><b>${esc(t[8])}</b><small>${esc(meaning)}</small><em>${esc(example)}</em></article>`).join("")}</div></section>`;
  }
  function locationVisualHTML() {
    if (lesson?.id !== "location-prepositions") return "";
    const t = {
        ru: [
          "¿Dónde está la pelota?",
          "Смотри на положение мяча относительно коробки. Сочетания с de учим целиком.",
          "сверху",
          "снизу",
          "слева",
          "справа",
          "перед",
          "за",
          "внутри",
          "снаружи",
        ],
        uk: [
          "¿Dónde está la pelota?",
          "Подивися на положення м’яча відносно коробки. Сполучення з de вчи цілком.",
          "зверху",
          "знизу",
          "ліворуч",
          "праворуч",
          "перед",
          "за",
          "всередині",
          "зовні",
        ],
        en: [
          "¿Dónde está la pelota?",
          "Look at the ball’s position relative to the box. Learn expressions with de as whole patterns.",
          "above",
          "below",
          "to the left",
          "to the right",
          "in front",
          "behind",
          "inside",
          "outside",
        ],
        es: [
          "¿Dónde está la pelota?",
          "Observa la posición de la pelota respecto a la caja. Aprende las expresiones con de como modelos completos.",
          "arriba",
          "abajo",
          "a la izquierda",
          "a la derecha",
          "delante",
          "detrás",
          "dentro",
          "fuera",
        ],
      }[lang()] || [
        "¿Dónde está la pelota?",
        "Смотри на положение мяча относительно коробки. Сочетания с de учим целиком.",
        "сверху",
        "снизу",
        "слева",
        "справа",
        "перед",
        "за",
        "внутри",
        "снаружи",
      ],
      cells = [
        ["top", "La pelota está sobre la caja.", t[2]],
        ["bottom", "La pelota está debajo de la caja.", t[3]],
        ["left", "La pelota está a la izquierda de la caja.", t[4]],
        ["right", "La pelota está a la derecha de la caja.", t[5]],
        ["front", "La pelota está delante de la caja.", t[6]],
        ["behind", "La pelota está detrás de la caja.", t[7]],
        ["inside", "La pelota está dentro de la caja.", t[8]],
        ["outside", "La pelota está fuera de la caja.", t[9]],
      ];
    return `<section class="a1-location-visual" aria-label="¿Dónde está la pelota?"><h3>${esc(t[0])}</h3><p>${esc(t[1])}</p><div class="a1-location-grid">${cells.map(([position, model, meaning]) => `<article><div class="a1-ball-box a1-pos-${position}" aria-hidden="true"><i>⚽</i><b>□</b></div><strong>${esc(model)}</strong><small>${esc(meaning)}</small></article>`).join("")}</div></section>`;
  }
  function familyTreeHTML() {
    const t={ru:["Семейное дерево","дедушка","бабушка","отец","мать","дядя","тётя","брат","сестра","я","племянница","племянник","сын","дочь"],uk:["Родинне дерево","дідусь","бабуся","батько","мати","дядько","тітка","брат","сестра","я","племінниця","племінник","син","донька"],en:["Family tree","grandfather","grandmother","father","mother","uncle","aunt","brother","sister","I","niece","nephew","son","daughter"],es:["Árbol familiar","abuelo","abuela","padre","madre","tío","tía","hermano","hermana","yo","sobrina","sobrino","hijo","hija"]}[lang()]||[];const items=[[1,"👴","el abuelo",1,1],[2,"👵","la abuela",1,2],[1,"👴","el abuelo",1,4],[2,"👵","la abuela",1,5],[3,"👨","el padre",2,1],[4,"👩","la madre",2,3],[5,"👨‍🦱","el tío",2,4],[6,"👩","la tía",2,5],[7,"👦","el hermano",3,1],[8,"👧","la hermana",3,2],[9,"🙂","yo",3,3],[10,"👧","la sobrina",3,4],[11,"👦","el sobrino",3,5],[12,"👦","el hijo",4,3],[13,"👧","la hija",4,4]];return `<section class="a1-family-tree-visual"><h3>${esc(t[0])}</h3><div class="a1-family-layout">${items.map(([i,icon,word,row,col])=>`<article style="grid-row:${row};grid-column:${col}"><span>${icon}</span><b>${word}</b><small>${esc(t[i])}</small></article>`).join("")}</div></section>`}
  function cityVisualHTML() {
    if (lesson?.id === "family") return familyTreeHTML();
    if (lesson?.flashcards) { const cards=lesson.flashcards||[], n={ru:1,uk:2,en:3,es:4}[lang()]||1,active=lesson.activeRecall,stair='<svg width="30" height="30" viewBox="0 0 48 48" aria-label="stairs"><path d="M5 40h10V30h10V20h10V10h8" fill="none" stroke="#1b55c9" stroke-width="5"/></svg>',pass='<svg width="32" height="30" viewBox="0 0 48 48" aria-label="travel pass"><rect x="6" y="10" width="36" height="28" rx="4" fill="#e7f0ff" stroke="#1b55c9" stroke-width="2"/><path d="M11 19h26M11 25h16M11 31h11" stroke="#1b55c9" stroke-width="2"/><circle cx="35" cy="29" r="4" fill="#4ba86c"/></svg>',coins='<svg width="30" height="30" viewBox="0 0 48 48" aria-label="coins"><ellipse cx="23" cy="33" rx="15" ry="7" fill="#f6c344" stroke="#b77a05" stroke-width="2"/><path d="M8 27v6c0 4 30 5 30 0v-6" fill="#ffd968" stroke="#b77a05" stroke-width="2"/><ellipse cx="23" cy="27" rx="15" ry="7" fill="#ffe388" stroke="#b77a05" stroke-width="2"/><path d="M23 23v8m-3-5h6" stroke="#b77a05" stroke-width="2" stroke-linecap="round"/></svg>',title=active?({ru:"Слова для активного запоминания",uk:"Слова для активного запам’ятовування",en:"Words for active recall",es:"Palabras para el recuerdo activo"}[lang()]||""):({ru:"Карточки: нажми и вспомни перевод",uk:"Картки: натисни й згадай переклад",en:"Flashcards: tap and recall the translation",es:"Tarjetas: pulsa y recuerda la traducción"})[lang()]; return `<section class="a1-vocab-cards"><h3>🧠 ${esc(title||"")}</h3><div>${cards.map(([word,...rest])=>`<button type="button" class="a1-vocab-card" data-card><span>${word==="la escalera"?stair:word==="el cambio"?coins:word==="el abono de transporte"?pass:rest[4]}</span><b>${esc(word)}</b><small>${active?"🔊":esc(rest[n-1])}</small></button>`).join("")}</div></section>`; }
    if (lesson?.id !== "city-directions") return "";
    const t = {
      ru: [
        "Мини‑карта: как дойти до музея",
        "Иди прямо, затем поверни направо. Музей рядом с банком.",
        "СТАРТ",
        "БАНК",
        "МУЗЕЙ",
        "прямо",
        "направо",
      ],
      uk: [
        "Міні‑карта: як дійти до музею",
        "Іди прямо, потім поверни праворуч. Музей поруч із банком.",
        "СТАРТ",
        "БАНК",
        "МУЗЕЙ",
        "прямо",
        "праворуч",
      ],
      en: [
        "Mini-map: how to get to the museum",
        "Go straight, then turn right. The museum is next to the bank.",
        "START",
        "BANK",
        "MUSEUM",
        "straight",
        "right",
      ],
      es: [
        "Mini mapa: cómo llegar al museo",
        "Sigue todo recto y gira a la derecha. El museo está al lado del banco.",
        "INICIO",
        "BANCO",
        "MUSEO",
        "recto",
        "derecha",
      ],
    }[lang()] || [
      "Мини‑карта: как дойти до музея",
      "Иди прямо, затем поверни направо. Музей рядом с банком.",
      "СТАРТ",
      "БАНК",
      "МУЗЕЙ",
      "прямо",
      "направо",
    ];
    return `<section class="a1-city-visual"><h3>${esc(t[0])}</h3><p>${esc(t[1])}</p><div class="a1-city-map"><b>${esc(t[2])}</b><span class="a1-map-straight">→<small>${esc(t[5])}</small></span><span class="a1-map-turn">↳<small>${esc(t[6])}</small></span><strong>🏦 ${esc(t[3])}</strong><em>🏛️ ${esc(t[4])}</em></div></section>`;
  }
  function supplementHTML() {
    if (lesson?.id !== "alphabet-pronunciation" || !lesson.supplements)
      return "";
    const k = lesson.supplements.kSound,
      t = k?.i18n?.[lang()] || k?.i18n?.ru,
      s = lesson.supplements.stress,
      st = s?.i18n?.[lang()] || s?.i18n?.ru;
    if (!t || !st) return "";
    return `<section class="a1-special a1-k-sound"><h2>${esc(t.title)}</h2><div class="a1-memory"><strong>${esc(t.memoryTitle)}</strong><p>${esc(t.memoryText)}</p><div class="a1-syllables">${["ca", "co", "cu"].map((x) => `<button type="button" data-speak="${x}"><b>${x}</b><small>🔊</small></button>`).join("")}</div></div><div class="a1-rule-grid">${t.rules.map(([h, p], index) => { const syllables = index === 1 ? ["que", "qui"] : index === 2 ? ["ce", "ci"] : []; return `<article><h3>${esc(h)}</h3><p>${esc(p)}</p>${syllables.length ? `<div class="a1-syllables a1-syllables-inline">${syllables.map((x) => `<button type="button" data-speak="${x}"><b>${x}</b><small>🔊</small></button>`).join("")}</div>` : ""}</article>`; }).join("")}</div><h3>${esc(t.exerciseTitle)}</h3><p>${esc(t.exerciseText)}</p><div id="kExercise"></div></section><section class="a1-special a1-stress"><h2>${esc(st.title)}</h2><p>${esc(st.intro)}</p><div class="a1-stress-rules">${st.rules.map(([h, p]) => `<article><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div><div class="a1-tilde-warning"><h3>⚠️ ${esc(st.warningTitle)}</h3><p>${esc(st.warning)}</p><div class="a1-pairs">${st.pairs.map((p) => `<article><div><b>${esc(p[0])}</b><small>${esc(p[1])}</small></div><span>↔</span><div><b>${esc(p[2])}</b><small>${esc(p[3])}</small></div></article>`).join("")}</div></div></section>`;
  }
  function initSupplements() {
    root()
      ?.querySelectorAll("[data-speak]")
      .forEach(
        (b) => (b.onclick = () => speak(b.dataset.speak, { syllable: true })),
      );
    const k = lesson?.supplements?.kSound,
      box = document.getElementById("kExercise");
    if (!k || !box || !Array.isArray(k.items) || !k.items.length) return;
    // A wrong spelling returns after one or two other words (or at the end when
    // fewer remain). The exercise finishes only after every word is fixed.
    const items = shuffle(k.items);
    const queue = items.map((q) => ({ q, first: true }));
    let current = null, firstShown = 0, retries = 0, locked = false;
    function show() {
      if (!queue.length) {
        box.innerHTML = `<div class="a1-listen-card a1-listen-complete"><strong>✓ ${esc(U().correct)}</strong></div>`;
        return;
      }
      current = queue.shift();
      const q = current.q;
      if (current.first) firstShown++;
      const visual = q.flagSrc
        ? `<span class="a1-word-visual"><img class="a1-word-flag" src="${esc(q.flagSrc)}" width="80" height="60" alt="${esc(q.word)}"></span>`
        : q.icon
          ? `<span class="a1-word-visual" role="img" aria-label="${esc(q.word)}">${esc(q.icon)}</span>`
          : "";
      box.innerHTML = `<div class="a1-listen-card"><div class="a1-counter">${current.first ? `${firstShown} / ${items.length}` : `🔁 ${retries}`}</div>${visual}<button type="button" class="a1-audio" id="kAudio">${U().listen}</button><strong class="a1-gapword">${esc(q.display)}</strong><div class="a1-inline-options">${q.options.map((o) => `<button type="button" data-k-answer="${esc(o)}">${esc(o)}</button>`).join("")}</div><p id="kFeedback" aria-live="polite"></p></div>`;
      document.getElementById("kAudio").onclick = () => speak(q.word);
      box.querySelectorAll("[data-k-answer]").forEach(
        (b) =>
          (b.onclick = () => {
            if (locked) return;
            locked = true;
            const ok = b.dataset.kAnswer === q.answer;
            const gap = box.querySelector(".a1-gapword");
            if (gap) {
              gap.textContent = q.word;
              gap.classList.add("a1-completed-word");
            }
            document.getElementById("kFeedback").outerHTML = answerFeedback(ok, b.dataset.kAnswer, q.answer, {transcript:q.word});
            box.querySelectorAll("[data-k-answer]").forEach(x => {
              x.disabled = true;
              if (x.dataset.kAnswer === q.answer) x.classList.add("is-answer-correct");
              else if (x === b) x.classList.add("is-answer-wrong");
            });
            if (!ok) {
              retries++;
              const index=k.items.indexOf(q);
              rememberMistake({id:`spelling:${index}`, prompt:q.display, options:q.options, answer:q.answer, audio:q.word}, b.dataset.kAnswer, false);
              queue.splice(Math.min(1 + Math.floor(Math.random()*2), queue.length), 0, { q, first: false });
            }
            speak(q.word);
            const next = () => { locked = false; show(); };
            if (ok) schedule(next,900);
            else document.getElementById("a1FeedbackNext").onclick = next;
          }),
      );
    }
    show();
  }
  function questionWordsVisualHTML(t) {
    const layout = t.questionWordTables;
    if (lesson?.id !== "question-words" || !layout) return "";
    const table = (title, rows, kind) =>
      `<article class="a1-question-words-table a1-question-words-${kind}"><h3>${esc(title)}</h3><div>${rows
        .map(([left, right]) => `<p><b>${esc(left)}</b><span>${esc(right)}</span></p>`)
        .join("")}</div></article>`;
    return `<a class="grammar-primary a1-question-flashcards" href="question-trainer/questions.html?lang=${encodeURIComponent(lang())}" target="_blank" rel="noopener">${esc(t.flashcardsLink)}</a><div class="a1-question-words-grid">${table(
      t.rules?.[0]?.[0] || "",
      layout.words || [],
      "words",
    )}${table(t.rules?.[1]?.[0] || "", layout.questions || [], "questions")}</div>`;
  }
  function pronounTableHTML(t) {
    const table = t.pronounTable;
    if (lesson?.id !== "subject-pronouns" || !table) return "";
    const column = (title, rows) =>
      `<article class="a1-pronoun-column"><h3>${esc(title)}</h3><div>${(rows || [])
        .map(([pronoun, meaning]) => `<p><b>${esc(pronoun)}</b><span>${esc(meaning)}</span></p>`)
        .join("")}</div></article>`;
    return `<section class="a1-pronoun-grid" aria-label="${esc(t.title)}">${column(
      table.singularTitle,
      table.singular,
    )}${column(table.pluralTitle, table.plural)}</section>`;
  }
  function numbersVisualHTML(t) {
    const layout = t.numberTables;
    if (lesson?.id !== "numbers" || !layout) return "";
    const table = (title, rows) =>
      `<article class="a1-numbers-table"><h3>${esc(title)}</h3><div>${rows
        .map(([left, right]) => `<p><b>${esc(left)}</b><span>${esc(right)}</span></p>`)
        .join("")}</div></article>`;
    return `<div class="a1-numbers-grid">${table(t.rules?.[0]?.[0] || "", layout.zero20 || [])}${table(
      t.rules?.[1]?.[0] || "",
      layout.tens || [],
    )}${table(t.rules?.[2]?.[0] || "", layout.hundreds || [])}</div>`;
  }
  function sanitizeExplanationMarkup(markup) {
    const allowed = new Set(['div','section','span','p','strong','b','em','s','small','h2','h3','h4','table','thead','tbody','tr','th','td','figure','figcaption','img','br']);
    const blocked = new Set(['script','style','iframe','object','embed','form','button','input','svg','math']);
    const template = document.createElement('template');
    template.innerHTML = String(markup || '');
    const fragment = document.createDocumentFragment();
    function copy(source, parent) {
      if (source.nodeType === 3) { parent.appendChild(document.createTextNode(source.nodeValue || '')); return; }
      if (source.nodeType !== 1) return;
      const tag = source.tagName.toLowerCase();
      if (blocked.has(tag) || source.classList?.contains('actions')) return;
      if (!allowed.has(tag)) { for (const child of source.childNodes) copy(child, parent); return; }
      const out = document.createElement(tag);
      const cls = source.getAttribute('class');
      if (cls && /^[a-zA-Z0-9_ -]{1,200}$/.test(cls)) out.setAttribute('class', cls);
      for (const attr of ['alt','aria-label','role','scope']) {
        const value = source.getAttribute(attr); if (value) out.setAttribute(attr, value);
      }
      const rowspan = source.getAttribute('rowspan');
      if (rowspan && /^[1-9][0-9]?$/.test(rowspan)) out.setAttribute('rowspan', rowspan);
      if (tag === 'img') {
        const src = source.getAttribute('src') || '';
        if (/^assets\/[a-zA-Z0-9_.\/-]+$/.test(src) && !src.split('/').includes('..')) out.setAttribute('src', `a2/${src}`);
        else return;
        out.setAttribute('loading', 'lazy');
      }
      for (const child of source.childNodes) copy(child, out);
      parent.appendChild(out);
    }
    for (const child of template.content.childNodes) copy(child, fragment);
    return fragment;
  }
  function hasHomework() {
    return Boolean(lesson?.homeworkBank?.length || (currentLevel() === 'B1' && (lesson?.homework?.items?.length || lesson?.questionBank?.length)));
  }
  function renderExplanation() {
    if (!lesson) return;
    // Remove the previous route before saving the resume state: that save emits
    // progressChanged, which otherwise starts an asynchronous route refresh that
    // can overwrite the lesson after it has opened.
    const view = root();
    if (view?.querySelector(".a1-route")) view.innerHTML = "";
    window.EsProfeA1Curriculum?.cancel();
    remember("explanation");
    currentView = renderExplanation;
    setView();
    const r = root(),
      t = lesson.i18n?.[lang()] || lesson.i18n?.ru;
    if (!t) return;
    const homeworkLabel = ({ru:'Домашняя работа',uk:'Домашнє завдання',en:'Homework',es:'Tarea'})[lang()] || 'Homework';
    const homeworkShortcut = hasHomework() ? `<button type="button" class="grammar-primary b1-homework-shortcut" id="b1HomeworkStart">${esc(homeworkLabel)}</button>` : '';
    if (lesson.id === "numbers" && t.numberTables) {
      const labels = {ru:['Назад','Далее','К примерам'],uk:['Назад','Далі','До прикладів'],en:['Back','Next','Examples'],es:['Atrás','Siguiente','Ejemplos']}[lang()] || ['Back','Next','Examples'];
      const keys = ['zero20', 'tens', 'hundreds'];
      const index = explanationPageIndex = Math.max(0, Math.min(explanationPageIndex, 2));
      const rows = [...(t.numberTables[keys[index]] || [])].sort((a, b) => parseInt(a[0], 10) - parseInt(b[0], 10));
      const notes = index === 0 ? [t.rules?.[3]] : index === 1 ? [t.rules?.[1]] : [t.rules?.[2], t.rules?.[4]];
      r.innerHTML = `<div class="a1-lesson a1-numbers-pages">${stepper(stage)}<div class="a1-kicker">${esc(currentLevel())} · ${esc(t.title)}</div><h2>${esc(t.title)}</h2><section class="a1-numbers-table"><h3>${esc(t.rules?.[index]?.[0] || '')}</h3><div class="a1-numbers-page-rows" style="--number-rows: ${Math.ceil(rows.length / 3)}; --number-rows-narrow: ${Math.ceil(rows.length / 2)}">${rows.map(([left,right]) => `<p><b>${esc(left)}</b><span>${esc(right)}</span></p>`).join('')}</div></section><div class="a1-numbers-notes">${notes.filter(Boolean).map(([h,p]) => `<p><strong>${esc(h)}:</strong> ${esc(p)}</p>`).join('')}</div><div class="a1-result-actions"><button type="button" id="numbersPrev" ${index === 0 ? 'disabled' : ''}>${esc(labels[0])}</button><span>${index+1} / 3</span><button type="button" class="grammar-primary" id="numbersNext">${esc(index < 2 ? labels[1] : labels[2])}</button>${homeworkShortcut}</div></div>`;
      document.getElementById('b1HomeworkStart')?.addEventListener('click', () => renderHomework(0, true));
      document.getElementById('numbersPrev').onclick = () => { if (explanationPageIndex > 0) { explanationPageIndex--; renderExplanation(); } };
      document.getElementById('numbersNext').onclick = () => { if (explanationPageIndex < 2) { explanationPageIndex++; renderExplanation(); } else renderExamples(); };
      return;
    }
    if (lesson.id === "alphabet-pronunciation" && lesson.supplements) {
      const k = lesson.supplements.kSound?.i18n?.[lang()] || lesson.supplements.kSound?.i18n?.ru;
      const st = lesson.supplements.stress?.i18n?.[lang()] || lesson.supplements.stress?.i18n?.ru;
      if (k && st) {
        const l = {ru:['Назад','Далее','К примерам'],uk:['Назад','Далі','До прикладів'],en:['Back','Next','Examples'],es:['Atrás','Siguiente','Ejemplos']}[lang()] || ['Back','Next','Examples'];
        const cards = rules => `<div class="a1-rule-grid">${rules.map(([h,p])=>`<article><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div>`;
        const syllables = items => `<div class="a1-syllables a1-syllables-inline">${items.map(x=>`<button type="button" data-speak="${esc(x)}"><b>${esc(x)}</b><small>🔊</small></button>`).join("")}</div>`;
        const kCards = (start,end) => `<div class="a1-rule-grid">${k.rules.slice(start,end).map(([h,p],i)=>{const index=i+start, sound=index===1?["que","qui"]:index===2?["ce","ci"]:[];return `<article><h3>${esc(h)}</h3><p>${esc(p)}</p>${sound.length?syllables(sound):""}</article>`}).join("")}</div>`;
        const pages = [
          `<div class="a1-lesson-intro">${lessonIllustrationHTML(t)}<div class="a1-lesson-intro-text"><p class="a1-goal">${esc(t.goal)}</p><p>${esc(t.intro)}</p></div></div>${cards((t.rules||[]).slice(0,4))}`,
          `${cards((t.rules||[]).slice(4))}`,
          `<section class="a1-special a1-k-sound"><h2>${esc(k.title)}</h2><div class="a1-memory"><strong>${esc(k.memoryTitle)}</strong><p>${esc(k.memoryText)}</p>${syllables(["ca","co","cu"])}</div>${kCards(0,2)}</section>`,
          `<section class="a1-special a1-k-sound"><h2>${esc(k.title)}</h2>${kCards(2,4)}</section>`,
          `<section class="a1-special a1-k-sound"><h2>${esc(k.exerciseTitle)}</h2><p>${esc(k.exerciseText)}</p><div id="kExercise"></div></section>`,
          `<section class="a1-special a1-stress"><h2>${esc(st.title)}</h2><p>${esc(st.intro)}</p><div class="a1-stress-rules">${st.rules.map(([h,p])=>`<article><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div></section>`,
          `<section class="a1-special a1-stress"><div class="a1-tilde-warning"><h3>⚠️ ${esc(st.warningTitle)}</h3><p>${esc(st.warning)}</p><div class="a1-pairs">${st.pairs.map(p=>`<article><div><b>${esc(p[0])}</b><small>${esc(p[1])}</small></div><span>↔</span><div><b>${esc(p[2])}</b><small>${esc(p[3])}</small></div></article>`).join("")}</div></div></section>`
        ];
        explanationPageIndex=Math.max(0,Math.min(explanationPageIndex,pages.length-1));
        r.innerHTML=`<div class="a1-lesson a1-explanation-font-trial">${stepper(stage)}<div class="a1-kicker">${esc(currentLevel())} · ${esc(t.title)}</div><h2>${esc(t.title)}</h2>${pages[explanationPageIndex]}<div class="a1-result-actions"><button type="button" id="alphabetPrev" ${explanationPageIndex===0?'disabled':''}>${esc(l[0])}</button><span>${explanationPageIndex+1} / ${pages.length}</span><button type="button" class="grammar-primary" id="alphabetNext">${esc(explanationPageIndex+1<pages.length?l[1]:l[2])}</button>${homeworkShortcut}</div></div>`;
        document.getElementById('alphabetPrev').onclick=()=>{if(explanationPageIndex>0){explanationPageIndex--;renderExplanation()}};
        document.getElementById('alphabetNext').onclick=()=>{if(explanationPageIndex+1<pages.length){explanationPageIndex++;renderExplanation()}else renderExamples()};
        document.getElementById('b1HomeworkStart')?.addEventListener('click',()=>renderHomework(0,true));
        initSupplements();
        return;
      }
    }
    const pages = lesson.explanationPages?.[lang()] || lesson.explanationPages?.ru;
    if (Array.isArray(pages) && pages.length) {
      explanationPageIndex = Math.min(explanationPageIndex, pages.length - 1);
      const labels = {ru:['Назад','Далее','К примерам'],uk:['Назад','Далі','До прикладів'],en:['Back','Next','Examples'],es:['Atrás','Siguiente','Ejemplos']}[lang()] || ['Back','Next','Examples'];
      r.innerHTML = `<div class="a1-lesson">${stepper(stage)}<h2 class="a1-kicker">${esc(currentLevel())} · ${esc(t.title)}</h2><p class="a1-goal">${esc(t.goal)}</p><div class="a2-source-explanation" id="courseExplanation"></div><div class="a1-result-actions"><button type="button" id="courseExplanationPrev" ${explanationPageIndex === 0 ? 'disabled' : ''}>${esc(labels[0])}</button><span>${explanationPageIndex + 1} / ${pages.length}</span><button type="button" class="grammar-primary" id="courseExplanationNext">${esc(explanationPageIndex + 1 < pages.length ? labels[1] : labels[2])}</button>${homeworkShortcut}</div></div>`;
      document.getElementById('courseExplanation').appendChild(sanitizeExplanationMarkup(pages[explanationPageIndex]));
      if (["B1","B2"].includes(currentLevel()) && lesson.storyAudio?.pageIndex === explanationPageIndex && lesson.storyAudio.text) {
        const box = document.getElementById('courseExplanation');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'grammar-primary b1-story-listen';
        button.textContent = ({ru:'🔊 Слушать историю',uk:'🔊 Слухати історію',en:'🔊 Listen to the story',es:'🔊 Escuchar la historia'})[lang()] || '🔊 Listen to the story';
        button.addEventListener('click', () => speak(lesson.storyAudio.text));
        box.prepend(button);
      }


      if (currentLevel() === 'B1' && lesson.toastAudio?.pageIndex === explanationPageIndex && lesson.toastAudio.text) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'grammar-primary b1-story-listen';
        button.textContent = ({ru:'🔊 Слушать тост',uk:'🔊 Слухати тост',en:'🔊 Listen to the toast',es:'🔊 Escuchar el brindis'})[lang()] || '🔊 Listen to the toast';
        button.addEventListener('click', () => speak(lesson.toastAudio.text));
        document.getElementById('courseExplanation').appendChild(button);
      }

      document.getElementById('b1HomeworkStart')?.addEventListener('click', () => renderHomework(0, true));
      document.getElementById('courseExplanationPrev').onclick = () => { if (explanationPageIndex > 0) { explanationPageIndex--; renderExplanation(); } };
      document.getElementById('courseExplanationNext').onclick = () => { if (explanationPageIndex + 1 < pages.length) { explanationPageIndex++; renderExplanation(); } else renderExamples(); };
      return;
    }
    r.innerHTML = `<div class="a1-lesson ${currentLevel() === "A1" ? "a1-explanation-font-trial" : ["B1","B2"].includes(currentLevel()) ? "b1-compact-explanation" : ""}${lesson.id === "definite-articles" ? " a1-articles-fit" : ""}">${stepper(stage)}<div class="a1-kicker">${esc(currentLevel())} · ${esc(t.title)}</div><h2>${esc(t.title)}</h2><div class="a1-lesson-intro">${lessonIllustrationHTML(t)}<div class="a1-lesson-intro-text"><p class="a1-goal">${esc(t.goal)}</p><p>${esc(t.intro)}</p></div></div>${questionWordsVisualHTML(t)}${numbersVisualHTML(t)}${pronounTableHTML(t)}<div class="a1-rule-grid">${(t.questionWordTables ? (t.rules || []).slice(2) : t.numberTables ? (t.rules || []).slice(3) : t.pronounTable ? (t.rules || []).filter((_, index) => index !== 0 && index !== 2) : (t.rules || [])).map(([h, p]) => `<article><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join("")}</div>${reflexiveVisualHTML()}${tenerExpressionVisualHTML()}${possessiveFormsHTML()}${possessiveVisualHTML()}${demonstrativeVisualHTML()}${prepositionVisualHTML()}${locationVisualHTML()}${cityVisualHTML()}${bootDiagramHTML()}${supplementHTML()}<button class="grammar-primary a1-main" id="a1Examples">${U().examples}</button>${homeworkShortcut}</div>`;
    document.getElementById("a1Examples").onclick = renderExamples;
    document.getElementById("b1HomeworkStart")?.addEventListener("click", () => renderHomework(0, true));
    initSupplements();
    const vocabCards=[...r.querySelectorAll(".a1-vocab-card")];
    if(lesson.activeRecall){
      const n={ru:1,uk:2,en:3,es:4}[lang()]||1;
      const title=r.querySelector(".a1-vocab-cards h3");
      const titleText={ru:"Знакомство с лексикой: слово · перевод · аудио",uk:"Знайомство з лексикою: слово · переклад · аудіо",en:"Vocabulary preview: word · translation · audio",es:"Presentación del vocabulario: palabra · traducción · audio"}[lang()];
      if(title)title.textContent=`🧠 ${titleText}`;
      vocabCards.forEach((card,index)=>{const translation=lesson.flashcards?.[index]?.[n]||"";card.classList.add("is-study");const small=card.querySelector("small");if(small)small.textContent=`${translation} · 🔊`});
    }
    vocabCards.forEach((card)=>card.onclick=()=>{if(!lesson.activeRecall)card.classList.toggle("is-flipped");speak(card.querySelector("b")?.textContent||"")});
    if (currentLevel() === "A1") window.EsProfeA1CountryReference?.render?.(lesson, r);
  }
  const spanishExampleExplanations = {
    "Esta semana he visitado Valencia.": "Durante esta semana estuve en Valencia.",
    "Hoy hemos comido paella.": "Hoy comimos paella.",
    "¿Has visto el mar?": "¿Llegaste a ver el mar?"
  };
  function exampleTranslation(x) {
    return x.translations?.[lang()] || (lang() === "es" ? spanishExampleExplanations[x.word] || x.word : "") || "";
  }
  function renderExamples() {
    remember("examples");
    currentView = renderExamples;
    const r = root(),
      t = lesson.i18n?.[lang()] || lesson.i18n?.ru;
    const allExamples = lesson.examples || [];
    const pageSize = window.matchMedia?.("(max-width: 720px)")?.matches ? 4 : 10;
    const pages = Math.max(1, Math.ceil(allExamples.length / pageSize));
    examplePageIndex = Math.max(0, Math.min(examplePageIndex, pages - 1));
    const start = examplePageIndex * pageSize, visibleExamples = allExamples.slice(start, start + pageSize);
    const nav = ({ru:["Назад","Далее"],uk:["Назад","Далі"],en:["Back","Next"],es:["Atrás","Siguiente"]})[lang()] || ["Back","Next"];
    r.innerHTML = `<div class="a1-lesson">${stepper(stage)}<div class="a1-kicker">${esc(currentLevel())} · ${esc(t.examplesTitle)}</div><h2>${esc(t.examplesTitle)}</h2><p>${esc(t.goal)}</p><div class="a1-example-grid a1-balanced-examples ${lesson.id === "numbers" ? "a1-numbers-examples" : ""} ${lesson.examplesLayout === "six" ? "b1-six-examples" : lesson.examplesLayout === "vocabulary" ? "b1-vocabulary-examples" : ""}" style="--example-columns: ${Math.max(1, Math.min(5, Math.ceil(visibleExamples.length / 2)))}">${visibleExamples.map((x,index) => `<div class="personal-example-wrap"><button type="button" class="a1-example" data-word="${esc(x.word)}"><strong>${esc(x.word)}</strong><small>${esc(exampleTranslation(x))}${exampleTranslation(x) ? " · " : ""}${esc(U().listen)}</small></button>${document.documentElement.dataset.learningMode === "course" && window.EsProfeStudentAccount?.user ? `<button type="button" class="personal-example-save" data-save-example="${start + index}">${esc(({ru:"☆ В словарь",uk:"☆ У словник",en:"☆ Save",es:"☆ Guardar"})[lang()] || "☆ Save")}</button>` : ""}</div>`).join("")}</div><div class="a1-example-navigation">${pages > 1 ? `<button type="button" id="examplePrev" ${examplePageIndex === 0 ? "disabled" : ""}>${esc(nav[0])}</button><span>${examplePageIndex + 1} / ${pages}</span>` : ""}${examplePageIndex < pages - 1 ? `<button type="button" class="grammar-primary" id="exampleNext">${esc(nav[1])}</button>` : `<button class="grammar-primary a1-main" id="a1Start">${U().start}</button>`}</div></div>`;
    document.getElementById("examplePrev")?.addEventListener("click", () => { if(examplePageIndex > 0) { examplePageIndex--; renderExamples(); } });
    document.getElementById("exampleNext")?.addEventListener("click", () => { if(examplePageIndex < pages - 1) { examplePageIndex++; renderExamples(); } });
    r.querySelectorAll("[data-word]").forEach(
      (b) => (b.onclick = () => speak(b.dataset.word)),
    );
    r.querySelectorAll("[data-save-example]").forEach(button => button.onclick = () => {
      const entry=lesson.examples?.[Number(button.dataset.saveExample)];
      if(!entry)return;
      const code=lang(), labels=window.EsProfePersonalWords?.labels?.[code] || window.EsProfePersonalWords?.labels?.ru;
      const translation=entry.translations?.[code] || window.prompt(labels?.translation || "Translation", "");
      if(translation && window.EsProfePersonalWords?.save(entry.word,translation,code))button.textContent=({ru:"✓ Сохранено",uk:"✓ Збережено",en:"✓ Saved",es:"✓ Guardado"})[code] || "✓ Saved";
    });
    const startButton = document.getElementById("a1Start");
    if (startButton) startButton.onclick = () => lesson.listening ? startListening() : lesson.flashcards ? runVocabularyDrill() : runStage("practice", 6);
  }
  function startListening() {
    listeningState = { index:0, played:false, reading:false, answer:null, order:shuffle([0,1,2]) };
    renderListening();
  }
  function renderListening() {
    if (!lesson?.listening || !listeningState) return;
    remember("examples");
    currentView = renderListening;
    const r = root(), data = lesson.listening, state = listeningState;
    const labels = ({
      ru:['Послушай и выбери перевод','Слушать по-испански','Слушать ещё раз','Показать фразу','Перейти к практике','Продолжить','Испанская фраза'],
      uk:['Послухай та обери переклад','Слухати іспанською','Слухати ще раз','Показати фразу','Перейти до практики','Продовжити','Іспанська фраза'],
      en:['Listen and choose the translation','Listen in Spanish','Listen again','Show the sentence','Go to practice','Continue','Spanish sentence'],
      es:['Escucha y elige la frase','Escuchar en español','Escuchar otra vez','Mostrar la frase','Ir a la práctica','Continuar','Frase en español']
    })[lang()] || [];
    const options = lang() === 'es' ? data.words : data.notes?.[lang()] || data.notes?.ru || [];
    const supported = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
    const words = data.words || [], index = state.index;
    if (words.length !== 3 || options.length !== 3 || index >= 3) { listeningState=null; return runStage('practice',6); }
    const feedback = state.answer === null ? '' : answerFeedback(state.answer === index, options[state.answer], options[index], {transcript: labels[6] + ": " + words[index], manual:false});
    r.innerHTML = `<div class="a1-lesson">${stepper('examples')}<h2 class="a1-kicker">${esc(currentLevel())} · ${esc(labels[0])}</h2><p class="a1-listening-count">${index+1} / 3</p>${state.reading ? `<p><b>${esc(words[index])}</b></p>` : ''}<button type="button" class="grammar-primary" id="courseListen" ${supported ? '' : 'disabled'}>${esc(state.played ? labels[2] : labels[1])}</button> <button type="button" id="courseRead">${esc(labels[3])}</button><div class="a1-options">${state.order.map(i=>`<button type="button" class="a1-option${answerClass(options[i], state.answer === null ? null : state.answer === index, options[state.answer], options[index])}" data-listening-index="${i}" ${!state.played || state.answer !== null ? 'disabled' : ''}>${esc(options[i])}</button>`).join('')}</div>${feedback}<button type="button" id="courseListenNext">${esc(state.answer === null ? labels[4] : labels[5])}</button></div>`;
    document.getElementById('courseListen').onclick = () => { if (!supported) return; state.played=true; renderListening(); speak(words[index]); };
    document.getElementById('courseRead').onclick = () => { state.played=true; state.reading=true; renderListening(); };
    const next = () => {
      if (listeningState !== state || state.index !== index) return;
      if (state.answer !== null && state.index < 2) { state.index++; state.played=false; state.reading=false; state.answer=null; state.order=shuffle([0,1,2]); renderListening(); }
      else { listeningState=null; lesson.flashcards ? runVocabularyDrill() : runStage('practice',6); }
    };
    document.getElementById('courseListenNext').onclick = next;
    r.querySelectorAll('[data-listening-index]').forEach(button => button.onclick = () => {
      if (!state.played || state.answer !== null) return;
      state.answer=Number(button.dataset.listeningIndex);
      if(state.answer!==index) {
        const question={id:`listening-example:${index}`,audio:words[index],prompt:{ru:"Послушай и выбери перевод",uk:"Послухай та обери переклад",en:"Listen and choose the translation",es:"Escucha y elige la frase"},optionsByLang:{},answers:{}};
        for(const locale of ["ru","uk","en","es"]){
          const values=locale==="es"?words:data.notes?.[locale]||data.notes?.ru||[];
          question.optionsByLang[locale]=values;question.answers[locale]=values[index];
        }
        rememberMistake(question,options[state.answer],false);
      }
      window.speechSynthesis?.cancel?.();
      renderListening();
      if (state.answer === index) schedule(next,2000);
    });
  }
  function runVocabularyDrill() {
    return runActiveRecallDrill();
  }
  function runActiveRecallDrill() {
    remember("practice");
    const r = root(), cards = shuffle(lesson.flashcards || []);
    const queue = shuffle(cards.flatMap(card => [
      { card, forward: true, first: true }, { card, forward: false, first: true }
    ]));
    const initialTotal = queue.length;
    practiceTotal = initialTotal;
    let shown = 0, firstCorrect = 0, retries = 0, item = null, answered = null, picked = "", cachedOptions = null, optionsLanguage = "";
    const copy = {
      ru: { toTranslation: "Выбери перевод", toSpanish: "Выбери испанское слово", retry: "Повторим это слово ещё раз через несколько карточек." },
      uk: { toTranslation: "Обери переклад", toSpanish: "Обери іспанське слово", retry: "Повторимо це слово ще раз через кілька карток." },
      en: { toTranslation: "Choose the translation", toSpanish: "Choose the Spanish word", retry: "This word will return after a few cards." },
      es: { toTranslation: "Elige la traducción", toSpanish: "Elige la palabra en español", retry: "Esta palabra volverá después de unas tarjetas." }
    };
    function next() {
      if (!queue.length) { practiceScore = firstCorrect; return runStage("trainer", 8); }
      item = queue.shift();
      answered = null; picked = ""; cachedOptions = null;
      shown++;
      show();
    }
    function show() {
      const n = { ru: 1, uk: 2, en: 3, es: 4 }[lang()] || 1,
        text = copy[lang()] || copy.ru, card = item.card,
        answer = item.forward ? card[n] : card[0], prompt = item.forward ? card[0] : card[n],
        options = cachedOptions && optionsLanguage === lang() ? cachedOptions : shuffle([...new Set([answer, ...shuffle(cards.filter(x => x !== card).map(x => item.forward ? x[n] : x[0]))])].slice(0, 3));
      cachedOptions = options; optionsLanguage = lang();
      currentView = show;
      r.innerHTML = `<div class="a1-lesson">${stepper("practice")}<div class="a1-kicker">${esc(currentLevel())} · ${esc((lesson.i18n?.[lang()] || lesson.i18n?.ru).practiceTitle)}</div><div class="a1-question-card"><div class="a1-counter">${shown} / ${initialTotal}${retries ? ` · 🔁 ${retries}` : ""}</div><span class="a1-vocab-drill-icon">${esc(card[5])}</span><button type="button" class="a1-audio" id="a1VocabListen">🔊 ${esc(U().listen)}</button><h2>${esc(prompt)}</h2><p>${esc(item.forward ? text.toTranslation : text.toSpanish)}</p><div class="a1-options">${options.map((o, k) => `<button class="a1-option${answerClass(o, answered, picked, answer)}" data-vocab="${k}" ${answered !== null ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>${answerFeedback(answered, picked, answer, {note: answered === false ? text.retry : ""})}</div></div>`;
      document.getElementById("a1VocabListen")?.addEventListener("click", () => speak(card[0]));
      if (answered === false) document.getElementById("a1FeedbackNext").onclick = next;
      r.querySelectorAll("[data-vocab]").forEach(b => b.onclick = () => {
        if (answered !== null) return;
        picked = options[+b.dataset.vocab];
        answered = picked === answer;
        if (answered && item.first) firstCorrect++;
        if (!answered) {
          const question = {id:`vocab:${lesson.flashcards.indexOf(card)}:${item.forward ? "forward" : "reverse"}`, tag:"vocabulary", prompt:{}, optionsByLang:{}, answers:{}, audio:card[0]};
          const otherCards=shuffle(cards.filter(x=>x!==card));
          for (const [locale, col] of Object.entries({ru:1,uk:2,en:3,es:4})) {
            question.prompt[locale] = item.forward ? card[0] : card[col];
            question.answers[locale] = item.forward ? card[col] : card[0];
            question.optionsByLang[locale] = [...new Set([question.answers[locale],...otherCards.map(x=>item.forward ? x[col] : x[0])])].slice(0,3);
          }
          rememberMistake(question, options[+b.dataset.vocab]);
          queue.splice(Math.min(1 + Math.floor(Math.random()*2), queue.length), 0, { ...item, first: false });
          retries++;
        }
        window.EsProfeLearningProgress?.recordPracticeAnswer?.(answered);
        show();
        if (answered) schedule(next, 650);
      });
    }
    next();
  }
  // Spanish-only prompts for exercises that previously depended on English.
  const spanishPromptOverrides = {
  "daily-routine:dr02": "Elige la expresión para la primera parte del día.",
  "reflexive-practice:rx08": "Elige la frase correcta para decir que regresas a casa después.",
  "weather-seasons:we16": "Elige la frase correcta para expresar que hoy cae lluvia.",
  "weather-seasons:we17": "¿Qué estación viene después de la primavera?",
  "mixed-review:mr1": "Conoces a una compañera. ¿Cómo te presentas si tu nombre es Leyla?",
  "mixed-review:mr5": "Elige la frase correcta para indicar que vuelves a casa después del trabajo.",
  "mixed-review:mr9": "Elige la frase correcta: vas al aeropuerto utilizando el autobús.",
  "mixed-review:mr17": "Elige la frase correcta: la temperatura es baja hoy.",
  "vocabulary-check:vc10": "¿Qué verbo significa tomar la primera comida del día?",
  "weak-spots:ws11": "Elige la frase correcta para expresar que este piso te agrada.",
  "weak-spots:ws14": "Elige la frase correcta: te desplazas caminando.",
  "weak-spots:ws15": "Elige la frase correcta: ellos utilizan el tranvía.",
  "weak-spots:ws17": "Elige la indicación correcta para doblar en la esquina.",
  "a2-01:a2-src-01-base-021": "Elige la frase correcta: hoy, yo (trabajar) en casa.",
  "a2-01:a2-src-01-base-022": "Elige la frase correcta: esta semana, nosotros (comer) en casa.",
  "a2-01:a2-src-01-base-023": "Elige la frase correcta: hoy, tú (estudiar) español.",
  "a2-01:a2-src-01-base-024": "Elige la frase correcta: este mes, ellos (vivir) en Alicante.",
  "a2-01:a2-src-01-extra-001": "Ordena: hoy, yo no (trabajar).",
  "a2-01:a2-src-01-extra-002": "Ordena: nosotros todavía no (comer).",
  "a2-02:a2-src-02-extra-001": "Elige la frase correcta: hoy, yo (abrir) la ventana.",
  "a2-02:a2-src-02-extra-002": "Elige la frase correcta: esta semana, nosotros (ver) una película.",
  "a2-02:a2-src-02-extra-003": "Elige la frase correcta: hoy, ella (escribir) una carta.",
  "a2-02:a2-src-02-extra-004": "Elige la pregunta correcta: ¿tú ya (devolver) el libro?",
  "a2-02:a2-src-02-inline-001": "Ordena: yo no (ver) la película.",
  "a2-02:a2-src-02-inline-002": "Ordena: nosotros todavía no (abrir) la puerta."
};
  function localizeSpanishPrompts(lessonId, bank) {
    return (bank || []).map(q => {
      const prompt = spanishPromptOverrides[`${lessonId}:${q.id}`];
      return prompt ? { ...q, prompt: { ...q.prompt, es: prompt } } : q;
    });
  }
  function localizedOptions(q) {
    const raw = q.optionsByLang?.[lang()] ?? q.optionsByLang?.ru ?? q.options;
    return Array.isArray(raw) ? (q.type === "ordering" ? raw : [...new Set(raw)]) : [];
  }
  function correctAnswer(q) {
    return q.answers?.[lang()] ?? q.answers?.ru ?? q.answer ?? "";
  }
  function answerFeedback(ok, picked, answer, { explanation = "", transcript = "", retry = false, note = "", manual = true } = {}) {
    if (ok === null) return '<p id="a1Feedback" aria-live="polite"></p>';
    const [your, right, next, tryAgain] = ({
      ru:["Ваш ответ","Правильный ответ","Далее","Исправить"],
      uk:["Ваша відповідь","Правильна відповідь","Далі","Виправити"],
      en:["Your answer","Correct answer","Next","Try again"],
      es:["Tu respuesta","Respuesta correcta","Siguiente","Corregir"]
    })[lang()] || ["Your answer","Correct answer","Next","Try again"];
    return `<p id="a1Feedback" class="a1-answer-feedback ${ok ? "is-correct" : "is-wrong"}" aria-live="polite"><strong>${ok ? "✅ " + esc(U().correct) : "❌ " + esc(U().wrong)}</strong>${ok ? "" : `<span class="a1-feedback-picked">${esc(your)}: ${esc(picked)}</span><span class="a1-feedback-right">${esc(right)}: <b>${esc(answer)}</b></span>`}${transcript ? `<span>${esc(transcript)}</span>` : ""}${explanation ? `<span class="a1-answer-explanation">${esc(explanation)}</span>` : ""}${note ? `<span>${esc(note)}</span>` : ""}</p>${ok || !manual ? "" : `<button type="button" class="grammar-primary a1-feedback-next" id="a1FeedbackNext">${esc(retry ? tryAgain : next)} →</button>`}`;
  }
  function answerClass(option, ok, picked, answer) {
    return ok === null ? "" : option === answer ? " is-answer-correct" : option === picked ? " is-answer-wrong" : "";
  }
  function orderingState(q) {
    return { questionId: q.id, choices: shuffle(localizedOptions(q)), selected: [] };
  }
  function orderingMarkup(state, answered) {
    const labels = {ru:['Соберите предложение','Очистить'],uk:['Складіть речення','Очистити'],en:['Build the sentence','Clear'],es:['Ordena la frase','Borrar']}[lang()] || ['Build the sentence','Clear'];
    const selected = state.selected.map(i => state.choices[i]).join(' ');
    return `<p class="a1-task-hint">${esc(labels[0])}</p><p class="a1-order-answer" aria-live="polite">${esc(selected || '…')}</p><div class="a1-options a1-ordering-words">${state.choices.map((word, i) => `<button type="button" class="a1-option" lang="es" translate="no" data-order-index="${i}" ${answered !== null || state.selected.includes(i) ? 'disabled' : ''}>${esc(word)}</button>`).join('')}</div><button type="button" data-order-clear ${answered !== null || !state.selected.length ? 'disabled' : ''}>${esc(labels[1])}</button>`;
  }
  function bindOrdering(rootNode, state, show, onAnswer) {
    rootNode.querySelectorAll('[data-order-index]').forEach(button => {
      button.onclick = () => {
        const index = Number(button.dataset.orderIndex);
        if (state.selected.includes(index)) return;
        state.selected.push(index);
        if (state.selected.length === state.choices.length) onAnswer(state.selected.map(i => state.choices[i]).join(' '));
        else show();
      };
    });
    const clear = rootNode.querySelector('[data-order-clear]');
    if (clear) clear.onclick = () => { state.selected = []; show(); };
  }
  function spreadPracticeKinds(items) {
    if (!items.some(q => q.practiceKind)) return items;
    const groups = new Map();
    for (const q of items) {
      const key = q.practiceKind || "other";
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(q);
    }
    const mixed = [];
    while (mixed.length < items.length) {
      for (const group of groups.values()) if (group.length) mixed.push(group.shift());
    }
    return mixed;
  }
  function runStage(kind, count) {
    remember(kind);
    const r = root(),
      bank = shuffle(lesson.questionBank || []),
      fresh = bank.filter((q) => !usedQuestionIds.has(q.id)),
      items = [...spreadPracticeKinds(fresh), ...spreadPracticeKinds(bank.filter((q) => usedQuestionIds.has(q.id)))].slice(
        0,
        Math.min(count, bank.length),
      );
    items.forEach((q) => usedQuestionIds.add(q.id));
    const firstAttemptTotal = items.length;
    const seenAttempts = new Set();
    if (kind === "practice") practiceTotal = firstAttemptTotal;
    if (kind === "trainer") trainerTotal = firstAttemptTotal;
    let i = 0, score = 0, answered = null, picked = "", ordered = null, cachedOptions = null, optionsAt = -1, optionsLanguage = "", stageRendered = false, renderedLanguage = null;
    function show() {
      currentView = show;
      const t = lesson.i18n?.[lang()] || lesson.i18n?.ru;
      const title = kind === "practice" ? t.practiceTitle
        : kind === "trainer" ? t.trainerTitle : t.assessmentTitle;
      if (i >= items.length) {
        if (kind === "practice") {
          practiceScore = score;
          return runStage("trainer", 8);
        }
        if (kind === "trainer") {
          trainerScore = score;
          return runStage("assessment", 10);
        }
        assessmentScore = score;
        if (finalReviewItems.size) return runFinalReview(firstAttemptTotal);
        return renderResult(firstAttemptTotal);
      }
      const q = items[i];
      if (optionsAt !== i || optionsLanguage !== lang()) { cachedOptions = shuffle(localizedOptions(q)); optionsAt = i; optionsLanguage = lang(); }
      const opts = cachedOptions;
      const feedbackMarkup = answerFeedback(answered, picked, correctAnswer(q), {explanation:q.explanation?.[lang()] ?? q.explanation?.ru ?? "", transcript:q.audio || ""});
      const audio = q.audio
        ? `<button type="button" class="a1-audio" id="a1Listen">🔊 ${esc(U().listen)}</button>`
        : "";
      if (q.type === "ordering") {
        stageRendered = false;
        if (!ordered || ordered.questionId !== q.id) ordered = orderingState(q);
        r.innerHTML = `<div class="a1-lesson">${stepper(kind)}<div class="a1-kicker">${esc(currentLevel())} · ${esc(title)}</div><div class="a1-question-card"><div class="a1-counter">${i + 1} / ${items.length}</div>${audio}<h2>${esc(q.prompt?.[lang()] || q.prompt?.ru || q.prompt || "")}</h2>${orderingMarkup(ordered, answered)}${feedbackMarkup}</div></div>`;
        document.getElementById("a1Listen")?.addEventListener("click", () => speak(q.audio));
        if (answered === null) bindOrdering(r, ordered, show, value => check(q, value));
        else if (!answered) document.getElementById("a1FeedbackNext").onclick = next;
        return;
      }
      const taskHint = q.speakOut
        ? ({ru:"Прослушайте реплику, выберите ответ и произнесите весь диалог вслух.",uk:"Прослухайте репліку, оберіть відповідь і промовте весь діалог уголос.",en:"Listen to the line, choose a reply and say the whole dialogue aloud.",es:"Escucha la frase, elige una respuesta y di todo el diálogo en voz alta."})[lang()]
        : ({ru:"Выберите один правильный вариант.",uk:"Оберіть один правильний варіант.",en:"Choose one correct answer.",es:"Elige una respuesta correcta."})[lang()];
      const questionContent = `<div class="a1-counter">${i + 1} / ${items.length}</div>${audio}<h2>${esc(q.prompt?.[lang()] || q.prompt?.ru || q.prompt || "")}</h2><p class="a1-task-hint">${esc(taskHint||"")}</p><div class="a1-options">${opts.map((o, n) => `<button type="button" class="a1-option${answerClass(o, answered, picked, correctAnswer(q))}" ${q.optionsByLang && lang() !== "es" ? "" : 'lang="es" translate="no"'} data-option-index="${n}" ${answered !== null ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>${feedbackMarkup}`;
      const existingCard = stageRendered && renderedLanguage === lang() && r.querySelector?.(".a1-question-card");
      if (existingCard) existingCard.innerHTML = questionContent;
      else r.innerHTML = `<div class="a1-lesson">${stepper(kind)}<div class="a1-kicker">${esc(currentLevel())} · ${esc(title)}</div><div class="a1-question-card">${questionContent}</div></div>`;
      stageRendered = true; renderedLanguage = lang();
      document.getElementById("a1Listen")?.addEventListener("click", () => speak(q.audio));
      if (q.audio && answered === null) schedule(() => speak(q.audio), 0);
      r.querySelectorAll("[data-option-index]").forEach(
        (b) => (b.onclick = () => check(q, opts[+b.dataset.optionIndex])),
      );
      if (answered === false) document.getElementById("a1FeedbackNext").onclick = next;
    }
    function next() { i++; answered = null; picked = ""; ordered = null; show(); }
    function check(q, value) {
      if (answered !== null) return;
      const ok = value === correctAnswer(q);
      const firstAttempt = !seenAttempts.has(q.id);
      seenAttempts.add(q.id);
      answered = ok; picked = value;
      if (ok && firstAttempt) score++;
      if (!ok) {
        rememberMistake(q, value);
        // Retry this exact question after one or two other questions where possible.
        const gap = 1 + Math.floor(Math.random() * 2);
        items.splice(Math.min(i + 1 + gap, items.length), 0, q);
      }
      window.EsProfeLearningProgress?.recordPracticeAnswer?.(ok);
      show();
      if (ok) schedule(next, kind === "assessment" ? 350 : 650);
    }
    show();
  }
  function runFinalReview(assessmentTotal, optional = false) {
    remember("review");
    const r = root(), questions = [...(optional ? lessonMistakes : finalReviewItems).values()], total = questions.length;
    let index = 0, answered = null, picked = "", ordered = null, cachedOptions = null, optionsAt = -1, optionsLanguage = "", reviewRendered = false, renderedLanguage = null;
    function next() {
      index++; answered = null; picked = ""; ordered = null;
      if (index >= total) return renderResult(assessmentTotal, !optional);
      show();
    }
    function finish(q, value) {
      if (answered !== null) return;
      picked = value; answered = value === correctAnswer(q);
      if (answered) {
        if (!optional) {
          finalReviewItems.delete(q.id);
          if (questions[index].trackWeak !== false && q.tag) {
            weak[q.tag] = Math.max(0, (weak[q.tag] || 0) - 1);
            if (!weak[q.tag]) delete weak[q.tag];
          }
        }
        show();
        schedule(next, 800);
      } else {
        show();

      }
    }
    function show() {
      currentView = show;
      const entry = questions[index], q = entry.question;
      if (optionsAt !== index || optionsLanguage !== lang()) { cachedOptions = shuffle(localizedOptions(q)); optionsAt = index; optionsLanguage = lang(); }
      const opts = cachedOptions;
      const labels = ({ru:['Повторение ошибок','Пройдите ошибочные задания ещё раз.','Ваш прежний ответ'],uk:['Повторення помилок','Пройдіть помилкові завдання ще раз.','Ваша попередня відповідь'],en:['Review mistakes','Try each missed task once more.','Your previous answer'],es:['Repaso de errores','Resuelve de nuevo las actividades con errores.','Tu respuesta anterior']})[lang()] || ['Review mistakes','Try each missed task once more.','Your previous answer'];
      const audio = q.audio ? `<button type="button" class="a1-audio" id="a1Listen">🔊 ${esc(U().listen)}</button>` : "";
      if (q.type === "ordering" && !ordered) ordered = orderingState(q);
      const options = ordered ? orderingMarkup(ordered, answered) : `<div class="a1-options">${opts.map((o, n) => `<button type="button" class="a1-option${answerClass(o, answered, picked, correctAnswer(q))}" data-final-index="${n}" ${answered !== null ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>`;
      const questionContent = `<div class="a1-counter">${index + 1} / ${total}</div><p>${esc(labels[1])}</p>${audio}<h2>${esc(q.prompt?.[lang()] || q.prompt?.ru || q.prompt || "")}</h2><p>${esc(labels[2])}: ${esc(entry.wrongAnswer)}</p>${options}${answerFeedback(answered, picked, correctAnswer(q), {retry:true, explanation:q.explanation?.[lang()] ?? q.explanation?.ru ?? ""})}`;
      const existingCard = reviewRendered && renderedLanguage === lang() && r.querySelector?.(".a1-question-card");
      if (existingCard) existingCard.innerHTML = questionContent;
      else r.innerHTML = `<div class="a1-lesson">${stepper("review")}<div class="a1-kicker">${esc(currentLevel())} · ${esc(labels[0])}</div><div class="a1-question-card">${questionContent}</div></div>`;
      reviewRendered = true; renderedLanguage = lang();
      document.getElementById("a1Listen")?.addEventListener("click", () => speak(q.audio));
      if (answered === false) document.getElementById("a1FeedbackNext").onclick = () => { answered = null; picked = ""; ordered = null; show(); };
      if (ordered) { if (answered === null) bindOrdering(r, ordered, show, value => finish(q, value)); }
      else r.querySelectorAll("[data-final-index]").forEach(button => button.onclick = () => finish(q, opts[+button.dataset.finalIndex]));
    }
    show();
  }
  function renderHomework(total, returnToExplanation = false) {
    remember('homework');
    const r = root();
    // Prefer original homework questions, then fill remaining places from the lesson bank.
    const newQuestions = spreadPracticeKinds(shuffle(lesson.homeworkBank || [])).slice(0, 10);
    const review = shuffle(lesson.homeworkReview || []).slice(0, Math.min(2, Math.max(0, 10 - newQuestions.length))).map(q => ({...q, homeworkReview: true}));
    const excluded = new Set(lesson.homeworkExcludedIds || []);
    const remaining = spreadPracticeKinds(shuffle((lesson.questionBank || []).filter(q => !excluded.has(q.id)))).slice(0, Math.max(0, 10 - newQuestions.length - review.length));
    const questions = [...newQuestions, ...review, ...remaining].map(q => {
      const count = (q.options || q.optionsByLang?.ru || []).length;
      return { q, order: shuffle(Array.from({length: count}, (_, i) => i)), selected: [], choice: null };
    });
    if (!questions.length) return renderResult(total, false);
    let checked = false, revealed = false;
    const local = value => typeof value === 'object' && value !== null ? (value[lang()] ?? value.ru ?? '') : (value ?? '');
    const selectedText = item => {
      const options = localizedOptions(item.q);
      return item.q.type === 'ordering' ? item.selected.map(i => options[i]).join(' ') : item.choice === null ? '' : (options[item.choice] ?? '');
    };
    function show() {
      currentView = show;
      const L = ({
        ru:{title:'Домашняя работа',intro:'Выберите ответы и соберите предложения. В конце проверьте результат.',choose:'Выберите ответ',clear:'Очистить',back:'Назад',next:'Далее',check:'Проверить',result:'К результату урока',show:'Показать правильные ответы',hide:'Скрыть правильные ответы',retry:'Пройти заново',correct:'Верно',wrong:'Ошибка',empty:'Нет ответа',answer:'Правильный ответ',score:'Результат',correctCount:'Правильно',wrongCount:'Неправильно',emptyCount:'Без ответа',picked:'Ваш ответ'},
        uk:{title:'Домашнє завдання',intro:'Оберіть відповіді та складіть речення. Наприкінці перевірте результат.',choose:'Оберіть відповідь',clear:'Очистити',back:'Назад',next:'Далі',check:'Перевірити',result:'До результату уроку',show:'Показати правильні відповіді',hide:'Приховати правильні відповіді',retry:'Пройти заново',correct:'Правильно',wrong:'Помилка',empty:'Немає відповіді',answer:'Правильна відповідь',score:'Результат',correctCount:'Правильно',wrongCount:'Неправильно',emptyCount:'Без відповіді',picked:'Ваша відповідь'},
        en:{title:'Homework',intro:'Choose answers and build the sentences. Check your result at the end.',choose:'Choose an answer',clear:'Clear',back:'Back',next:'Next',check:'Check answers',result:'Lesson result',show:'Show correct answers',hide:'Hide correct answers',retry:'Try again',correct:'Correct',wrong:'Incorrect',empty:'No answer',answer:'Correct answer',score:'Result',correctCount:'Correct',wrongCount:'Incorrect',emptyCount:'Unanswered',picked:'Your answer'},
        es:{title:'Tarea',intro:'Elige las respuestas y ordena las frases. Comprueba el resultado al final.',choose:'Elige una respuesta',clear:'Borrar',back:'Atrás',next:'Siguiente',check:'Comprobar',result:'Resultado de la lección',show:'Mostrar respuestas correctas',hide:'Ocultar respuestas correctas',retry:'Volver a empezar',correct:'Correcto',wrong:'Incorrecto',empty:'Sin respuesta',answer:'Respuesta correcta',score:'Resultado',correctCount:'Correctas',wrongCount:'Incorrectas',emptyCount:'Sin responder',picked:'Tu respuesta'}
      })[lang()] || {};
      const score = questions.filter(item => selectedText(item) !== '' && selectedText(item) === local(correctAnswer(item.q))).length;
      const empty = questions.filter(item => !selectedText(item)).length;
      const wrong = questions.length - score - empty;
      const rows = questions.map((item, index) => {
        const q = item.q, opts = localizedOptions(q), value = selectedText(item), answer = local(correctAnswer(q));
        const state = !checked ? '' : !value ? 'empty' : value === answer ? 'correct' : 'wrong';
        const status = checked ? `<span class="b1-hw-status">${esc(L[state])}</span>` : '';
        let input;
        if (q.type === 'ordering') {
          input = `<div><div class="b1-hw-selected" aria-live="polite">${esc(value || '…')}</div>${checked ? '' : `<div class="b1-hw-words">${item.order.map(i => `<button type="button" data-hw-word="${index}" data-hw-index="${i}" ${item.selected.includes(i) ? 'disabled' : ''}>${esc(opts[i])}</button>`).join('')}<button type="button" data-hw-clear="${index}">${esc(L.clear)}</button></div>`}</div>`;
        } else {
          input = checked ? `<div class="b1-hw-selected">${esc(value || L.empty)}</div>` : `<select data-hw-choice="${index}" aria-label="${esc(L.choose)}"><option value="">${esc(L.choose)}</option>${item.order.map(i => `<option value="${i}" ${item.choice === i ? 'selected' : ''}>${esc(opts[i])}</option>`).join('')}</select>`;
        }
        const reviewLabel = q.homeworkReview ? ({ru:'Повторение',uk:'Повторення',en:'Review',es:'Repaso'})[lang()] : '';
        return `<li class="b1-hw-item ${state}"><div class="b1-hw-row"><div>${reviewLabel ? `<span class="b1-hw-review">${esc(reviewLabel)} · </span>` : ''}<strong>${esc(local(q.question || q.prompt))}</strong> ${status}</div>${input}</div>${checked && revealed ? `<p class="b1-hw-answer">${esc(L.answer)}: <strong>${esc(answer)}</strong></p>` : ''}</li>`;
      }).join('');
      const vocabularyTitle = (lesson.level === 'B1' ? {ru:'Новые слова',uk:'Нові слова',en:'New words',es:'Vocabulario'} : {ru:'Слова для домашней работы',uk:'Слова для домашнього завдання',en:'Homework vocabulary',es:'Vocabulario de la tarea'})[lang()] || 'Vocabulary';
      const vocabulary = (lesson.homeworkVocabulary || []).map(x => `<span><b>${esc(x.word)}</b> — ${esc(local(x.translations))}</span>`).join('');
      const returnLabel = returnToExplanation ? ({ru:'К уроку',uk:'До уроку',en:'Back to lesson',es:'Volver a la lección'})[lang()] : L.result;
      r.innerHTML = `<div class="a1-lesson"><div class="a1-result b1-homework"><h2>${esc(L.title)}</h2><p class="b1-hw-summary" aria-live="polite">${esc(checked ? `${L.score}: ${score} / ${questions.length} · ${L.correctCount}: ${score} · ${L.wrongCount}: ${wrong} · ${L.emptyCount}: ${empty}` : L.intro)}</p>${vocabulary ? `<div class="b1-hw-vocabulary"><strong>${esc(vocabularyTitle)}:</strong><div>${vocabulary}</div></div>` : ""}<ol>${rows}</ol><div class="a1-result-actions">${!checked ? `<button type="button" class="grammar-primary" id="homeworkCheck">${esc(L.check)}</button>` : ''}${checked ? `<button type="button" class="grammar-primary" id="homeworkReveal">${esc(revealed ? L.hide : L.show)}</button><button type="button" id="homeworkRetry">${esc(L.retry)}</button>` : ''}<button type="button" id="homeworkResult">${esc(returnLabel)}</button></div></div></div>`;
      r.querySelectorAll('[data-hw-choice]').forEach(el => { el.onchange = () => { questions[Number(el.dataset.hwChoice)].choice = el.value === '' ? null : Number(el.value); }; });
      r.querySelectorAll('[data-hw-word]').forEach(el => { el.onclick = () => { questions[Number(el.dataset.hwWord)].selected.push(Number(el.dataset.hwIndex)); show(); }; });
      r.querySelectorAll('[data-hw-clear]').forEach(el => { el.onclick = () => { questions[Number(el.dataset.hwClear)].selected = []; show(); }; });
      document.getElementById('homeworkCheck')?.addEventListener('click', () => { checked = true; show(); });
      document.getElementById('homeworkReveal')?.addEventListener('click', () => { revealed = !revealed; show(); });
      document.getElementById('homeworkRetry')?.addEventListener('click', () => { for (const item of questions) { item.choice = null; item.selected = []; } checked = false; revealed = false; show(); });
      document.getElementById('homeworkResult').onclick = () => returnToExplanation ? renderExplanation() : renderResult(total, false);
    }
    show();
  }
  function renderResult(total, save = true) {
    remember("result");
    currentView = () => renderResult(total, false);
    const r = root(),
      t = lesson.i18n?.[lang()] || lesson.i18n?.ru,
      percent = total ? Math.round((assessmentScore / total) * 100) : 0,
      weakTags = Object.entries(weak).sort((a, b) => b[1] - a[1]),
      passed = percent >= PASS(),
      msg = passed ? (weakTags.length ? U().almost : U().mastered) : U().again;
    if (save && document.documentElement.dataset.learningMode === "free" && passed && weakTags.length === 0) {
      window.EsProfeSessionProgress?.markLessonCleared?.(currentLevel(), lesson.id);
    }
    if (save) window.EsProfeLearningProgress?.recordLessonResult?.(currentLevel(), lesson.id, {
      percent,
      practice: practiceScore,
      trainer: trainerScore,
      assessment: assessmentScore,
      weakSpots: Object.fromEntries(weakTags),
      reviewTags: [...reviewTags],
      nextLessonId: lesson.nextLessonId,
    });
    const mistakeLabels = ({ru:['Задания с ошибками','Правильный ответ','Повторить ошибки'],uk:['Завдання з помилками','Правильна відповідь','Повторити помилки'],en:['Questions missed','Correct answer','Review mistakes'],es:['Actividades con errores','Respuesta correcta','Repasar errores']})[lang()] || ['Questions missed','Correct answer','Review mistakes'];
    const mistakes = [...lessonMistakes.values()];
    const mistakeSummary = mistakes.length ? `<section class="b1-mistake-summary"><h3>${esc(mistakeLabels[0])} · ${mistakes.length}</h3><div class="b1-mistake-items">${mistakes.map(({question:q})=>`<div><span>${esc(q.prompt?.[lang()] || q.prompt?.ru || q.prompt || "")}</span><small>${esc(mistakeLabels[1])}: ${esc(correctAnswer(q))}</small></div>`).join("")}</div></section>` : "";
    r.innerHTML = `<div class="a1-lesson">${stepper(stage)}<div class="a1-result"><div class="a1-score">${percent}%</div><h2>${esc(msg)}</h2><p>${esc(t.resultTitle)}: ${assessmentScore}/${total} · ${U().practice}: ${practiceScore}/${practiceTotal} · ${U().trainer}: ${trainerScore}/${trainerTotal}</p><h3>${U().weak}</h3><div class="a1-weak-list">${weakTags.length ? weakTags.map(([k, v]) => `<span>${esc(ruleForTag(k)[0])} · ${v}</span>`).join("") : esc(U().noWeak)}</div><div class="a1-result-actions">${hasHomework() ? `<button class="grammar-primary" id="b1Homework">${esc(({ru:"Домашняя работа",uk:"Домашнє завдання",en:"Homework",es:"Tarea"})[lang()] || "Homework")}</button>` : ""}${mistakes.length ? `<button class="grammar-primary" id="b1ReviewMistakes">${esc(mistakeLabels[2])}</button>` : weakTags.length ? `<button class="grammar-primary" id="a1Review">${U().reviewErrors}</button>` : ""}<button id="a1Repeat">${U().repeat}</button><button id="a1Route">${U().route.replace("A1", currentLevel())}</button></div>${mistakeSummary}</div></div>`;
    const resultLevel = currentLevel();
    if (["B1","B2"].includes(resultLevel) && window.EsProfeJourneyMap && window.EsProfeCourseCatalogs?.[resultLevel]) {
      const resultNode = r.querySelector(".a1-result");
      const mapNode = document.createElement("div");
      mapNode.className = "b1-result-map";
      resultNode?.appendChild(mapNode);
      const resultLessonId = lesson.id;
      const mode = document.documentElement.dataset.learningMode || "free";
      window.EsProfeCourseCatalogs[resultLevel].catalog().then(data => {
        if (!mapNode.isConnected || lesson?.id !== resultLessonId || currentLevel() !== resultLevel || stage !== "result") return;
        mapNode.innerHTML = window.EsProfeJourneyMap.render(Object.entries(data.lessons || {}), {
          level: resultLevel, mode, lang: lang(), progress: window.getProgressData?.()
        });
      }).catch(error => console.error("Unable to load result map", error));
    }
    document.getElementById("b1Homework")?.addEventListener("click", () => renderHomework(total));
    document.getElementById("b1ReviewMistakes")?.addEventListener("click", () => runFinalReview(total, true));
    document
      .getElementById("a1Review")
      ?.addEventListener("click", renderReview);
    document.getElementById("a1Repeat").onclick = () => {
      practiceScore = trainerScore = assessmentScore = 0;
      weak = {};
      finalReviewItems = new Map();
      lessonMistakes = new Map();
      usedQuestionIds = new Set();
      stageTrail = [];
      stage = "";
      explanationPageIndex = 0;
      examplePageIndex = 0;
      listeningState = null;
      renderExplanation();
    };
    document.getElementById("a1Route").onclick = () =>
      openCurrentRoute();
  }
  function ruleForTag(tag) {
    const t = lesson.i18n?.[lang()] || lesson.i18n?.ru,
      idx = (lesson.ruleTags || {})[tag];
    return Number.isInteger(idx) ? t.rules?.[idx] || [tag, ""] : [tag, ""];
  }
  function renderReview() {
    remember("review");
    currentView = renderReview;
    const r = root(),
      t = lesson.i18n?.[lang()] || lesson.i18n?.ru,
      items = Object.entries(weak).sort((a, b) => b[1] - a[1]);
    r.innerHTML = `<div class="a1-lesson">${stepper(stage)}<h2>${esc(t.reviewTitle)}</h2>${items
      .map(([tag, count]) => {
        const rule = ruleForTag(tag);
        return `<article class="a1-review-card"><h3>${esc(rule[0])} <small>× ${count}</small></h3><p>${esc(rule[1])}</p><button type="button" class="grammar-primary" data-fix-tag="${esc(tag)}">${U().fix}</button></article>`;
      })
      .join("")}<button id="a1Route">${U().route.replace("A1", currentLevel())}</button></div>`;
    r.querySelectorAll("[data-fix-tag]").forEach(
      (b) => (b.onclick = () => runWeak(b.dataset.fixTag)),
    );
    document.getElementById("a1Route").onclick = () =>
      openCurrentRoute();
  }
  function runWeak(tag, { focus = true } = {}) {
    remember("review");
    const pool = (lesson.questionBank || []).filter((q) => q.tag === tag),
      r = root();
    if (!pool.length) return renderReview();
    const personal = document.documentElement.dataset.learningMode === "course" && !!window.EsProfeStudentAccount?.user;
    const shuffled = shuffle(pool), target = personal ? 3 : 1;
    const questions = Array.from({length:target}, (_,i)=>shuffled[i % shuffled.length]);
    let index = 0, q = questions[0], answered = null, picked = "";
    let ordered = q.type === "ordering" ? orderingState(q) : null;
    function finish(value) {
      if (answered !== null) return;
      const ok = value === correctAnswer(q);
      answered = ok; picked = value;
      show();
      if (!ok) return;
      schedule(() => {
        index++;
        if(index >= questions.length) {
          delete weak[tag];
          window.EsProfeLearningProgress?.clearWeakSpot?.(currentLevel(),lesson.id,tag);
          return renderReview();
        }
        q=questions[index];answered=null;picked="";ordered=q.type === "ordering" ? orderingState(q) : null;show();
      },800);
    }
    function show() {
      currentView = show;
      const opts = shuffle(localizedOptions(q)), rule = ruleForTag(tag);
      const feedbackMarkup = answerFeedback(answered, picked, correctAnswer(q), {retry:true, explanation:q.explanation?.[lang()] ?? q.explanation?.ru ?? "", note:answered === true && index+1 === questions.length ? U().fixed : ""});
      const bindRetry = () => { if (answered === false) document.getElementById("a1FeedbackNext").onclick = () => { answered=null; picked=""; ordered=q.type === "ordering" ? orderingState(q) : null; show(); }; };
      if (ordered) {
        r.innerHTML = `<div class="a1-lesson" id="a1TargetedReview" tabindex="-1"><div class="a1-review-focus">🔁 ${esc(U().reviewing)}: ${esc(rule[0])}</div>${stepper("review")}<div class="a1-counter">${index + 1} / ${questions.length}</div><article class="a1-review-card"><h3>${esc(rule[0])}</h3><p>${esc(rule[1])}</p></article><div class="a1-question-card"><h2>${esc(q.prompt?.[lang()] || q.prompt?.ru || q.prompt || "")}</h2>${orderingMarkup(ordered, answered)}${feedbackMarkup}</div></div>`;
        if (answered === null) bindOrdering(r, ordered, show, finish);
        else bindRetry();
        return;
      }
      const audio = q.audio ? `<button type="button" class="a1-audio" id="a1Listen">🔊 ${esc(U().listen)}</button>` : "";
      r.innerHTML = `<div class="a1-lesson" id="a1TargetedReview" tabindex="-1"><div class="a1-review-focus">🔁 ${esc(U().reviewing)}: ${esc(rule[0])}</div>${stepper("review")}<div class="a1-counter">${index + 1} / ${questions.length}</div><article class="a1-review-card"><h3>${esc(rule[0])}</h3><p>${esc(rule[1])}</p></article><div class="a1-question-card">${audio}<h2>${esc(q.prompt?.[lang()] || q.prompt?.ru || q.prompt || "")}</h2><div class="a1-options">${opts.map((o, n) => `<button type="button" class="a1-option${answerClass(o, answered, picked, correctAnswer(q))}" data-weak-index="${n}" ${answered !== null ? "disabled" : ""}>${esc(o)}</button>`).join("")}</div>${feedbackMarkup}</div></div>`;
      if (focus) {
        const target = document.getElementById("a1TargetedReview");
        target?.scrollIntoView?.({ behavior:"smooth", block:"start" });
        target?.classList?.add("a1-review-focus-pulse");
        focus = false;
      }
      document.getElementById("a1Listen")?.addEventListener("click", () => speak(q.audio));
      if (q.audio && answered === null) schedule(() => speak(q.audio), 0);
      r.querySelectorAll("[data-weak-index]").forEach(
        (b) =>
          (b.onclick = () => {
            if (answered !== null) return;
            finish(opts[+b.dataset.weakIndex]);
          }),
      );
      bindRetry();
    }
    show();
  }
  async function open(id, { reviewTag, level = "A1", resume = null } = {}) {
    if (!id) return;
    leaveView();
    const token = {};
    lastOpen = token;
    try {
      const catalog = level === "A1" ? window.EsProfeA1Catalog : window.EsProfeCourseCatalogs?.[level];
      if (!catalog?.lesson) throw new Error(`Catalog not available: ${level}`);
      const [x, meta] = await Promise.all([catalog.lesson(id), catalog.entry?.(id) || Promise.resolve(null)]);
      if (lastOpen !== token) return;
      if (!x || (x.level && x.level !== level)) throw new Error(`Lesson not found: ${level}/${id}`);
      lesson = { ...x, level, questionBank: localizeSpanishPrompts(id, x.questionBank), routeCity: meta?.city || "", routeCityImage: meta?.cityImage || meta?.image || "" };
      if (typeof CustomEvent === "function") document.dispatchEvent(new CustomEvent("esprofe:lessonOpened", { detail: { level, id } }));
      explanationPageIndex = 0;
      listeningState = null;
      // Every vocabulary lesson uses the same sequence: preview with translation,
      // then active recall in both directions with delayed retries for mistakes.
      if (Array.isArray(lesson.flashcards)) lesson.activeRecall = true;
      stage = "";
      stageTrail = [];
      practiceScore = trainerScore = assessmentScore = 0;
      practiceTotal = 6;
      trainerTotal = 8;
      usedQuestionIds = new Set();
      weak = {};
      finalReviewItems = new Map();
      lessonMistakes = new Map();
      reviewTags = new Set();
      if (reviewTag) {
        setView();
        const saved = window.getProgressData?.();
        for (const item of Object.values(saved?.reviewQueue || {})) {
          if (item.level === level && item.lessonId === id && item.active !== false && item.mistakes > 0) weak[item.tag] = item.mistakes;
        }
        renderReview();
        if (weak[reviewTag]) runWeak(reviewTag, { focus: true });
      } else if (resume && ["examples","practice","trainer","assessment"].includes(resume.stage) && resume.level===level && resume.id===id) {
        renderExplanation();
        practiceScore=Number(resume.practiceScore)||0;trainerScore=Number(resume.trainerScore)||0;
        practiceTotal=Number(resume.practiceTotal)||6;trainerTotal=Number(resume.trainerTotal)||8;
        weak=resume.weak && typeof resume.weak==="object" ? {...resume.weak} : {};
        usedQuestionIds=new Set(Array.isArray(resume.usedQuestionIds)?resume.usedQuestionIds:[]);
        finalReviewItems=new Map(Array.isArray(resume.finalReviewItems)?resume.finalReviewItems:[]);
        lessonMistakes=new Map(Array.isArray(resume.lessonMistakes)?resume.lessonMistakes:[]);
        reviewTags=new Set(Array.isArray(resume.reviewTags)?resume.reviewTags:[]);
        openStage(resume.stage);
      } else renderExplanation();
    } catch (e) {
      if (lastOpen !== token) return;
      console.error(e);
      if (root())
        root().innerHTML = `<div class="a1-lesson"><p>Урок пока недоступен.</p></div>`;
    }
  }
  function onTopic(e) {
    const id = e?.detail?.topicId || e?.detail?.lessonId;
    if (id) open(id);
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-action]")) { leaveView(); lastOpen = null; }
    const back = e.target.closest("[data-a1-go-back]");
    if (back) {
      goBack();
      return;
    }
    const route = e.target.closest("[data-a1-go-route]");
    if (route) {
      leaveView();
      lastOpen = null;
      openCurrentRoute();
      return;
    }
    const target = e.target.closest("[data-a1-step]");
    if (target && !target.disabled) openStage(target.dataset.a1Step);
  });
  document.addEventListener("esprofe:a1Topic", onTopic);
  document.addEventListener("esprofe:reviewWeakSpot", (event) => {
    const { level, lessonId, tag } = event.detail || {};
    if (level && lessonId && tag && (level === "A1" || window.EsProfeCourseCatalogs?.[level])) {
      // The personal-course button must open this precise retry. Do not let
      // later generic navigation listeners replace it with the A1 catalogue.
      event.stopImmediatePropagation?.();
      open(lessonId, { reviewTag: tag, level });
    }
  });
  document.addEventListener("esprofe:languageChanged", () => {
    if (lesson && currentView && document.querySelector(".a1-lesson")) currentView();
  });
  // Search opens lessons in free mode; it never completes a stage or records an attempt.
  window.EsProfeShowSearchMatch = ({ query, hit, highlighted }) => {
    if (!lesson || !query || !hit || typeof highlighted !== "function") return false;
    const fold = value => String(value || "").toLocaleLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
    const needle = fold(query).trim();
    const examples = lesson.examples || [];
    const exampleFound = hit.section === "examples" && examples.some(example =>
      fold(example.word).includes(needle) || fold(example.translations?.[lang()] || example.translations?.ru).includes(needle));
    if (exampleFound) renderExamples();
    if (hit.section === "explanation" || exampleFound) {
      const pages = lesson.explanationPages?.[lang()] || lesson.explanationPages?.ru;
      if (hit.section === "explanation" && Array.isArray(pages) && pages.length) {
        const pageText = html => { const template=document.createElement("template"); template.innerHTML=html; return fold(template.content.textContent); };
        let index = pages.findIndex(page => pageText(page).includes(fold(hit.text)));
        if (index < 0) index = pages.findIndex(page => pageText(page).includes(needle));
        if (index >= 0 && index !== explanationPageIndex) { explanationPageIndex=index; renderExplanation(); }
      }
      const container = root()?.querySelector(".a1-lesson");
      if (container && needle) {
        const walker = document.createTreeWalker(container, 4), nodes=[];
        while (walker.nextNode()) {
          const node=walker.currentNode, parent=node.parentElement;
          if (parent && !parent.closest("select, option, script, style, svg, mark") && (!parent.closest("button") || (exampleFound && parent.closest("button.a1-example"))) && fold(node.nodeValue).includes(needle)) nodes.push(node);
        }
        let first = null;
        for (const node of nodes) {
          const wrapper=document.createElement("span"); wrapper.innerHTML=highlighted(node.nodeValue, query);
          const fragment=document.createDocumentFragment();
          while (wrapper.firstChild) { const child=wrapper.firstChild; if (!first && child.nodeName === "MARK") first=child; fragment.appendChild(child); }
          node.replaceWith(fragment);
        }
        if (first) { first.scrollIntoView({block:"center",behavior:"smooth"}); return true; }
      }
    }
    const container=root()?.querySelector(".a1-lesson"); if (!container) return false;
    const labels={ru:"Найденный фрагмент",uk:"Знайдений фрагмент",en:"Matching passage",es:"Fragmento encontrado"};
    const notes={ru:"Фрагмент может находиться в примерах, упражнении или другом языке урока.",uk:"Фрагмент може бути у прикладах, вправі або іншій мові уроку.",en:"This passage may appear in an example, exercise, or another lesson language.",es:"Este fragmento puede aparecer en un ejemplo, ejercicio u otro idioma de la lección."};
    const panel=document.createElement("aside"); panel.className="lesson-search-match"; panel.setAttribute("role","region");
    panel.innerHTML=`<strong>${esc(labels[lang()] || labels.ru)}</strong><p>${highlighted(hit.text, query)}</p><small>${esc(notes[lang()] || notes.ru)}</small>`;
    container.prepend(panel); panel.scrollIntoView({block:"center",behavior:"smooth"}); return false;
  };
  window.openA1Lesson = open;
  window.openCourseLesson = (level, id, options = {}) => open(id, { ...options, level });
})();

