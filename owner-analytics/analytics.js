'use strict';
(() => {
  const $ = id => document.getElementById(id);
  const config = window.EsProfeSupabaseConfig;
  const status = text => { $('status').textContent = text; };
  if (!config || !window.supabase?.createClient) { status('Не удалось подключить службу авторизации.'); return; }
  const client = window.supabase.createClient(config.url, config.publishableKey, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const date = value => value ? new Intl.DateTimeFormat('ru-RU',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date(value)) : '—';
  const number = value => value == null ? '—' : new Intl.NumberFormat('ru-RU').format(value);
  const td = (row, value) => {const cell=document.createElement('td');cell.textContent=value;row.appendChild(cell);};
  let request=0, currentUserId=null, lessonNames=new Map();
  async function loadCatalogs(){for(const level of ['A1','A2']){try{const path=level==='A1'?'../data/a1-catalog.json':'../data/a2/catalog.json';const response=await fetch(path);if(!response.ok)continue;const catalog=await response.json();for(const [id,item] of Object.entries(catalog.lessons||{})){const title=Array.isArray(item.ru)?item.ru[0]:item.ru;lessonNames.set(level+':'+id,title||id);}}catch{ /* Missing catalog never invents a label. */ }}}
  function clearPrivate() { $('dashboard').hidden=true; $('users').replaceChildren(); $('lessons').replaceChildren(); for(const id of ['registrations','active','starts']) $(id).textContent='—'; }
  async function load() {
    if(!currentUserId){clearPrivate();$('signout').hidden=true;$('signin').hidden=false;return;}
    const revision=++request; status('Загрузка…');
    const {data,error}=await client.rpc('owner_analytics_snapshot',{period_days:Number($('period').value)});
    if(revision!==request)return;
    if(error || !data || data.allowed!==true){clearPrivate();$('signin').hidden=true;$('signout').hidden=false;status('Нет доступа к панели или источник данных ещё не подключён.');return;}
    $('signin').hidden=true; $('signout').hidden=false; $('dashboard').hidden=false;
    $('registrations').textContent=number(data.registrations); $('active').textContent=number(data.active_students); $('starts').textContent=number(data.lesson_starts);
    $('users').replaceChildren(); for(const user of data.users || []) {const row=document.createElement('tr');td(row,user.email||'—');td(row,date(user.created_at));td(row,date(user.last_sign_in_at));td(row,'—');td(row,number(user.lesson_opens));$('users').appendChild(row);}
    if(!(data.users||[]).length){const row=document.createElement('tr');td(row,'Нет зарегистрированных аккаунтов');$('users').appendChild(row);}
    $('lessons').replaceChildren(); if(data.lessons===null){$('lessons').textContent='Данные об открытиях пока не подключены.';}else if(!data.lessons?.length){$('lessons').textContent='За выбранный период событий нет.';}else for(const item of data.lessons){const line=document.createElement('div');line.className='lesson';const name=document.createElement('span');name.textContent=[item.level,lessonNames.get(item.level+':'+item.lesson_id)||item.lesson_id].filter(Boolean).join(' · ');const count=document.createElement('strong');count.textContent=number(item.opens);line.append(name,count);$('lessons').appendChild(line);}
    status('');
  }
  async function start(){const revision=++request;const {data,error}=await client.auth.getSession();if(revision!==request)return;if(error){status('Не удалось проверить вход.');return;} if(data.session?.user){currentUserId=data.session.user.id;await loadCatalogs();if(revision===request && currentUserId===data.session.user.id)await load();}else{$('signin').hidden=false;status('');}}
  $('login').addEventListener('submit',async e=>{e.preventDefault();status('Вход…');const f=e.currentTarget;const {data,error}=await client.auth.signInWithPassword({email:f.elements.email.value.trim(),password:f.elements.password.value});f.elements.password.value='';if(error){status('Не удалось войти. Проверьте данные аккаунта.');return;}if(data?.user?.id)currentUserId=data.user.id;await load();});
  $('signout').addEventListener('click',async()=>{++request;clearPrivate();await client.auth.signOut({scope:'local'});$('signout').hidden=true;$('signin').hidden=false;status('');});
  $('period').addEventListener('change',load);$('refresh').addEventListener('click',load);
  client.auth.onAuthStateChange((event,session)=>{const next=session?.user?.id||null;if(next===currentUserId)return;currentUserId=next;++request;clearPrivate();if(!next){$('signout').hidden=true;$('signin').hidden=false;}else{setTimeout(()=>loadCatalogs().then(load).catch(()=>status('Не удалось загрузить панель.')),0);}});
  start().catch(()=>status('Не удалось загрузить панель.'));
})();
