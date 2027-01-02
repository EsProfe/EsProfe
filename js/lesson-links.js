'use strict';
(function () {
  // Shared links always open in independent-learning mode, never in the sender's profile.
  const url = () => new URL(window.location.href);
  function read() {
    const u=url(), level=u.searchParams.get('level'), id=u.searchParams.get('lesson');
    return ['A1','A2','B1','B2'].includes(level) && /^[a-z0-9][a-z0-9-]{0,100}$/.test(id||'') ? {level,id} : null;
  }
  function write(level,id) {
    const u=url();
    if(u.searchParams.get('level')===level && u.searchParams.get('lesson')===id)return;
    u.searchParams.set('level',level);u.searchParams.set('lesson',id);u.hash='';
    window.history.pushState(null,'',u);
  }
  function clear() {
    const u=url();if(!u.searchParams.has('lesson')&&!u.searchParams.has('level'))return;
    u.searchParams.delete('level');u.searchParams.delete('lesson');u.hash='';window.history.pushState(null,'',u);
  }
  function openFromAddress() {
    const link=read();
    if(link) window.EsProfePlatform?.openSharedLesson?.(link.level,link.id);
    else window.EsProfePlatform?.openHome?.();
  }
  document.addEventListener('esprofe:lessonOpened',event=>{
    const {level,id}=event.detail||{};
    if(['A1','A2','B1','B2'].includes(level)&&/^[a-z0-9][a-z0-9-]{0,100}$/.test(id||''))write(level,id);
  });
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-a1-go-route]'))return clear();
    const action=event.target.closest('[data-action]')?.dataset.action;
    if(['home','free','free-a2','free-b1','free-b1-preview','free-b2','course','course-a2','course-b1','course-b2'].includes(action))clear();
  });
  window.addEventListener('popstate',openFromAddress);
  function start(){if(read())openFromAddress();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

