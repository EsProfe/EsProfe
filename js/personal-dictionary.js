"use strict";
(() => {
  const language = () => document.getElementById("language")?.value || "ru";
  const userId = () => window.EsProfeStudentAccount?.user?.id || null;
  const wordsApi = () => window.EsProfePersonalWords;
  const labels = {
    ru:{all:"Все слова",review:"Повторить",due:"К повторению",done:"На сегодня карточек нет. Выученные вернутся позже.",again:"Повторить ещё",known:"Помню",close:"Закрыть",previous:"Назад",next:"Далее",confirm:"Удалить это слово из словаря?",loading:"Загружаем словарь…",waiting:"Синхронизация пока недоступна.",saving:"Сохраняем изменения…"},
    uk:{all:"Усі слова",review:"Повторити",due:"До повторення",done:"На сьогодні карток немає. Вивчені повернуться пізніше.",again:"Повторити ще",known:"Пам’ятаю",close:"Закрити",previous:"Назад",next:"Далі",confirm:"Видалити це слово зі словника?",loading:"Завантажуємо словник…",waiting:"Синхронізація поки недоступна.",saving:"Зберігаємо зміни…"},
    en:{all:"All words",review:"Review",due:"Due for review",done:"No cards due today. Learned cards will return later.",again:"Review again",known:"I remember",close:"Close",previous:"Previous",next:"Next",confirm:"Remove this word from your vocabulary?",loading:"Loading vocabulary…",waiting:"Sync is temporarily unavailable.",saving:"Saving changes…"},
    es:{all:"Todas las palabras",review:"Repasar",due:"Pendientes",done:"No hay tarjetas pendientes. Las aprendidas volverán más tarde.",again:"Repetir",known:"Lo recuerdo",close:"Cerrar",previous:"Anterior",next:"Siguiente",confirm:"¿Eliminar esta palabra de tu vocabulario?",loading:"Cargando el vocabulario…",waiting:"No se puede sincronizar por ahora.",saving:"Guardando cambios…"}
  };
  const flashLabels = {
    ru:{cards:"Карточки",selectAll:"Выбрать все",clear:"Снять выбор",selected:"Выбрано",toTranslation:"Испанский → перевод",toSpanish:"Перевод → испанский",flip:"Перевернуть",back:"Перевернуть обратно",manualDone:"Выбранные карточки повторены.",manual:"Выбранные карточки",selectWord:"Выбрать слово"},
    uk:{cards:"Картки",selectAll:"Вибрати всі",clear:"Скасувати вибір",selected:"Вибрано",toTranslation:"Іспанська → переклад",toSpanish:"Переклад → іспанська",flip:"Перевернути",back:"Перевернути назад",manualDone:"Вибрані картки повторено.",manual:"Вибрані картки",selectWord:"Вибрати слово"},
    en:{cards:"Flashcards",selectAll:"Select all",clear:"Clear selection",selected:"Selected",toTranslation:"Spanish → translation",toSpanish:"Translation → Spanish",flip:"Flip",back:"Flip back",manualDone:"Selected flashcards reviewed.",manual:"Selected flashcards",selectWord:"Select word"},
    es:{cards:"Tarjetas",selectAll:"Seleccionar todas",clear:"Quitar selección",selected:"Seleccionadas",toTranslation:"Español → traducción",toSpanish:"Traducción → español",flip:"Dar la vuelta",back:"Volver a girar",manualDone:"Tarjetas seleccionadas repasadas.",manual:"Tarjetas seleccionadas",selectWord:"Seleccionar palabra"}
  };
  const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const copy = () => ({...(wordsApi()?.labels?.[language()]||wordsApi()?.labels?.ru||{}),...(labels[language()]||labels.ru),...(flashLabels[language()]||flashLabels.ru)});
  const data = () => userId() ? (window.getProgressData?.() || {personalWords:[]}) : {personalWords:[]};
  const pageSize = 4;
  let dialog = null, owner = null, mode = "all", page = 0, reviewIndex = 0, revealed = false, presented = [];
  let direction="toTranslation", selected=new Set(), manualQueue=[];
  function translation(item) {
    const current=language(), map=item.translations||{};
    const locale=map[current] ? current : map.ru ? "ru" : Object.keys(map)[0];
    const value=locale ? map[locale] : "";
    return (locale && locale!==current ? locale.toUpperCase()+" · " : "")+value;
  }
  function speak(word) {
    if(!window.speechSynthesis || typeof SpeechSynthesisUtterance!=="function")return;
    const utterance=new SpeechSynthesisUtterance(word);
    utterance.lang="es-ES";window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance);
  }
  function updateEntry() {
    const entry=document.getElementById("personalDictionaryButton");if(!entry)return;
    const id=userId(), l=copy(), count=data().personalWords?.length||0;
    entry.hidden=!id;
    const label=entry.querySelector("[data-dictionary-label]");
    if(label)label.textContent=id ? `${l.title} · ${count}` : l.title;
    entry.setAttribute("aria-label",l.title);
    entry.title=l.title;
  }
  function close() {
    if(dialog?.open)dialog.close();
    if(dialog)dialog.innerHTML="";
    owner=null;presented=[];revealed=false;selected.clear();manualQueue=[];
  }
  function show() {
    if(!dialog || !owner || userId()!==owner){close();return;}
    const l=copy(), state=data(), all=state.personalWords||[], due=wordsApi().due(state);
    const status=window.EsProfeCloudSync?.status;
    const statusText=l[status]||"";
    const tabs=`<div class="pd-tabs"><button type="button" data-pd-action="all" aria-pressed="${mode==="all"}">${esc(l.all)} · ${all.length}</button><button type="button" data-pd-action="review" aria-pressed="${mode==="review"}">${esc(l.review)} · ${due.length}</button></div>`;
    const available=new Set(all.map(item=>item.word));
    selected=new Set([...selected].filter(word=>available.has(word)));
    manualQueue=manualQueue.filter(word=>available.has(word));
    let content="";
    if(mode==="all") {
      const pages=Math.max(1,Math.ceil(all.length/pageSize));page=Math.min(Math.max(0,page),pages-1);
      presented=all.slice(page*pageSize,(page+1)*pageSize);
      const selection=all.length?`<div class="pd-selection"><button type="button" data-pd-action="select-all" ${selected.size===all.length?"disabled":""}>${esc(l.selectAll)}</button><button type="button" data-pd-action="clear" ${selected.size?"":"disabled"}>${esc(l.clear)}</button><button type="button" data-pd-action="manual" ${selected.size?"":"disabled"}>${esc(l.cards)} · ${selected.size}</button></div>`:"";
      content=presented.length ? selection+`<ul class="pd-word-list">${presented.map((item,i)=>`<li><label class="pd-word-select"><input type="checkbox" data-pd-action="select" data-pd-index="${i}" ${selected.has(item.word)?"checked":""} aria-label="${esc(l.selectWord)}: ${esc(item.word)}"><span><strong lang="es">${esc(item.word)}</strong><small>${esc(translation(item))}</small></span></label><button type="button" data-pd-action="listen" data-pd-index="${i}" aria-label="${esc(l.listen)}">🔊</button><button type="button" data-pd-action="remove" data-pd-index="${i}" aria-label="${esc(l.remove)}" title="${esc(l.remove)}">×</button></li>`).join("")}</ul>${pages>1?`<div class="pd-pager"><button type="button" data-pd-action="prev" ${page===0?"disabled":""}>${esc(l.previous)}</button><span>${page+1} / ${pages}</span><button type="button" data-pd-action="next" ${page+1===pages?"disabled":""}>${esc(l.next)}</button></div>`:""}` : `<p class="pd-empty">${esc(status==="loading"?l.loading:l.empty)}</p>`;
    } else {
      const manual=mode==="manual", pool=manual?manualQueue.map(word=>all.find(item=>item.word===word)).filter(Boolean):due;
      reviewIndex=Math.min(Math.max(0,reviewIndex),Math.max(0,pool.length-1));
      presented=pool.length?[pool[reviewIndex]]:[];
      const item=presented[0];
      const dirs=`<div class="pd-directions"><button type="button" data-pd-action="toTranslation" aria-pressed="${direction==="toTranslation"}">${esc(l.toTranslation)}</button><button type="button" data-pd-action="toSpanish" aria-pressed="${direction==="toSpanish"}">${esc(l.toSpanish)}</button></div>`;
      const spanishSide=(direction==="toTranslation")!==revealed;
      const side=item?(spanishSide?item.word:translation(item)):"";
      content=item?`${dirs}<div class="pd-review-card"><small>${esc(manual?l.manual:l.due)}: ${pool.length}</small><button type="button" class="pd-flashcard" data-pd-action="flip" aria-label="${esc(revealed?l.back:l.flip)}"><strong ${spanishSide?'lang="es"':""}>${esc(side)}</strong><small>${esc(revealed?l.back:l.flip)} ↻</small></button><div class="pd-review-actions">${spanishSide||revealed?`<button type="button" data-pd-action="listen" data-pd-index="0">🔊 ${esc(l.listen)}</button>`:""}${revealed?`<button type="button" data-pd-action="again">${esc(l.again)}</button><button type="button" data-pd-action="known">${esc(l.known)}</button>`:""}${pool.length>1?`<button type="button" data-pd-action="skip">${esc(l.next)}</button>`:""}</div></div>`:`<p class="pd-empty">${esc(manual?l.manualDone:all.length?l.done:status==="loading"?l.loading:l.empty)}</p>`;
    }
    dialog.innerHTML=`<div class="pd-heading"><h2 id="personalDictionaryTitle">📚 ${esc(l.title)}</h2><button type="button" data-pd-action="close" aria-label="${esc(l.close)}">×</button></div>${tabs}<div class="pd-content">${content}</div>${statusText?`<p class="pd-status" role="status">${esc(statusText)}</p>`:""}`;
  }
  function change(event) {
    const input=event.target.closest?.('[data-pd-action="select"]');
    if(!input || !dialog?.open || !owner || userId()!==owner)return;
    const item=presented[Number(input.dataset.pdIndex)];
    if(!item)return;
    if(input.checked)selected.add(item.word);else selected.delete(item.word);
    show();
  }
  function act(event) {
    const button=event.target.closest?.("[data-pd-action]");
    if(!button || !dialog?.open || !owner || userId()!==owner)return;
    const action=button.dataset.pdAction, item=presented[Number(button.dataset.pdIndex)||0];
    if(action==="select")return; // handled by the checkbox change event, including keyboard
    if(action==="close"){close();return;}
    if(action==="listen"){if(item)speak(item.word);return;}
    if(action==="remove"){if(item && window.confirm(copy().confirm))wordsApi().remove(item.word);return;}
    if(action==="all"||action==="review"){mode=action;page=0;reviewIndex=0;revealed=false;}
    if(action==="select-all")selected=new Set(data().personalWords.map(word=>word.word));
    if(action==="clear")selected.clear();
    if(action==="manual"&&selected.size){
      mode="manual";manualQueue=[...selected];reviewIndex=0;revealed=false;
    }
    if(action==="toTranslation"||action==="toSpanish"){direction=action;revealed=false;}
    if(action==="prev")page--;
    if(action==="next")page++;
    if(action==="flip")revealed=!revealed;
    if(action==="skip"){const n=mode==="manual"?manualQueue.length:wordsApi().due(data()).length;reviewIndex=(reviewIndex+1)%Math.max(1,n);revealed=false;}
    if(action==="known"||action==="again"){
      if(!revealed||!item)return;
      revealed=false;
      if(mode==="manual"){
        if(action==="known")manualQueue=manualQueue.filter(word=>word!==item.word);
        else reviewIndex=(reviewIndex+1)%Math.max(1,manualQueue.length);
      }else{
        if(action==="again")reviewIndex=(reviewIndex+1)%Math.max(1,wordsApi().due(data()).length);
        wordsApi().grade(item.word,action==="known");
      }
    }
    show();
  }
  function open() {
    if(!userId() || !wordsApi())return;
    if(!dialog){
      dialog=document.createElement("dialog");dialog.id="personalDictionaryDialog";
      dialog.setAttribute("aria-labelledby","personalDictionaryTitle");
      dialog.addEventListener("click",act);
      dialog.addEventListener("change",change);
      dialog.addEventListener("close",()=>{if(!dialog.open){dialog.innerHTML="";owner=null;presented=[];revealed=false;selected.clear();manualQueue=[];}});
      document.body.appendChild(dialog);
    }
    owner=userId();mode="all";page=0;reviewIndex=0;revealed=false;direction="toTranslation";selected.clear();manualQueue=[];
    show();if(!dialog.open)dialog.showModal();
  }
  function refresh() {
    if(owner && owner!==userId())close();
    updateEntry();
    if(dialog?.open)show();
  }
  document.addEventListener("click",event=>{if(event.target.closest?.("[data-personal-dictionary]"))open();});
  for(const name of ["esprofe:accountChanged","esprofe:progressChanged","esprofe:cloudSync","esprofe:languageChanged"])
    document.addEventListener(name,refresh);
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",refresh,{once:true});else refresh();
  window.EsProfePersonalDictionary={open};
})();
