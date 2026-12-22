"use strict";
(function () {
  const consentKey = "esprofe.analytics.consent.v1", sessionKey = "esprofe.analytics.session.v1";
  const language = () => document.getElementById("language")?.value || "ru";
  const labels = {
    ru:{statistics:"Статистика",tagline:"Каждый урок — новый шаг к свободному испанскому!",benefit:"Создайте бесплатный аккаунт, сохраняйте результаты обучения, отслеживайте свой прогресс и наблюдайте за своими успехами.",consent:"Помогите нам сделать EsProfe ещё лучше, разрешив анализ посещений, активности и источников перехода. При входе эта статистика будет связана с вашим аккаунтом.",choice:"Вы можете продолжать обучение независимо от вашего выбора.",allow:"Конечно, разрешить",decline:"Пока нет, спасибо", today:"Сегодня", week:"7 дней", month:"30 дней", all:"Все", registered:"Ученики", guests:"Гости", level:"Уровень", lesson:"Код урока", apply:"Показать", visits:"Посещения", users:"Уникальные ученики", registrations:"Регистрации", online:"Сейчас на сайте", views:"Открытия уроков", guestSessions:"Гостевые сеансы", lessons:"Популярные уроки", people:"Посетители онлайн", unavailable:"Данные недоступны. Проверьте подключение и права доступа.", empty:"Нет данных за выбранный период", first:"Посещения и активность учитываются только после включения статистики и согласия посетителя.", close:"Закрыть", back:"Назад", onlineHint:"Активность за последние 5 минут", consentSettings:"Настройки статистики"},
    uk:{statistics:"Статистика",tagline:"Кожен урок — новий крок до вільного володіння іспанською!",benefit:"Створіть безкоштовний акаунт, зберігайте результати навчання, відстежуйте свій прогрес і спостерігайте за власними успіхами.",consent:"Допоможіть нам зробити EsProfe ще кращим, дозволивши аналіз відвідувань, активності й джерел переходу. Після входу ця статистика буде пов’язана з вашим акаунтом.",choice:"Ви можете продовжувати навчання незалежно від вашого вибору.",allow:"Звісно, дозволити",decline:"Поки ні, дякую",today:"Сьогодні",week:"7 днів",month:"30 днів",all:"Усі",registered:"Учні",guests:"Гості",level:"Рівень",lesson:"Код уроку",apply:"Показати",visits:"Відвідування",users:"Унікальні учні",registrations:"Реєстрації",online:"Зараз на сайті",views:"Відкриття уроків",guestSessions:"Гостьові сеанси",lessons:"Популярні уроки",people:"Відвідувачі онлайн",unavailable:"Дані недоступні. Перевірте доступ і з’єднання.",empty:"Немає даних за вибраний період",first:"Враховуються дані після ввімкнення статистики та згоди відвідувача.",close:"Закрити",back:"Назад",onlineHint:"Активність за останні 5 хвилин",consentSettings:"Налаштування статистики"},
    en:{statistics:"Statistics",tagline:"Every lesson is a step towards speaking Spanish fluently!",benefit:"Create a free account, save your learning results, track your progress and see how far you've come.",consent:"Help us make EsProfe even better by allowing us to analyse visits, activity and traffic sources. When you sign in, these statistics will be linked to your account.",choice:"You can continue learning whatever you choose.",allow:"Of course, allow",decline:"Not now, thanks",today:"Today",week:"7 days",month:"30 days",all:"All",registered:"Students",guests:"Guests",level:"Level",lesson:"Lesson ID",apply:"Show",visits:"Visits",users:"Unique students",registrations:"Registrations",online:"Online now",views:"Lesson views",guestSessions:"Guest sessions",lessons:"Popular lessons",people:"Visitors online",unavailable:"Data unavailable. Check your connection and permissions.",empty:"No data for this period",first:"Only data collected after analytics is enabled and visitors consent is included.",close:"Close",back:"Back",onlineHint:"Active within the last 5 minutes",consentSettings:"Analytics settings"},
    es:{statistics:"Estadísticas",tagline:"¡Cada lección es un paso más hacia un español fluido!",benefit:"Crea una cuenta gratuita, guarda tus resultados, sigue tu progreso y comprueba tus avances.",consent:"Ayúdanos a mejorar EsProfe permitiendo el análisis de las visitas, la actividad y las fuentes de tráfico. Cuando inicies sesión, estas estadísticas se vincularán a tu cuenta.",choice:"Puedes seguir aprendiendo independientemente de tu elección.",allow:"Sí, claro",decline:"Por ahora no, gracias",today:"Hoy",week:"7 días",month:"30 días",all:"Todos",registered:"Alumnos",guests:"Invitados",level:"Nivel",lesson:"ID de lección",apply:"Mostrar",visits:"Visitas",users:"Alumnos únicos",registrations:"Registros",online:"En línea ahora",views:"Aperturas de lecciones",guestSessions:"Sesiones de invitados",lessons:"Lecciones populares",people:"Visitantes en línea",unavailable:"Datos no disponibles. Comprueba la conexión y los permisos.",empty:"No hay datos en este período",first:"Solo se incluyen datos desde la activación y con consentimiento del visitante.",close:"Cerrar",back:"Volver",onlineHint:"Actividad en los últimos 5 minutos",consentSettings:"Ajustes de estadísticas"}
  };
  const t = () => labels[language()] || labels.ru;
  const escape = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const api = () => window.EsProfeStudentAccount?.analytics;
  let current = {level:null,lesson:null}, timer = null, isOwner = false, lookupVersion = 0, ownerId = null, reportVersion = 0;
  function getSession(){
    let id=sessionStorage.getItem(sessionKey);
    if(!id){id=crypto.randomUUID();sessionStorage.setItem(sessionKey,id);}
    return id;
  }
  async function record(isView=false) {
    if(localStorage.getItem(consentKey)!=="yes" || document.visibilityState==="hidden" || !api()) return;
    let source=null;
    try { if(document.referrer){const host=new URL(document.referrer).hostname;source=/^[A-Za-z0-9.-]{1,253}$/.test(host)?host:null;} } catch (_) {}
    try { await api().record({p_session:getSession(),p_level:current.level,p_lesson:current.lesson,p_view:isView,p_source:source}); } catch (_) { /* no invented data */ }
  }
  function privacySettings(){
    let dialog=document.getElementById("analyticsConsent");
    if(!dialog){dialog=document.createElement("dialog");dialog.id="analyticsConsent";document.body.appendChild(dialog);}
    const l=t();
    dialog.setAttribute("aria-labelledby","analyticsConsentTitle");
    dialog.setAttribute("aria-describedby","analyticsConsentDescription");
    dialog.innerHTML=`<div class="analytics-consent-heading"><img src="assets/brand/esprofe-logo-spain.jpg" alt="" width="42" height="42"><h2 id="analyticsConsentTitle" lang="es">¡Bienvenido a EsProfe!</h2></div><p class="analytics-consent-tagline">${escape(l.tagline)}</p><p>${escape(l.benefit)}</p><p id="analyticsConsentDescription">${escape(l.consent)} ${escape(l.choice)}</p><div class="analytics-consent-actions"><button type="button" data-consent="yes">${escape(l.allow)}</button><button type="button" data-consent="no">${escape(l.decline)}</button></div>`;
    dialog.querySelectorAll("[data-consent]").forEach(b=>b.onclick=()=>{localStorage.setItem(consentKey,b.dataset.consent);dialog.close();if(b.dataset.consent==="yes")record(true);else sessionStorage.removeItem(sessionKey);});
    if(!dialog.open)dialog.showModal();
  }
  function labelButton(button, icon, label) {
    button.setAttribute("aria-label",label);
    button.title=label;
    button.innerHTML=`<span aria-hidden="true">${icon}</span><span>${escape(label)}</span>`;
  }
  function injectButtons(){
    const nav=document.querySelector(".platform-nav");if(!nav)return;
    let stats=document.getElementById("ownerAnalyticsButton");
    if(isOwner && !stats){stats=document.createElement("button");stats.type="button";stats.id="ownerAnalyticsButton";stats.className="platform-nav-button";stats.onclick=openPanel;nav.appendChild(stats);}
    if(stats){stats.hidden=!isOwner;labelButton(stats,"📊",t().statistics);}
    let privacy=document.getElementById("analyticsSettingsButton");
    if(!privacy){privacy=document.createElement("button");privacy.type="button";privacy.id="analyticsSettingsButton";privacy.className="platform-nav-button";privacy.onclick=privacySettings;nav.appendChild(privacy);}
    labelButton(privacy,"⚙️",t().consentSettings);
  }
  function clearReport(){
    reportVersion++;
    const dialog=document.getElementById("ownerAnalyticsDialog");
    if(dialog){if(dialog.open)dialog.close();dialog.innerHTML="";}
  }
  async function refreshOwner(){
    const version=++lookupVersion, id=window.EsProfeStudentAccount?.user?.id || null;
    if(id!==ownerId || !id){isOwner=false;ownerId=null;clearReport();}
    injectButtons();
    if(!id || !api())return;
    let allowed=false;
    try { allowed=await api().isOwner()===true; } catch (_) {}
    if(version!==lookupVersion || window.EsProfeStudentAccount?.user?.id!==id)return;
    isOwner=allowed;ownerId=allowed?id:null;
    if(!allowed)clearReport();
    injectButtons();
  }
  function madridDayStart(days=1,now=new Date()){
    const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"});
    const parts=date=>Object.fromEntries(fmt.formatToParts(date).filter(x=>x.type!=="literal").map(x=>[x.type,Number(x.value)]));
    const today=parts(now),target=Date.UTC(today.year,today.month-1,today.day-(days-1));
    let instant=target;
    for(let i=0;i<3;i++){const p=parts(new Date(instant));const local=Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);instant=target-(local-instant);}
    return new Date(instant);
  }
  function openPanel(){
    if(!isOwner || ownerId!==window.EsProfeStudentAccount?.user?.id)return;
    let dialog=document.getElementById("ownerAnalyticsDialog");
    if(!dialog){dialog=document.createElement("dialog");dialog.id="ownerAnalyticsDialog";document.body.appendChild(dialog);}
    const l=t();dialog.innerHTML=`<form method="dialog"><button aria-label="${escape(l.close)}">×</button></form><h2>${escape(l.statistics)}</h2><div class="oa-owner-tabs"><button type="button" id="oaFeedback">${escape(({ru:"Обращения · тест",uk:"Звернення · тест",en:"Feedback · preview",es:"Consultas · prueba"})[language()]||"Feedback · preview")}${window.EsProfeOwnerFeedback?.unread()?' ('+window.EsProfeOwnerFeedback.unread()+')':''}</button></div><p>${escape(l.first)}</p><div id="oaFilters"><select id="oaPeriod"><option value="1">${escape(l.today)}</option><option value="7">${escape(l.week)}</option><option value="30">${escape(l.month)}</option></select> <select id="oaLevel"><option value="">${escape(l.all)} · ${escape(l.level)}</option><option>A1</option><option>A2</option><option>B1</option><option>B2</option></select> <select id="oaAudience"><option value="all">${escape(l.all)}</option><option value="registered">${escape(l.registered)}</option><option value="guest">${escape(l.guests)}</option></select> <input id="oaLesson" placeholder="${escape(l.lesson)}" maxlength="80"> <button id="oaApply" type="button">${escape(l.apply)}</button></div><div id="oaResult" aria-live="polite"></div>`;
    dialog.querySelector("#oaApply").onclick=()=>loadReport(dialog);
    const feedback=dialog.querySelector("#oaFeedback");
    if(feedback){
      feedback.hidden=!window.EsProfeOwnerFeedback;
      feedback.onclick=async()=>{dialog.close();if(!await window.EsProfeOwnerFeedback?.open()&&isOwner&&ownerId===window.EsProfeStudentAccount?.user?.id)openPanel();};
    }
    dialog.showModal();loadReport(dialog);
  }
  async function loadReport(dialog){
    const version=++reportVersion, l=t(),out=dialog.querySelector("#oaResult"),days=Number(dialog.querySelector("#oaPeriod").value);
    const from=madridDayStart(days);
    out.textContent="…";
    try {
      const data=await api().report({p_from:from.toISOString(),p_to:new Date().toISOString(),p_level:dialog.querySelector("#oaLevel").value||null,p_lesson:dialog.querySelector("#oaLesson").value.trim()||null,p_audience:dialog.querySelector("#oaAudience").value});
      if(version!==reportVersion || !isOwner || ownerId!==window.EsProfeStudentAccount?.user?.id || !dialog.open)return;
      if(!data || typeof data!=="object")throw Error("missing");
      const extra=({ru:{accounts:"Всего аккаунтов",sources:"Источники переходов",recent:"Ученики за период",direct:"Прямой / неизвестный"},uk:{accounts:"Усього акаунтів",sources:"Джерела переходів",recent:"Учні за період",direct:"Прямий / невідомий"},en:{accounts:"Total accounts",sources:"Traffic sources",recent:"Students during period",direct:"Direct / unknown"},es:{accounts:"Total de cuentas",sources:"Fuentes de tráfico",recent:"Alumnos en el periodo",direct:"Directo / desconocido"}})[language()]||{accounts:"Total accounts",sources:"Traffic sources",recent:"Students during period",direct:"Direct / unknown"};
      const onlineLabels=({ru:["Активные сеансы","Ученики онлайн"],uk:["Активні сеанси","Учні онлайн"],en:["Active sessions","Students online"],es:["Sesiones activas","Alumnos en línea"]})[language()]||["Active sessions","Students online"];
      const cards=[[l.visits,data.visits],[l.users,data.students],[l.guestSessions,data.guest_sessions],[l.views,data.lesson_views],[l.registrations,data.registrations],[extra.accounts,data.registered_accounts],[onlineLabels[0],data.online],[onlineLabels[1],data.online_students]];
      out.innerHTML=`<div class="oa-cards">${cards.map(([name,value])=>`<div><strong>${escape(value ?? "—")}</strong><span>${escape(name)}</span></div>`).join("")}</div><div class="oa-lists"><section id="oaLessons"><h3>${escape(l.lessons)}</h3></section><section id="oaSources"><h3>${escape(extra.sources)}</h3></section><section id="oaOnline"><h3>${escape(l.people)}</h3><small>${escape(l.onlineHint)}</small></section><section id="oaRecent"><h3>${escape(extra.recent)}</h3></section></div>`;
      function list(id,items,render){
        const section=out.querySelector(id),body=document.createElement("div");section.appendChild(body);let offset=0;
        const draw=()=>{body.innerHTML=(items.length?items.slice(offset,offset+5).map(render).join(""):`<p>${escape(l.empty)}</p>`)+(items.length>5?`<div><button type="button" data-prev ${offset===0?"disabled":""}>←</button> ${offset+1}–${Math.min(offset+5,items.length)} / ${items.length} <button type="button" data-next ${offset+5>=items.length?"disabled":""}>→</button></div>`:"");
          body.querySelector("[data-prev]")?.addEventListener("click",()=>{offset=Math.max(0,offset-5);draw();});
          body.querySelector("[data-next]")?.addEventListener("click",()=>{offset=Math.min(items.length-1,offset+5);draw();});};
        draw();
      }
      list("#oaLessons",data.lessons||[],x=>`<p>${escape(x.level)} · ${escape(x.lesson)} — ${escape(x.views)}</p>`);
      list("#oaSources",data.sources||[],x=>`<p>${escape(x.source==="direct"?extra.direct:x.source)} — ${escape(x.visits)}</p>`);
      list("#oaOnline",data.people||[],x=>`<p>${escape(x.email||l.guests)} · ${escape(x.level||"—")} · ${escape(x.lesson||"—")}</p>`);
      list("#oaRecent",data.recent||[],x=>`<p>${escape(x.email)} · ${escape(new Date(x.last_seen).toLocaleString(language()))}</p>`);
    } catch (_) { if(version===reportVersion && dialog.open)out.textContent=l.unavailable; }
  }
  function start(){
    injectButtons();refreshOwner();
    if(!localStorage.getItem(consentKey))privacySettings();
    if(localStorage.getItem(consentKey)==="yes")record(true);
    timer=setInterval(()=>record(false),60000);
  }
  document.addEventListener("esprofe:lessonOpened",e=>{current={level:e.detail?.level||null,lesson:e.detail?.id||null};record(true);});
  document.addEventListener("esprofe:accountChanged",()=>{sessionStorage.removeItem(sessionKey);refreshOwner();record(true);});
  for(const name of ["esprofe:courseBack","esprofe:a1Back"])document.addEventListener(name,()=>{current={level:null,lesson:null};record(false);});
  document.addEventListener("esprofe:accountReady",refreshOwner);
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible" && !isOwner)refreshOwner();});
  window.addEventListener?.("online",()=>{if(!isOwner)refreshOwner();});
  document.addEventListener("esprofe:languageChanged",()=>{injectButtons();if(document.getElementById("analyticsConsent")?.open)privacySettings();});
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
