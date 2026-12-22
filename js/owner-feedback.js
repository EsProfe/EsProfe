'use strict';
(() => {
 const copy={
 ru:{title:'Обратная связь',preview:'Закрытый тест · два аккаунта',notice:'Переписка сохраняется на платформе. Доступ только тестовому ученику и преподавателю. Почта пока не подключена.',student:'Как ученик',owner:'Входящие',stats:'Статистика',follow:'Ответ ученика',new:'Новое обращение',topic:'Тема',message:'Сообщение',send:'Отправить обращение',inbox:'Входящие',history:'Мои обращения',empty:'Обращений пока нет',choose:'Выберите обращение',reply:'Ответ преподавателя',sendReply:'Отправить ответ',back:'К списку',close:'Закрыть окно',open:'Ожидает ответа',answered:'Есть ответ',done:'Закрыто',resolve:'Закрыть обращение',reopen:'Открыть снова',studentName:'Тестовый ученик',ownerName:'EsProfe',context:'Урок',topics:['Вопрос по уроку','Ошибка в учебном материале','Предложение','Техническая проблема'],sent:'Обращение отправлено',replied:'Ответ отправлен'},
 uk:{title:'Зворотний зв’язок',preview:'Закритий тест · два акаунти',notice:'Листування зберігається на платформі. Доступ лише тестовому учню й викладачу. Пошту поки не підключено.',student:'Як учень',owner:'Вхідні',stats:'Статистика',follow:'Відповідь учня',new:'Нове звернення',topic:'Тема',message:'Повідомлення',send:'Надіслати звернення',inbox:'Вхідні',history:'Мої звернення',empty:'Звернень поки немає',choose:'Виберіть звернення',reply:'Відповідь викладача',sendReply:'Надіслати відповідь',back:'До списку',close:'Закрити вікно',open:'Очікує відповіді',answered:'Є відповідь',done:'Закрито',resolve:'Закрити звернення',reopen:'Відкрити знову',studentName:'Тестовий учень',ownerName:'EsProfe',context:'Урок',topics:['Питання щодо уроку','Помилка в навчальному матеріалі','Пропозиція','Технічна проблема'],sent:'Звернення надіслано',replied:'Відповідь надіслано'},
 en:{title:'Feedback',preview:'Private pilot · two accounts',notice:'Messages are saved on the platform and accessible only to the test student and teacher. Email is not connected yet.',student:'Student view',owner:'Inbox',stats:'Statistics',follow:'Student reply',new:'New request',topic:'Topic',message:'Message',send:'Send request',inbox:'Inbox',history:'My requests',empty:'No requests yet',choose:'Select a request',reply:'Teacher reply',sendReply:'Send reply',back:'Back to list',close:'Close window',open:'Awaiting reply',answered:'Answered',done:'Closed',resolve:'Close request',reopen:'Reopen request',studentName:'Test student',ownerName:'EsProfe',context:'Lesson',topics:['Lesson question','Content error','Suggestion','Technical issue'],sent:'Request sent',replied:'Reply sent'},
 es:{title:'Contacto y consultas',preview:'Prueba privada · dos cuentas',notice:'Los mensajes se guardan en la plataforma. Solo tienen acceso el alumno de prueba y el profesor. El correo aún no está conectado.',student:'Vista del alumno',owner:'Bandeja de entrada',stats:'Estadísticas',follow:'Respuesta del alumno',new:'Nueva consulta',topic:'Tema',message:'Mensaje',send:'Enviar consulta',inbox:'Bandeja de entrada',history:'Mis consultas',empty:'Todavía no hay consultas',choose:'Selecciona una consulta',reply:'Respuesta del profesor',sendReply:'Enviar respuesta',back:'Volver a la lista',close:'Cerrar ventana',open:'Pendiente de respuesta',answered:'Respondida',done:'Cerrada',resolve:'Cerrar consulta',reopen:'Reabrir consulta',studentName:'Alumno de prueba',ownerName:'EsProfe',context:'Lección',topics:['Pregunta sobre la lección','Error en el material','Sugerencia','Problema técnico'],sent:'Consulta enviada',replied:'Respuesta enviada'}
 };
 const language=()=>{const l=document.getElementById('language')?.value||document.documentElement?.lang;return copy[l]?l:'ru'};
 const t=()=>copy[language()];
 const account=()=>window.EsProfeStudentAccount;
 const uid=()=>account()?.user?.id||null;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const categories=[0,1,2,3];
 const maxMessage=2000;
 const extra={ru:{button:'Связаться с преподавателем',refresh:'Обновить',error:'Не удалось загрузить или отправить. Попробуйте ещё раз.',busy:'Подождите…'},uk:{button:'Зв’язатися з викладачем',refresh:'Оновити',error:'Не вдалося завантажити або надіслати. Спробуйте ще раз.',busy:'Зачекайте…'},en:{button:'Contact the teacher',refresh:'Refresh',error:'Could not load or send. Try again.',busy:'Please wait…'},es:{button:'Contactar con el profesor',refresh:'Actualizar',error:'No se pudo cargar o enviar. Inténtalo de nuevo.',busy:'Espera…'}};
 const xt=()=>extra[language()];
 let allowedId=null,version=0,dialog=null,role=null,selected=null,threads=[],currentLesson=null,notice='',busy=false;
 const allowed=()=>!!allowedId&&allowedId===uid()&&(role==='owner'||role==='student');
 const pending=r=>threads.filter(x=>x[r==='owner'?'unreadByOwner':'unreadByStudent']).length;
 function menu(){
  let b=document.getElementById('studentFeedbackButton');
  if(allowed()&&role==='student'&&!b){
   const anchor=document.getElementById('personalDictionaryButton');if(!anchor)return;
   b=document.createElement('button');b.type='button';b.id='studentFeedbackButton';b.className='platform-nav-button';b.onclick=open;anchor.after(b);
  }
  if(b){b.hidden=!(allowed()&&role==='student');b.setAttribute('aria-label',xt().button);b.innerHTML='<span aria-hidden="true">💬</span><span>'+esc(xt().button)+(pending('student')?' · '+pending('student'):'')+'</span>';}
 }
 function reset(){threads=[];selected=null;role=null;notice='';busy=false;currentLesson=null;if(dialog){if(dialog.open)dialog.close();dialog.innerHTML='';}menu();}
 function apply(data,id){
  if(!data||!['owner','student'].includes(data.role)||!Array.isArray(data.threads)||uid()!==id)return false;
  allowedId=id;role=data.role;threads=data.threads;if(data.selected!=null)selected=data.selected;menu();return true;
 }
 async function refresh(){
  if(busy)return allowed();
  const id=uid(),token=++version;
  if(!id||allowedId!==id){allowedId=null;reset();}
  if(!id)return false;
  try{const data=await account().feedback.request({p_action:'list'});if(token!==version||uid()!==id)return false;if(!apply(data,id))throw Error('denied');return true;}
  catch(_){if(token===version&&uid()===id){allowedId=null;reset();}return false;}
 }
 const message=x=>typeof x==='string'?x.trim().slice(0,maxMessage):'';
 async function action(args,success=''){
  if(!allowed()||busy)return false;
  busy=true;const id=uid(),token=++version;notice='';const draft=dialog?.querySelector(args.p_action==='create'?'#efNew':'#efReply');const body=draft?.elements?.body?.value,category=draft?.elements?.category?.value;dialog?.querySelectorAll('button[type=submit]').forEach(b=>b.disabled=true);
  try{const data=await account().feedback.request(args);if(token!==version||uid()!==id)return false;if(!apply(data,id))throw Error('denied');notice=success;return true;}
  catch(_){if(token===version&&uid()===id)notice='error';return false;}
  finally{if(token===version&&uid()===id){busy=false;render();if(notice==='error'&&body!=null){const next=dialog?.querySelector(args.p_action==='create'?'#efNew':'#efReply');if(next?.elements?.body)next.elements.body.value=body;if(category!=null&&next?.elements?.category)next.elements.category.value=category;}}}
 }
 function createRequest(category,body){
  if(!allowed()||role!=='student'||!categories.includes(category)||!message(body))return false;
  return action({p_action:'create',p_category:category,p_body:message(body),p_level:currentLesson?.level||null,p_lesson:currentLesson?.id||null},'sent');
 }
 function addReply(body){
  const item=threads.find(x=>x.id===selected);
  if(!allowed()||!item||item.status==='done'||!message(body))return false;
  return action({p_action:'reply',p_thread:item.id,p_body:message(body)},'replied');
 }
 function select(id){if(!allowed()||busy||!threads.some(x=>x.id===id))return;selected=id;notice='';render();return action({p_action:'read',p_thread:id});}
 function render(){
  if(!allowed()||!dialog?.open)return;
  const l=t(),item=threads.find(x=>x.id===selected),key=role==='student'?'history':'inbox',unreadKey=role==='owner'?'unreadByOwner':'unreadByStudent';
  const date=at=>esc(new Date(at).toLocaleString(language(),{dateStyle:'short',timeStyle:'short'}));
  const options=l.topics.map((v,i)=>'<option value="'+i+'">'+esc(v)+'</option>').join('');
  const context=item?.lesson?'<small>'+esc(l.context)+': '+esc(item.lesson.level)+' · '+esc(item.lesson.id)+'</small>':'';
  const newForm='<form id="efNew"><h3>'+esc(l.new)+'</h3><label>'+esc(l.topic)+'<select name="category">'+options+'</select></label><label>'+esc(l.message)+'<textarea name="body" required maxlength="2000" rows="3"></textarea></label><button class="ef-primary" type="submit">'+esc(l.send)+'</button></form>';
  const list='<section class="ef-list"><h3>'+esc(l[key])+' · '+threads.length+'</h3>'+(threads.length?threads.map(x=>'<button type="button" class="ef-ticket" data-ticket="'+esc(x.id)+'" aria-pressed="'+(x.id===selected)+'"><strong>'+esc(l.topics[x.category])+(x[unreadKey]?' •':'')+'</strong><span>'+esc(l[x.status])+' · '+date(x.posts[0].at)+'</span><span class="ef-snippet">'+esc(x.posts[0].body)+'</span></button>').join(''):'<p>'+esc(l.empty)+'</p>')+'</section>';
  const thread=item?'<section class="ef-thread"><button type="button" class="ef-back" data-back>← '+esc(l.back)+'</button><h3>'+esc(l.topics[item.category])+'</h3><div class="ef-thread-meta"><span class="ef-status" data-status="'+item.status+'">'+esc(l[item.status])+'</span>'+context+'</div><div class="ef-posts">'+item.posts.map(p=>'<article class="ef-post ef-'+esc(p.role)+'"><strong>'+esc(p.role==='student'?l.studentName:l.ownerName)+'</strong><time>'+date(p.at)+'</time><p>'+esc(p.body)+'</p></article>').join('')+'</div>'+'<div class="ef-owner-actions">'+(item.status!=='done'?'<form id="efReply"><label>'+esc(role==='owner'?l.reply:l.follow)+'<textarea required name="body" maxlength="2000" rows="2"></textarea></label><button class="ef-primary" type="submit">'+esc(l.sendReply)+'</button></form>':'')+(role==='owner'?'<button type="button" data-resolve>'+esc(item.status==='done'?l.reopen:l.resolve)+'</button>':'')+'</div>'+'</section>':'<p class="ef-choose">'+esc(l.choose)+'</p>';
  dialog.innerHTML='<header class="ef-header"><div><h2 id="ownerFeedbackTitle">'+esc(l.title)+'</h2><small>'+esc(l.preview)+'</small></div>'+(role==='owner'?'<button type="button" data-stats>'+esc(l.stats)+'</button>':'')+'<button type="button" data-refresh>'+esc(xt().refresh)+'</button><button type="button" data-close aria-label="'+esc(l.close)+'">×</button></header><p class="ef-notice">'+esc(l.notice)+'</p><div class="ef-layout'+(item?' ef-selected':'')+'"><div class="ef-side">'+(role==='student'?newForm:'')+list+'</div>'+thread+'</div><p class="ef-feedback" role="status">'+esc(busy?xt().busy:notice==='error'?xt().error:l[notice]||'')+'</p>';
  dialog.querySelector('[data-close]').onclick=()=>dialog.close();
  dialog.querySelector('[data-stats]')?.addEventListener('click',()=>{dialog.close();document.getElementById('ownerAnalyticsButton')?.click();});
  dialog.querySelector('[data-refresh]').onclick=()=>action({p_action:'list'});
  dialog.querySelectorAll('[data-ticket]').forEach(b=>b.onclick=()=>select(Number(b.dataset.ticket)));
  dialog.querySelector('[data-back]')?.addEventListener('click',()=>{selected=null;notice='';render()});
  dialog.querySelector('#efNew')?.addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;createRequest(Number(f.elements.category.value),f.elements.body.value);});
  dialog.querySelector('#efReply')?.addEventListener('submit',e=>{e.preventDefault();addReply(e.currentTarget.elements.body.value);});
  dialog.querySelector('[data-resolve]')?.addEventListener('click',()=>{if(!allowed()||role!=='owner'||!item)return;action({p_action:'toggle',p_thread:item.id})});
 }
 async function open(){
  if(!await refresh()||!allowed())return false;
  if(!dialog){dialog=document.createElement('dialog');dialog.id='ownerFeedbackDialog';dialog.setAttribute('aria-labelledby','ownerFeedbackTitle');document.body.appendChild(dialog);}
  if(!dialog.open)dialog.showModal();render();return true;
 }
 document.addEventListener('esprofe:accountChanged',()=>{version++;allowedId=null;reset();refresh();});
 document.addEventListener('esprofe:accountReady',refresh);
 document.addEventListener('esprofe:languageChanged',()=>{menu();render();});
 document.addEventListener('esprofe:lessonOpened',e=>{if(allowed()&&['A1','A2','B1','B2'].includes(e.detail?.level)&&/^[a-zA-Z0-9_-]{1,80}$/.test(e.detail?.id||''))currentLesson={level:e.detail.level,id:e.detail.id}});
 for(const name of ['esprofe:courseBack','esprofe:a1Back'])document.addEventListener(name,()=>{currentLesson=null;});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!dialog?.open)refresh();});
 window.EsProfeOwnerFeedback=Object.freeze({open,unread:()=>allowed()&&role==='owner'?pending('owner'):0});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
})();
