"use strict";
(function () {
  const consentKey = "esprofe.analytics.consent.v1", sessionKey = "esprofe.analytics.session.v1";
  const language = () => document.getElementById("language")?.value || "ru";
  const labels = {
    ru:{statistics:"Статистика", consent:"Разрешить сбор статистики посещений и вашей активности на EsProfe? Если вы вошли, эти данные будут связаны с вашим аккаунтом. Также учитывается сайт, с которого вы перешли. Эти данные помогают анализировать и улучшать платформу и обучение. Вы можете отказаться и продолжать учиться.", allow:"Разрешить", decline:"Отказаться", today:"Сегодня", week:"7 дней", month:"30 дней", all:"Все", registered:"Ученики", guests:"Гости", level:"Уровень", lesson:"Код урока", apply:"Показать", visits:"Посещения", users:"Уникальные ученики", registrations:"Регистрации", online:"Сейчас на сайте", views:"Открытия уроков", guestSessions:"Гостевые сеансы", lessons:"Популярные уроки", people:"Посетители онлайн", unavailable:"Данные недоступны. Проверьте подключение и права доступа.", empty:"Нет данных за выбранный период", first:"Посещения и активность учитываются только после включения статистики и согласия посетителя.", close:"Закрыть", back:"Назад", onlineHint:"Активность за последние 5 минут", consentSettings:"Настройки статистики"},
    uk:{statistics:"Статистика",consent:"Дозволити збір статистики відвідувань і вашої активності на EsProfe? Після входу ці дані будуть пов’язані з вашим акаунтом. Також враховується сайт, з якого ви перейшли. Ці дані допомагають аналізувати й удосконалювати платформу та навчання. Ви можете відмовитися і продовжити навчання.",allow:"Дозволити",decline:"Відмовитися",today:"Сьогодні",week:"7 днів",month:"30 днів",all:"Усі",registered:"Учні",guests:"Гості",level:"Рівень",lesson:"Код уроку",apply:"Показати",visits:"Відвідування",users:"Унікальні учні",registrations:"Реєстрації",online:"Зараз на сайті",views:"Відкриття уроків",guestSessions:"Гостьові сеанси",lessons:"Популярні уроки",people:"Відвідувачі онлайн",unavailable:"Дані недоступні. Перевірте доступ і з’єднання.",empty:"Немає даних за вибраний період",first:"Враховуються дані після ввімкнення статистики та згоди відвідувача.",close:"Закрити",back:"Назад",onlineHint:"Активність за останні 5 хвилин",consentSettings:"Налаштування статистики"},
    en:{statistics:"Statistics",consent:"Allow analytics for your visits and activity on EsProfe? If signed in, this data is linked to your account. The referring website is also recorded. This data helps us analyse and improve the platform and learning. You may decline and continue learning.",allow:"Allow",decline:"Decline",today:"Today",week:"7 days",month:"30 days",all:"All",registered:"Students",guests:"Guests",level:"Level",lesson:"Lesson ID",apply:"Show",visits:"Visits",users:"Unique students",registrations:"Registrations",online:"Online now",views:"Lesson views",guestSessions:"Guest sessions",lessons:"Popular lessons",people:"Visitors online",unavailable:"Data unavailable. Check your connection and permissions.",empty:"No data for this period",first:"Only data collected after analytics is enabled and visitors consent is included.",close:"Close",back:"Back",onlineHint:"Active within the last 5 minutes",consentSettings:"Analytics settings"},
    es:{statistics:"Estadísticas",consent:"¿Permites recopilar estadísticas de tus visitas y actividad en EsProfe? Si inicias sesión, estos datos se vinculan a tu cuenta. También se registra el sitio web de origen. Estos datos ayudan a analizar y mejorar la plataforma y el aprendizaje. Puedes rechazar y seguir aprendiendo.",allow:"Permitir",decline:"Rechazar",today:"Hoy",week:"7 días",month:"30 días",all:"Todos",registered:"Alumnos",guests:"Invitados",level:"Nivel",lesson:"ID de lección",apply:"Mostrar",visits:"Visitas",users:"Alumnos únicos",registrations:"Registros",online:"En línea ahora",views:"Aperturas de lecciones",guestSessions:"Sesiones de invitados",lessons:"Lecciones populares",people:"Visitantes en línea",unavailable:"Datos no disponibles. Comprueba la conexión y los permisos.",empty:"No hay datos en este período",first:"Solo se incluyen datos desde la activación y con consentimiento del visitante.",close:"Cerrar",back:"Volver",onlineHint:"Actividad en los últimos 5 minutos",consentSettings:"Ajustes de estadísticas"}
  };
  const t = () => labels[language()] || labels.ru;
  const myLabels={
    ru:{title:"Моя активность",description:"Здесь показана ваша активность на EsProfe после включения статистики. При отказе новые посещения не записываются.",lessons:"Просмотренные уроки",times:"открытий"},
    uk:{title:"Моя активність",description:"Тут показана ваша активність на EsProfe після ввімкнення статистики. У разі відмови нові відвідування не записуються.",lessons:"Переглянуті уроки",times:"відкриттів"},
    en:{title:"My activity",description:"Your activity on EsProfe is shown from the time analytics was enabled. New visits are not recorded if you decline.",lessons:"Lessons viewed",times:"views"},
    es:{title:"Mi actividad",description:"Aquí aparece tu actividad en EsProfe desde que activaste las estadísticas. Si las rechazas, no se registran nuevas visitas.",lessons:"Lecciones vistas",times:"aperturas"}
  };
  const myT=()=>myLabels[language()]||myLabels.ru;
  const escape = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const api = () => window.EsProfeStudentAccount?.analytics;
  let current = {level:null,lesson:null}, timer = null, isOwner = false, lookupVersion = 0;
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
    dialog.innerHTML=`<p>${escape(t().consent)}</p><button type="button" data-consent="yes">${escape(t().allow)}</button> <button type="button" data-consent="no">${escape(t().decline)}</button>`;
    dialog.querySelectorAll("[data-consent]").forEach(b=>b.onclick=()=>{localStorage.setItem(consentKey,b.dataset.consent);dialog.close();if(b.dataset.consent==="yes")record(true);else sessionStorage.removeItem(sessionKey);});
    dialog.showModal();
  }
  function injectButtons(){
    const nav=document.querySelector(".platform-nav");if(!nav)return;
    let stats=document.getElementById("ownerAnalyticsButton");
    if(!isOwner && stats){stats.remove();stats=null;}
    if(isOwner && !stats){stats=document.createElement("button");stats.id="ownerAnalyticsButton";stats.className="platform-nav-button";stats.onclick=openPanel;nav.appendChild(stats);}
    if(stats)stats.textContent="📊 "+t().statistics;
    let mine=document.getElementById("studentAnalyticsButton");
    const signedIn=!!window.EsProfeStudentAccount?.user;
    if(!signedIn && mine){mine.remove();mine=null;}
    if(signedIn && !mine){mine=document.createElement("button");mine.id="studentAnalyticsButton";mine.className="platform-nav-button";mine.onclick=openMyPanel;nav.appendChild(mine);}
    if(mine)mine.textContent="📈 "+myT().title;
    let privacy=document.getElementById("analyticsSettingsButton");
    if(!privacy){privacy=document.createElement("button");privacy.id="analyticsSettingsButton";privacy.className="platform-nav-button";privacy.onclick=privacySettings;nav.appendChild(privacy);}
    privacy.textContent="⚙️ "+t().consentSettings;
  }
  async function refreshOwner(){
    const version=++lookupVersion;isOwner=false;injectButtons();
    for(const id of ["ownerAnalyticsDialog","studentAnalyticsDialog"]){const dialog=document.getElementById(id);if(dialog?.open){dialog.close();dialog.innerHTML="";}}
    if(!window.EsProfeStudentAccount?.user || !api())return;
    try { const result=await api().isOwner(); if(version===lookupVersion && result===true)isOwner=true; } catch (_) {}
    if(version===lookupVersion)injectButtons();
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
    if(!isOwner)return;
    let dialog=document.getElementById("ownerAnalyticsDialog");
    if(!dialog){dialog=document.createElement("dialog");dialog.id="ownerAnalyticsDialog";document.body.appendChild(dialog);}
    const l=t();dialog.innerHTML=`<form method="dialog"><button aria-label="${escape(l.close)}">×</button></form><h2>${escape(l.statistics)}</h2><p>${escape(l.first)}</p><div><select id="oaPeriod"><option value="1">${escape(l.today)}</option><option value="7">${escape(l.week)}</option><option value="30">${escape(l.month)}</option></select> <select id="oaLevel"><option value="">${escape(l.all)} · ${escape(l.level)}</option><option>A1</option><option>A2</option><option>B1</option><option>B2</option></select> <select id="oaAudience"><option value="all">${escape(l.all)}</option><option value="registered">${escape(l.registered)}</option><option value="guest">${escape(l.guests)}</option></select> <input id="oaLesson" placeholder="${escape(l.lesson)}" maxlength="80"> <button id="oaApply" type="button">${escape(l.apply)}</button></div><div id="oaResult" aria-live="polite"></div>`;
    dialog.querySelector("#oaApply").onclick=()=>loadReport(dialog);
    dialog.showModal();loadReport(dialog);
  }
  function openMyPanel(){
    if(!window.EsProfeStudentAccount?.user)return;
    let dialog=document.getElementById("studentAnalyticsDialog");
    if(!dialog){dialog=document.createElement("dialog");dialog.id="studentAnalyticsDialog";document.body.appendChild(dialog);}
    const l=t(),mine=myT();
    dialog.innerHTML=`<form method="dialog"><button aria-label="${escape(l.close)}">×</button></form><h2>${escape(mine.title)}</h2><p>${escape(mine.description)}</p><select id="myPeriod"><option value="1">${escape(l.today)}</option><option value="7">${escape(l.week)}</option><option value="30">${escape(l.month)}</option></select> <button id="myApply" type="button">${escape(l.apply)}</button><div id="myResult" aria-live="polite"></div>`;
    dialog.querySelector("#myApply").onclick=()=>loadMyReport(dialog);
    dialog.showModal();loadMyReport(dialog);
  }
  async function loadMyReport(dialog){
    const l=t(),mine=myT(),out=dialog.querySelector("#myResult"),days=Number(dialog.querySelector("#myPeriod").value);
    const accountId=window.EsProfeStudentAccount?.user?.id;
    out.textContent="…";
    try {
      const data=await api().myReport({p_from:madridDayStart(days).toISOString(),p_to:new Date().toISOString()});
      if(!data || typeof data!=="object" || window.EsProfeStudentAccount?.user?.id!==accountId)throw Error("unavailable");
      const lessons=await Promise.all((data.lessons||[]).map(async x=>{
        const catalog=x.level==="A1"?window.EsProfeA1Catalog:window.EsProfeCourseCatalogs?.[x.level];
        try{const entry=await catalog?.entry?.(x.lesson);return {...x,title:(entry?.[language()]||entry?.ru||[x.lesson])[0]};}
        catch(_){return {...x,title:x.lesson};}
      }));
      if(window.EsProfeStudentAccount?.user?.id!==accountId)return;
      out.innerHTML=`<div class="oa-cards"><div><strong>${escape(data.visits)}</strong><span>${escape(l.visits)}</span></div><div><strong>${escape(data.lesson_views)}</strong><span>${escape(l.views)}</span></div></div><h3>${escape(mine.lessons)}</h3><div id="myLessons"></div>`;
      const list=out.querySelector("#myLessons");let offset=0;
      function draw(){list.innerHTML=(lessons.length?lessons.slice(offset,offset+5).map(x=>`<p>${escape(x.level)} · ${escape(x.title)} — ${escape(x.views)} ${escape(mine.times)} · ${escape(new Date(x.last_view).toLocaleDateString(language()))}</p>`).join(""):`<p>${escape(l.empty)}</p>`)+(lessons.length>5?`<div><button type="button" data-prev ${offset===0?"disabled":""}>←</button> ${offset+1}–${Math.min(offset+5,lessons.length)} / ${lessons.length} <button type="button" data-next ${offset+5>=lessons.length?"disabled":""}>→</button></div>`:"");
        list.querySelector("[data-prev]")?.addEventListener("click",()=>{offset=Math.max(0,offset-5);draw();});
        list.querySelector("[data-next]")?.addEventListener("click",()=>{offset=Math.min(lessons.length-1,offset+5);draw();});}
      draw();
    }catch(_){if(window.EsProfeStudentAccount?.user?.id===accountId)out.textContent=l.unavailable;}
  }
  async function loadReport(dialog){
    const l=t(),out=dialog.querySelector("#oaResult"),days=Number(dialog.querySelector("#oaPeriod").value);
    const from=madridDayStart(days);
    out.textContent="…";
    try {
      const data=await api().report({p_from:from.toISOString(),p_to:new Date().toISOString(),p_level:dialog.querySelector("#oaLevel").value||null,p_lesson:dialog.querySelector("#oaLesson").value.trim()||null,p_audience:dialog.querySelector("#oaAudience").value});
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
    } catch (_) { out.textContent=l.unavailable; }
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
  document.addEventListener("esprofe:languageChanged",injectButtons);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();

