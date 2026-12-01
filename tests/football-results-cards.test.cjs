const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const results=require('../clase/football-results.json'),cards=require('../clase/football-cards.json');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../clase/football-visuals.js'),'utf8'),ctx);const picture=ctx.window.EsProfeFootballVisuals.picture;
test('new lessons reuse the short lesson contract with localized explanations and self-contained tasks',()=>{
 for(const d of [results,cards]){
  assert.equal(d.layout,'visual');assert.equal(Object.values(d.groups).flat().length,18);
  assert.equal(d.groups[4].length,6);assert.equal(d.groups[5].length,6);assert.equal(d.vocab.length,d.vocabVisuals.length);assert.equal(d.vocabIds.length,d.vocab.length);assert.equal(d.ownPrompts.length,3);
  for(const lang of ['ru','uk','en']){assert(d.D[lang].rule.includes('él/ella')||d.D[lang].rule.includes('Él'));assert.match(d.D[lang].intro,/12/);for(const v of d.vocabVisuals)assert(picture(v,lang));}
  for(const q of Object.values(d.groups).flat()){
   if(q.visual)for(const lang of ['ru','uk','en'])assert(picture(q.visual,lang));
   if(q.translation){assert(!q.visual);assert.deepEqual(q.pByLanguage,q.meaning);}
   for(const lang of ['ru','uk','en'])assert(q.meaning[lang]);
   if(q.type==='build')assert.equal(q.o.join(' '),q.a);
   if(q.type==='choice')assert(q.o.includes(q.a));
  }
 }
 assert(results.D.ru.note.includes('Perder → pierde'));assert(results.D.uk.rule.includes('він/вона'));assert(cards.D.ru.note.includes('-o / -a'));
 assert.equal(results.groups[5].filter(q=>q.translation).length,2);assert.equal(cards.groups[5].filter(q=>q.translation).length,2);
});
test('scoreboard digits are exact, team colours stay in order and no answer word is embedded',()=>{
 for(const [blue,red] of [[2,1],[1,1],[0,2],[0,0]])for(const lang of ['ru','uk','en']){
  const html=picture({match:{blue,red}},lang);assert(html.includes('>'+blue+'<span>:</span>'+red+'</b>'));assert(html.indexOf('#1d6aca')<html.indexOf('#e54642'));assert(!/gana|pierde|empata/.test(html));
 }
 assert.equal(picture({match:{blue:'<script>',red:1}}),'');assert.equal(picture({match:{blue:1.5,red:1}}),'');
});
test('discipline pictures distinguish red/yellow and male/female without revealing Spanish answers',()=>{
 for(const player of ['male','female'])for(const color of ['yellow','red']){
  const html=picture({card:{color,player,sentOff:color==='red'}},'uk');assert(html.includes('referee-card '+color));assert(html.includes(player==='female'?'mood-nervous.webp':'number-nine.webp'));assert(!/recibe|expulsad/.test(html));assert.equal(html.includes('pitch-exit'),color==='red');
 }
 assert.equal(picture({card:{color:'yellow',sentOff:true}}),'');
 for(const file of ['mood-nervous.webp','number-nine.webp']){const f=path.join(__dirname,'../clase/images',file);assert(fs.statSync(f).size>1000);assert.equal(fs.readFileSync(f).toString('ascii',0,4),'RIFF');}
});
