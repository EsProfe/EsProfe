const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const catalog=require('../clase/lesson-catalog');
test('every task in the visual football lessons has a semantic image with valid local assets',()=>{
 for(const lesson of catalog.lessons){
  const d=require('../clase/'+lesson.file);if(d.layout!=='visual')continue;
  for(const q of Object.values(d.groups).flat()){
   const v=q.visual;assert(v,lesson.id+': '+q.id);
   const image=file=>assert(fs.statSync(path.join(__dirname,'../clase/images',file)).size>1000,q.id+': '+file);
   if(v.illustration){const m=d.illustrations[v.illustration];assert(m);image(m.file);for(const l of ['ru','uk','en'])assert(m.alt[l]);}
   else if(v.photo){assert(d.photos[v.photo]);image(v.photo+'.webp');}
   else if(v.scene){const s=d.scenes[v.scene];assert(s);for(const p of s.places)for(const a of p.actors)image(a.photo+'.webp');}
   else assert(v.match||v.card,q.id+': unsupported visual');
  }
 }
 const d=require('../clase/football-self-training.json');
 assert.equal(d.groups[5][4].visual.illustration,'practice-run-male');
 assert.equal(d.groups[5][5].visual.illustration,'practice-train');
});
