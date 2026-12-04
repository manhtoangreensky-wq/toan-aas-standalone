import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import test from "node:test";
import {setImmediate as flush} from "node:timers/promises";
const source=process.env.RT_CANCEL_SOURCE_TEXT||fs.readFileSync(new URL("../static/portal/live-translate-studio.js",import.meta.url),"utf8");
function deferred(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b;});return{promise,resolve,reject};}
const reply=(data,status=200)=>({ok:status===200,status,json:async()=>data});
function fixture({readinessPending=false,admissionPending=false,jsonPending=false,stopStatus=200,admissionStatus=200,jsonThrows=false,stopState="ended",sessionId="synthetic-session"}={}){
 const ready=deferred(),admission=deferred(),json=deferred(),nodes=new Map(),calls=[],pickers=[],sockets=[],streams=[];
 let stopHttp=stopStatus,authHttp=200;
 const ui={querySelector(selector){
  if(!nodes.has(selector))nodes.set(selector,{hidden:false,disabled:false,textContent:"",innerHTML:"",value:"",options:[],
   classList:{add(){},toggle(){}},appendChild(value){this.options.push(value);}});
  return nodes.get(selector);
 }};
 ui.querySelector("[data-lt-stop]").hidden=true;
 const fetch=async(url,opts)=>{
  calls.push({url,opts});
  if(url.endsWith("/auth/me")){
   if(readinessPending)await ready.promise;
   return reply({data:{csrf_token:"synthetic",account:{id:"synthetic",role:"user",telegram_linked:true}}},authHttp);
  }
  if(url.endsWith("/core/status"))return reply({ok:true,data:{bridge_configured:true}});
  if(url.endsWith("/wallet"))return reply({ok:true,data:{balance_xu:25}});
  if(url.endsWith("/voice/profiles"))return reply({ok:true,data:{items:[]}});
  if(url.endsWith("/sessions")){
   if(admissionPending)await admission.promise;
   return {ok:admissionStatus===200,status:admissionStatus,json:async()=>{
    if(jsonPending)await json.promise;
    if(jsonThrows)throw Error("synthetic invalid admission JSON");
    return {ok:true,session_id:sessionId,stream_token:"synthetic",websocket_url:"/synthetic"};
   }};
  }
  if(url.endsWith("/stop"))return reply({ok:stopHttp===200,state:stopState},stopHttp);
  throw Error("Unexpected fixture URL");
 };
 const context=vm.createContext({console,fetch,URLSearchParams,Promise,setTimeout(){},clearInterval(){},
  navigator:{mediaDevices:{getDisplayMedia(){const d=deferred();pickers.push(d);return d.promise;}}},
  WebSocket:class{static OPEN=1;readyState=1;constructor(){sockets.push(this);}send(){}close(){this.readyState=3;}},
  window:{addEventListener(){},location:{pathname:"/subdub",search:"",protocol:"https:",host:"synthetic.invalid"},
   AudioContext:class{state="running";close(){this.state="closed";return Promise.resolve();}}},
  document:{readyState:"loading",addEventListener(){},createElement(){return{};}},
  MutationObserver:class{observe(){}},
 });
 const hooked=source.replace(/\}\)\(\);\s*$/,"globalThis.api={STATE,startStudioSession,stopStudioSession};})();");
 assert.notEqual(source,hooked);vm.runInContext(hooked,context);
 function grant(index=pickers.length-1){
  const tracks=["audio","video"].map(kind=>({kind,stops:0,readyState:"live",stop(){this.stops++;this.readyState="ended";}}));
  const stream={getTracks:()=>tracks,getAudioTracks:()=>tracks.filter(t=>t.kind==="audio")};
  streams.push(stream);pickers[index].resolve(stream);return tracks;
 }
 return{api:context.api,ui,calls,pickers,sockets,streams,grant,
  start:()=>context.api.startStudioSession(ui),stop:()=>context.api.stopStudioSession(ui),
  status:()=>ui.querySelector("[data-lt-status]").textContent,
  ready:()=>ready.resolve(),admit:()=>admission.resolve(),json:()=>json.resolve(),
  stopHttp(value){stopHttp=value;},
  authHttp(value){authHttp=value;},
 };
}
test("pending picker exposes a cancel control before any session",async()=>{
 const f=fixture(),p=f.start();await flush();
 assert.equal(f.ui.querySelector("[data-lt-stop]").hidden,false);
 assert.match(f.ui.querySelector("[data-lt-stop]").textContent,/Hủy|hủy/);
 assert.equal(f.calls.filter(c=>c.url.endsWith("/sessions")).length,0);
 f.grant();await p;
});
test("Cancel releases the caller without waiting for native picker",async()=>{
 const f=fixture(),p=f.start();await flush();let settled=false;p.then(()=>{settled=true;});
 await f.stop();await flush();assert.equal(settled,true);
 assert.equal(f.ui.querySelector("[data-lt-start]").disabled,false);
 assert.equal(f.ui.querySelector("[data-lt-stop]").hidden,true);
});
test("late grant after Cancel closes every track and never admits",async()=>{
 const f=fixture(),p=f.start();await flush();await f.stop();const tracks=f.grant();
 await p;await flush();assert.equal(f.calls.filter(c=>c.url.endsWith("/sessions")).length,0);
 assert.equal(f.sockets.length,0);for(const track of tracks)assert.equal(track.stops,1);
 assert.equal(f.api.STATE.active,false);
});
test("Cancel before readiness prevents a later picker or status rewrite",async()=>{
 const f=fixture({readinessPending:true}),p=f.start();await flush();await f.stop();
 const text=f.status();f.ready();await flush();
 assert.equal(f.pickers.length,0);assert.equal(f.status(),text);await p;
});
test("old rejection cannot clear successor promise or enabled-state ownership",async()=>{
 const f=fixture(),a=f.start();await flush();await f.stop();const b=f.start();await flush();
 const current=f.api.STATE.startPromise,text=f.status();
 f.pickers[0].reject(Error("late native rejection"));await a;await flush();
 assert.equal(f.api.STATE.startPromise,current);assert.equal(f.status(),text);
 assert.equal(f.ui.querySelector("[data-lt-start]").disabled,true);
 f.grant(1);await b;assert.equal(f.api.STATE.active,true);
});
test("old grant cannot replace successor source or create an extra session",async()=>{
 const f=fixture(),a=f.start();await flush();await f.stop();const b=f.start();await flush();
 assert.equal(f.pickers.length,2,"Explicit successor requires its own attempt");
 const retired=f.grant(0);await a;await flush();f.grant(1);await b;
 assert.equal(f.calls.filter(c=>c.url.endsWith("/sessions")).length,1);
 assert.equal(f.api.STATE.mediaStream,f.streams[1]);for(const t of retired)assert.equal(t.stops,1);
});
for(const phase of ["response","json"])test(`Cancel during admission ${phase} closes its exact late session`,async()=>{
 const f=fixture({admissionPending:phase==="response",jsonPending:phase==="json"}),p=f.start();
 await flush();const tracks=f.grant();await flush();await f.stop();f.start();await flush();
 assert.equal(f.pickers.length,1,"No successor admission while canceled server outcome is unresolved");
 f.admit();f.json();await p;await flush();
 assert.equal(f.sockets.length,0);assert.equal(f.api.STATE.active,false);
 const stops=f.calls.filter(c=>c.url.endsWith("/synthetic-session/stop"));
 assert.equal(stops.length,1);assert.equal(stops[0].opts.headers["X-CSRF-Token"],"synthetic");
 for(const track of tracks)assert.equal(track.stops,1);
 assert.equal(f.ui.querySelector("[data-lt-start]").disabled,false);
});
test("unconfirmed abandoned session cleanup stays explicit and can retry Stop",async()=>{
 const f=fixture({admissionPending:true,stopStatus:503}),p=f.start();await flush();f.grant();await flush();
 await f.stop();f.admit();await p;await flush();
 assert.equal(f.sockets.length,0);assert.match(f.status(),/chưa|không|lỗi/i);
 assert.equal(f.ui.querySelector("[data-lt-start]").disabled,true);
 assert.equal(f.ui.querySelector("[data-lt-stop]").hidden,false);
 f.stopHttp(200);await f.stop();await flush();
 assert.equal(f.calls.filter(c=>c.url.endsWith("/synthetic-session/stop")).length,2);
 assert.equal(f.ui.querySelector("[data-lt-start]").disabled,false);
});
test("duplicate Starts share one pending lease and normal grant still admits once",async()=>{
 const f=fixture(),a=f.start(),b=f.start();assert.equal(a,b);await flush();
 assert.equal(f.pickers.length,1);f.grant();await a;
 assert.equal(f.calls.filter(c=>c.url.endsWith("/sessions")).length,1);
 assert.equal(f.sockets.length,1);assert.equal(f.api.STATE.active,true);
 assert.doesNotMatch(f.ui.querySelector("[data-lt-stop]").textContent,/Hủy chờ/);
});
test("duplicate Start while admission is pending keeps the same promise",async()=>{
 const f=fixture({admissionPending:true}),a=f.start();await flush();f.grant();await flush();
 assert.equal(f.start(),a);f.admit();await a;
 assert.equal(f.calls.filter(c=>c.url.endsWith("/sessions")).length,1);
});
test("late admission refusal after Cancel releases the no-session hold",async()=>{
 const f=fixture({admissionPending:true,admissionStatus:403}),p=f.start();
 await flush();f.grant();await flush();await f.stop();f.admit();await p;await flush();
 assert.equal(f.sockets.length,0);assert.equal(f.calls.filter(c=>c.url.endsWith("/stop")).length,0);
 assert.equal(f.ui.querySelector("[data-lt-start]").disabled,false);
 assert.equal(f.ui.querySelector("[data-lt-stop]").hidden,true);
});
test("unknown canceled admission outcome stays explicit, never silently retries create",async()=>{
 const f=fixture({admissionPending:true,jsonThrows:true}),p=f.start();
 await flush();f.grant();await flush();await f.stop();f.admit();await p;await flush();
 assert.equal(f.sockets.length,0);assert.equal(f.ui.querySelector("[data-lt-start]").disabled,true);
 assert.match(f.status(),/chưa|không/i);f.start();await flush();
 assert.equal(f.calls.filter(c=>c.url.endsWith("/sessions")).length,1);
});
test("ended event from retired source cannot stop a successor",async()=>{
 const f=fixture(),a=f.start();await flush();const old=f.grant();await a;
 const onended=old[0].onended;await f.stop();const b=f.start();await flush();f.grant();await b;
 onended();await flush();assert.equal(f.api.STATE.active,true);
});
test("HTTP200 with non-ended cleanup is not a successful cancellation",async()=>{
 const f=fixture({admissionPending:true,stopState:"active"}),p=f.start();await flush();f.grant();await flush();
 await f.stop();f.admit();await p;await flush();
 assert.equal(f.api.STATE.active,false);assert.equal(f.ui.querySelector("[data-lt-start]").disabled,true);
 assert.match(f.status(),/chưa|không/i);
});
test("canceled HTTP5xx admission outcome cannot be released as known refusal",async()=>{
 const f=fixture({admissionPending:true,admissionStatus:503}),p=f.start();await flush();f.grant();await flush();
 await f.stop();f.admit();await p;await flush();
 assert.equal(f.ui.querySelector("[data-lt-start]").disabled,true);
 assert.match(f.status(),/chưa|không/i);
 f.start();await flush();
 assert.equal(f.pickers.length,1,"Unknown server outcome must block the next picker");
 assert.equal(f.calls.filter(c=>c.url.endsWith("/sessions")).length,1);
});
test("canceled success without a valid session ID has no pretend Stop retry target",async()=>{
 const f=fixture({admissionPending:true,sessionId:""}),p=f.start();await flush();f.grant();await flush();
 await f.stop();f.admit();await p;await flush();
 assert.equal(f.sockets.length,0);assert.equal(f.ui.querySelector("[data-lt-start]").disabled,true);
 assert.equal(f.ui.querySelector("[data-lt-stop]").hidden,true);
 assert.match(f.status(),/chưa xác định|cần xác minh/i);f.start();await flush();
 assert.equal(f.pickers.length,1);
 assert.equal(f.calls.filter(c=>c.url.endsWith("/stop")).length,0);
});
test("late account refresh cannot re-enable Start while canceled admission is unresolved",async()=>{
 const f=fixture({admissionPending:true}),p=f.start();await flush();f.grant();await flush();
 f.authHttp(401);await f.stop();await flush();await p;
 assert.equal(f.ui.querySelector("[data-lt-start]").disabled,true);
 f.start();await flush();assert.equal(f.pickers.length,1);
 f.admit();await flush();
});
