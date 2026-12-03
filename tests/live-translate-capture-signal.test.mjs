import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import test from "node:test";

const source = process.env.RT_STUDIO_SOURCE_TEXT || fs.readFileSync(
  new URL("../static/portal/live-translate-studio.js", import.meta.url), "utf8");
const response = data => ({ok:true,status:200,json:async()=>data});

function fixture() {
  let now = 0;
  const nodes = new Map(), contexts = [], sockets = [], intervals = [], requests = [];
  const ui = {querySelector(selector) {
    if (!nodes.has(selector)) nodes.set(selector, {
      textContent:"",innerHTML:"",value:"",options:[],hidden:false,disabled:false,
      classList:{add(){},toggle(){}},appendChild(item){this.options.push(item);},
    });
    return nodes.get(selector);
  }};
  const track = {readyState:"live",muted:false,enabled:true,stop(){this.readyState="ended";}};
  class AudioContext {
    state="running"; sampleRate=48000; destination={}; currentTime=0;
    constructor(){contexts.push(this);}
    createMediaStreamSource(){return {connect(){}};}
    createGain(){return {gain:{value:0},connect(){}};}
    createScriptProcessor(){this.processor={connect(){}};return this.processor;}
    close(){this.state="closed";return Promise.resolve();}
    resume(){this.state="running";return Promise.resolve();}
  }
  class Socket {
    static OPEN=1; readyState=1; sent=[];
    constructor(){sockets.push(this);}
    send(value){this.sent.push(value);}
    close(){this.readyState=3;}
  }
  let nextSession = 0;
  const context = vm.createContext({
    console,URLSearchParams,Int16Array,Float32Array,Uint8Array,ArrayBuffer,DataView,
    performance:{now:()=>now},setTimeout(){},
    setInterval(callback,ms){const interval={callback,ms,cleared:false};intervals.push(interval);return interval;},
    clearInterval(interval){interval.cleared=true;},
    MediaStream:class{},WebSocket:Socket,
    navigator:{mediaDevices:{getDisplayMedia:async()=>({
      getAudioTracks:()=>[track],getTracks:()=>[track],
    })}},
    fetch:async(url,options)=>{
      requests.push({url,method:options?.method||"GET",body:options?.body});
      if(url.endsWith("/auth/me"))return response({data:{csrf_token:"fixture",account:{
        id:"fixture-owner",role:"user",telegram_linked:true,
      }}});
      if(url.endsWith("/core/status"))return response({ok:true,data:{bridge_configured:true}});
      if(url.endsWith("/wallet"))return response({ok:true,data:{balance_xu:25}});
      if(url.endsWith("/voice/profiles"))return response({ok:true,data:{items:[]}});
      if(url.endsWith("/sessions"))return response({session_id:`fixture-${++nextSession}`,
        stream_token:"fixture",websocket_url:"/fixture"});
      if(url.endsWith("/stop"))return response({ok:true,state:"ended"});
      throw Error("Unexpected URL");
    },
    window:{addEventListener(){},AudioContext,location:{
      pathname:"/subdub",search:"",protocol:"https:",host:"fixture.invalid",
    }},
    document:{readyState:"loading",addEventListener(){}},
    MutationObserver:class{observe(){}},
  });
  const hooked = source.replace(/\}\)\(\);\s*$/,
    "globalThis.actual={STATE,startStudioSession,stopStudioSession};\n})();");
  assert.notEqual(hooked,source);
  vm.runInContext(hooked,context);
  const api=context.actual;
  return {api,ui,track,sockets,contexts,intervals,requests,
    health:()=>ui.querySelector("[data-lt-capture-health]").textContent,
    setNow(value){now=value;},
    tick(){for(const timer of intervals)if(!timer.cleared)timer.callback();},
    async start(){await api.startStudioSession(ui);const ws=sockets.at(-1);ws.onopen();return ws;},
    stop:()=>api.stopStudioSession(ui),
    frame(value=0){
      const pcm=new Float32Array(9600).fill(value);
      api.STATE.audioCtx.processor.onaudioprocess({inputBuffer:{getChannelData:()=>pcm}});
    },
    ack(ws){ws.onmessage({data:JSON.stringify({type:"ack",seq:1})});},
  };
}

test("no callback is unknown signal, never a valid zero measurement",async()=>{
  const f=fixture();await f.start();f.tick();
  assert.match(f.health(),/Chưa đo được/);
});

test("zero frame is observable in PCM units and never claims spoken output",async()=>{
  const f=fixture();await f.start();f.frame(0);f.setNow(500);f.tick();
  assert.match(f.health(),/RMS 0(?:\.0)?/);
  assert.match(f.health(),/đỉnh 0/);
  assert.match(f.health(),/khác 0: 0\/3200/);
  assert.doesNotMatch(f.health(),/dịch thành công|lời thoại đã nhận/);
});

