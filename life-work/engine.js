/* Shared engine for EsProfe scenario courses, independent of A1–B1 routes. */
(function(root){
  const shuffle = values => { const a=values.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a; };
  const columns = {ru:1,uk:2,en:3,es:4};
  function translation(row,lang){return row[columns[lang]||1];}
  function choices(correct,pool){ return shuffle([correct,...shuffle([...new Set(pool)].filter(x=>x!==correct)).slice(0,3)]); }
  function question(row,rows,lang,type,id){
    const reverse = type==='reverse', listen=type==='listen';
    const prompt=reverse?translation(row,lang):row[0], answer=reverse?row[0]:translation(row,lang);
    return {id,type,prompt,answer,source:row[0],options:choices(answer,rows.map(r=>reverse?r[0]:translation(r,lang)))};
  }
  function practice(lesson,lang){return shuffle(lesson.words.flatMap((r,i)=>['forward','reverse'].map(type=>question(r,lesson.words,lang,type,lesson.id+'-v-'+i+'-'+type))));}
  function assessment(lesson,lang){
    const words=shuffle(lesson.words);
    const vocab=words.slice(0,12).map((r,i)=>question(r,lesson.words,lang,['forward','reverse','listen'][i%3],lesson.id+'-test-'+r[0]));
    const lines=lesson.dialogue;
    const context=[1,3,5].filter(i=>lines[i]).map(i=>({id:lesson.id+'-reply-'+i,type:'reply',prompt:lines[i-1][0],answer:lines[i][0],source:lines[i][0],options:choices(lines[i][0],lines.filter((_,k)=>k%2===1||k%2===0&&k>0).map(r=>r[0]))}));
    return shuffle(vocab.concat(context));
  }
  function record(state,question,correct){
    if(!state.seen.has(question.id)){state.seen.add(question.id);if(correct)state.correct++;else state.wrong.set(question.id,question);}
    if(correct&&state.review)state.wrong.delete(question.id);
  }
  root.EsProfeLifeWorkEngine={shuffle,translation,practice,assessment,record};
  if(typeof module!=='undefined')module.exports=root.EsProfeLifeWorkEngine;
})(typeof window==='undefined'?globalThis:window);
