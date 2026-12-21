'use strict';
(async()=>{
 const params=new URLSearchParams(location.search),query=params.get('search')?.trim(),raw=params.get('match');
 if(!query||query.length<2||raw===null)return;
 const lang=document.getElementById('lang')?.value||'ru';
 const id=location.pathname.includes('/question-trainer/')?'question-'+params.get('card'):'numbers';
 const labels={ru:['Найденный фрагмент','К тренажёру'],uk:['Знайдений фрагмент','До тренажера'],en:['Matching passage','Go to trainer'],es:['Fragmento encontrado','Ir al entrenador']}[lang];
 const fold=s=>String(s||'').toLocaleLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
 try{
  const response=await fetch('/data/search-public-pages.json?v=20261221-global');if(!response.ok)return;
  const data=await response.json(),entry=data.lessons.find(x=>x.id===id),hit=entry?.matches[Number(raw)],needle=fold(query);
  if(!hit||!fold(hit.text).includes(needle))return;
  const dialog=document.createElement('dialog');dialog.style.cssText='max-width:min(90vw,540px);max-height:80vh;padding:20px;border:1px solid #c5d6e5;border-radius:14px;color:#18324a;background:#fff;box-shadow:0 12px 40px #1235;overflow:auto';
  const heading=document.createElement('h2');heading.textContent=labels[0];heading.style.cssText='font-size:20px;margin:0 0 12px';dialog.append(heading);
  const p=document.createElement('p'),value=hit.text;let norm='',offsets=[];
  for(let i=0;i<value.length;){const char=String.fromCodePoint(value.codePointAt(i)),part=fold(char);for(let j=0;j<part.length;j++)offsets.push([i,i+char.length]);norm+=part;i+=char.length;}
  let cursor=0,pos=0,found;
  while((found=norm.indexOf(needle,pos))!==-1){
   const begin=offsets[found][0],end=offsets[found+needle.length-1][1];p.append(document.createTextNode(value.slice(cursor,begin)));const mark=document.createElement('mark');mark.textContent=value.slice(begin,end);p.append(mark);cursor=end;pos=found+needle.length;
  }
  p.append(document.createTextNode(value.slice(cursor)));dialog.append(p);
  const button=document.createElement('button');button.type='button';button.textContent=labels[1];button.addEventListener('click',()=>dialog.close());dialog.append(button);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();
 }catch(error){console.warn('Trainer search preview unavailable',error)}
})();
