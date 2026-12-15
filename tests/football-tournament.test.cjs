const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const catalog=require('../clase/lesson-catalog.js');
const lessons=['teams','actions','final'].map(slug=>require('../clase/football-tournament-'+slug+'.json'));
const root=path.join(__dirname,'../clase');
const flat=d=>Object.values(d.groups).flat();
test('three short commentator matches have separate progress, eight episodes and correction time',()=>{
 const keys=new Set(catalog.lessons.map(l=>l.key));assert.equal(keys.size,catalog.lessons.length);
 for(const [i,d] of lessons.entries()){
  assert.equal(d.reviewTournament.part,i+1);assert.deepEqual(d.reviewTournament.estimatedMinutes,[20,25]);assert.equal(d.reviewTournament.newVocabulary,false);
  assert.equal(d.layout,'visual');assert.equal(d.groups[3].length,4);assert.equal(d.groups[4].length,4);assert.equal(d.groups[5].length,4);assert.equal(d.groups[6].length,2);assert.equal(flat(d).length,14);
  assert.equal(new Set(flat(d).map(q=>q.id)).size,14);assert.equal(d.vocab.length,6);assert.deepEqual(d.football,d.vocab);assert.equal(d.vocabularyPractice.pairsPerPage,6);assert.equal(d.ownPrompts.length,3);
  for(const lang of ['ru','uk','en']){assert.match(d.D[lang].goal,/20–25/);assert(d.D[lang].ownnote);assert(d.D[lang].note);assert(!d.D[lang].intro.includes('12'));assert(d.completion[lang].title);}
 }
});
test('every target comes from a real earlier task and together the tournament revisits all twelve lessons',()=>{
 const covered=new Set();
 for(const d of lessons){
  for(const q of flat(d)){
   const src=catalog.get(q.reviewSource.lessonId);assert(src);assert(catalog.lessons.indexOf(src)<12);
   const original=require(path.join(root,src.file)),old=flat(original).find(x=>x.id===q.reviewSource.taskId);assert(old);
   assert.equal(q.a,old.sentence||old.a,q.id);covered.add(src.id);
   for(const lang of ['ru','uk','en']){assert(q.meaning[lang]);assert(q.instruction[lang]);}
   if(q.type==='choice'){assert(q.o.includes(q.a));assert.equal(new Set(q.o).size,q.o.length);assert(q.o.every(a=>a.endsWith('.')&&a.includes(' ')),q.id);}
   if(q.type==='build')assert.equal(q.o.join(' '),q.a);
   if(q.translation){assert(!q.visual);assert.deepEqual(q.pByLanguage,q.meaning);}
  }
  for(const w of d.vocab)assert(flat(d).some(q=>q.a===w[0]));
 }
 assert.deepEqual([...covered].sort(),catalog.lessons.slice(0,12).map(l=>l.id).sort());
});
test('all tournament scenes render with valid local assets and localized descriptions',()=>{
 for(const d of lessons){
  const ctx={window:{EsProfeLessonIllustrations:d.illustrations,EsProfeKitPhotos:d.photos}};
  for(const file of ['kit-visuals.js','scene-visuals.js','football-visuals.js'])vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
  const visuals=[...d.vocabVisuals,...flat(d).filter(q=>q.visual).map(q=>q.visual)];
  for(const v of visuals)for(const lang of ['ru','uk','en']){
   ctx.window.EsProfeLessonLanguage=lang;
   if(v.illustration){const m=d.illustrations[v.illustration];assert(m?.alt[lang]);assert(fs.statSync(path.join(root,'images',m.file)).size>1000);assert(ctx.window.EsProfeKitVisuals.picture(v).includes('<img'));}
   else if(v.photo){assert(d.photos[v.photo]);assert(fs.statSync(path.join(root,'images',v.photo+'.webp')).size>1000);assert(ctx.window.EsProfeKitVisuals.picture(v).includes('<img'));}
   else if(v.scene){const s=d.scenes[v.scene];assert(s);assert(ctx.window.EsProfeSceneVisuals.picture(s,v,lang));for(const p of s.places)for(const a of p.actors)assert(fs.existsSync(path.join(root,'images',a.photo+'.webp')));}
   else assert(ctx.window.EsProfeFootballVisuals.picture(v,lang));
  }
 }
 // Equal scores precede the deciding goal, without either team's tally decreasing.
 const final=lessons[2];assert.deepEqual(final.groups[4][0].visual.match,{blue:1,red:1});assert.deepEqual(final.groups[5][2].visual.match,{blue:2,red:1});
});
