'use strict';
(() => {
const $=id=>document.getElementById(id);
const copy={
  "ru": [
    "Библиотека",
    "Бесплатные книги и рассказы A1–B2 для чтения и аудирования. Без обязательной регистрации.",
    "Поиск по названию или автору",
    "Все материалы",
    "Рассказы",
    "Книги",
    "Книга",
    "Короткий рассказ",
    "Читать и слушать",
    "Слушать аудио",
    "Читать полный текст",
    "Найдено",
    "Ничего не найдено",
    "Бесплатно",
    "Как заниматься",
    "Прочитайте небольшой фрагмент. Если есть аудио, прослушайте его. Выпишите 5 новых слов и перескажите основную мысль по-испански.",
    "Тексты и записи находятся на внешних сайтах. Уровень классических неадаптированных произведений указан ориентировочно. Для дополнительных функций источника может требоваться аккаунт.",
    "Назад",
    "Далее",
    "Не удалось загрузить каталог. Обновите страницу.",
    "Со скачиванием",
    "Скачать PDF",
    "Читать и скачать (EPUB/TXT)"
  ],
  "uk": [
    "Бібліотека",
    "Безкоштовні книги й оповідання A1–B2 для читання та аудіювання. Без обов’язкової реєстрації.",
    "Пошук за назвою або автором",
    "Усі матеріали",
    "Оповідання",
    "Книги",
    "Книга",
    "Коротке оповідання",
    "Читати й слухати",
    "Слухати аудіо",
    "Читати повний текст",
    "Знайдено",
    "Нічого не знайдено",
    "Безкоштовно",
    "Як займатися",
    "Прочитайте невеликий уривок. Якщо є аудіо, прослухайте його. Випишіть 5 нових слів і перекажіть основну думку іспанською.",
    "Тексти й аудіо знаходяться на зовнішніх сайтах. Рівень класичних неадаптованих творів указано орієнтовно. Для додаткових функцій джерела може бути потрібен обліковий запис.",
    "Назад",
    "Далі",
    "Не вдалося завантажити каталог. Оновіть сторінку.",
    "Можна завантажити",
    "Завантажити PDF",
    "Читати й завантажити (EPUB/TXT)"
  ],
  "en": [
    "Library",
    "Free books and stories A1–B2 for reading and listening. No mandatory sign-up.",
    "Search by title or author",
    "All materials",
    "Stories",
    "Books",
    "Book",
    "Short story",
    "Read and listen",
    "Listen to audio",
    "Read full text",
    "Found",
    "No results",
    "Free",
    "How to study",
    "Read a short passage. If audio is available, listen to it. Note 5 new words and summarize the main idea in Spanish.",
    "Texts and recordings are hosted on external sites. Levels for unadapted classics are estimates. Extra features may require an account.",
    "Back",
    "Next",
    "Could not load catalog. Refresh the page.",
    "With downloads",
    "Download PDF",
    "Read and download (EPUB/TXT)"
  ],
  "es": [
    "Biblioteca",
    "Libros y relatos gratuitos de A1 a B2 para leer y escuchar. Sin registro obligatorio.",
    "Buscar por título o autor",
    "Todos los materiales",
    "Relatos",
    "Libros",
    "Libro",
    "Relato breve",
    "Leer y escuchar",
    "Escuchar audio",
    "Leer texto completo",
    "Resultados",
    "No hay resultados",
    "Gratis",
    "Cómo estudiar",
    "Lee un fragmento breve. Si hay audio, escúchalo. Anota 5 palabras nuevas y resume la idea principal en español.",
    "Los textos y las grabaciones se encuentran en sitios externos. Los niveles de los clásicos no adaptados son orientativos. Las funciones adicionales pueden requerir una cuenta.",
    "Atrás",
    "Siguiente",
    "No se pudo cargar el catálogo. Actualiza la página.",
    "Con descarga",
    "Descargar PDF",
    "Leer y descargar (EPUB/TXT)"
  ]
};
const formats={ru:{reading:'Только текст',audio:'С аудио',read:'Читать'},uk:{reading:'Лише текст',audio:'З аудіо',read:'Читати'},en:{reading:'Text only',audio:'With audio',read:'Read'},es:{reading:'Solo texto',audio:'Con audio',read:'Leer'}};
const hasAudio=b=>b.format==='both'||b.format==='audio';
const hasText=b=>b.format==='both'||b.format==='text';
const params=new URLSearchParams(location.search),levels=['A1','A2','B1','B2'],types=['story','book'];
let lang=params.get('lang');if(!copy[lang])lang='ru';
let level=levels.includes(params.get('level'))?params.get('level'):'A1',selected=params.get('book'),page=0,books=[],failed=false;
const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n};
function size(){return matchMedia('(max-width:520px)').matches?3:6}
function safe(url){try{const u=new URL(url);return u.protocol==='https:'&&['www.shortstoriesin.com','yakyacker.com','bibooks.org','librivox.org','es.wikisource.org','www.gutenberg.org','refuerzoeducativo.es','global-asp.github.io','globalstorybooks.net','www.gba.gob.ar','www.educ.ar'].includes(u.hostname)?u.href:null}catch{return null}}
function filtered(){const q=norm($('find').value.trim()),a=$('access').value;return books.filter(b=>b.level===level&&(!a||(a==='download'?Boolean(safe(b.downloadUrl)):a==='reading'?hasText(b)&&!hasAudio(b):a==='audio'?hasAudio(b):b.kind===a))&&(!q||norm([b.title,b.author,b.series,b.source].join(' ')).includes(q))).sort((a,b)=>types.indexOf(b.kind)-types.indexOf(a.kind))}
function render(){
 const t=copy[lang],list=filtered(),per=size(),total=Math.max(1,Math.ceil(list.length/per));
 page=Math.min(page,total-1);
 $('levels').replaceChildren(...levels.map(l=>{const b=el('button','',l);b.type='button';b.setAttribute('aria-pressed',String(level===l));b.onclick=()=>{level=l;page=0;selected=null;render()};return b}));
 $('count').textContent=t[11]+': '+list.length;$('notice').textContent=t[13];$('grid').replaceChildren();
 if(failed||!list.length){$('grid').append(el('p','empty',failed?t[19]:t[12]))}
 for(const b of list.slice(page*per,(page+1)*per)){
  const card=el('article','book'+(selected===b.id?' selected':''));card.id=b.id;
  const top=el('div','book-top');const icon=el('span','icon',hasAudio(b)?'🎧':'📖');icon.setAttribute('aria-hidden','true');top.append(icon,el('h2','',b.title));card.append(top,el('div','meta',[(b.estimated?'≈ ':'')+b.level+(b.plus?'+':''),b.kind==='story'?t[7]:t[6],b.author,b.series,b.source].filter(Boolean).join(' · ')));
  card.append(el('span','access online',t[13]+' · '+(hasAudio(b)?formats[lang].audio:formats[lang].reading)));
  for(const [href,label] of [[b.url!==b.downloadUrl?b.url:null,hasAudio(b)?(b.textUrl||!hasText(b)?t[9]:t[8]):formats[lang].read],[b.textUrl!==b.downloadUrl?b.textUrl:null,t[10]],[b.downloadUrl,b.downloadFormat==='pdf'?t[21]:t[22]]]){const url=safe(href);if(url){const a=el('a','external',label+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';card.append(a)}}
  $('grid').append(card);
 }
 $('pager').replaceChildren();if(total>1){const prev=el('button','',t[17]),next=el('button','',t[18]);prev.disabled=page===0;next.disabled=page===total-1;prev.onclick=()=>{page--;render()};next.onclick=()=>{page++;render()};$('pager').append(prev,el('span','',(page+1)+' / '+total),next)}
}
function translate(){const t=copy[lang];document.documentElement.lang=lang;document.title='EsProfe · '+t[0];$('lang').value=lang;$('home').href='../?lang='+encodeURIComponent(lang);$('title').textContent=t[0];$('lead').textContent=t[1];$('searchLabel').textContent=t[2];$('find').placeholder=t[2];const a=$('access').value;$('access').replaceChildren(...['','story','book','reading','audio','download'].map((v,i)=>{const o=el('option','',v==='download'?t[20]:formats[lang][v]||t[3+i]);o.value=v;return o}));$('access').value=a;$('access').setAttribute('aria-label',t[3]);$('studyTitle').textContent=t[14];$('studyText').textContent=t[15];$('rights').textContent=t[16];render()}
$('lang').onchange=()=>{lang=$('lang').value;translate()};$('find').oninput=$('access').onchange=()=>{page=0;selected=null;render()};matchMedia('(max-width:520px)').addEventListener('change',()=>{page=0;render()});
translate();
fetch('../data/audiobooks.json?v=20261222-library').then(r=>{if(!r.ok)throw Error('catalog');return r.json()}).then(data=>{books=data.books;const target=books.find(b=>b.id===selected);if(target){level=target.level;page=Math.floor(filtered().findIndex(b=>b.id===selected)/size())}render()}).catch(()=>{failed=true;render()});
})();
