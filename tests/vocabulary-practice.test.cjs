const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../clase/vocabulary-practice.js'),'utf8'),context);
const api=context.window.EsProfeVocabularyPractice;
const entries=Array.from({length:10},(_,i)=>({id:'v'+i,word:'el ejemplo '+i,ru:'пример '+i,uk:'приклад '+i,en:'example '+i,visual:{photo:'photo'+i}}));
function setup(practiceEntries=entries,options={}){
 const store=new Map();let user='guest',lang='ru',html='',nodes=[];
 const host={querySelector:s=>nodes.find(x=>x.id===s.slice(1))||null,querySelectorAll:s=>{const name=s.slice(1,-1).replace(/^data-/, '').replace(/-([a-z])/g,(_,c)=>c.toUpperCase());return nodes.filter(n=>name in n.dataset)}};
 function draw(){html=practice.render();nodes=[];for(const tag of html.matchAll(/<(button|select)\b([^>]*)>/g)){const attrs=tag[2],dataset={};for(const a of attrs.matchAll(/data-([a-z-]+)="([^"]*)"/g))dataset[a[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=a[2];nodes.push({id:attrs.match(/\bid="([^"]*)"/)?.[1],dataset,disabled:/\bdisabled\b/.test(attrs),focus(){}})}practice.bind(host)}
 const practice=api.create({...options,entries:practiceEntries,storage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},key:()=>user,language:()=>lang,picture:(_,conceal)=>conceal?'<figure>Neutral photo caption</figure>':'<figure>Photo</figure>',thumbnail:()=>'<img alt="">',speak(){},change:draw,overview:()=>practice.setMode('overview'),rule(){},rng:()=>.99});
 return {practice,store,host,draw,html:()=>html,node:(key,value)=>nodes.find(n=>n.dataset[key]===value),session:()=>JSON.parse(store.get(user)).sessions,switchUser(value){user=value;practice.reset();draw()},language(value){lang=value;draw()}};
}
test('failed cards return after three intervening cards and cannot create an endless round',()=>{
 const s={queue:['a','b','c','d','e'],deferred:[],recalled:0,flipped:false};assert.equal(api.rate(s,false),null);
 s.flipped=true;api.rate(s,false);assert.equal(s.queue.join(','),'b,c,d,a,e');
 for(let i=0;i<3;i++){s.flipped=true;api.rate(s,true)}assert.equal(s.queue[0],'a');
 s.flipped=true;api.rate(s,false);assert(s.deferred.includes('a'));assert(!s.queue.includes('a'));
 s.flipped=true;api.rate(s,true);assert.equal(s.queue.length,0);
});
test('translation cards start with the source language, keep pictures but hide Spanish answers until flip, and preserve both queues',()=>{
 const s=setup();s.practice.setMode('cards');assert(s.html().includes('пример 0'));assert(!s.html().includes('el ejemplo 0'));assert(s.html().includes('Neutral photo caption'));assert(s.html().includes('Осталось: 5'));
 s.language('uk');assert(s.html().includes('приклад 0'));assert(!s.html().includes('пример 0'));assert(!s.html().includes('el ejemplo 0'));assert(s.html().includes('Neutral photo caption'));
 s.host.querySelector('#vp-flip').onclick();assert(s.html().includes('el ejemplo 0'));assert(s.html().includes('<figure'));s.host.querySelector('#vp-know').onclick();assert.equal(s.session().reverse.queue.length,4);
 s.host.querySelector('#vp-direction').onchange({target:{value:'forward'}});assert(s.html().includes('el ejemplo 0'));assert(!s.html().includes('приклад 0'));assert(s.html().includes('Photo'));
 s.host.querySelector('#vp-flip').onclick();assert(s.html().includes('приклад 0'));s.host.querySelector('#vp-again').onclick();assert.equal(s.session().forward.queue[3],'v0');
 s.switchUser('student');s.practice.setMode('cards');assert(s.html().includes('Залишилося: 5'));
 s.switchUser('guest');s.practice.setMode('cards');assert(s.html().includes('Залишилося: 4'));assert(s.html().includes('приклад 1'));assert(!s.html().includes('el ejemplo 1'));
 s.language('en');assert(s.html().includes('example 1'));assert(!s.html().includes('el ejemplo 1'));assert(s.html().includes('Neutral photo caption'));
});
test('pairs support tap and drag, reject mismatches, and preserve selected and matched items',()=>{
 const s=setup();s.practice.setMode('pairs');assert(!s.html().includes('<img'));assert(!s.html().includes('<figure'));
 s.node('vpWord','v0').onclick();s.node('vpTarget','v1').onclick();assert(s.html().includes('Пока не совпало'));assert(!s.node('vpWord','v0').disabled);
 s.node('vpTarget','v0').onclick();assert(s.node('vpWord','v0').disabled);assert(s.node('vpTarget','v0').disabled);
 let transferred;const before=s.node('vpWord','v1');before.ondragstart({dataTransfer:{setData:(_,v)=>transferred=v}});
 assert.equal(s.node('vpWord','v1'),before,'dragstart must not rerender and cancel the drag');
 s.node('vpTarget','v1').ondrop({preventDefault(){},dataTransfer:{getData:()=>transferred}});assert(s.node('vpWord','v1').disabled);
 for(const id of ['v2','v3','v4']){s.node('vpWord',id).onclick();s.node('vpTarget',id).onclick()}
 s.host.querySelector('#vp-next-pairs').onclick();assert(s.node('vpWord','v5'));assert(s.html().includes('Найдено: 5 / 10'));
});
test('stable vocabulary IDs cover exactly the lesson words and each visual exists',()=>{
 const d=JSON.parse(fs.readFileSync(path.join(__dirname,'../clase/football-kit.json')));assert.equal(d.vocabIds.length,d.vocab.length);assert.equal(new Set(d.vocabIds).size,d.vocab.length);
 for(const v of d.vocabVisuals)assert(d.photos[v.photo]);
});

