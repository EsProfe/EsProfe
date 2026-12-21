"use strict";
(function () {
  const copy = {
    ru: { label: "Поиск", placeholder: "Поиск уроков, тем или слов...", empty: "Ничего не найдено", error: "Поиск недоступен. Попробуйте ещё раз." },
    uk: { label: "Пошук", placeholder: "Пошук уроків, тем або слів...", empty: "Нічого не знайдено", error: "Пошук недоступний. Спробуйте ще раз." },
    en: { label: "Search", placeholder: "Search lessons, topics or words...", empty: "No results found", error: "Search is unavailable. Please try again." },
    es: { label: "Buscar", placeholder: "Buscar lecciones, temas o palabras...", empty: "No se han encontrado resultados", error: "La búsqueda no está disponible. Inténtalo de nuevo." }
  };
  const language = () => document.getElementById("language")?.value || "ru";
  const esc = v => String(v ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function folded(value) {
    return String(value || "").toLocaleLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  }
  function highlighted(value, query) {
    const text = String(value || ""), needle = folded(query).trim();
    if (!needle) return esc(text);
    let normalized = "", offsets = [];
    for (let i = 0; i < text.length;) {
      const point = text.codePointAt(i), char = String.fromCodePoint(point), part = folded(char);
      for (let j = 0; j < part.length; j++) offsets.push([i, i + char.length]);
      normalized += part; i += char.length;
    }
    let out = "", cursor = 0, pos = 0, found;
    while ((found = normalized.indexOf(needle, pos)) !== -1) {
      const begin = offsets[found]?.[0], end = offsets[found + needle.length - 1]?.[1];
      if (begin == null || end == null) break;
      out += esc(text.slice(cursor, begin)) + '<mark class="search-highlight">' + esc(text.slice(begin, end)) + '</mark>';
      cursor = end; pos = found + needle.length;
    }
    return out + esc(text.slice(cursor));
  }
  function init() {
    const input = document.getElementById("siteSearch"), box = document.getElementById("siteSearchResults");
    if (!input || !box) return;
    let timer, revision = 0, shownHits = [], shownGroups = [];
    const text = () => copy[language()] || copy.ru;
    function labels() {
      input.placeholder = text().placeholder;
      const label = document.querySelector('label[for="siteSearch"]');
      if (label) label.textContent = text().label;
      input.setAttribute("aria-controls", box.id);
      input.setAttribute("aria-expanded", String(!box.hidden));
    }
    function close() {
      clearTimeout(timer); revision++; box.hidden = true;
      input.setAttribute("aria-expanded", "false");
    }
    async function render(query, version) {
      if (query.trim().length < 2) { close(); box.innerHTML = ""; return; }
      try {
        const results = await (window.EsProfeCourseCatalog.searchContent ? window.EsProfeCourseCatalog.searchContent(query) : window.EsProfeCourseCatalog.search(query, { level: "A1" }));
        if (version !== revision) return;
        const sectionNames={ru:{explanation:"Объяснение",examples:"Примеры",practice:"Практика",vocabulary:"Словарь"},uk:{explanation:"Пояснення",examples:"Приклади",practice:"Практика",vocabulary:"Словник"},en:{explanation:"Explanation",examples:"Examples",practice:"Practice",vocabulary:"Vocabulary"},es:{explanation:"Explicación",examples:"Ejemplos",practice:"Práctica",vocabulary:"Vocabulario"}};
        shownHits = []; shownGroups = [];
        box.innerHTML = results.length ? results.map(item => {
          const title = window.EsProfeCourseCatalog.localized(item.title, language());
          const labels={...(sectionNames[language()]||sectionNames.ru),...({ru:{topic:"Тема",homework:"Домашнее задание"},uk:{topic:"Тема",homework:"Домашнє завдання"},en:{topic:"Topic",homework:"Homework"},es:{topic:"Tema",homework:"Tarea"}}[language()]||{})};
          const levelLabel=item.level==="library"?({ru:"Аудиобиблиотека",uk:"Аудіобібліотека",en:"Audio library",es:"Audioteca"})[language()]||"Audio library":item.level==="teacher"?({ru:"Уроки с преподавателем",uk:"Уроки з викладачем",en:"Teacher lessons",es:"Clases con profesor"})[language()]||"Teacher lessons":item.level==="trainer"?({ru:"Тренажёр",uk:"Тренажер",en:"Trainer",es:"Entrenador"})[language()]||"Trainer":item.level==="page"?({ru:"Сайт",uk:"Сайт",en:"Website",es:"Web"})[language()]||"Website":item.level||"A1";
          const details=(item.matches||[]).map(hit=>shownHits.push({ ...hit, id:item.id, level:item.level || "A1" })-1);
          const detail=n=>{const hit=shownHits[n];return `<li><button type="button" class="site-search-hit" data-search-hit="${n}"><b>${esc(labels[hit.section]||hit.section)}:</b> ${highlighted(hit.text, query)}</button></li>`;};
          const group=shownGroups.push({details,detail})-1;
          const more=details.length>1 ? `<details data-search-group="${group}"><summary>${esc(({ru:'Другие совпадения',uk:'Інші збіги',en:'More matches',es:'Más coincidencias'})[language()]||'Другие совпадения')} (${details.length-1})</summary><ul></ul></details>` : '';
          return `<div class="site-search-group"><button type="button" class="site-search-result" data-lesson="${esc(item.id)}" data-level="${esc(item.level||'A1')}"><strong>${esc(levelLabel)} · ${esc(title[0])}</strong><small>${esc(title[1])}</small></button>${details.length?`<ul class="site-search-first">${detail(details[0])}</ul>${more}`:''}</div>`;
        }).join("") : `<div class="site-search-empty">${esc(text().empty)}</div>`;
        box.hidden = false; labels();
      } catch (error) {
        if (version !== revision) return;
        console.error("EsProfe search failed", error);
        box.innerHTML = `<div class="site-search-empty" role="status">${esc(text().error)}</div>`;
        box.hidden = false; labels();
      }
    }
    function search() {
      clearTimeout(timer); const version = ++revision;
      if (input.value.trim().length < 2) { close(); box.innerHTML = ""; return; }
      timer = setTimeout(() => render(input.value, version), 140);
    }
    async function open(id, level = "A1", hit = null) {
      const query = input.value.trim(); close(); input.value = "";
      // Open the shared lesson directly: no intermediate curriculum request or timed delay.
      try { 
        if (level === "library") { window.location.href="/audiobooks/?lang="+encodeURIComponent(language())+(id==="audio-library"?"":"&book="+encodeURIComponent(id)); return; }
        if (level === "page" && id === "home") { window.EsProfePlatform.openHome(); return; }
        if (level === "trainer") {
          const lang=encodeURIComponent(language()), q=encodeURIComponent(query), match=Number.isInteger(hit?.index)?"&match="+hit.index:"";
          if (/^question-\d+$/.test(id)) window.location.href="/question-trainer/questions.html?lang="+lang+"&card="+id.slice(9)+"&search="+q+match;
          else if(id==="numbers") window.location.href="/number-trainer/?lang="+lang+"&search="+q+match;
          else if(/^habla-\d+$/.test(id)) window.location.href="https://trainer.esprofe.es/";
          return;
        }
        if (level === "teacher") { const lang = language() === "es" ? "en" : language(); window.location.href = "/clase/?lesson=" + encodeURIComponent(id) + "&lang=" + encodeURIComponent(lang) + "&search=" + encodeURIComponent(query) + (hit ? "&section=" + encodeURIComponent(hit.section) + (Number.isInteger(hit.index) ? "&match=" + hit.index : "") : ""); return; } if (level === "A2" || level === "B1") await window.EsProfePlatform.openSharedLesson(level, id); else await window.EsProfePlatform.openLesson(id); if (hit && window.EsProfeShowSearchMatch) window.EsProfeShowSearchMatch({ query, hit, highlighted }); }
      catch (error) { console.error("EsProfe search navigation failed", error); }
    }
    input.addEventListener("input", search);
    input.addEventListener("keydown", event => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowDown" && !box.hidden) {
        event.preventDefault(); box.querySelector("[data-lesson]")?.focus();
      }
      if (event.key === "Enter" && !box.hidden) {
        const result = box.querySelector("[data-lesson]");
        if (result) { event.preventDefault(); open(result.dataset.lesson, result.dataset.level, shownHits.find(hit => hit.id === result.dataset.lesson && hit.level === (result.dataset.level || "A1")) || null); }
      }
    });
    box.addEventListener("toggle", event => { const target=event.target; if(!target.open||target.dataset?.searchGroup===undefined)return; const group=shownGroups[Number(target.dataset.searchGroup)], list=target.querySelector("ul"); if(group&&list&&!list.children.length)list.innerHTML=group.details.slice(1).map(group.detail).join(""); }, true);
    box.addEventListener("click", event => {
      const match = event.target.closest("[data-search-hit]");
      if (match?.dataset.searchHit !== undefined) { const hit=shownHits[Number(match.dataset.searchHit)]; if (hit) open(hit.id, hit.level, hit); return; }
      const result = event.target.closest("[data-lesson]");
      if (result) open(result.dataset.lesson, result.dataset.level, shownHits.find(hit => hit.id === result.dataset.lesson && hit.level === (result.dataset.level || "A1")) || null);
    });
    box.addEventListener("keydown", event => { if (event.key === "Escape") { close(); input.focus(); } });
    document.addEventListener("click", event => { if (!event.target.closest(".site-search")) close(); });
    document.addEventListener("esprofe:languageChanged", () => {
      labels(); if (!box.hidden) render(input.value, ++revision);
    });
    document.getElementById("language")?.addEventListener("change", labels);
    labels();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
