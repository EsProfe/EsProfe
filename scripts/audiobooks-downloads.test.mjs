import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('audiobooks/library.js','utf8');
const catalog=JSON.parse(fs.readFileSync('data/audiobooks.json','utf8'));
class Node {
 constructor(){this.children=[];this.value='';this.textContent='';this.attrs={};}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attrs[k]=v}
}
async function env(lang,book=''){
 const ids=new Map(), get=id=>{if(!ids.has(id))ids.set(id,new Node());return ids.get(id)};
 const dom={getElementById:get,createElement:()=>new Node(),documentElement:new Node()};
 vm.runInNewContext(source,{document:dom,location:{search:'?lang='+lang+'&book='+book},URL,URLSearchParams,matchMedia:()=>({matches:true,addEventListener(){}}),fetch:async()=>({ok:true,json:async()=>catalog})});
 await new Promise(resolve=>setImmediate(resolve));
 return get;
}
test('download catalog uses distinct stable IDs and searchable metadata',()=>{
 const ids=new Set(catalog.books.map(b=>b.id));
 assert.equal(ids.size,catalog.books.length);
 const index=JSON.parse(fs.readFileSync('data/search-public-pages.json','utf8'));
 for(const b of catalog.books){
  assert.ok(index.lessons.some(p=>p.id===b.id),b.id);
  if(b.downloadUrl){assert.equal(new URL(b.downloadUrl).protocol,'https:');assert.ok(['pdf','ebook'].includes(b.downloadFormat))}
 }
 assert.deepEqual([...new Set(catalog.books.filter(b=>b.downloadUrl).map(b=>b.level))].sort(),['A1','A2','B1','B2']);
});
test('all four languages show free text download and filter on mobile',async()=>{
 for(const [lang,pdf,filter] of [['ru','Скачать PDF','Со скачиванием'],['uk','Завантажити PDF','Можна завантажити'],['en','Download PDF','With downloads'],['es','Descargar PDF','Con descarga']]){
  const get=await env(lang,'refuerzo-el-mercado-del-sabado');
  assert.equal(get('access').children.at(-1).textContent,filter);
  const card=get('grid').children.find(c=>c.id==='refuerzo-el-mercado-del-sabado');
  assert.ok(card);
  assert.ok(card.children.some(c=>c.textContent.startsWith(pdf)&&c.href===catalog.books.find(b=>b.id===card.id).downloadUrl));
  get('access').value='download';get('access').onchange();
  assert.ok(get('grid').children.length);
  assert.ok(get('grid').children.every(c=>catalog.books.find(b=>b.id===c.id)?.downloadUrl));
 }
});
test('ebook page is not duplicated as separate read and download links',async()=>{
 const get=await env('es','lv-el-clavo');
 const card=get('grid').children.find(c=>c.id==='lv-el-clavo');
 assert.ok(card);
 assert.equal(card.children.filter(c=>c.href).length,2);
});

test('García Márquez story opens official text and audio without hosting copies',async()=>{
 const b=catalog.books.find(b=>b.id==='educar-algo-muy-grave');
 assert.ok(b.estimated&&b.level==='B2'&&b.kind==='story');
 assert.ok(!b.downloadUrl);
 for(const lang of ['ru','uk','en','es']){
  const get=await env(lang,b.id);
  const card=get('grid').children.find(c=>c.id===b.id);
  assert.ok(card);
  assert.deepEqual(card.children.filter(c=>c.href).map(c=>c.href),[b.url,b.textUrl]);
 }
});

test('library includes text-only and audio resources with localized labels',async()=>{
 for(const [lang,name,reading,audio,read] of [['ru','Библиотека','Только текст','С аудио','Читать'],['uk','Бібліотека','Лише текст','З аудіо','Читати'],['en','Library','Text only','With audio','Read'],['es','Biblioteca','Solo texto','Con audio','Leer']]){
  const get=await env(lang,'pg-marianela');
  assert.equal(get('title').textContent,name);
  const card=get('grid').children.find(c=>c.id==='pg-marianela');assert.ok(card);
  assert.equal(card.children.filter(c=>c.href).length,1);
  assert.ok(card.children.some(c=>c.textContent.includes(reading)));
  assert.ok(!card.children.some(c=>c.textContent.includes(audio)));
  get('access').value='reading';get('access').onchange();assert.ok(get('grid').children.every(c=>catalog.books.find(b=>b.id===c.id)?.format==='text'));
  get('access').value='audio';get('access').onchange();assert.ok(get('grid').children.every(c=>catalog.books.find(b=>b.id===c.id)?.format!=='text'));
  const text=await env(lang,'refuerzo-el-mercado-del-sabado');
  assert.ok(text('grid').children.find(c=>c.id==='refuerzo-el-mercado-del-sabado').children.some(c=>c.href&&c.textContent.startsWith(read)));
 }
});