test('all five pairs stay on one page, including the last pair, in every interface language',()=>{
 const s=setup(entries.slice(0,5));s.practice.setMode('pairs');
 for(const lang of ['ru','uk','en']){s.language(lang);assert.equal((s.html().match(/data-vp-word=/g)||[]).length,5);assert.equal((s.html().match(/data-vp-target=/g)||[]).length,5);assert(s.node('vpWord','v4'));assert(s.node('vpTarget','v4'));assert(!s.host.querySelector('#vp-next-pairs'));assert(!s.html().includes('<img'));}
 for(const id of ['v0','v1','v2','v3','v4']){s.node('vpWord',id).onclick();s.node('vpTarget',id).onclick();assert(s.node('vpWord',id).disabled);}
 assert(s.html().includes('Round complete!'));assert(s.html().includes('Matched: 5 / 5'));assert(!s.host.querySelector('#vp-next-pairs'));
});

test('Football 9 shows all nine shuffled pairs together in every lesson language and completes without another page',()=>{
 const d=require('../clase/football-results.json');const words=d.vocab.map((w,i)=>({id:d.vocabIds[i],word:w[0],uk:w[1],en:w[2],ru:w[3]}));
 assert.equal(words.length,9);const s=setup(words,d.vocabularyPractice);s.practice.setMode('pairs');
 for(const lang of ['ru','uk','en']){s.language(lang);for(const w of words){assert(s.node('vpWord',w.id));assert(s.node('vpTarget',w.id));assert(s.html().includes(w[lang]));}assert(!s.host.querySelector('#vp-next-pairs'));}
 s.node('vpWord',words[0].id).onclick();s.node('vpTarget',words[1].id).onclick();assert(!s.node('vpWord',words[0].id).disabled);
 for(const w of words){s.node('vpWord',w.id).onclick();s.node('vpTarget',w.id).onclick();assert(s.node('vpWord',w.id).disabled);}
 assert(s.html().includes('9 / 9'));assert(!s.host.querySelector('#vp-next-pairs'));assert(s.html().includes('Round complete!'));
});


test('mobile pairs use balanced groups of five or six even for full desktop tables',()=>{
 context.window.innerWidth=393;
 try{
  for(const [count,size] of [[5,5],[6,6],[9,5],[10,5],[11,6],[13,5]]){
   const words=Array.from({length:count},(_,i)=>({...entries[i%10],id:'v'+i}));
   const s=setup(words,{pairsPerPage:count});s.practice.setMode('pairs');
   assert.equal((s.html().match(/data-vp-word=/g)||[]).length,size);
   const seen=new Set();
   while(true){
    const ids=[...s.html().matchAll(/data-vp-word="([^"]+)"/g)].map(m=>m[1]);
    for(const id of ids){assert(!seen.has(id));seen.add(id);s.node('vpWord',id).onclick();s.node('vpTarget',id).onclick()}
    const next=s.host.querySelector('#vp-next-pairs');if(!next)break;next.onclick();
   }
   assert.equal(seen.size,count);assert(s.html().includes(`${count} / ${count}`));
  }
 }finally{delete context.window.innerWidth}
});
