/* Shared engine for EsProfe scenario courses, independent of A1–B1 routes. */
(function(root){
  const shuffle = values => { const a=values.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a; };
  const columns = {ru:1,uk:2,en:3,es:4};
  function translation(row,lang){return row[columns[lang]||1];}
  function choices(correct,pool){ return shuffle([correct,...shuffle([...new Set(pool)].filter(x=>x!==correct)).slice(0,3)]); }
  function question(row,rows,lang,type,id,variants={}){
    const reverse = type==='reverse', listen=type==='listen';
    const aliases=variants[row[0]]||[], forms=[row[0],...aliases.map(a=>a.es)], form=shuffle(forms)[0];
    const prompt=reverse?translation(row,lang):form, answer=reverse?form:translation(row,lang);
    return {id,type,prompt,answer,source:form,options:choices(answer,rows.filter(r=>r!==row).map(r=>reverse?r[0]:translation(r,lang)))};
  }
  function practice(lesson,lang){
    const vocab=lesson.words.flatMap((r,i)=>['forward','reverse'].map(type=>question(r,lesson.words,lang,type,lesson.id+'-v-'+i+'-'+type,lesson.variants)));
    const phrases=lesson.dialogue.flatMap((r,i)=>['forward','reverse'].map(type=>question(r,lesson.dialogue,lang,type,lesson.id+'-phrase-'+i+'-'+type)));
    return shuffle(vocab.concat(phrases));
  }
  function assessment(lesson,lang){
    const words=shuffle(lesson.words);
    const vocab=words.slice(0,12).map((r,i)=>question(r,lesson.words,lang,['forward','reverse','listen'][i%3],lesson.id+'-test-'+r[0],lesson.variants));
    const lines=lesson.dialogue;
    const context=[1,3,5].filter(i=>lines[i]).map(i=>({id:lesson.id+'-reply-'+i,type:'reply',prompt:lines[i-1][0],answer:lines[i][0],source:lines[i][0],options:choices(lines[i][0],lines.filter((_,k)=>k%2===1||k%2===0&&k>0).map(r=>r[0]))}));
    return shuffle(vocab.concat(context));
  }
  // Keep the original result, retry every wrong answer after 1–2 other
  // tasks where possible, and retain every error for mandatory final review.
  function repeatQuestion(q){return {...q,options:shuffle(q.options||[]),retry:true};}
  function record(state,question,correct,selected){
    if(state.review){
      if(correct)state.wrong.delete(question.id);
      return;
    }
    const first=!state.seen.has(question.id);
    if(first){state.seen.add(question.id);if(correct)state.correct++;}
    if(!correct){
      const entry={...question,previousAnswer:selected};
      if(!state.wrong.has(question.id))state.wrong.set(question.id,entry);
      if(state.history&&!state.history.has(question.id))state.history.set(question.id,entry);
      if(Array.isArray(state.list)){
        const gap=1+Math.floor(Math.random()*2);
        state.list.splice(Math.min(state.index+1+gap,state.list.length),0,repeatQuestion(question));
      }
    }
  }
  function finalReview(state){
    state.list=shuffle([...state.wrong.values()]).map(repeatQuestion);
    state.index=0;state.review=true;
  }
  root.EsProfeLifeWorkEngine={shuffle,translation,practice,assessment,record,repeatQuestion,finalReview};
  if(typeof module!=='undefined')module.exports=root.EsProfeLifeWorkEngine;
})(typeof window==='undefined'?globalThis:window);
