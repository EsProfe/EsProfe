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
function render(){const el=ensure();if(!el)return;el.hidden=!enabled;if(!enabled)return;const x=t(),s=stage(),showNudge=state.answers>=12;el.innerHTML=`<div class="session-progress-visual" aria-hidden="true">${s.icon}</div><div class="session-progress-body"><div class="session-progress-top"><strong>${x.title}</strong><span>${state.answers} ${x.answers} · ${state.correct} ${x.correct}</span></div><div class="session-progress-bar"><span style="width:${s.pct}%"></span></div><small>${x.hint}</small>${state.streak>=5?`<div class="session-streak">🔥 ${x.milestone} ${state.streak}</div>`:""}${showNudge?`<div class="session-profile-nudge"><span>${x.save}</span><button type="button" id="sessionProfileCta">${x.profile}</button></div>`:""}</div>`;document.getElementById("sessionProfileCta")?.addEventListener("click",()=>document.querySelector('.platform-nav-button[data-action="course"]')?.click())}
function setEnabled(value){enabled=!!value;render()}
function record(isCorrect){if(!enabled)return;state.answers++;if(isCorrect){state.correct++;state.streak++;state.bestStreak=Math.max(state.bestStreak,state.streak)}else state.streak=0;persist();render();document.dispatchEvent(new CustomEvent("esprofe:sessionProgressChanged",{detail:{...state}}))}
function reset(){state=blank();try{sessionStorage.removeItem(SESSION_KEY)}catch(_){}render()}
// Store only B1 map markers on this browser; the rest of free-mode progress stays session-only.
const B1_MAP_KEY="esprofe_b1_free_cities_v1";
function readB1(storage){try{const ids=JSON.parse(storage.getItem(B1_MAP_KEY)||"[]");return Array.isArray(ids)?ids.filter(id=>typeof id==="string"&&/^b1-\d+$/.test(id)):[]}catch(_){return []}}
function completedB1(){let local=[],session=[];try{local=readB1(localStorage)}catch(_){}try{session=readB1(sessionStorage)}catch(_){}return [...new Set([...local,...session])]}
function markB1Cleared(id){if(!/^b1-\d+$/.test(id))return;const ids=new Set(completedB1());ids.add(id);const value=JSON.stringify([...ids]);try{localStorage.setItem(B1_MAP_KEY,value)}catch(_){}try{sessionStorage.setItem(B1_MAP_KEY,value)}catch(_){}}
// Preserve markers from an existing tab even before the next lesson is completed.
try{const ids=completedB1();if(ids.length)localStorage.setItem(B1_MAP_KEY,JSON.stringify(ids))}catch(_){}
function levelKey(level){return ['A1','A2'].includes(level)?`esprofe_${level.toLowerCase()}_free_cities_v1`:null}
function completedLevel(level){const key=levelKey(level);if(!key)return [];let ids=[];for(const storage of [localStorage,sessionStorage]){try{const data=JSON.parse(storage.getItem(key)||'[]');if(Array.isArray(data))ids.push(...data.filter(id=>typeof id==='string'&&/^[a-z0-9][a-z0-9-]*$/.test(id)))}catch(_){}}return [...new Set(ids)]}
function markCleared(level,id){if(level==='B1'){markB1Cleared(id);return}const key=levelKey(level);if(!key||typeof id!=='string'||!/^[a-z0-9][a-z0-9-]*$/.test(id))return;const value=JSON.stringify([...new Set([...completedLevel(level),id])]);try{localStorage.setItem(key,value)}catch(_){}try{sessionStorage.setItem(key,value)}catch(_){}}
function hasCleared(level,id){return level==='B1'?completedB1().includes(id):completedLevel(level).includes(id)}
window.EsProfeSessionProgress={setEnabled,record,reset,getState:()=>({...state}),markB1Cleared,hasB1Cleared:id=>completedB1().includes(id),markCleared,hasCleared};
document.addEventListener("esprofe:languageChanged",render);
document.addEventListener("DOMContentLoaded",render);
})();
