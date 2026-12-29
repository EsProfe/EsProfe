const test=require('node:test');
const assert=require('node:assert/strict');
const {health}=require('../life-work/health-data.js');
const engine=require('../life-work/engine.js');
test('complete scenario catalogue and four languages',()=>{
 assert.equal(health.lessons.length,7);
 assert.equal(health.lessons.reduce((n,l)=>n+l.words.length,0),179);
 assert.equal(new Set(health.lessons.map(l=>l.id)).size,7);
 for(const l of health.lessons){
  assert.equal(l.title.length,4);assert.equal(l.roles.length,2);
  assert.equal(l.dialogue.length,6);
  assert.equal(new Set(l.words.map(r=>r[0])).size,l.words.length);
  for(const row of [...l.words,...l.dialogue]){assert.equal(row.length,5);assert.ok(row.every(Boolean));}
 }
});
test('all vocabulary in both directions and varied unique assessments',()=>{
 for(const lang of ['ru','uk','en','es'])for(const l of health.lessons){
  const practice=engine.practice(l,lang);assert.equal(practice.length,(l.words.length+l.dialogue.length)*2);
  assert.equal(new Set(practice.map(q=>q.id)).size,practice.length);
  for(const q of [...practice,...engine.assessment(l,lang)]){
   assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);assert.ok(q.options.includes(q.answer));
  }
  assert.equal(engine.assessment(l,lang).length,15);
 }
});
test('first score remains unchanged during corrections',()=>{
 const q={id:'a'}, state={seen:new Set(),correct:0,wrong:new Map(),review:false};
 engine.record(state,q,false);assert.equal(state.wrong.size,1);state.review=true;engine.record(state,q,true);assert.equal(state.correct,0);assert.equal(state.wrong.size,0);
});
test('screen flow, guest boundary, signed-in result isolated from A1, dictionary and sign-out',()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 const handlers={}, panel={hidden:true,innerHTML:'',contains:()=>true};
 const language={value:'ru',addEventListener(){}};
 const state={lessons:{A1:{'a1-test':{cleared:true}}},personalWords:[]};
 let user=null, opened=0, saved=0;
 const account={get user(){return user},open(){opened++}};
 const doc={getElementById:id=>id==='lifeWork'?panel:id==='language'?language:null,addEventListener:(n,fn)=>{(handlers[n]||=[]).push(fn)}};
 const q={id:'q',type:'forward',prompt:'la cita',source:'la cita',answer:'запись',options:['запись','ответ','привет','банк']};
 const scheduled=new Map();let seq=0;
 const sandbox={document:doc,setTimeout:fn=>{scheduled.set(++seq,fn);return seq;},clearTimeout:id=>scheduled.delete(id),window:{EsProfeLifeWorkCatalog:{health},EsProfeLifeWorkEngine:{...engine,assessment:()=>[q]},EsProfeStudentAccount:account,getProgressData:()=>state,saveProgressData:()=>saved++,EsProfePersonalWords:{save:(w,t)=>{state.personalWords.push({word:w,translation:t});return true}}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../life-work/app.js'),'utf8'),sandbox);
 const app=sandbox.window.EsProfeLifeWork;
 const click=(action,attrs={})=>{const btn={dataset:{lw:action,...attrs}};for(const fn of handlers.click)fn({target:{closest:()=>btn}})};
 app.open({course:'health'});assert.match(panel.innerHTML,/179/);
 app.open({course:'health',lesson:'appointment'});assert.doesNotMatch(panel.innerHTML,/lw-glossary-legend/);
 click('lesson',{id:'pharmacy'});assert.equal(opened,1);
 user={id:'test'};for(const fn of handlers['esprofe:accountChanged'])fn();assert.equal(app.resumeAccount(),true);assert.match(panel.innerHTML,/В аптеке/);assert.match(panel.innerHTML,/Добавить в личный словарь для повторения/);assert.match(panel.innerHTML,/title="Добавить в личный словарь для повторения"/);
 click('save-word',{index:'0'});assert.equal(state.personalWords[0].word,'la farmacia');assert.match(panel.innerHTML,/title="Уже в личном словаре"/);assert.match(panel.innerHTML,/data-lw="save-word"[^>]*>✓/);
 click('test');click('answer',{index:'0'});assert.equal(saved,0);assert.equal(scheduled.size,1);[...scheduled.values()][0]();assert.equal(saved,1);
 assert.equal(state.specialCourses.health.pharmacy.cleared,true);assert.equal(state.lessons.A1['a1-test'].cleared,true);
 user=null;for(const fn of handlers['esprofe:accountChanged'])fn();assert.doesNotMatch(panel.innerHTML,/✓ Пройдено/);
 app.close();assert.equal(panel.hidden,true);
});
test('mistakes repeat after intervening questions and stay in final review even when corrected',()=>{
 const q=id=>({id,options:['yes','no'],answer:'yes'});
 const state={list:['a','b','c','d'].map(q),index:0,seen:new Set(),correct:0,wrong:new Map(),history:new Map(),review:false};
 engine.record(state,state.list[0],false,'no');
 const pos=state.list.findIndex((x,i)=>i>0&&x.id==='a');
 assert.ok(pos===2||pos===3);
 state.index=pos;engine.record(state,state.list[pos],true,'yes');
 assert.equal(state.correct,0);assert.equal(state.wrong.size,1);
 engine.finalReview(state);assert.equal(state.list.length,1);assert.equal(state.list[0].previousAnswer,'no');
 engine.record(state,state.list[0],false,'no');assert.equal(state.wrong.size,1);
 engine.record(state,state.list[0],true,'yes');assert.equal(state.wrong.size,0);assert.equal(state.history.size,1);
});
test('alternate everyday doctor terminology is used without competing synonymous answers',()=>{
 const l=health.lessons[0],forms=new Set();
 assert.equal(l.variants['el médico de familia'][0].es,'el médico de cabecera');
 for(let i=0;i<100;i++){
  const questions=engine.practice(l,'ru').filter(q=>q.id.includes('-v-3-'));
  for(const q of questions){forms.add(q.source);if(q.type==='reverse')assert.notEqual(q.options.includes('el médico de familia'),q.options.includes('el médico de cabecera'));}
 }
 assert.deepEqual(forms,new Set(['el médico de familia','el médico de cabecera']));
});
test('optional extra practice carries errors into final control review',()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 const handlers={},panel={hidden:true,innerHTML:'',contains:()=>true},language={value:'ru',addEventListener(){}};
 const doc={getElementById:id=>id==='lifeWork'?panel:id==='language'?language:null,addEventListener:(n,fn)=>{(handlers[n]||=[]).push(fn)}};
 const q=id=>({id,type:'forward',prompt:id,source:id,answer:'right',options:['wrong','right','other','also']});
 let timer=null;
 const sandbox={document:doc,setTimeout:fn=>{timer=fn;return 1},clearTimeout:()=>{timer=null},window:{EsProfeLifeWorkCatalog:{health},EsProfeLifeWorkEngine:{...engine,practice:()=>[q('practice-one'),...Array.from({length:20},(_,i)=>q('practice-'+(i+2)))],assessment:()=>[q('control-one')]},EsProfeStudentAccount:{user:null}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../life-work/app.js'),'utf8'),sandbox);
 const click=(action,attrs={})=>{const btn={dataset:{lw:action,...attrs}};for(const fn of handlers.click)fn({target:{closest:()=>btn}})};
 const answer=text=>{const options=[...panel.innerHTML.matchAll(/data-lw="answer" data-index="(\d+)"[^>]*>([^<]+)<\/button>/g)];const opt=options.find(x=>x[2]===text);assert.ok(opt);click('answer',{index:opt[1]});assert.ok(timer);const next=timer;next()};
 sandbox.window.EsProfeLifeWork.open({course:'health',lesson:'appointment'});
 assert.match(panel.innerHTML,/el médico de cabecera/);assert.match(panel.innerHTML,/разговорный вариант/);
 click('practice');answer('wrong');
 for(let i=0;i<18;i++)answer('right');
 assert.match(panel.innerHTML,/Практика завершена/);assert.match(panel.innerHTML,/17 \/ 18/);
 assert.match(panel.innerHTML,/data-lw="more-practice"[^>]*>Ещё/);
 click('more-practice');assert.match(panel.innerHTML,/1 \/ 3/);
 for(let i=0;i<3;i++)answer('right');
 assert.match(panel.innerHTML,/3 \/ 3/);click('test');
 assert.match(panel.innerHTML,/control-one/);answer('right');
 assert.match(panel.innerHTML,/Повторение ошибок/);assert.match(panel.innerHTML,/practice-one/);
 answer('wrong');assert.match(panel.innerHTML,/practice-one/);answer('right');
 assert.match(panel.innerHTML,/100%/);assert.match(panel.innerHTML,/Задания с ошибками · 1/);
});
test('mixed alternates directions and fixed modes contain only the selected direction in every language',()=>{
 for(const lang of ['ru','uk','en','es'])for(const l of health.lessons){
  const base=engine.practice(l,lang);
  assert.ok(base.every((q,i)=>!i||q.type!==base[i-1].type));
  for(const direction of ['forward','reverse']){
    const list=engine.selectPracticeDirection(base,direction);
    assert.equal(list.length,base.length/2);assert.ok(list.every(q=>q.type===direction));
  }
 }
});
test('switching directions preserves answered questions, pending retries and original mistakes',()=>{
 const base=engine.practice(health.lessons[0],'uk');
 const st={base,list:engine.practiceBatch(base,'mixed'),index:0,total:18,used:new Set([base[25].id]),seen:new Set(),correct:0,wrong:new Map(),history:new Map(),direction:'mixed'};
 const missed=st.list[0];engine.record(st,missed,false,'wrong');st.index++;
 assert.equal(engine.changePracticeDirection(st,'reverse'),true);
 assert.equal(st.seen.size,1);assert.equal(st.wrong.size,1);assert.equal(st.correct,0);
 assert.ok(st.list.slice(st.index).some(q=>q.retry&&q.id===missed.id));
 assert.ok(st.list.slice(st.index).filter(q=>!q.retry).every(q=>q.type==='reverse'&&!st.seen.has(q.id)));
 assert.equal(engine.changePracticeDirection(st,'mixed'),true);
 const remaining=st.list.slice(st.index).filter(q=>!q.retry);
 assert.equal(remaining.length,17);
 assert.equal(new Set(remaining.map(q=>q.id)).size,remaining.length);
 assert.ok(st.list.slice(st.index).some(q=>q.retry&&q.id===missed.id));
 assert.ok(remaining.every((q,i)=>!i||q.type!==remaining[i-1].type));
 assert.equal(st.total,18);assert.ok(remaining.every(q=>!st.used.has(q.id)));
});
test('direction controls switch live without resetting, localize, and are hidden in assessment',()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 const handlers={},panel={hidden:true,innerHTML:'',contains:()=>true},language={value:'uk',addEventListener(){}};
 const doc={getElementById:id=>id==='lifeWork'?panel:id==='language'?language:null,addEventListener:(n,fn)=>{(handlers[n]||=[]).push(fn)}};
 const sandbox={document:doc,setTimeout:()=>1,clearTimeout(){},window:{EsProfeLifeWorkCatalog:{health},EsProfeLifeWorkEngine:engine,EsProfeStudentAccount:{user:null}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../life-work/app.js'),'utf8'),sandbox);
 const click=action=>{for(const fn of handlers.click)fn({target:{closest:()=>({dataset:{lw:action}})}})};
 sandbox.window.EsProfeLifeWork.open({course:'health',lesson:'appointment'});click('practice');
 assert.match(panel.innerHTML,/1 \/ 18/);assert.match(panel.innerHTML,/Змішаний режим/);
 click('direction');assert.match(panel.innerHTML,/1 \/ 18/);assert.match(panel.innerHTML,/Виберіть переклад/);assert.match(panel.innerHTML,/ES → UA/);
 click('direction');assert.match(panel.innerHTML,/Виберіть іспанську фразу/);assert.match(panel.innerHTML,/UA → ES/);
 click('mixed-direction');assert.match(panel.innerHTML,/1 \/ 18/);
 click('test');assert.doesNotMatch(panel.innerHTML,/data-lw="direction"/);
});

test('full 52-question bank is served in non-overlapping batches of 18, 18 and 16',()=>{
 const base=engine.practice(health.lessons[0],'ru');assert.equal(base.length,52);
 for(const direction of ['mixed','forward','reverse']){
  const used=new Set(),sizes=[];
  while(true){
   const list=engine.practiceBatch(base,direction,used);
   if(!list.length)break;
   sizes.push(list.length);
   for(const q of list){assert.ok(!used.has(q.id));used.add(q.id);}
   if(direction==='mixed')assert.ok(list.every((q,i)=>!i||q.type!==list[i-1].type));
   else assert.ok(list.every(q=>q.type===direction));
  }
  assert.deepEqual(sizes,direction==='mixed'?[18,18,16]:[18,8]);
  assert.equal(used.size,direction==='mixed'?52:26);
 }
});
test('written homework has three prompts and verified answers in all seven lessons and four languages',()=>{
 for(const lesson of health.lessons)for(const lang of ['ru','uk','en','es']){
  const rows=engine.homeworkRows(lesson,lang);
  assert.equal(rows.length,3);
  for(const r of rows){
   assert.ok(r.prompt&&r.answers.length>=2);
   assert.equal(engine.homeworkCheck(r.answers[0].toUpperCase().replace(/[¿?¡!.,]/g,' '),r.answers),'correct');
   assert.equal(engine.homeworkCheck('   ',r.answers),'empty');
   assert.equal(engine.homeworkCheck('No conozco la respuesta.',r.answers),'compare');
   if(lang==='es')assert.equal(engine.homeworkCheck(r.prompt,r.answers),'compare');
  }
 }
 const first=engine.homeworkRows(health.lessons[0],'ru')[0];
 assert.equal(engine.homeworkCheck('Buenos días. Quisiera pedir cita con el médico de familia.',first.answers),'correct');
 assert.equal(engine.homeworkCheck('Buenos dias. Quisiera pedir cita con el medico de familia.',first.answers),'accents');
 assert.equal(engine.homeworkCheck('manana',['mañana']),'compare');
});
test('written homework input, check, edit and recheck preserve the draft and escape content',()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 const handlers={}, panel={hidden:true,innerHTML:'',contains:()=>true};
 const language={value:'ru',addEventListener(){}};
 const doc={getElementById:id=>id==='lifeWork'?panel:id==='language'?language:null,addEventListener:(n,fn)=>{(handlers[n]||=[]).push(fn)}};
 const sandbox={document:doc,setTimeout:()=>1,clearTimeout(){},window:{EsProfeLifeWorkCatalog:{health},EsProfeLifeWorkEngine:engine,EsProfeStudentAccount:{user:null}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../life-work/app.js'),'utf8'),sandbox);
 const click=action=>{for(const fn of handlers.click)fn({target:{closest:()=>({dataset:{lw:action}})}})};
 const type=(i,value)=>{for(const fn of handlers.input)fn({target:{dataset:{lwWriting:String(i)},value}})};
 sandbox.window.EsProfeLifeWork.open({course:'health',lesson:'appointment'});click('homework');
 assert.equal((panel.innerHTML.match(/<textarea /g)||[]).length,3);assert.doesNotMatch(panel.innerHTML,/Образец:/);
 type(0,'Buenos días. Quisiera pedir cita con el médico de familia.');
 type(1,'Si. Hay alguna hora disponible mañana?');type(2,'<script>test</script>');
 click('writing-check');assert.match(panel.innerHTML,/1 \/ 3/);assert.match(panel.innerHTML,/Проверьте ударения/);assert.match(panel.innerHTML,/Ответ не подтверждён/);assert.match(panel.innerHTML,/Требуют проверки: 2/);assert.match(panel.innerHTML,/lw-writing-review/);assert.doesNotMatch(panel.innerHTML,/Все ответы верны/);assert.match(panel.innerHTML,/&lt;script&gt;test/);assert.match(panel.innerHTML,/readonly/);
 click('writing-edit');assert.match(panel.innerHTML,/médico de familia/);assert.equal((panel.innerHTML.match(/readonly/g)||[]).length,1);assert.match(panel.innerHTML,/Предыдущая проверка/);
 type(1,'Sí. ¿Hay alguna hora disponible mañana?');type(2,'Sí, perfecto. Muchas gracias.');
 click('writing-check');assert.match(panel.innerHTML,/3 \/ 3/);assert.match(panel.innerHTML,/Все ответы верны/);assert.match(panel.innerHTML,/lw-writing-complete/);assert.doesNotMatch(panel.innerHTML,/Требуют проверки/);
});

test('medical tests screenshot: two incorrect meanings and one correct answer show a partial result',()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 const handlers={},panel={hidden:true,innerHTML:'',contains:()=>true};
 const language={value:'uk',addEventListener(){}};
 const doc={getElementById:id=>id==='lifeWork'?panel:id==='language'?language:null,addEventListener:(n,fn)=>{(handlers[n]||=[]).push(fn)}};
 const sandbox={document:doc,setTimeout:()=>1,clearTimeout(){},window:{EsProfeLifeWorkCatalog:{health},EsProfeLifeWorkEngine:engine,EsProfeStudentAccount:{user:{id:'test'}}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../life-work/app.js'),'utf8'),sandbox);
 const click=action=>{for(const fn of handlers.click)fn({target:{closest:()=>({dataset:{lw:action}})}})};
 const type=(i,value)=>{for(const fn of handlers.input)fn({target:{dataset:{lwWriting:String(i)},value}})};
 sandbox.window.EsProfeLifeWork.open({course:'health',lesson:'tests'});click('homework');
 ['Tengo cita para prueba de orina','Aquí está. Hay que venir mañana?','Dónde puedo ver los resultados?'].forEach((v,i)=>type(i,v));
 click('writing-check');
 assert.match(panel.innerHTML,/Підтверджено: 1 \/ 3/);
 assert.match(panel.innerHTML,/Потребують перевірки: 2/);
 assert.equal((panel.innerHTML.match(/lw-writing-feedback lw-writing-compare/g)||[]).length,2);
 assert.equal((panel.innerHTML.match(/lw-writing-feedback lw-writing-correct/g)||[]).length,1);
 assert.doesNotMatch(panel.innerHTML,/Усі відповіді правильні/);
 click('writing-edit');
 assert.equal((panel.innerHTML.match(/readonly/g)||[]).length,1);
 type(2,'incorrect');
 type(0,'Tengo cita para un análisis de sangre.');
 type(1,'Sí, aquí está. ¿Es necesario venir en ayunas?');
 click('writing-check');
 assert.match(panel.innerHTML,/Підтверджено: 3 \/ 3/);
 assert.match(panel.innerHTML,/Усі відповіді правильні/);
 assert.match(panel.innerHTML,/Dónde puedo ver los resultados/);
});

test('TAC and TC share one medical vocabulary entry and practice meaning',()=>{
 const lesson=health.lessons.find(l=>l.id==='tests');
 const index=lesson.words.findIndex(r=>r[0]==='el TAC');
 assert.ok(index>=0);
 assert.equal(lesson.words[index][1],'компьютерная томография (КТ)');
 assert.deepEqual(lesson.variants['el TAC'].map(v=>v.es),['la TC','la tomografía axial computarizada']);
 for(const lang of ['ru','uk','en','es']){
  const qs=engine.practice(lesson,lang).filter(q=>q.id.startsWith('tests-v-'+index+'-'));
  assert.equal(qs.length,2);
  assert.ok(qs.every(q=>q.options.includes(q.answer)));
  const reverse=qs.find(q=>q.type==='reverse');
  assert.equal(reverse.options.filter(a=>['el TAC','la TC','la tomografía axial computarizada'].includes(a)).length,1);
 }
});

test('medical referral distinguishes the process, document, consultation and verb',()=>{
 const lesson=health.lessons.find(l=>l.id==='tests');
 const terms=['la derivación','el volante de derivación','la interconsulta','derivar a un especialista'];
 const rows=terms.map(term=>lesson.words.find(r=>r[0]===term));
 assert.ok(rows.every(Boolean));
 for(const lang of ['ru','uk','en','es']){
  assert.equal(new Set(rows.map(r=>engine.translation(r,lang))).size,4);
  const qs=engine.practice(lesson,lang);
  for(const term of terms){
   const index=lesson.words.findIndex(r=>r[0]===term);
   const paired=qs.filter(q=>q.id.startsWith('tests-v-'+index+'-'));
   assert.equal(paired.length,2);
   assert.ok(paired.every(q=>q.options.includes(q.answer)));
  }
 }
});

test('pharmacy includes eye drops and both distinct pipette terms in every language',()=>{
 const lesson=health.lessons.find(l=>l.id==='pharmacy');
 for(const term of ['el colirio','el cuentagotas','la pipeta']){
  const row=lesson.words.find(r=>r[0]===term);assert.ok(row);
  for(const lang of ['ru','uk','en','es']){
   const bank=engine.practice(lesson,lang).filter(q=>q.source===term);
   assert.equal(bank.length,2);assert.ok(bank.some(q=>q.type==='forward'&&q.answer===engine.translation(row,lang)));
   assert.ok(bank.some(q=>q.type==='reverse'&&q.answer===term));
  }
 }
});

test('consultation distinguishes the IV drip, infusion and action',()=>{
 const lesson=health.lessons.find(l=>l.id==='consultation');
 for(const term of ['el gotero','la perfusión intravenosa','poner un gotero'])for(const lang of ['ru','uk','en','es']){
  const row=lesson.words.find(r=>r[0]===term);assert.ok(row);
  const questions=engine.practice(lesson,lang).filter(q=>q.source===term);
  assert.equal(questions.length,2);assert.ok(questions.some(q=>q.type==='reverse'&&q.answer===term));
  assert.ok(questions.some(q=>q.type==='forward'&&q.answer===engine.translation(row,lang)));
 }
});

test('pharmacy includes everyday pastilla as a variant of comprimido without competing synonyms',()=>{
 const lesson=health.lessons.find(l=>l.id==='pharmacy');
 const index=lesson.words.findIndex(r=>r[0]==='el comprimido');
 assert.ok(index>=0);
 assert.equal(lesson.words[index][1],'таблетка');
 const alias=lesson.variants['el comprimido'][0];
 assert.equal(alias.es,'la pastilla');
 for(const lang of ['ru','uk','en','es'])assert.match(alias.register[lang],/las pastillas/);
 assert.equal(lesson.words.filter(r=>r[0]==='la pastilla').length,0);
 const old=Math.random;
 try {
  for(const [random,form] of [[0,'la pastilla'],[0.999999,'el comprimido']]){
   Math.random=()=>random;
   for(const lang of ['ru','uk','en','es']){
    const qs=engine.practice(lesson,lang).filter(q=>q.id.startsWith('pharmacy-v-'+index+'-'));
    assert.equal(qs.length,2);
    assert.ok(qs.every(q=>q.source===form&&q.options.includes(q.answer)));
    assert.equal(qs.find(q=>q.type==='reverse').options.filter(a=>['la pastilla','el comprimido'].includes(a)).length,1);
   }
  }
 } finally {Math.random=old;}
});

test('urgent and routine symptom vocabulary use distinct contexts in every language',()=>{
 const routine=health.lessons.find(l=>l.id==='symptoms'), urgent=health.lessons.find(l=>l.id==='urgent');
 for(const phrase of ['tengo náuseas','he vomitado','tengo escalofríos','tengo diarrea','me duele la cabeza','tengo fiebre','me siento débil']){
  assert.ok(routine.words.some(r=>r[0]===phrase),phrase);
  assert.ok(!urgent.words.some(r=>r[0]===phrase),phrase);
 }
 for(const phrase of ['necesito una ambulancia','le cuesta mucho respirar','no respira con normalidad','no respira','le duele mucho el pecho','tiene náuseas y un dolor fuerte en el pecho','está vomitando sangre','ha perdido el conocimiento','tiene convulsiones','sangra mucho','de repente no puede hablar','no puede mover un lado del cuerpo','le ha empezado de golpe un dolor de cabeza muy fuerte','tiene un dolor abdominal intenso y repentino','tiene los labios hinchados y le cuesta respirar','ha empeorado de repente']){
  const i=urgent.words.findIndex(r=>r[0]===phrase);assert.ok(i>=0,phrase);
  for(const lang of ['ru','uk','en','es']){
   const questions=engine.practice(urgent,lang).filter(q=>q.id.startsWith('urgent-v-'+i+'-'));
   assert.equal(questions.length,2);
   for(const q of questions){assert.equal(q.options.length,4);assert.ok(q.options.includes(q.answer));}
  }
 }
 assert.equal(urgent.roles[0],'Operador');
 assert.match(urgent.dialogue[0][0],/112/);
 assert.match(urgent.dialogue[1][0],/no responde/);
 assert.match(routine.dialogue[1][0],/náuseas.*vomitado/);
 for(const l of [routine,urgent])for(const lang of ['ru','uk','en','es'])assert.equal(engine.homeworkRows(l,lang).length,3);
});
