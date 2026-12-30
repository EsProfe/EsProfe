(function(){
'use strict';
const catalog=window.EsProfeLifeWorkCatalog, engine=window.EsProfeLifeWorkEngine;
if(!catalog||!engine)return;
const ui={
ru:['Испанский для жизни и работы','Курсы','Программа','Глоссарий','Диалог','Практика','Контроль','Домашнее задание','Назад','Далее','Слушать','В словарь','Сохранено','Выберите перевод','Выберите испанскую фразу','Прослушайте и выберите перевод','Выберите ответ, соответствующий смыслу','Верно!','Правильный ответ:','Исправить ошибки','Результат первой попытки','Повторить урок','Пройдено','Открыть','Первый урок доступен без регистрации. Остальные — в личном кабинете (пилот).','Войти / создать профиль','Слова и выражения','Уроки','Учебные диалоги, не медицинские рекомендации.','Проверьте себя: переведите фразы на испанский, затем откройте образец.','Показать образец','Скрыть образец','Показать перевод','Скрыть перевод','Пока готовится','Родители и дети','Документы и госучреждения','Дом и жильё','Покупки и услуги','Работа и профессии','Продолжить','Вернуться к программе','Для сохранения прогресса войдите в профиль.','Вернуться в Мой курс','Запись результата','Переведите фразу','Все ошибки исправлены','Пройдено с результатом','Необходимо не менее 80% в контрольной попытке.','Озвучивание недоступно на этом устройстве.','Пациент','Регистратура','Врач','Медперсонал','Клиент','Фармацевт','Звонящий','Оператор'],
uk:['Іспанська для життя і роботи','Курси','Програма','Глосарій','Діалог','Практика','Контроль','Домашнє завдання','Назад','Далі','Слухати','У словник','Збережено','Виберіть переклад','Виберіть іспанську фразу','Прослухайте й виберіть переклад','Виберіть відповідь за змістом','Правильно!','Правильна відповідь:','Виправити помилки','Результат першої спроби','Повторити урок','Пройдено','Відкрити','Перший урок доступний без реєстрації. Решта — в особистому кабінеті (пілот).','Увійти / створити профіль','Слова й вирази','Уроки','Навчальні діалоги, не медичні рекомендації.','Перевірте себе: перекладіть фрази іспанською, потім відкрийте зразок.','Показати зразок','Приховати зразок','Показати переклад','Приховати переклад','Готується','Батьки й діти','Документи й держустанови','Дім і житло','Покупки й послуги','Робота й професії','Продовжити','До програми','Для збереження прогресу увійдіть у профіль.','Повернутися до Мого курсу','Збереження результату','Перекладіть фразу','Усі помилки виправлено','Пройдено з результатом','Необхідно щонайменше 80% у контрольній спробі.','Озвучування недоступне на цьому пристрої.','Пацієнт','Реєстратура','Лікар','Медперсонал','Клієнт','Фармацевт','Абонент','Оператор'],
en:['Spanish for life and work','Courses','Programme','Glossary','Dialogue','Practice','Assessment','Homework','Back','Next','Listen','Save to vocabulary','Saved','Choose the translation','Choose the Spanish phrase','Listen and choose the translation','Choose the reply that matches the meaning','Correct!','Correct answer:','Review mistakes','First-attempt score','Repeat lesson','Completed','Open','The first lesson is open to everyone. Other lessons are available in your account (pilot).','Sign in / create profile','Words and phrases','Lessons','Learning dialogues, not medical advice.','Translate the phrases into Spanish, then reveal the sample answer.','Show sample','Hide sample','Show translation','Hide translation','In preparation','Parents and children','Documents and public services','Home and housing','Shopping and services','Work and professions','Continue','Back to programme','Sign in to save your progress.','Back to My course','Recording result','Translate the phrase','All mistakes corrected','Completed with score','Score at least 80% on the assessment.','Audio is unavailable on this device.','Patient','Reception','Doctor','Healthcare staff','Customer','Pharmacist','Caller','Operator'],
es:['Español para la vida y el trabajo','Cursos','Programa','Glosario','Diálogo','Práctica','Evaluación','Deberes','Atrás','Siguiente','Escuchar','Guardar en vocabulario','Guardado','Elige el significado','Elige la frase en español','Escucha y elige el significado','Elige la respuesta que corresponde al significado','¡Correcto!','Respuesta correcta:','Corregir errores','Resultado del primer intento','Repetir lección','Completado','Abrir','La primera lección es abierta. Las demás están disponibles en tu perfil (piloto).','Entrar / crear perfil','Palabras y expresiones','Lecciones','Diálogos didácticos, no consejos médicos.','Escribe las frases en español y luego consulta el modelo.','Mostrar modelo','Ocultar modelo','Mostrar significado','Ocultar significado','En preparación','Familias y niños','Trámites administrativos','Hogar y vivienda','Compras y servicios','Trabajo y profesiones','Continuar','Volver al programa','Inicia sesión para guardar tu progreso.','Volver a Mi curso','Guardar resultado','Escribe la frase','Todos los errores corregidos','Completado con resultado','Necesitas al menos un 80% en la evaluación.','Audio no disponible en este dispositivo.','Paciente','Recepción','Médico','Personal sanitario','Cliente','Farmacéutico','Persona que llama','Operador']
};
const feedbackCopy={
 ru:{wrong:'Неправильно',retry:'Повторим через 1–2 задания.',review:'Повторение ошибок',previous:'Ваш предыдущий ответ',summary:'Задания с ошибками'},
 uk:{wrong:'Неправильно',retry:'Повторимо через 1–2 завдання.',review:'Повторення помилок',previous:'Ваша попередня відповідь',summary:'Завдання з помилками'},
 en:{wrong:'Incorrect',retry:'This task will return after 1–2 questions.',review:'Review mistakes',previous:'Your previous answer',summary:'Missed questions'},
 es:{wrong:'Incorrecto',retry:'Repetirás esta actividad tras 1–2 preguntas.',review:'Repaso de errores',previous:'Tu respuesta anterior',summary:'Actividades con errores'}
};
const directionLabels={
  ru:{mixed:'Смешанный режим',switch:'Сменить направление перевода',complete:'Все задания этого направления уже пройдены.'},
  uk:{mixed:'Змішаний режим',switch:'Змінити напрям перекладу',complete:'Усі завдання цього напрямку вже пройдено.'},
  en:{mixed:'Mixed mode',switch:'Switch translation direction',complete:'All tasks in this direction are already completed.'},
  es:{mixed:'Modo mixto',switch:'Cambiar dirección',complete:'Ya has completado las actividades en esta dirección.'}
};
const batchCopy={
  ru:{done:'Практика завершена',more:'Ещё',control:'Перейти к контролю',pending:'Ошибки будут повторены после контроля.'},
  uk:{done:'Практику завершено',more:'Ще',control:'Перейти до контролю',pending:'Помилки буде повторено після контролю.'},
  en:{done:'Practice complete',more:'More',control:'Go to assessment',pending:'Mistakes will be reviewed after assessment.'},
  es:{done:'Práctica completada',more:'Más',control:'Ir a la evaluación',pending:'Repasarás los errores después de la evaluación.'}
};
const writingCopy={
  ru:{intro:'Напишите перевод на испанском и нажмите «Проверить».',placeholder:'Ваш перевод на испанский',check:'Проверить',edit:'Исправить ответы',correct:'Верно',accents:'Проверьте ударения',compare:'Ответ не подтверждён. Сравните с образцом: возможен другой верный перевод.',empty:'Нет ответа',model:'Образец',score:'Подтверждено',review:'Требуют проверки',all:'Все ответы верны!',retry:'Исправьте непроверенные ответы и проверьте снова.',checked:'Результаты проверки',previous:'Предыдущая проверка',answer:'Ответ'},
  uk:{intro:'Напишіть переклад іспанською та натисніть «Перевірити».',placeholder:'Ваш переклад іспанською',check:'Перевірити',edit:'Виправити відповіді',correct:'Правильно',accents:'Перевірте наголоси',compare:'Відповідь не підтверджено. Порівняйте зі зразком: можливий інший правильний переклад.',empty:'Немає відповіді',model:'Зразок',score:'Підтверджено',review:'Потребують перевірки',all:'Усі відповіді правильні!',retry:'Виправте непідтверджені відповіді й перевірте знову.',checked:'Результати перевірки',previous:'Попередня перевірка',answer:'Відповідь'},
  en:{intro:'Write the translation in Spanish, then check your answers.',placeholder:'Your Spanish translation',check:'Check answers',edit:'Edit answers',correct:'Correct',accents:'Check accent marks',compare:'Answer not confirmed. Compare with the model: another translation may be correct.',empty:'No answer',model:'Model',score:'Confirmed',review:'Need review',all:'All answers are correct!',retry:'Revise the unconfirmed answers and check again.',checked:'Check results',previous:'Previous check',answer:'Answer'},
  es:{intro:'Reformula las frases con las expresiones del diálogo y comprueba tus respuestas.',placeholder:'Escribe tu frase en español',check:'Comprobar',edit:'Corregir respuestas',correct:'Correcto',accents:'Revisa las tildes',compare:'Respuesta no confirmada. Compara con el modelo: puede haber otra respuesta válida.',empty:'Sin respuesta',model:'Modelo',score:'Confirmadas',review:'Por revisar',all:'¡Todas las respuestas son correctas!',retry:'Corrige las respuestas no confirmadas y vuelve a comprobar.',checked:'Resultados de la comprobación',previous:'Comprobación anterior',answer:'Respuesta'}
};
const WC=()=>writingCopy[lang()]||writingCopy.ru;
const BC=()=>batchCopy[lang()]||batchCopy.ru;
const DC=()=>directionLabels[lang()]||directionLabels.ru;
const FC=()=>feedbackCopy[lang()]||feedbackCopy.ru;
const familyRoles={
  Progenitor:['Родитель','Батько / мати','Parent','Familiar'],
  Dependiente:['Продавец','Продавець','Shop assistant','Dependiente'],
  Educadora:['Воспитательница','Вихователька','Early years educator','Educadora'],
  Secretaría:['Канцелярия школы','Канцелярія школи','School office','Secretaría'],
  Docente:['Учитель','Учитель','Teacher','Docente'],
  Pediatra:['Педиатр','Педіатр','Paediatrician','Pediatra'],
  Monitor:['Инструктор','Інструктор','Instructor','Monitor'],
  Solicitante:['Заявитель','Заявник','Applicant','Solicitante'],
  Funcionario:['Сотрудник учреждения','Працівник установи','Civil servant','Funcionario'],
  Soporte:['Служба поддержки','Служба підтримки','Support','Soporte'],
  Inquilino:['Арендатор','Орендар','Tenant','Inquilino'],
  Agente:['Агент недвижимости','Агент з нерухомості','Estate agent','Agente inmobiliario'],
  Propietario:['Собственник','Власник','Owner','Propietario'],
  Técnico:['Мастер','Майстер','Technician','Técnico'],
  'Vecino A':['Сосед 1','Сусід 1','Neighbour 1','Vecino 1'],
  'Vecino B':['Сосед 2','Сусід 2','Neighbour 2','Vecino 2']
};
const roleName=role=>familyRoles[role]?.[localIndex()]||L(roleIndex[role])||role;
const roleIndex={'Paciente':50,'Recepción':51,'Médico':52,'Personal sanitario':53,'Cliente':54,'Farmacéutico':55,'Persona que llama':56,'Operador':57};
let course=catalog.health, lesson=null, page='courses', offset=0, quiz=null, reveal=false, chosen=null, pending=null, running=false, accountId=null, routePage=0, pendingMistakes=new Map(), mistakeHistory=new Map(), nextTimer=null, practiceDirection='mixed', directionNotice=false, practiceUsed=new Set(), practiceBank=null, writingDraft=null;
const lang=()=>document.getElementById('language')?.value||'ru';
const labels=()=>ui[lang()]||ui.ru;
const L=i=>labels()[i];
const localIndex=()=>({ru:0,uk:1,en:2,es:3}[lang()]??0);
const trans=row=>engine.translation(row,lang());
const title=item=>item.title[localIndex()];
const signed=()=>window.EsProfeStudentAccount?.user;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const panel=()=>document.getElementById('lifeWork');
const b=(label,action,extra='',cls='')=>'<button type="button" class="'+cls+'" data-lw="'+action+'" '+extra+'>'+esc(label)+'</button>';
const lookup=()=>window.getProgressData?.()?.specialCourses?.[course.id]||{};
function saveResult(){
  if(!signed()||accountId!==signed().id||quiz.saved||!quiz.assessment)return;
  const data=window.getProgressData?.();if(!data||typeof window.saveProgressData!=='function')return;
  data.specialCourses ||= {};data.specialCourses[course.id] ||= {};
  const old=data.specialCourses[course.id][lesson.id]||{};
  const score=Math.round(100*quiz.correct/quiz.total),cleared=score>=80&&!quiz.wrong.size;
  data.specialCourses[course.id][lesson.id]={score,cleared:!!old.cleared||cleared,attempts:[...(old.attempts||[]),{score,cleared,date:new Date().toISOString()}].slice(-30)};
  window.saveProgressData(data);quiz.saved=true;
}
function say(text){
  if(!window.speechSynthesis||typeof SpeechSynthesisUtterance!=='function'){alert(L(49));return;}
  window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='es-ES';const voices=window.speechSynthesis.getVoices();const v=voices.find(x=>x.lang.toLowerCase()==='es-es');if(v)u.voice=v;window.speechSynthesis.speak(u);
}
function cancelAdvance(){if(nextTimer!==null){clearTimeout(nextTimer);nextTimer=null;}}
function resetMistakes(){cancelAdvance();pendingMistakes=new Map();mistakeHistory=new Map();practiceUsed=new Set();practiceBank=null;}
function startQuiz(assessment,more=false){
  cancelAdvance();if(!assessment&&!more)resetMistakes();
  if(!assessment&&!practiceBank)practiceBank=engine.practice(lesson,lang());
  let base=assessment?engine.assessment(lesson,lang()):practiceBank;
  let list=assessment?base.slice():engine.practiceBatch(base,practiceDirection,practiceUsed);
  if(!assessment&&!list.length){
    // Start a fresh shuffled cycle only when this direction is exhausted.
    for(const q of engine.selectPracticeDirection(base,practiceDirection))practiceUsed.delete(q.id);
    base=practiceBank=engine.practice(lesson,lang());
    list=engine.practiceBatch(base,practiceDirection,practiceUsed);
  }
  directionNotice=false;
  quiz={base,list,direction:assessment?'mixed':practiceDirection,index:0,total:list.length,correct:0,seen:new Set(),used:assessment?null:practiceUsed,batchSize:engine.PRACTICE_BATCH_SIZE,wrong:pendingMistakes,history:mistakeHistory,assessment,review:false,saved:false};chosen=null;page=assessment?'test':'practice';render();
}
function openLesson(id){
  const target=course.lessons.find(x=>x.id===id);if(!target)return;
  if(target!==course.lessons[0]&&!signed()){pending=id;window.EsProfeStudentAccount?.open();return;}
  resetMistakes();writingDraft=null;lesson=target;page='glossary';offset=0;reveal=false;quiz=null;chosen=null;render();
}
function header(){
  return '<div class="lw-header">'+(lesson&&page!=='programme'&&page!=='courses'&&lesson.image?'<img class="lw-lesson-image" src="'+esc(lesson.image)+'" alt="" width="76" height="54">':'')+'<div class="lw-heading"><p class="lw-muted">'+esc(L(0))+'</p><h1>'+esc(lesson&&page!=='programme'&&page!=='courses'?title(lesson):page==='courses'?L(0):title(course))+'</h1></div><div class="lw-actions">'+(page!=='courses'?b(L(1),'courses','','lw-secondary'):'')+(lesson&&page!=='programme'&&page!=='courses'?b(L(2),'programme','','lw-secondary'):'')+b(L(43),'exit','','lw-secondary')+'</div></div>';
}
const count=(item=course)=>item.lessons.reduce((s,l)=>s+l.words.length,0);
function hero(item){
  return '<article class="lw-card lw-hero"><div><h2>'+esc(title(item))+'</h2><p>'+count(item)+' '+esc(L(26))+' · '+item.lessons.length+' '+esc(L(27))+' · A1–A2</p><p>'+esc(L(24))+'</p>'+b(L(23),'select-course','data-course="'+esc(item.id)+'"')+'</div><img src="'+esc(item.image)+'" alt="" width="128" height="94"></article>';
}
function courses(){
  return '<div class="lw-catalog">'+Object.values(catalog).map(hero).join('')+'</div><div class="lw-grid">'+([[35,"parents"],[36,"documents"],[37,"housing"],[38,"shopping"],[39,"work"]].filter(([,id])=>!catalog[id]).map(([i])=>i)).map(i=>'<article class="lw-card"><strong>'+esc(L(i))+'</strong><p class="lw-muted">'+esc(L(34))+'</p></article>').join('')+'</div>';
}
function programme(){
  const stats=signed()?lookup():{}, size=window.innerWidth&&window.innerWidth<700?4:course.lessons.length, total=Math.ceil(course.lessons.length/size);
  routePage=Math.min(routePage,total-1);
  return '<div class="lw-card lw-hero"><div><p>'+count()+' '+esc(L(26))+' · '+course.lessons.length+' '+esc(L(27))+' · A1–A2</p><p>'+esc(L(24))+'</p><p class="lw-muted">'+esc(course.id==='housing'?(['Учебные ситуации. Условия договора и услуг уточняйте у собственника или поставщика.','Навчальні ситуації. Умови договору й послуг уточнюйте у власника або постачальника.','Learning scenarios. Check contract and service conditions with the owner or provider.','Situaciones didácticas. Consulta las condiciones del contrato y de los servicios con el propietario o proveedor.'][localIndex()]):course.id==='documents'?(['Учебные ситуации. Актуальные требования уточняйте в соответствующем госучреждении.','Навчальні ситуації. Актуальні вимоги уточнюйте у відповідній держустанові.','Learning scenarios. Check current requirements with the relevant public authority.','Situaciones didácticas. Consulta los requisitos vigentes con el organismo competente.'][localIndex()]):course.id==='parents'?(['Учебные ситуации. Условия записи уточняйте в конкретном учреждении.','Навчальні ситуації. Умови запису уточнюйте в конкретному закладі.','Learning scenarios. Check enrolment conditions with the institution.','Situaciones didácticas. Consulta las condiciones de inscripción en cada centro.'][localIndex()]):L(28))+'</p></div><img src="'+esc(course.image)+'" alt="" width="128" height="94"></div><div class="lw-grid">'+course.lessons.slice(routePage*size,routePage*size+size).map((l,k)=>{const i=k+routePage*size;return '<article class="lw-card lw-lesson"><strong>'+ (i+1)+'. '+esc(title(l))+'</strong><small class="lw-muted">'+l.words.length+' '+esc(L(26))+(stats[l.id]?.cleared?' · ✓ '+esc(L(22)):'')+'</small>'+b(!signed()&&i>0?L(25):L(23),'lesson','data-id="'+l.id+'"')+'</article>';}).join('')+'</div>'+(total>1?'<div class="lw-nav">'+b(L(8),'route-prev',routePage===0?'disabled':'','lw-secondary')+'<span>'+ (routePage+1)+' / '+total+'</span>'+b(L(9),'route-next',routePage+1===total?'disabled':'')+'</div>':'');
}
function tabs(){
  return '<div class="lw-tabs">'+[['glossary',3],['dialogue',4],['practice',5],['test',6],['homework',7]].map(([p,i])=>b(L(i),p,'',page===p?'lw-active':'lw-secondary')).join('')+'</div>';
}
function variants(row,index){
  return (lesson.variants?.[row[0]]||[]).map((v,j)=>'<small class="lw-variant"><strong>'+esc(v.es)+'</strong> ('+esc(v.register[lang()]||v.register.ru)+') '+b('🔊','variant-audio','aria-label="'+esc(L(10))+'" data-index="'+index+'" data-variant="'+j+'"','lw-icon')+'</small>').join('');
}
const glossaryCopy={
  ru:{add:'Добавить в личный словарь для повторения',saved:'Уже в личном словаре'},
  uk:{add:'Додати до особистого словника для повторення',saved:'Уже в особистому словнику'},
  en:{add:'Add to your vocabulary for review',saved:'Already in your vocabulary'},
  es:{add:'Añadir a mi vocabulario para repasar',saved:'Ya está en mi vocabulario'}
};
function glossary(){
  const size=5, pages=Math.ceil(lesson.words.length/size),saved=window.getProgressData?.()?.personalWords||[], c=glossaryCopy[lang()]||glossaryCopy.ru;
  const legend=signed()?'<div class="lw-glossary-legend"><span><strong aria-hidden="true">+</strong> — '+esc(c.add)+'</span><span><strong aria-hidden="true">✓</strong> — '+esc(c.saved)+'</span></div>':'';
  return '<div class="lw-card">'+legend+lesson.words.slice(offset*size,offset*size+size).map((r,i)=>{
    const stored=saved.some(x=>x.word===r[0]), label=stored?c.saved:c.add;
    return '<div class="lw-word"><div><strong>'+esc(r[0])+'</strong>'+variants(r,offset*size+i)+'</div><span>'+esc(trans(r))+'</span><div class="lw-controls">'+b('🔊','word-audio','aria-label="'+esc(L(10))+'" title="'+esc(L(10))+'" data-index="'+(offset*size+i)+'"','lw-icon')+(signed()?b(stored?'✓':'+','save-word','aria-label="'+esc(label)+'" title="'+esc(label)+'" data-index="'+(offset*size+i)+'"','lw-icon'):'')+'</div></div>';
  }).join('')+'<div class="lw-nav">'+b(L(8),'prev-page',offset===0?'disabled':'','lw-secondary')+'<span class="lw-muted">'+(offset+1)+' / '+pages+'</span>'+b(offset+1===pages?L(4)+' →':L(9),'next-page')+'</div></div>';
}
function dialogue(){
  const i=offset,lines=lesson.dialogue.slice(i*2,i*2+2),total=Math.ceil(lesson.dialogue.length/2);
  return '<div class="lw-card"><div class="lw-actions">'+b(L(10),'listen-dialogue')+b(L(reveal?33:32),'toggle-translation','','lw-secondary')+'</div><div class="lw-dialogue">'+lines.map((r,j)=>'<div class="lw-line">'+b('🔊','line-audio','data-index="'+(i*2+j)+'" aria-label="'+esc(L(10))+'"','lw-icon')+'<small class="lw-muted">'+esc(roleName(lesson.roles[j]))+'</small><p><strong>'+esc(r[0])+'</strong></p>'+(reveal?'<p>'+esc(trans(r))+'</p>':'')+'</div>').join('')+'</div><div class="lw-nav">'+b(L(8),'prev-page',i===0?'disabled':'','lw-secondary')+'<span>'+ (i+1)+' / '+total+'</span>'+b(i+1===total?L(5)+' →':L(9),'next-page')+'</div></div>';
}
function directionControls(){
  if(!quiz||quiz.assessment||quiz.review)return '';
  const c=DC(), code=({ru:'RU',uk:'UA',en:'EN'})[lang()];
  const direction=quiz.direction==='reverse'?'reverse':'forward';
  const label=code?(direction==='reverse'?code+' → ES':'ES → '+code):(direction==='reverse'?'Significado → término':'Término → significado');
  const disabled=chosen!==null?' disabled':'';
  return '<div class="lw-direction" role="group" aria-label="'+esc(c.switch)+'">'+
    b('⇄ '+label,'direction','title="'+esc(c.switch)+'" aria-label="'+esc(c.switch)+': '+esc(label)+'" aria-pressed="'+(quiz.direction!=='mixed')+'"'+disabled,quiz.direction!=='mixed'?'lw-active':'lw-secondary')+
    b(c.mixed,'mixed-direction','aria-pressed="'+(quiz.direction==='mixed')+'"'+disabled,quiz.direction==='mixed'?'lw-active':'lw-secondary')+
    '</div>';
}
function question(){
  const q=quiz.list[quiz.index];if(!q)return quiz.assessment?result():practiceResult();
  const type={forward:13,reverse:14,listen:15,reply:16}[q.type], f=FC();
  const target=q.type==='reply'?lesson.dialogue.find(r=>r[0]===q.answer):null;
  return '<div class="lw-card"><div class="lw-meta"><small>'+esc(quiz.review?f.review:L(type))+' · '+(quiz.review?quiz.index+1:Math.min(quiz.total,quiz.seen.size+(quiz.seen.has(q.id)?0:1)))+' / '+(quiz.review?quiz.list.length:quiz.total)+(q.retry&&!quiz.review?' · 🔁':'')+'</small>'+directionControls()+'</div>'+(directionNotice?'<p class="lw-muted" role="status">'+esc(DC().complete)+'</p>':'')+'<div class="lw-progress"><span style="width:'+100*(quiz.review?quiz.index/quiz.list.length:quiz.seen.size/quiz.total)+'%"></span></div><div class="lw-question">'+(q.type==='listen'?b('🔊 '+L(10),'question-audio'):esc(q.prompt))+(target?'<p class="lw-muted">'+esc(trans(target))+'</p>':'')+(quiz.review&&q.previousAnswer?'<p class="lw-muted">'+esc(f.previous)+': '+esc(q.previousAnswer)+'</p>':'')+'</div><div class="lw-options">'+q.options.map((o,i)=>b(o,'answer','data-index="'+i+'" '+(chosen!==null?'disabled':''),'lw-option '+(chosen!==null?(o===q.answer?'lw-correct':i===chosen?'lw-wrong':''):''))).join('')+'</div><div aria-live="polite">'+(chosen!==null?'<p class="lw-feedback '+(q.options[chosen]===q.answer?'lw-ok':'lw-error')+'"><strong>'+esc(q.options[chosen]===q.answer?'✅ '+L(17):'❌ '+f.wrong+' · '+L(18)+' '+q.answer+(!quiz.review?' · '+f.retry:''))+'</strong></p>':'')+'</div></div>';
}
function mistakeSummary(){
  const entries=[...mistakeHistory.values()];
  return entries.length?'<details class="lw-summary"><summary>'+esc(FC().summary)+' · '+entries.length+'</summary>'+entries.map(q=>'<div class="lw-word"><span>'+esc(q.type==='listen'?q.source:q.prompt)+'</span><strong>'+esc(q.answer)+'</strong><span></span></div>').join('')+'</details>':'';
}
function practiceResult(){
  const c=BC();
  return '<div class="lw-card"><h2>'+esc(c.done)+'</h2><p>'+esc(L(20))+' · '+quiz.correct+' / '+quiz.total+'</p>'+(quiz.wrong.size?'<p class="lw-muted">'+esc(c.pending)+'</p>':'')+'<div class="lw-actions">'+b(c.more,'more-practice','','lw-secondary')+b(c.control,'test')+'</div></div>';
}
function result(){
  const score=Math.round(100*quiz.correct/quiz.total);
  return '<div class="lw-card"><h2>'+esc(L(20))+' · '+score+'%</h2><p>'+quiz.correct+' / '+quiz.total+'</p>'+(quiz.wrong.size?'<p class="lw-notice">'+quiz.wrong.size+' · '+esc(L(19))+'</p>'+b(L(19),'review'):'<p>'+esc(L(46))+'</p>'+(quiz.assessment&&score<80?'<p>'+esc(L(48))+'</p>'+b(L(21),'test'):quiz.assessment?'<p>'+esc(L(47))+' '+score+'%</p>':'')+b(quiz.assessment?L(40):L(6),'finish'))+mistakeSummary()+(!signed()?'<p class="lw-muted">'+esc(L(42))+'</p>'+b(L(25),'sign-in','','lw-secondary'):'')+'</div>';
}
function homework(){
 const rows=engine.homeworkRows(lesson,lang()), c=WC();
 if(!writingDraft||writingDraft.lesson!==lesson||writingDraft.lang!==lang())writingDraft={lesson,lang:lang(),values:rows.map(()=>''),checked:false,lastStatuses:null};
 const d=writingDraft, statuses=d.lastStatuses, score=statuses?.filter(s=>s==='correct').length||0;
 const complete=!!statuses&&score===rows.length;
 const feedback=(r,i)=>{
   const status=statuses?.[i];
   if(!status)return '';
   const previous=!d.checked&&status!=='correct'?c.previous+' · ':'';
   return '<div class="lw-writing-feedback lw-writing-'+status+'"><strong>'+esc(previous+c.answer+' '+(i+1)+' · '+c[status])+'</strong>'+(status!=='correct'?'<p>'+esc(c.model)+': <span lang="es">'+esc(r.answers[0])+'</span></p>':'')+'</div>';
 };
 return '<div class="lw-card lw-writing"><p>'+esc(d.checked?c.checked:statuses?c.retry:c.intro)+'</p>'+rows.map((r,i)=>{
   const id='lw-writing-'+i, locked=d.checked||statuses?.[i]==='correct';
   return '<div class="lw-writing-row"><label for="'+id+'">'+(i+1)+'. '+esc(r.prompt)+'</label><div><textarea id="'+id+'" data-lw-writing="'+i+'" rows="2" maxlength="500" lang="es" spellcheck="false" autocorrect="off" autocomplete="off" placeholder="'+esc(c.placeholder)+'" '+(locked?'readonly':'')+'>'+esc(d.values[i])+'</textarea>'+feedback(r,i)+'</div></div>';
 }).join('')+(statuses?'<div role="status" class="lw-writing-summary '+(complete?'lw-writing-complete':'lw-writing-review')+'"><strong>'+esc((d.checked?'':c.previous+' · ')+c.score+': '+score+' / '+rows.length)+'</strong><div>'+esc(complete?c.all:c.review+': '+(rows.length-score))+'</div></div>':'')+'<div class="lw-nav">'+(complete?'':b(d.checked?c.edit:c.check,d.checked?'writing-edit':'writing-check'))+b(L(2),'programme','','lw-secondary')+'</div></div>';
}
function advance(){
  cancelAdvance();if(!quiz||chosen===null)return;
  const q=quiz.list[quiz.index], correct=q.options[chosen]===q.answer;
  chosen=null;
  if(quiz.review&&!correct){quiz.list[quiz.index]=engine.repeatQuestion(q);render();return;}
  quiz.index++;
  if(quiz.index>=quiz.list.length){
    if(!quiz.review&&!quiz.assessment){render();return;}
    if(!quiz.review&&quiz.wrong.size){engine.finalReview(quiz);render();return;}
    if(!quiz.wrong.size)saveResult();
  }
  render();
}
function render(){
  const p=panel();if(!p||p.hidden)return;
  if(lesson&&lesson!==course.lessons[0]&&!signed()){lesson=null;page='programme';}
  const body=page==='courses'?courses():page==='programme'?programme():tabs()+'<div class="lw-content">'+(page==='glossary'?glossary():page==='dialogue'?dialogue():page==='homework'?homework():quiz?question():'')+'</div>';
  p.innerHTML=header()+body;
}
function open(opts={}){
  const p=panel();if(!p)return;
  resetMistakes();writingDraft=null;running=true;accountId=signed()?.id||null;p.hidden=false;course=catalog[opts.course]||catalog.health;lesson=null;page=opts.course?'programme':'courses';offset=0;quiz=null;reveal=false;pending=null;routePage=0;render();
  if(opts.lesson)openLesson(opts.lesson);
}
function close(){resetMistakes();writingDraft=null;running=false;if(panel())panel().hidden=true;lesson=null;quiz=null;pending=null;chosen=null;window.speechSynthesis?.cancel();}
function act(e){
  const button=e.target.closest('[data-lw]');if(!button||!panel()?.contains(button))return;
  const action=button.dataset.lw,i=Number(button.dataset.index);
  if(action==='exit'){document.querySelector(signed()?'[data-action="course"]':'[data-action="home"]')?.click();return;}
  if(action==='select-course'&&catalog[button.dataset.course]){resetMistakes();writingDraft=null;course=catalog[button.dataset.course];lesson=null;page='programme';quiz=null;routePage=0;render();return;}
  if(action==='courses'||action==='programme'){resetMistakes();writingDraft=null;lesson=null;page=action;quiz=null;render();return;}
  if(action==='lesson'){openLesson(button.dataset.id);return;}
  if(action==='route-prev'||action==='route-next'){routePage=Math.max(0,routePage+(action==='route-next'?1:-1));render();return;}
  if(action==='sign-in'){pending=lesson?.id||null;window.EsProfeStudentAccount?.open();return;}
  if(!lesson)return;
  if(['glossary','dialogue','homework'].includes(action)){cancelAdvance();page=action;offset=0;reveal=false;quiz=null;render();return;}
  if(action==='more-practice'&&quiz&&!quiz.assessment&&quiz.index>=quiz.list.length){startQuiz(false,true);return;}
  if(action==='practice'||action==='test'){startQuiz(action==='test');return;}
  if(action==='direction'||action==='mixed-direction'){
    if(!quiz||quiz.assessment||quiz.review||chosen!==null)return;
    const next=action==='mixed-direction'?'mixed':quiz.direction==='forward'?'reverse':'forward';
    if(next===quiz.direction)return;
    directionNotice=!engine.changePracticeDirection(quiz,next);
    if(!directionNotice)practiceDirection=next;
    render();return;
  }
  if(action==='prev-page'){offset=Math.max(0,offset-1);render();return;}
  if(action==='next-page'){
    const max=Math.ceil((page==='glossary'?lesson.words.length:lesson.dialogue.length)/(page==='glossary'?5:2));
    if(offset+1<max){offset++;render();}else if(page==='glossary'){page='dialogue';offset=0;render();}else startQuiz(false);return;
  }
  if(action==='writing-check'&&page==='homework'&&writingDraft){writingDraft.lastStatuses=engine.homeworkRows(lesson,lang()).map((r,i)=>engine.homeworkCheck(writingDraft.values[i],r.answers));writingDraft.checked=true;render();return;}
  if(action==='writing-edit'&&page==='homework'&&writingDraft){writingDraft.checked=false;render();return;}
  if(action==='toggle-translation'){reveal=!reveal;render();return;}
  if(action==='variant-audio'){const v=lesson.variants?.[lesson.words[i]?.[0]]?.[Number(button.dataset.variant)];if(v)say(v.es);return;}
  if(action==='word-audio'){say(lesson.words[i][0]);return;}
  if(action==='line-audio'){say(lesson.dialogue[i][0]);return;}
  if(action==='listen-dialogue'){say(lesson.dialogue.map(r=>r[0]).join(' '));return;}
  if(action==='save-word'){const r=lesson.words[i];if(window.EsProfePersonalWords?.save(r[0],trans(r),lang()))render();return;}
  if(action==='question-audio'){say(quiz.list[quiz.index].source);return;}
  if(action==='answer'&&quiz&&chosen===null){
    const q=quiz.list[quiz.index];if(!q||!q.options[i])return;
    directionNotice=false;chosen=i;const correct=q.options[i]===q.answer;engine.record(quiz,q,correct,q.options[i]);render();
    const current=quiz,index=quiz.index;nextTimer=setTimeout(()=>{if(quiz===current&&quiz.index===index&&chosen!==null)advance();},correct?(quiz.review?800:650):(quiz.review?1200:1100));return;
  }
  if(action==='next-question'&&chosen!==null){advance();return;}
  if(action==='review'){
    cancelAdvance();engine.finalReview(quiz);chosen=null;render();return;
  }
  if(action==='finish'){if(quiz.assessment){saveResult();resetMistakes();lesson=null;page='programme';render();}else startQuiz(true);}
}
document.addEventListener('click',act);
document.addEventListener('input',e=>{
  if(page!=='homework'||!writingDraft||writingDraft.checked||!panel()?.contains(e.target))return;
  const i=e.target.dataset?.lwWriting;
  if(i!==undefined&&Object.hasOwn(writingDraft.values,i)&&writingDraft.lastStatuses?.[i]!=='correct')writingDraft.values[i]=e.target.value;
});
document.addEventListener('esprofe:languageChanged',()=>{if(!running)return;if(quiz){resetMistakes();startQuiz(quiz.assessment);}else {resetMistakes();render();}});
document.getElementById('language')?.addEventListener('change',()=>{if(!running)return;if(quiz){resetMistakes();startQuiz(quiz.assessment);}else {resetMistakes();render();}});
document.addEventListener('esprofe:accountChanged',()=>{if(!running)return;const id=signed()?.id||null;if(accountId!==id){resetMistakes();writingDraft=null;accountId=id;quiz=null;lesson=null;page='programme';render();}});
document.addEventListener('esprofe:progressChanged',()=>{if(running&&(page==='programme'||page==='glossary'))render();});
window.EsProfeLifeWork={open,close,get active(){return running;},resumeAccount(){if(!running)return false;accountId=signed()?.id||null;const id=pending;pending=null;if(id&&signed())openLesson(id);else render();return true;}};
})();

