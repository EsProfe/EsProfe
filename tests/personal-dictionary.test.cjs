'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=file=>fs.readFileSync(file,'utf8');
function boot() {
 const records=new Map(), listeners={}, nodes={}, label={textContent:''}, button={
  hidden:true,setAttribute(key,value){this[key]=value},querySelector(){return label}
 };
 const language={value:'uk'},html={dataset:{learningMode:'course'}},document={
  readyState:'complete',documentElement:html,body:{appendChild(node){nodes[node.id]=node}},
  getElementById:id=>id==='language'?language:id==='personalDictionaryButton'?button:nodes[id]||null,
  createElement(){const events={};return {innerHTML:'',open:false,setAttribute(k,v){this[k]=v},addEventListener(k,f){events[k]=f},
   showModal(){this.open=true},close(){this.open=false;events.close?.()},act(action,index=0){events.click({target:{closest:()=>({dataset:{pdAction:action,pdIndex:String(index)}})}})},select(index,checked=true){events.change({target:{closest:()=>({checked,dataset:{pdIndex:String(index)}})}})}}},
  addEventListener:(name,fn)=>(listeners[name]||=[]).push(fn),dispatchEvent:e=>(listeners[e.type]||[]).forEach(f=>f(e))
 };
 const account={user:{id:'student-a'}},context={document,console,localStorage:{getItem:k=>records.get(k)||null,setItem:(k,v)=>records.set(k,v)},CustomEvent:class{constructor(type,options={}){this.type=type;this.detail=options.detail}},setTimeout,clearTimeout,EsProfeStudentAccount:account,confirm:()=>true};
 context.window=context;
 vm.runInNewContext(source('js/progress.js'),context);
 vm.runInNewContext(source('js/personal-dictionary.js'),context);
 function dispatch(type){document.dispatchEvent({type});}
 function open(){document.dispatchEvent({type:'click',target:{closest:s=>s==='[data-personal-dictionary]'?{}:null}});return nodes.personalDictionaryDialog;}
 return {context,account,button,label,language,html,dispatch,open,nodes};
}
test('mobile menu opens all saved words from home, including words not due for review',()=>{
 const x=boot(),c=x.context,api=c.EsProfePersonalWords;
 api.save('hola','привіт','uk');api.save('casa','будинок','uk');
 api.grade('hola',true);
 x.html.dataset.learningMode='home';
 assert.equal(x.button.hidden,false);assert.equal(x.label.textContent,'Мій словник · 2');
 const dialog=x.open();
 assert.equal(dialog.open,true);assert.match(dialog.innerHTML,/Усі слова · 2/);assert.match(dialog.innerHTML,/Повторити · 1/);
 assert.match(dialog.innerHTML,/hola/);assert.match(dialog.innerHTML,/привіт/);assert.match(dialog.innerHTML,/casa/);
 dialog.act('review');assert.doesNotMatch(dialog.innerHTML,/>hola</);assert.match(dialog.innerHTML,/>casa</);
 assert.doesNotMatch(dialog.innerHTML,/Пам’ятаю/);dialog.act('flip');assert.match(dialog.innerHTML,/Пам’ятаю/);
 dialog.act('known');assert.match(dialog.innerHTML,/На сьогодні карток немає/);
 dialog.act('all');assert.match(dialog.innerHTML,/hola/);assert.match(dialog.innerHTML,/casa/);
 assert.equal(c.getProgressData().personalWords.length,2);
 assert.equal(x.html.dataset.learningMode,'home');
});
test('dictionary pages do not lose entries and the active account controls access',()=>{
 const x=boot(),c=x.context;
 for(let i=0;i<9;i++)c.EsProfePersonalWords.save('word-'+i,'translation-'+i,'uk');
 let d=x.open();assert.match(d.innerHTML,/1 \/ 3/);assert.match(d.innerHTML,/word-0/);assert.doesNotMatch(d.innerHTML,/word-4/);
 d.act('next');assert.match(d.innerHTML,/2 \/ 3/);assert.match(d.innerHTML,/word-4/);
 d.act('next');assert.match(d.innerHTML,/word-8/);assert.match(d.innerHTML,/3 \/ 3/);
 x.account.user={id:'student-b'};x.dispatch('esprofe:accountChanged');
 assert.equal(d.open,false);assert.equal(d.innerHTML,'');assert.equal(x.label.textContent,'Мій словник · 0');
 d=x.open();assert.match(d.innerHTML,/Поки немає/);assert.doesNotMatch(d.innerHTML,/word-/);
 x.account.user=null;x.dispatch('esprofe:accountChanged');assert.equal(d.open,false);assert.equal(x.button.hidden,true);
 x.open();assert.equal(d.open,false);
 x.account.user={id:'student-a'};x.dispatch('esprofe:accountChanged');assert.equal(x.label.textContent,'Мій словник · 9');
});
test('dictionary follows language and cloud updates; a saved translation is not invented',()=>{
 const x=boot(),c=x.context;
 c.EsProfePersonalWords.save('casa','<будинок>','uk');
 const d=x.open();assert.match(d.innerHTML,/&lt;будинок&gt;/);
 for(const [code,title] of [['ru','Мой словарь'],['en','My vocabulary'],['es','Mi vocabulario'],['uk','Мій словник']]){
  x.language.value=code;x.dispatch('esprofe:languageChanged');assert.match(d.innerHTML,new RegExp(title));assert.match(x.label.textContent,new RegExp(title));
  if(code!=='uk')assert.match(d.innerHTML,/UK · &lt;будинок&gt;/);
 }
 c.replaceProgressData({personalWords:[{word:'hola',translations:{uk:'привіт'}}]});
 assert.match(d.innerHTML,/hola/);assert.doesNotMatch(d.innerHTML,/casa/);assert.equal(x.label.textContent,'Мій словник · 1');
 d.act('remove');assert.equal(c.getProgressData().personalWords.length,0);
});
test('dictionary entry is a named mobile control, not a hidden icon or a lesson-navigation action',()=>{
 const shell=source('js/platform-shell.js'),css=source('css/personal-dictionary.css'),index=source('index.html');
 assert.match(shell,/<button[^>]*id="personalDictionaryButton" data-personal-dictionary hidden>/);
 assert.doesNotMatch(shell,/<button[^>]*id="personalDictionaryButton"[^>]*data-action/);
 assert.match(css,/#personalDictionaryButton span:last-child\{display:inline;font-size:12px/);
 assert.match(css,/#personalDictionaryButton\[hidden\]\{display:none\}/);
 assert.match(index,/js\/personal-dictionary.js\?v=/);
 assert.match(index,/css\/personal-dictionary.css\?v=/);
});

test('selected flashcards work across pages in both translation directions without changing review dates',()=>{
 const x=boot(),c=x.context,api=c.EsProfePersonalWords;
 for(let i=0;i<6;i++)api.save('es-'+i,'uk-'+i,'uk');
 api.grade('es-0',true);
 const before=JSON.stringify(c.getProgressData().personalWords);
 const d=x.open();d.select(0);assert.match(d.innerHTML,/Картки · 1/);
 d.act('next');d.select(1);assert.match(d.innerHTML,/Картки · 2/);
 d.act('manual');assert.match(d.innerHTML,/Вибрані картки: 2/);
 assert.match(d.innerHTML,/>es-0</);assert.doesNotMatch(d.innerHTML,/>uk-0</);
 d.act('toSpanish');assert.match(d.innerHTML,/>uk-0</);assert.doesNotMatch(d.innerHTML,/>es-0</);assert.doesNotMatch(d.innerHTML,/data-pd-action="listen"/);
 d.act('flip');assert.match(d.innerHTML,/>es-0</);assert.doesNotMatch(d.innerHTML,/>uk-0</);
 d.act('known');assert.match(d.innerHTML,/Вибрані картки: 1/);assert.match(d.innerHTML,/>uk-5</);
 d.act('toTranslation');assert.match(d.innerHTML,/>es-5</);
 d.act('flip');assert.match(d.innerHTML,/>uk-5</);
 d.act('again');assert.match(d.innerHTML,/>es-5</);
 d.act('flip');d.act('known');assert.match(d.innerHTML,/Вибрані картки повторено/);
 assert.equal(JSON.stringify(c.getProgressData().personalWords),before);
 d.act('all');d.act('select-all');assert.match(d.innerHTML,/Картки · 6/);
 d.act('clear');assert.match(d.innerHTML,/Картки · 0/);
});

test('the registration advantage is described in the four language versions',()=>{
 const shell=source('js/platform-shell.js'),account=source('js/student-account.js');
 for(const phrase of ['личный словарь','власний словник','your own vocabulary','tu propio vocabulario']){
  assert.ok(shell.includes(phrase),phrase);assert.ok(account.includes(phrase),phrase);
 }
});
