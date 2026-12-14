const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const catalog=require('../clase/lesson-catalog.js');
test('lessons 11 and 12 provide separate vocabulary forms, all nine pairs, localized explanations and valid compact images',()=>{
 for(const id of ['football-self-training-a1','football-play-score-a1']){
  const d=require('../clase/'+catalog.get(id).file);assert.equal(d.lessonId,id);assert.equal(d.vocab.length,9);assert.equal(d.vocabularyPractice.pairsPerPage,9);assert.equal(new Set(d.vocabIds).size,9);assert.equal(d.vocabVisuals.length,9);assert.deepEqual(d.football,d.vocab);assert(!d.vocab.some(w=>w[0].includes('/')));
  assert.equal(Object.values(d.groups).flat().length,18);assert.equal(d.groups[4].length+d.groups[5].length,12);
  for(const lang of ['ru','uk','en']){assert(d.D[lang].rule.includes('Yo'));assert(d.D[lang].rule.toLowerCase().includes('él'));assert(d.D[lang].rule.includes('ella'));assert(d.D[lang].hw);assert(d.X[lang].explain);}
  for(const v of [...d.vocabVisuals,...Object.values(d.groups).flat().filter(q=>q.visual).map(q=>q.visual)]){
   const meta=d.illustrations[v.illustration];assert(meta);const file=path.join(__dirname,'../clase/images',meta.file);const buffer=fs.readFileSync(file);assert.equal(buffer.toString('ascii',0,4),'RIFF');assert.equal(buffer.toString('ascii',8,12),'WEBP');assert(buffer.length>1000&&buffer.length<100000);for(const lang of ['ru','uk','en'])assert(meta.alt[lang]);
  }
  for(const q of Object.values(d.groups).flat()){
   for(const lang of ['ru','uk','en'])assert(q.meaning[lang]);
   if(q.type==='build')assert.equal(q.o.join(' '),q.a);
   if(q.translation){assert(!q.visual);assert.deepEqual(q.pByLanguage,q.meaning);}
  }
  const c={window:{EsProfeLessonIllustrations:d.illustrations}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../clase/kit-visuals.js'),'utf8'),c);for(const v of d.vocabVisuals)assert(c.window.EsProfeKitVisuals.picture(v).includes('<img'));
 }
});
