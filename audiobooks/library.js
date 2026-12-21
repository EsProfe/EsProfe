'use strict';
(() => {
const $=id=>document.getElementById(id);
const copy={
ru:['Аудиобиблиотека','Испанские книги и короткие рассказы по уровням A1–B2. Слушайте на сайтах издателей и авторов.','Поиск по названию или автору','Все варианты доступа','Слушать онлайн','Бесплатное аудио для загрузки','Аудио у издателя','Аудио в Campus','Книга','Короткий рассказ','Открыть и слушать','Аудио у издателя','Открыть у издателя','Открыть книгу / Campus','Найдено','Ничего не найдено','Внешние источники','Как заниматься','Прослушайте небольшой фрагмент, затем прочитайте текст, если он доступен. Выпишите 5 новых слов и перескажите основную мысль по-испански.','EsProfe не размещает чужие аудио или тексты. Книги могут продаваться отдельно; у некоторых издателей нужен аккаунт или книга.','Назад','Далее','Не удалось загрузить каталог. Обновите страницу.'],
uk:['Аудіобібліотека','Іспанські книги й короткі оповідання за рівнями A1–B2. Слухайте на сайтах видавців та авторів.','Пошук за назвою або автором','Усі варіанти доступу','Слухати онлайн','Безкоштовне аудіо для завантаження','Аудіо у видавця','Аудіо в Campus','Книга','Коротке оповідання','Відкрити й слухати','Аудіо у видавця','Відкрити у видавця','Відкрити книгу / Campus','Знайдено','Нічого не знайдено','Зовнішні джерела','Як займатися','Прослухайте невеликий уривок, потім прочитайте текст, якщо він доступний. Випишіть 5 нових слів і перекажіть основну думку іспанською.','EsProfe не розміщує чужі аудіо чи тексти. Книги можуть продаватися окремо; у деяких видавців потрібен обліковий запис або книга.','Назад','Далі','Не вдалося завантажити каталог. Оновіть сторінку.'],
en:['Audio library','Spanish books and short stories for levels A1–B2. Listen on publishers’ and authors’ websites.','Search by title or author','All access options','Listen online','Free audio download','Publisher audio','Campus audio','Book','Short story','Open and listen','Publisher audio','Open publisher','Open book / Campus','Found','No results','External sources','How to study','Listen to a short passage, then read the text if available. Note 5 new words and summarize the main idea in Spanish.','EsProfe does not host third-party audio or texts. Books may be sold separately; some publishers require an account or a book.','Back','Next','Could not load catalog. Refresh the page.'],
es:['Audioteca','Libros y relatos breves en español de A1 a B2. Escucha en las webs de las editoriales y autores.','Buscar por título o autor','Todas las opciones de acceso','Escuchar en línea','Audio gratuito para descargar','Audio de la editorial','Audio en Campus','Libro','Relato breve','Abrir y escuchar','Audio de la editorial','Abrir editorial','Abrir libro / Campus','Resultados','No hay resultados','Fuentes externas','Cómo estudiar','Escucha un fragmento breve y lee el texto si está disponible. Anota 5 palabras nuevas y resume la idea principal en español.','EsProfe no aloja audios ni textos ajenos. Los libros pueden venderse por separado; algunas editoriales requieren una cuenta o un libro.','Atrás','Siguiente','No se pudo cargar el catálogo. Actualiza la página.']
};
const params=new URLSearchParams(location.search),levels=['A1','A2','B1','B2'],types=['online','download','publisher','campus'];
let lang=params.get('lang');if(!copy[lang])lang='ru';
let level=levels.includes(params.get('level'))?params.get('level'):'A1',selected=params.get('book'),page=0,books=[],failed=false;
const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n};
function size(){return matchMedia('(max-width:520px)').matches?3:6}
function safe(url){try{const u=new URL(url);return u.protocol==='https:'&&['difusion.com','anayaele.es','ele.sgel.es','snappyspanish.com'].includes(u.hostname)?u.href:null}catch{return null}}
function filtered(){const q=norm($('find').value.trim()),a=$('access').value;return books.filter(b=>b.level===level&&(!a||b.access===a)&&(!q||norm([b.title,b.author,b.series,b.source].join(' ')).includes(q))).sort((a,b)=>types.indexOf(a.access)-types.indexOf(b.access))}
function render(){
 const t=copy[lang],list=filtered(),per=size(),total=Math.max(1,Math.ceil(list.length/per));
 page=Math.min(page,total-1);
 $('levels').replaceChildren(...levels.map(l=>{const b=el('button','',l);b.type='button';b.setAttribute('aria-pressed',String(level===l));b.onclick=()=>{level=l;page=0;selected=null;render()};return b}));
 $('count').textContent=t[14]+': '+list.length;$('notice').textContent=t[16];$('grid').replaceChildren();
 if(failed||!list.length){$('grid').append(el('p','empty',failed?t[22]:t[15]))}
 for(const b of list.slice(page*per,(page+1)*per)){
  const card=el('article','book'+(selected===b.id?' selected':''));card.id=b.id;
  const top=el('div','book-top');const icon=el('span','icon',b.kind==='story'?'🎧':'📖');icon.setAttribute('aria-hidden','true');top.append(icon,el('h2','',b.title));card.append(top,el('div','meta',[b.level+(b.plus?'+':''),b.kind==='story'?t[9]:t[8],b.author,b.series,b.source].filter(Boolean).join(' · ')));
  const i=types.indexOf(b.access);card.append(el('span','access '+b.access,t[4+i]));const url=safe(b.url);
  if(url){const a=el('a','external',t[10+i]+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';card.append(a)}
  $('grid').append(card);
 }
 $('pager').replaceChildren();if(total>1){const prev=el('button','',t[20]),next=el('button','',t[21]);prev.disabled=page===0;next.disabled=page===total-1;prev.onclick=()=>{page--;render()};next.onclick=()=>{page++;render()};$('pager').append(prev,el('span','',(page+1)+' / '+total),next)}
}
function translate(){const t=copy[lang];document.documentElement.lang=lang;document.title='EsProfe · '+t[0];$('lang').value=lang;$('home').href='../?lang='+encodeURIComponent(lang);$('title').textContent=t[0];$('lead').textContent=t[1];$('searchLabel').textContent=t[2];$('find').placeholder=t[2];const a=$('access').value;$('access').replaceChildren(...['',...types].map((v,i)=>{const o=el('option','',t[3+i]);o.value=v;return o}));$('access').value=a;$('access').setAttribute('aria-label',t[3]);$('studyTitle').textContent=t[17];$('studyText').textContent=t[18];$('rights').textContent=t[19];render()}
$('lang').onchange=()=>{lang=$('lang').value;translate()};$('find').oninput=$('access').onchange=()=>{page=0;selected=null;render()};matchMedia('(max-width:520px)').addEventListener('change',()=>{page=0;render()});
translate();
fetch('../data/audiobooks.json?v=20261221').then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).then(data=>{books=data.books;const target=books.find(b=>b.id===selected);if(target){level=target.level;page=Math.floor(filtered().findIndex(b=>b.id===selected)/size())}render()}).catch(()=>{failed=true;render()});
})();