test("known nonzero frame reports original transmitted PCM without retaining audio",async()=>{
  const f=fixture(),ws=await f.start();f.frame(0.5);f.setNow(500);f.tick();
  assert.match(f.health(),/RMS 16383/);
  assert.match(f.health(),/đỉnh 16383/);
  assert.match(f.health(),/khác 0: 3200\/3200/);
  const packet=ws.sent[0],expected=new ArrayBuffer(6404),view=new DataView(expected);
  view.setUint32(0,1,true);
  for(let i=0;i<3200;i++)view.setInt16(4+i*2,16383,true);
  assert.deepEqual(new Uint8Array(packet),new Uint8Array(expected));
  const health=f.api.STATE.captureHealth;
  assert(health && !Object.values(health).some(value=>ArrayBuffer.isView(value)));
});

test("weak nonzero PCM is not silently rounded into zero or called speech",async()=>{
  const f=fixture();await f.start();f.frame(1.5/32767);f.setNow(500);f.tick();
  assert.match(f.health(),/RMS 1(?:\.0)?/);
  assert.match(f.health(),/khác 0: 3200\/3200/);
});

for(const [property,value,label] of [
  ["muted",true,"bị tắt tiếng"],["enabled",false,"bị vô hiệu"],
  ["readyState","ended","đã kết thúc"],
])test(`track ${property} is shown even without audio callbacks`,async()=>{
  const f=fixture();await f.start();f.track[property]=value;f.tick();
  assert.match(f.health(),new RegExp(label));
});

test("suspended context is visible without assuming a missing callback is silence",async()=>{
  const f=fixture();await f.start();f.api.STATE.audioCtx.state="suspended";f.tick();
  assert.match(f.health(),/suspended/);
  assert.match(f.health(),/Chưa đo được/);
});

test("old PCM metrics become explicitly stale after the freshness bound",async()=>{
  const f=fixture();await f.start();f.frame(0.5);f.setNow(1501);f.tick();
  assert.match(f.health(),/chưa có mẫu mới/i);
});

test("Stop clears meter and old interval cannot overwrite a successor",async()=>{
  const f=fixture();await f.start();
  assert.equal(f.intervals.length,1,"Missing active-run meter interval");
  assert.equal(f.intervals[0].ms,500);
  const old=f.intervals[0];
  await f.stop();assert.equal(old.cleared,true);
  assert.match(f.health(),/Đã dừng thu âm/);
  f.track.readyState="live";await f.start();f.frame(0.5);f.tick();
  const current=f.health();old.callback();
  assert.equal(f.health(),current);
  assert.equal(f.intervals.filter(timer=>!timer.cleared).length,1);
});

test("socket opening after Stop cannot allocate a capture graph or meter",async()=>{
  const f=fixture();await f.api.startStudioSession(f.ui);
  const ws=f.sockets.at(-1);ws.readyState=0;
  await f.stop();const contextCount=f.contexts.length;ws.onopen();
  assert.equal(f.intervals.filter(timer=>!timer.cleared).length,0);
  assert.equal(f.contexts.length,contextCount);
  assert.equal(f.api.STATE.captureHealth,null);
  assert.match(f.health(),/Đã dừng thu âm/);
});

test("old socket opening after successor cannot replace its graph or meter",async()=>{
  const f=fixture();await f.api.startStudioSession(f.ui);
  const old=f.sockets.at(-1);old.readyState=0;
  await f.stop();f.track.readyState="live";await f.start();f.frame(0.5);f.tick();
  const health=f.api.STATE.captureHealth,ctx=f.api.STATE.audioCtx,text=f.health();
  const contextCount=f.contexts.length;
  old.onopen();
  assert.equal(f.api.STATE.captureHealth,health);
  assert.equal(f.api.STATE.audioCtx,ctx);
  assert.equal(f.health(),text);
  assert.equal(f.contexts.length,contextCount);
  assert.equal(f.intervals.filter(timer=>!timer.cleared).length,1);
});

test("meter rendering failure cannot prevent the original PCM packet",async()=>{
  const f=fixture(),ws=await f.start();
  Object.defineProperty(f.ui.querySelector("[data-lt-capture-health]"),"textContent",{
    set(){throw Error("synthetic optional UI failure");},get(){return "";},
  });
  f.frame(0.5);f.setNow(500);assert.doesNotThrow(()=>f.tick());
  assert.equal(ws.sent.length,1);
});

test("ACK copy describes received frames, not completed translation",async()=>{
  const f=fixture(),ws=await f.start();f.ack(ws);
  const text=f.ui.querySelector("[data-lt-status]").textContent;
  assert.match(text,/đã nhận 1 đoạn/);
  assert.doesNotMatch(text,/đã xử lý/);
});
