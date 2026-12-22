'use strict';
(function () {
  const routes = window.EsProfeCourseRoutes || Object.create(null);
  const text = {
    ru:{title:'Курс',back:'← На главную',open:'Открыть урок',planned:'Скоро',locked:'Следующий урок откроется после завершения предыдущего',done:'Пройдено',review:'Нужно повторить',error:'Не удалось загрузить курс',city:'Город',lesson:'Урок',journey:'Маршрут по городам Испании'},
    uk:{title:'Курс',back:'← На головну',open:'Відкрити урок',planned:'Незабаром',locked:'Наступний урок відкриється після завершення попереднього',done:'Пройдено',review:'Потрібно повторити',error:'Не вдалося завантажити курс',city:'Місто',lesson:'Урок',journey:'Маршрут містами Іспанії'},
    en:{title:'Course',back:'← Home',open:'Open lesson',planned:'Coming soon',locked:'The next lesson opens after completing the previous one',done:'Completed',review:'Review needed',error:'Unable to load the course',city:'City',lesson:'Lesson',journey:'A journey through Spanish cities'},
    es:{title:'Curso',back:'← Inicio',open:'Abrir lección',planned:'Próximamente',locked:'La siguiente lección se abre al completar la anterior',done:'Completado',review:'Necesita repaso',error:'No se pudo cargar el curso',city:'Ciudad',lesson:'Lección',journey:'Un viaje por las ciudades de España'}
  };
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const language = () => document.getElementById('language')?.value || 'ru';
  let viewVersion = 0;
  async function open(level, options = {}) {
    const version = ++viewVersion;
    const root = document.getElementById('grammarSection');
    const catalog = window.EsProfeCourseCatalogs?.[level];
    const mode = options.mode || document.documentElement.dataset.learningMode || 'free';
    if (!root || !catalog) return;
    if (!['free','course'].includes(mode) || mode !== document.documentElement.dataset.learningMode) throw new Error('Course route mode does not match platform mode');
    if (mode === 'course' && !window.EsProfeStudentAccount?.user) { window.EsProfeStudentAccount?.open(); return; }
    document.querySelector('.trainer')?.style.setProperty('display','none');
    root.style.display = 'block';
    try {
      const data = await catalog.catalog();
      if (version !== viewVersion || (options.refreshRoot && (root.querySelector?.('[data-route-level]') !== options.refreshRoot || root.style.display === 'none' || document.documentElement.dataset.learningMode !== mode))) return;
      if (data.level !== level) throw new Error('Catalog level mismatch');
      const locale = language(), labels = text[locale] || text.ru;
      const entries = Object.entries(data.lessons || {});
      if(mode === 'course') { document.documentElement.dataset.personalLevel=level; window.EsProfePersonalCatalogs=window.EsProfePersonalCatalogs||{}; window.EsProfePersonalCatalogs[level]=data; window.renderStudentProfile?.(); window.renderProgress?.(); }
      const progress = window.getProgressData?.();
      const ready = entry => entry?.status === 'ready';
      function state(id,index,entry) {
        if (!ready(entry)) return {disabled:true,label:labels.planned};
        if (mode === 'free') return {disabled:false,label:labels.open};
        const cleared = window.isLessonCleared?.(level,id,progress) || false;
        const passed = window.isLessonPassed?.(level,id,progress) || false;
        if (cleared) return {disabled:false,label:labels.done};
        if (passed) return {disabled:false,label:labels.review};
        const previous = entries[index-1]?.[0];
        if (previous && !window.isLessonCleared?.(level,previous,progress)) return {disabled:true,label:labels.locked};
        return {disabled:false,label:labels.open};
      }
      root.innerHTML = `<div class="a1-route" data-route-level="${esc(level)}"><div class="grammar-header"><div><div class="grammar-kicker">🎓 ${esc(level)}</div><h2>${esc(labels.title)} ${esc(level)}</h2></div></div>${window.EsProfeJourneyMap?.render(entries,{level,mode,lang:locale,progress}) || ""}<p class="course-journey-title">🧭 ${esc(labels.journey)}</p><div class="a1-topic-grid">${entries.map(([id,entry],index)=>{const a=entry[locale]||entry.ru||[id,''];const st=state(id,index,entry);return `<button type="button" class="a1-topic-card ${st.disabled?'locked':'ready'}" data-course-topic="${esc(id)}" ${st.disabled?'disabled':''}><span class="course-city-picture" ${!entry.image&&entry.city?`data-city-photo="${esc(entry.city)}"`:""}>${entry.image && /^a2\/assets\/[a-zA-Z0-9._-]+$/.test(entry.image) ? `<img src="${esc(entry.image)}" alt="" loading="lazy" decoding="async">` : esc(entry.icon||'📘')}</span><span class="a1-topic-copy"><span class="course-city-name">${esc(labels.lesson)} ${index+1}${entry.city ? ` · 📍 ${esc(entry.city)}` : ''}</span><strong>${esc(a[0])}</strong><span class="a1-topic-description">${esc(a[1]||'')}</span><small>${esc(st.label)}</small></span></button>`;}).join('')}</div></div>`;
      window.EsProfeCityImages?.apply(root,locale);
      root.querySelectorAll('[data-course-topic]:not(:disabled)').forEach(button => button.addEventListener('click',()=>{
        const id=button.dataset.courseTopic, index=entries.findIndex(([key])=>key===id);
        if(index<0 || state(id,index,entries[index][1]).disabled) return;
        if(mode !== 'free') {
          const weak=Object.values(window.getProgressData?.().reviewQueue||{}).find(x=>x.level===level&&x.lessonId===id&&x.active!==false&&x.mistakes>0);
          if(weak) { window.openCourseLesson?.(level,id,{reviewTag:weak.tag}); return; }
        }
        window.openCourseLesson?.(level,id);
      }));
    } catch (error) {
      if (version !== viewVersion) return;
      console.error(error);
      root.innerHTML = `<div class="a1-route"><p>${esc((text[language()]||text.ru).error)}</p></div>`;
    }
  }
  // Refresh only the visible catalog for this level, never the active lesson.
  function refresh(courseOnly) {
    const root=document.getElementById('grammarSection');
    const mode=document.documentElement.dataset.learningMode;
    if(!root || root.style.display==='none' || !['free','course'].includes(mode) || (courseOnly && mode!=='course'))return;
    const route=root.querySelector?.('[data-route-level]');
    const level=route?.dataset.routeLevel;
    if(level && routes[level])open(level,{mode,refreshRoot:route});
  }
  document.addEventListener?.('esprofe:progressChanged',()=>refresh(true));
  document.addEventListener?.('esprofe:languageChanged',()=>refresh(false));
  function register(level) {
    if (!window.EsProfeCourseCatalogs?.[level]) throw new Error(`Catalog not registered: ${level}`);
    if (routes[level]) throw new Error(`Route already registered: ${level}`);
    routes[level] = options => open(level, options);
  }
  window.EsProfeCourseRoutes = routes;
  window.EsProfeCourseRoute = { register };
})();
