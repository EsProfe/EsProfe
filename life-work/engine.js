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
    const all=vocab.concat(phrases), forward=shuffle(all.filter(q=>q.type==='forward')), reverse=shuffle(all.filter(q=>q.type==='reverse'));
    // Randomise content, alternating direction in the mixed mode.
    const first=Math.random()<.5?forward:reverse, second=first===forward?reverse:forward;
    return first.flatMap((q,i)=>[q,second[i]]);
  }
  function selectPracticeDirection(base,direction){
    return direction==='mixed'?base.slice():base.filter(q=>q.type===direction);
  }
  const PRACTICE_BATCH_SIZE=18;
  function practiceBatch(base,direction,used=new Set(),limit=PRACTICE_BATCH_SIZE,last){
    const eligible=selectPracticeDirection(base,direction).filter(q=>!used.has(q.id));
    if(direction!=='mixed')return eligible.slice(0,limit);
    const f=eligible.filter(q=>q.type==='forward'), r=eligible.filter(q=>q.type==='reverse');
    let turn=last?last==='forward'?'reverse':'forward':eligible[0]?.type, next=[];
    while((f.length||r.length)&&next.length<limit){
      const preferred=turn==='forward'?f:r, other=turn==='forward'?r:f;
      const q=(preferred.length?preferred:other).shift();next.push(q);
      turn=q.type==='forward'?'reverse':'forward';
    }
    return next;
  }
  // Keep the batch limit, already answered questions and scheduled retries.
  function changePracticeDirection(state,direction){
    if(!['mixed','forward','reverse'].includes(direction)||state.assessment||state.review)return false;
    const excluded=new Set([...(state.used||[]),...state.seen]);
    const slots=Math.max(0,(state.batchSize??PRACTICE_BATCH_SIZE)-state.seen.size);
    const eligible=practiceBatch(state.base,direction,excluded,slots,state.list[state.index-1]?.type);
    if(!eligible.length)return false;
    const next=eligible.slice();
    const retries=state.list.slice(state.index).map((q,i)=>({q,i})).filter(x=>x.q.retry);
    for(const {q,i} of retries)next.splice(Math.min(i,next.length),0,q);
    state.list=state.list.slice(0,state.index).concat(next);
    state.total=state.seen.size+eligible.length;
    state.direction=direction;
    return true;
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
    if(first){state.seen.add(question.id);state.used?.add(question.id);if(correct)state.correct++;}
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
  // Ignore capitalization, spacing and punctuation, but retain Spanish accents and ñ.
  function normalizeWriting(value){
    return String(value??'').normalize('NFC').toLocaleLowerCase('es').replace(/[¿?¡!.,;:«»"“”]/g,' ').replace(/\s+/g,' ').trim();
  }
  function homeworkCheck(value,answers){
    const normalized=normalizeWriting(value);
    if(!normalized)return 'empty';
    const options=answers.map(normalizeWriting);
    if(options.includes(normalized))return 'correct';
    const accents=v=>v.replace(/[áéíóú]/g,c=>({á:'a',é:'e',í:'i',ó:'o',ú:'u'})[c]);
    if(options.some(a=>accents(a)===accents(normalized)))return 'accents';
    // An unrecognized free translation might be valid: do not claim it is wrong.
    return 'compare';
  }
  function homeworkRows(lesson,lang){
    return lesson.dialogue.filter((_,i)=>i%2===0).map((row,i)=>{
      const alternatives=lesson.homeworkAlternatives?.[i]||[];
      const prompt=lang==='es'?(alternatives[0]||row[4]):translation(row,lang);
      const answers=[row[0],...alternatives].filter(a=>lang!=='es'||normalizeWriting(a)!==normalizeWriting(prompt));
      return {prompt,answers};
    });
  }
  root.EsProfeLifeWorkEngine={shuffle,translation,practice,assessment,record,repeatQuestion,finalReview,selectPracticeDirection,changePracticeDirection,practiceBatch,PRACTICE_BATCH_SIZE,homeworkRows,homeworkCheck};
  if(typeof module!=='undefined')module.exports=root.EsProfeLifeWorkEngine;
})(typeof window==='undefined'?globalThis:window);
