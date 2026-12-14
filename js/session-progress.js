"use strict";
(function(){
const SESSION_KEY="esprofe_free_session_v1";
const labels={
ru:{title:"Прогресс занятия",hint:"Продолжайте — дерево растёт вместе с вашей практикой",answers:"заданий",correct:"верно",streak:"серия",milestone:"Отличная серия!",save:"Хотите сохранить результаты, видеть слабые места и получать рекомендации?",profile:"Перейти к персональному курсу"},
uk:{title:"Прогрес заняття",hint:"Продовжуйте — дерево росте разом із вашою практикою",answers:"завдань",correct:"правильно",streak:"серія",milestone:"Чудова серія!",save:"Хочете зберігати результати, бачити слабкі місця та отримувати рекомендації?",profile:"Перейти до персонального курсу"},
en:{title:"Session progress",hint:"Keep going — the tree grows with your practice",answers:"tasks",correct:"correct",streak:"streak",milestone:"Great streak!",save:"Want to save results, see weak spots and get recommendations?",profile:"Open personal course"},
es:{title:"Progreso de la sesión",hint:"Sigue así: el árbol crece con tu práctica",answers:"actividades",correct:"correctas",streak:"racha",milestone:"¡Muy buena racha!",save:"¿Quieres guardar tus resultados, ver tus puntos débiles y recibir recomendaciones?",profile:"Ir al curso personal"}}
;
function blank(){return{answers:0,correct:0,streak:0,bestStreak:0}}
function load(){try{const x=JSON.parse(sessionStorage.getItem(SESSION_KEY));return{answers:Number(x?.answers)||0,correct:Number(x?.correct)||0,streak:Number(x?.streak)||0,bestStreak:Number(x?.bestStreak)||0}}catch(_){return blank()}}
let state=load();
let enabled=false;
function persist(){try{sessionStorage.setItem(SESSION_KEY,JSON.stringify(state))}catch(_){}}
function code(){return document.getElementById("language")?.value||"ru"}
function t(){return labels[code()]||labels.ru}
function stage(){const n=state.correct;if(n>=25)return{icon:"🌳✨",pct:100};if(n>=15)return{icon:"🌳",pct:75};if(n>=8)return{icon:"🌿",pct:50};if(n>=3)return{icon:"🌱",pct:25};return{icon:"🌰",pct:8}}
function ensure(){let el=document.getElementById("sessionProgress");if(el)return el;const mount=document.getElementById("legacyMount");if(!mount)return null;el=document.createElement("section");el.id="sessionProgress";el.className="session-progress";const toolbar=document.getElementById("sessionToolbar");if(toolbar)toolbar.appendChild(el);else mount.prepend(el);return el}
function render(){const el=ensure();if(!el)return;el.hidden=!enabled;if(!enabled)return;const x=t(),s=stage(),showNudge=state.answers>=12;el.innerHTML=`<div class="session-progress-visual" aria-hidden="true">${s.icon}</div><div class="session-progress-body"><div class="session-progress-top"><strong>${x.title}</strong><span>${state.answers} ${x.answers} · ${state.correct} ${x.correct}</span></div><div class="session-progress-bar"><span style="width:${s.pct}%"></span></div><small>${x.hint}</small>${state.streak>=5?`<div class="session-streak">🔥 ${x.milestone} ${state.streak}</div>`:'<div class="session-streak session-streak-placeholder" aria-hidden="true">&nbsp;</div>'}${showNudge?`<div class="session-profile-nudge"><span>${x.save}</span><button type="button" id="sessionProfileCta">${x.profile}</button></div>`:""}</div>`;document.getElementById("sessionProfileCta")?.addEventListener("click",()=>document.querySelector('.platform-nav-button[data-action="course"]')?.click())}
function setEnabled(value){enabled=!!value;render()}
function record(isCorrect){if(!enabled)return;state.answers++;if(isCorrect){state.correct++;state.streak++;state.bestStreak=Math.max(state.bestStreak,state.streak)}else state.streak=0;persist();render();document.dispatchEvent(new CustomEvent("esprofe:sessionProgressChanged",{detail:{...state}}))}
function reset(){state=blank();try{sessionStorage.removeItem(SESSION_KEY)}catch(_){}render()}
// Free-study city markers belong to this browser tab's session only.
const mapKey = level => `esprofe_${String(level).toLowerCase()}_free_cities_v1`;
function completedLevel(level) {
  if (!['A1','A2','B1','B2'].includes(level)) return [];
  try { const ids = JSON.parse(sessionStorage.getItem(mapKey(level)) || "[]"); return Array.isArray(ids) ? ids.filter(id => typeof id === "string" && /^[a-z0-9][a-z0-9-]*$/.test(id)) : []; } catch (_) { return []; }
}
function markLessonCleared(level, id) {
  if (!['A1','A2','B1','B2'].includes(level) || typeof id !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(id)) return;
  const ids = new Set(completedLevel(level)); ids.add(id);
  try { sessionStorage.setItem(mapKey(level), JSON.stringify([...ids])); } catch (_) {}
}
const GUEST_RESULTS_KEY="esprofe_guest_results_v1";
function readGuestResults(){try{const x=JSON.parse(sessionStorage.getItem(GUEST_RESULTS_KEY)||"[]");return Array.isArray(x)?x.filter(r=>r&&['A1','A2','B1','B2'].includes(r.level)&&typeof r.id==="string"&&/^[a-z0-9][a-z0-9-]*$/.test(r.id)&&r.result&&typeof r.result==="object"):[]}catch(_){return []}}
function recordGuestResult(level,id,result){if(!['A1','A2','B1','B2'].includes(level)||typeof id!=="string"||!/^[a-z0-9][a-z0-9-]*$/.test(id)||!result||typeof result!=="object")return;const all=readGuestResults().filter(r=>r.level!==level||r.id!==id);all.push({level,id,result,date:new Date().toISOString()});try{sessionStorage.setItem(GUEST_RESULTS_KEY,JSON.stringify(all));sessionStorage.removeItem("esprofe_guest_import_declined")}catch(_){}}
function clearGuestResults(){try{sessionStorage.removeItem(GUEST_RESULTS_KEY)}catch(_){}}
function markB1Cleared(id) { markLessonCleared('B1', id); }
window.EsProfeSessionProgress={setEnabled,record,reset,getState:()=>({...state}),markB1Cleared,hasB1Cleared:id=>completedLevel('B1').includes(id),recordGuestResult,readGuestResults,clearGuestResults,markLessonCleared,hasLessonCleared:(level,id)=>completedLevel(level).includes(id)};
document.addEventListener("esprofe:languageChanged",render);
document.addEventListener("DOMContentLoaded",render);
})();
