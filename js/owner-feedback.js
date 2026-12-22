'use strict';
(() => {
 const copy={
 ru:{title:'Обратная связь',preview:'Закрытый тест · только для владельца',notice:'Тестовые сообщения не отправляются ученикам и исчезают при обновлении страницы или выходе. Почта не подключена.',student:'Как ученик',owner:'Входящие',stats:'Статистика',follow:'Ответ ученика',new:'Новое обращение',topic:'Тема',message:'Сообщение',send:'Отправить тестовое обращение',inbox:'Входящие',history:'Мои обращения',empty:'Обращений пока нет',choose:'Выберите обращение',reply:'Ответ преподавателя',sendReply:'Отправить ответ',back:'К списку',close:'Закрыть окно',open:'Ожидает ответа',answered:'Есть ответ',done:'Закрыто',resolve:'Закрыть обращение',reopen:'Открыть снова',studentName:'Тестовый ученик',ownerName:'EsProfe',context:'Урок',topics:['Вопрос по уроку','Ошибка в учебном материале','Предложение','Техническая проблема'],sent:'Тестовое обращение создано',replied:'Тестовый ответ сохранён'},
 uk:{title:'Зворотний зв’язок',preview:'Закритий тест · лише для власника',notice:'Тестові повідомлення не надсилаються учням і зникають після оновлення сторінки або виходу. Пошту не підключено.',student:'Як учень',owner:'Вхідні',stats:'Статистика',follow:'Відповідь учня',new:'Нове звернення',topic:'Тема',message:'Повідомлення',send:'Надіслати тестове звернення',inbox:'Вхідні',history:'Мої звернення',empty:'Звернень поки немає',choose:'Виберіть звернення',reply:'Відповідь викладача',sendReply:'Надіслати відповідь',back:'До списку',close:'Закрити вікно',open:'Очікує відповіді',answered:'Є відповідь',done:'Закрито',resolve:'Закрити звернення',reopen:'Відкрити знову',studentName:'Тестовий учень',ownerName:'EsProfe',context:'Урок',topics:['Питання щодо уроку','Помилка в навчальному матеріалі','Пропозиція','Технічна проблема'],sent:'Тестове звернення створено',replied:'Тестову відповідь збережено'},
 en:{title:'Feedback',preview:'Private preview · owner only',notice:'Test messages are not delivered to students and disappear on refresh or sign-out. Email is not connected.',student:'Student view',owner:'Inbox',stats:'Statistics',follow:'Student reply',new:'New request',topic:'Topic',message:'Message',send:'Send test request',inbox:'Inbox',history:'My requests',empty:'No requests yet',choose:'Select a request',reply:'Teacher reply',sendReply:'Send reply',back:'Back to list',close:'Close window',open:'Awaiting reply',answered:'Answered',done:'Closed',resolve:'Close request',reopen:'Reopen request',studentName:'Test student',ownerName:'EsProfe',context:'Lesson',topics:['Lesson question','Content error','Suggestion','Technical issue'],sent:'Test request created',replied:'Test reply saved'},
 es:{title:'Contacto y consultas',preview:'Prueba privada · solo para el propietario',notice:'Los mensajes de prueba no se envían a alumnos y desaparecen al recargar la página o cerrar sesión. El correo no está conectado.',student:'Vista del alumno',owner:'Bandeja de entrada',stats:'Estadísticas',follow:'Respuesta del alumno',new:'Nueva consulta',topic:'Tema',message:'Mensaje',send:'Enviar consulta de prueba',inbox:'Bandeja de entrada',history:'Mis consultas',empty:'Todavía no hay consultas',choose:'Selecciona una consulta',reply:'Respuesta del profesor',sendReply:'Enviar respuesta',back:'Volver a la lista',close:'Cerrar ventana',open:'Pendiente de respuesta',answered:'Respondida',done:'Cerrada',resolve:'Cerrar consulta',reopen:'Reabrir consulta',studentName:'Alumno de prueba',ownerName:'EsProfe',context:'Lección',topics:['Pregunta sobre la lección','Error en el material','Sugerencia','Problema técnico'],sent:'Consulta de prueba creada',replied:'Respuesta de prueba guardada'}
 };
 const language=()=>{const l=document.getElementById('language')?.value||document.documentElement?.lang;return copy[l]?l:'ru'};
 const t=()=>copy[language()];
 const account=()=>window.EsProfeStudentAccount;
 const uid=()=>account()?.user?.id||null;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const categories=[0,1,2,3];
 const maxMessage=2000;
 let allowedId=null,version=0,dialog=null,role='owner',selected=null,threads=[],nextId=1,currentLesson=null,notice='';
 const allowed=()=>!!allowedId&&allowedId===uid();
 function reset(){threads=[];nextId=1;selected=null;role='owner';notice='';currentLesson=null;if(dialog){if(dialog.open)dialog.close();dialog.innerHTML='';}}
 async function refresh(){
  const id=uid(),token=++version;
  if(!id||allowedId!==id){allowedId=null;reset();}
  if(!id)return;
  let ok=false;try{ok=await account().analytics.isOwner()===true;}catch(_){}
  if(token!==version||uid()!==id)return;
  allowedId=ok?id:null;if(!ok)reset();
 }
 const message=x=>typeof x==='string'?x.trim().slice(0,maxMessage):'';
 function createRequest(category,body){
  if(!allowed()||!categories.includes(category)||!message(body))return false;
  const item={id:nextId++,category,lesson:currentLesson?{...currentLesson}:null,status:'open',unreadByStudent:false,unreadByOwner:true,posts:[{role:'student',body:message(body),at:Date.now()}]};
  threads.unshift(item);selected=item.id;notice='sent';return true;
 }
 function addReply(body){
  const item=threads.find(x=>x.id===selected);
  if(!allowed()||!item||item.status==='done'||!message(body))return false;
  item.posts.push({role,body:message(body),at:Date.now()});item.status=role==='owner'?'answered':'open';item.unreadByStudent=role==='owner';item.unreadByOwner=role==='student';notice='replied';return true;
 }
 function select(id){const item=threads.find(x=>x.id===id);if(!allowed()||!item)return;selected=id;item[role==='owner'?'unreadByOwner':'unreadByStudent']=false;notice='';render();}
 const pending=r=>threads.filter(x=>x[r==='owner'?'unreadByOwner':'unreadByStudent']).length;
 function render(){
  if(!allowed()||!dialog?.open)return;
  const l=t(),item=threads.find(x=>x.id===selected),key=role==='student'?'history':'inbox',unreadKey=role==='owner'?'unreadByOwner':'unreadByStudent';
  const date=at=>esc(new Date(at).toLocaleString(language(),{dateStyle:'short',timeStyle:'short'}));
  const options=l.topics.map((v,i)=>'<option value="'+i+'">'+esc(v)+'</option>').join('');
  const context=item?.lesson?'<small>'+esc(l.context)+': '+esc(item.lesson.level)+' · '+esc(item.lesson.id)+'</small>':'';
  const newForm='<form id="efNew"><h3>'+esc(l.new)+'</h3><label>'+esc(l.topic)+'<select name="category">'+options+'</select></label><label>'+esc(l.message)+'<textarea name="body" required maxlength="2000" rows="3"></textarea></label><button class="ef-primary" type="submit">'+esc(l.send)+'</button></form>';
  const list='<section class="ef-list"><h3>'+esc(l[key])+' · '+threads.length+'</h3>'+(threads.length?threads.map(x=>'<button type="button" class="ef-ticket" data-ticket="'+x.id+'" aria-pressed="'+(x.id===selected)+'"><strong>'+esc(l.topics[x.category])+(x[unreadKey]?' •':'')+'</strong><span>'+esc(l[x.status])+' · '+date(x.posts[0].at)+'</span><span class="ef-snippet">'+esc(x.posts[0].body)+'</span></button>').join(''):'<p>'+esc(l.empty)+'</p>')+'</section>';
  const thread=item?'<section class="ef-thread"><button type="button" class="ef-back" data-back>← '+esc(l.back)+'</button><h3>'+esc(l.topics[item.category])+'</h3><div class="ef-thread-meta"><span class="ef-status" data-status="'+item.status+'">'+esc(l[item.status])+'</span>'+context+'</div><div class="ef-posts">'+item.posts.map(p=>'<article class="ef-post ef-'+p.role+'"><strong>'+esc(p.role==='student'?l.studentName:l.ownerName)+'</strong><time>'+date(p.at)+'</time><p>'+esc(p.body)+'</p></article>').join('')+'</div>'+'<div class="ef-owner-actions">'+(item.status!=='done'?'<form id="efReply"><label>'+esc(role==='owner'?l.reply:l.follow)+'<textarea required name="body" maxlength="2000" rows="2"></textarea></label><button class="ef-primary" type="submit">'+esc(l.sendReply)+'</button></form>':'')+(role==='owner'?'<button type="button" data-resolve>'+esc(item.status==='done'?l.reopen:l.resolve)+'</button>':'')+'</div>'+'</section>':'<p class="ef-choose">'+esc(l.choose)+'</p>';
  dialog.innerHTML='<header class="ef-header"><div><h2 id="ownerFeedbackTitle">'+esc(l.title)+'</h2><small>'+esc(l.preview)+'</small></div><button type="button" data-stats>'+esc(l.stats)+'</button><button type="button" data-close aria-label="'+esc(l.close)+'">×</button></header><p class="ef-notice">'+esc(l.notice)+'</p><div class="ef-tabs" aria-label="'+esc(l.title)+'">'+['student','owner'].map(r=>'<button type="button" data-role="'+r+'" aria-pressed="'+(role===r)+'">'+esc(l[r])+(pending(r)?' ('+pending(r)+')':'')+'</button>').join('')+'</div><div class="ef-layout'+(item?' ef-selected':'')+'"><div class="ef-side">'+(role==='student'?newForm:'')+list+'</div>'+thread+'</div><p class="ef-feedback" role="status">'+esc(l[notice]||'')+'</p>';
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.querySelector('[data-stats]').onclick=()=>{dialog.close();document.getElementById('ownerAnalyticsButton')?.click();};
  dialog.querySelectorAll('[data-role]').forEach(b=>b.onclick=()=>{role=b.dataset.role;selected=null;notice='';render();});
  dialog.querySelectorAll('[data-ticket]').forEach(b=>b.onclick=()=>select(Number(b.dataset.ticket)));
  dialog.querySelector('[data-back]')?.addEventListener('click',()=>{selected=null;notice='';render()});
  dialog.querySelector('#efNew')?.addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;if(createRequest(Number(f.elements.category.value),f.elements.body.value))render();});
  dialog.querySelector('#efReply')?.addEventListener('submit',e=>{e.preventDefault();if(addReply(e.currentTarget.elements.body.value))render();});
  dialog.querySelector('[data-resolve]')?.addEventListener('click',()=>{if(!allowed()||role!=='owner'||!item)return;item.status=item.status==='done'?(item.posts.some(p=>p.role==='owner')?'answered':'open'):'done';item.unreadByStudent=true;render()});
 }
 async function open(){
  await refresh();if(!allowed())return false;
  if(!dialog){dialog=document.createElement('dialog');dialog.id='ownerFeedbackDialog';dialog.setAttribute('aria-labelledby','ownerFeedbackTitle');document.body.appendChild(dialog);}
  if(!dialog.open)dialog.showModal();render();return true;
 }
 document.addEventListener('esprofe:accountChanged',()=>{allowedId=null;reset();refresh();});
 document.addEventListener('esprofe:accountReady',refresh);
 document.addEventListener('esprofe:languageChanged',()=>render());
 document.addEventListener('esprofe:lessonOpened',e=>{if(allowed()&&['A1','A2','B1','B2'].includes(e.detail?.level)&&/^[a-zA-Z0-9_-]{1,80}$/.test(e.detail?.id||''))currentLesson={level:e.detail.level,id:e.detail.id}});
 for(const name of ['esprofe:courseBack','esprofe:a1Back'])document.addEventListener(name,()=>{currentLesson=null;});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')refresh();});
 window.EsProfeOwnerFeedback=Object.freeze({open,unread:()=>allowed()?pending('owner'):0});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
})();
