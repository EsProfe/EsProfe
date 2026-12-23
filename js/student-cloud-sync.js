"use strict";
/* One account, one A1 state. The shared account module owns the Supabase client. */
(() => {
  let ready = false, applying = false, timer = 0, status = "local";
  const account = () => window.EsProfeStudentAccount;
  const meaningful = state => !!(state && (Object.values(state.lessons || {}).some(lessons => Object.keys(lessons || {}).length) || Object.keys(state.reviewQueue || {}).length || Object.keys(state.spacedReview || {}).length || Object.values(state.specialCourses || {}).some(lessons=>Object.keys(lessons||{}).length) || state.personalWords?.length || state.resume || state.name || state.completedLessons?.length));
  const stamp = state => Date.parse(state?.updatedAt || "") || 0;
  const emit = next => { status = next; document.dispatchEvent(new CustomEvent("esprofe:cloudSync", {detail:{status}})); };
  const snapshot = () => ({ progress:window.getProgressData?.() || {}, profile:window.getStudentProfile?.() || {} });
  const legacySnapshot = () => ({ progress:window.getLegacyProgressData?.() || {}, profile:window.getLegacyStudentProfile?.() || {} });
  const newerLocal = (local, remote) => Math.max(stamp(local.progress),stamp(local.profile)) > Date.parse(remote?.updated_at || "");
  function applyRemote(remote) { applying=true; window.replaceProgressData?.(remote.progress); window.replaceStudentProfile?.(remote.profile); applying=false; }
  let restoring = 0, offering = false;
  const importCopy = {
    ru:"Сохранить в профиле результаты уроков, пройденных в этом сеансе? Регистрация и сохранение прогресса сейчас бесплатны.",
    uk:"Зберегти у профілі результати уроків, пройдених у цьому сеансі? Реєстрація та збереження прогресу зараз безкоштовні.",
    en:"Save the lessons completed in this session to your profile? Registration and saved progress are currently free.",
    es:"¿Guardar en tu perfil los resultados de las lecciones de esta sesión? El registro y el progreso guardado son gratuitos por ahora."
  };
  function mergeGuestProgress(current, guest) {
    const data=JSON.parse(JSON.stringify(current || {}));
    data.lessons ||= {}; data.reviewQueue ||= {}; data.spacedReview ||= {};
    for(const entry of guest) {
      const {level,id,result,date}=entry, percent=Math.max(0,Math.min(100,Number(result.percent)||0));
      data.lessons[level] ||= {};
      const previous=data.lessons[level][id];
      const weakSpots=result.weakSpots && typeof result.weakSpots==="object" && !Array.isArray(result.weakSpots) ? result.weakSpots : {};
      const attempt={...result,weakSpots,percent,date,guestSession:true};
      for(const tag of Array.isArray(result.reviewTags)?result.reviewTags:[]){
        if(typeof tag!=="string"||!tag||tag.length>120)continue;
        const key=`${level}:${id}:${tag}`;
        data.spacedReview[key] ||= {key,level,lessonId:id,tag,repetitions:0,dueAt:new Date(Date.now()+86400000).toISOString()};
      }
      if(previous){
        const attempts=Array.isArray(previous.attempts)?[...previous.attempts]:[{...previous}];
        if(!attempts.some(x=>x.guestSession===true&&x.date===date)) attempts.push(attempt);
        data.lessons[level][id]={...previous,attempts};
      }else{
        const cleared=percent>=80&&!Object.values(weakSpots).some(n=>Number(n)>0);
        data.lessons[level][id]={...attempt,id,level,passed:percent>=80,cleared,attempts:[attempt]};
        Object.entries(weakSpots).forEach(([tag,count])=>{if(Number(count)>0){const key=`${level}:${id}:${tag}`;data.reviewQueue[key]={key,level,lessonId:id,tag,mistakes:Number(count),active:true};}});
      }
    }
    data.updatedAt=new Date().toISOString(); return data;
  }
  async function offerGuestImport() {
    const owner=account()?.user, guest=window.EsProfeSessionProgress?.readGuestResults?.() || [];
    if(!ready||offering||!owner||!guest.length)return;
    try{if(sessionStorage.getItem("esprofe_guest_import_declined")===owner.id)return}catch(_){}
    offering=true;
    try{
      const language=document.getElementById("language")?.value||"ru";
      if(!window.confirm(importCopy[language]||importCopy.ru)){try{sessionStorage.setItem("esprofe_guest_import_declined",owner.id)}catch(_){}return;}
      const before=JSON.stringify(guest), state=snapshot();
      const merged={progress:mergeGuestProgress(state.progress,guest),profile:state.profile};
      // Apply synchronously to this verified account before network I/O; never
      // overwrite later user activity with an older snapshot after awaiting.
      applying=true;
      try { window.replaceProgressData?.(merged.progress); } finally { applying=false; }
      emit("saving"); await account().saveA1State(snapshot());
      if(account()?.user?.id!==owner.id)return;
      if(JSON.stringify(window.EsProfeSessionProgress?.readGuestResults?.()||[])===before)window.EsProfeSessionProgress?.clearGuestResults?.();
      emit("synced");
    }catch(_){emit("waiting");}finally{offering=false;if(account()?.user?.id!==owner.id){ready=false;emit("local");}}
  }
  async function restore() {
    if(offering)return;
    const ticket=++restoring, owner=account()?.user;
    ready=false;
    if (!owner) { emit("local"); return; }
    emit("loading");
    try {
      const remote = await account().loadA1State();
      if(ticket!==restoring||account()?.user?.id!==owner.id)return;
      const local = snapshot();
      if (!remote) {
        const first = meaningful(local.progress) || meaningful(local.profile) ? local : legacySnapshot();
        if (meaningful(first.progress) || meaningful(first.profile)) await account().saveA1State(first);
      } else if (newerLocal(local, remote)) {
        await account().saveA1State(local);
      } else {
        applyRemote(remote);
      }
      if(ticket!==restoring||account()?.user?.id!==owner.id)return;
      ready=true; emit("synced"); await offerGuestImport();
    } catch (_) { if(ticket===restoring){ready=false;emit("waiting");} }
  }
  async function save() {
    timer=0;
    if (!ready || applying || !account()?.user) return;
    emit("saving");
    try { await account().saveA1State(snapshot()); emit("synced"); }
    catch (_) { emit("waiting"); }
  }
  function schedule() { if (!ready || applying || !account()?.user) return; emit("saving"); clearTimeout(timer); timer=setTimeout(save,900); }
  document.addEventListener("esprofe:accountChanged", restore);
  document.addEventListener("esprofe:accountReady", restore);
  document.addEventListener("esprofe:learningModeChanged", e => { if(e.detail?.mode==="course") offerGuestImport(); });
  // Covers a restored browser session even if the account event happened
  // before this module finished loading.
  document.addEventListener("DOMContentLoaded", () => {
    if (account()?.user) restore();
  }, {once:true});
  document.addEventListener("esprofe:progressChanged", schedule);
  document.addEventListener("esprofe:studentChanged", schedule);
  document.addEventListener("visibilitychange", () => { if(document.visibilityState==="hidden") save(); });
  window.EsProfeCloudSync = Object.freeze({ restore, save, get status(){return status;} });
})();


