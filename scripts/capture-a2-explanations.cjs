const fs=require('fs'),vm=require('vm');const dir=process.argv[2],destination=process.argv[3];if(!dir||!destination)throw Error('Usage: node capture-a2-explanations.cjs <a2-directory> <output-json>');let out={},errors=[];
for(let lesson=1;lesson<=34;lesson++)for(let lang of ['ru','uk','en','es'])try{
 const nodes={};function node(id){return nodes[id]||=( {id,value:'',innerHTML:'',textContent:'',disabled:false,hidden:false,style:{},classList:{add(){},remove(){},toggle(){}},setAttribute(){},addEventListener(){},appendChild(){},querySelectorAll(){return[]},querySelector(){return null}})}
 const document={getElementById:node,createElement:()=>node('option'),body:{classList:{toggle(){},add(){},remove(){}}},documentElement:{},querySelectorAll(){return []},querySelector(){return null}};
 const c={document,window:{location:{search:`?lesson=${lesson}&lang=${lang}`},speechSynthesis:null},URLSearchParams,console,setTimeout,clearTimeout};vm.createContext(c);
 for(let n=2;n<=34;n++)vm.runInContext(fs.readFileSync(`${dir}/lesson${n}-data.js`,'utf8'),c,{timeout:1000});
 for(let f of ['a2-practice-extension.js','extra-questions.js'])vm.runInContext(fs.readFileSync(`${dir}/${f}`,'utf8'),c,{timeout:1000});
 vm.runInContext(fs.readFileSync(`${dir}/app.js`,'utf8')+'\nglobalThis.info=()=>({stage,explanationPage});',c,{timeout:1000});
 let pages=[];while(c.info().stage===0 && pages.length<10){pages.push(node('view').innerHTML);const go=node('go');if(typeof go.onclick!=='function')throw Error('Missing continue');go.onclick()}
 if(c.info().stage===0)throw Error('Too many pages');(out[lesson]||={})[lang]=pages;
}catch(e){errors.push({lesson,lang,error:e.message})}
if(errors.length)throw Error(JSON.stringify(errors));for(const [id,byLanguage] of Object.entries(out)){const counts=Object.values(byLanguage).map(p=>p.length);if(counts.length!==4||new Set(counts).size!==1)throw Error(`Inconsistent explanation pages: ${id}`)}fs.writeFileSync(destination,JSON.stringify(out,null,2)+'\n');console.log(`Captured explanations for ${Object.keys(out).length} lessons in four languages.`);
