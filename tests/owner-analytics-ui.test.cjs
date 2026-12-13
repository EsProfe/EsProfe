'use strict';
const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
const code=fs.readFileSync('owner-analytics/analytics.js','utf8');const tick=()=>new Promise(r=>setImmediate(r));
function setup(rpc, fetcher=async()=>({ok:true,json:async()=>({lessons:{}})})){
 const nodes=new Map();const make=()=>({hidden:true,textContent:'',value:'7',children:[],handlers:{},elements:{email:{value:''},password:{value:''}},addEventListener(k,f){this.handlers[k]=f},appendChild(x){this.children.push(x)},append(...x){this.children.push(...x)},replaceChildren(){this.children=[]}});
 for(const id of ['status','signin','signout','dashboard','users','lessons','registrations','active','starts','login','period','refresh'])nodes.set(id,make());
 let authListener;const client={auth:{getSession:async()=>({data:{session:{user:{id:'owner'}}}}),onAuthStateChange:f=>{authListener=f},signOut:async()=>({}),signInWithPassword:async()=>({})},rpc};
 const document={getElementById:id=>nodes.get(id),createElement:()=>make()};
 const context=vm.createContext({document,window:{EsProfeSupabaseConfig:{url:'https://example.test',publishableKey:'public'},supabase:{createClient:()=>client}},fetch:fetcher,Intl,Date,Number,console,setTimeout,clearTimeout});
 vm.runInContext(code,context);return {nodes,emit:(event,session)=>authListener(event,session)};
}
test('unauthorized account never sees dashboard data and can sign out',async()=>{
 const s=setup(async()=>({data:null,error:{code:'42501'}}));await tick();await tick();
 assert.equal(s.nodes.get('dashboard').hidden,true);assert.equal(s.nodes.get('signout').hidden,false);assert.equal(s.nodes.get('users').children.length,0);
});
test('a pending response cannot reveal analytics after sign-out',async()=>{
 let resolve;const promise=new Promise(r=>{resolve=r});const s=setup(()=>promise);await tick();await tick();
 s.emit('SIGNED_OUT',null);resolve({data:{allowed:true,registrations:1,users:[{email:'private@example.test'}],lessons:[]},error:null});await tick();
 assert.equal(s.nodes.get('dashboard').hidden,true);assert.equal(s.nodes.get('users').children.length,0);assert.equal(s.nodes.get('signin').hidden,false);
});

test('sign-out during initial catalog loading does not restart an owner request',async()=>{
 let finish, calls=0; const waiting=new Promise(r=>{finish=r});
 const s=setup(async()=>{calls++;return {data:{allowed:true,registrations:1,users:[],lessons:[]}}},()=>waiting);
 await tick();s.emit('SIGNED_OUT',null);finish({ok:true,json:async()=>({lessons:{}})});await tick();await tick();
 assert.equal(calls,0);assert.equal(s.nodes.get('dashboard').hidden,true);assert.equal(s.nodes.get('signin').hidden,false);
});
