const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const catalog=require('../clase/lesson-catalog.js');
test('lessons 11 and 12 provide separate vocabulary forms, explicit pronouns and complete pair tables, localized explanations and valid compact images',()=>{
 for(const id of ['football-self-training-a1','football-play-score-a1']){
  const d=require('../clase/'+catalog.get(id).file);assert.equal(d.lessonId,id);const count=id==='football-self-training-a1'?13:11;assert.equal(d.vocab.length,count);assert.equal(d.vocabularyPractice.pairsPerPage,count);assert.equal(new Set(d.vocabIds).size,count);assert.equal(d.vocabVisuals.length,count);assert.deepEqual(d.football,d.vocab);assert(!d.vocab.some(w=>w[0].includes('/')));
  assert.equal(Object.values(d.groups).flat().length,20);assert.equal(d.groups[4].length+d.groups[5].length,12);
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

test('verb flashcards name yo, él and ella separately and retain earlier card identities',()=>{
 for(const [file,verbs] of [['football-self-training.json',['entreno','entrena','corro','corre']],['football-play-score.json',['juego','juega','marco','marca']]]){
  const d=require('../clase/'+file),words=d.vocab.map(w=>w[0]);for(const [i,v] of verbs.entries()){assert(words.includes((i%2===0?'yo ':'él ')+v));if(i%2)assert(words.includes('ella '+v));assert(!words.includes(v));}
  for(const lang of ['ru','uk','en']){const col={ru:3,uk:1,en:2}[lang];for(const w of d.vocab)assert(!/он\/она|він\/вона|he\/she/.test(w[col]));}
 }
 const d=require('../clase/football-self-training.json');assert(d.vocabIds.includes('self-training-v4'));assert(d.vocabIds.includes('self-training-v5'));assert(d.vocab.find(w=>w[0]==='él corre')[3]==='он бежит');assert(d.vocab.find(w=>w[0]==='ella corre')[3]==='она бежит');
});
test('new football practice recycles older roles and bench vocabulary after explaining new phrases',()=>{
 const training=require('../clase/football-self-training.json'),play=require('../clase/football-play-score.json'),cards=require('../clase/football-cards.json');
 assert(training.groups[4].some(q=>q.p.includes('El delantero')));assert(training.groups[4].some(q=>q.p.includes('El defensa')));
 for(const lang of ['ru','uk','en']){assert(training.D[lang].note.includes('Pitar'));assert(play.D[lang].note.includes('Yo estoy'));assert(play.D[lang].note.includes('sentado'));assert(cards.D[lang].note.includes('Expulsar'));assert(cards.D[lang].note.includes('Al = a + el'));}
 assert(training.groups[3].some(q=>q.a==='Él pita.'));assert(play.groups[3].some(q=>q.sentence==='Yo estoy sentado en el banquillo.'));
 for(const word of ['El árbitro expulsa al jugador.','El árbitro expulsa al delantero.'])assert(cards.vocab.some(w=>w[0]===word));assert.equal(cards.vocabularyPractice.pairsPerPage,cards.vocab.length);
});
