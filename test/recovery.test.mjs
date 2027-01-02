/* Studio 718 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 717 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 716 · modified 2027-01-01 · GPL-3.0-only */
// GPL-3.0-only · macOS window lifecycle · Studio 704 · 2026-12-22
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {watch,WINDOW_STATUS} from '../src/daemon/daemon.mjs';
import {getPaths,readConfig} from '../src/config/store.mjs';
import {compileRuntimeBundle,UPDATE_ACCESS} from '../src/runtime/bundle-compiler.mjs';

const tick=()=>new Promise(resolve=>setImmediate(resolve));
function harness(t,{dailyUsage,readLimits,onBoot,pages=['main','detached']}={}) {
  const home=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'prism-'));
  const stop=new AbortController();
  t.mock.timers.enable({apis:['Date','setTimeout'],now:1000});
  const windows=[], version=compileRuntimeBundle(readConfig(home)).version;
  const pipe={
    pages,outages:0,ready:0,
    async targets() {
      if(this.outages>0){ this.outages--; throw Error('Target.getTargets 超时'); }
      return this.pages.map(id=>({targetId:id,type:'page',url:'app://-/'+(id==='detached'?'detached-window':'index')+'.html'}));
    },
    async attach(id,handle) {
      const session={
        id,handle,closed:false,states:0,live:'',activity:[],quota:[],
        async prepare(){},async bind(){},
        close(){this.closed=true;},
        async evaluate(code){
          if(code===WINDOW_STATUS)return this.live;
          if(code.startsWith('window.__codexPrismUpdateState?.(')) { this.update=JSON.parse(code.slice(code.indexOf('(')+1,code.lastIndexOf(',')));return; }
          if(code.startsWith('window.__codexPrismQuota?.(')) {
            this.quota.push(JSON.parse('['+code.slice(code.indexOf('(')+1,-1)+']'));
            return;
          }
          if(code.startsWith('window.__codexPrismActivity?.(')) {
            this.activity.push(JSON.parse('['+code.slice(code.indexOf('(')+1,-1)+']'));
            return;
          }
          if(code.includes('const VERSION =')) { onBoot?.(this);this.live=version;return; }
          if(code.startsWith('window.__codexPrismApplyHostState')) { this.states++;return true; }
          throw Error('Unexpected evaluation');
        }
      };
      windows.push(session);
      return session;
    }
  };
  const done=watch(pipe,home,()=>pipe.ready++,stop.signal,dailyUsage,readLimits);
  t.after(async()=>{stop.abort();await done;fs.rmSync(home,{recursive:true,force:true});});
  return {home,windows,pipe,stop,done,async advance(ms){t.mock.timers.tick(ms);await tick();}};
}
test('three target timeouts release sessions, back off, then recover once',async t=>{
 const {windows,pipe,advance}=harness(t);
 await tick();assert.equal(pipe.ready,1);
 pipe.outages=3;
 await advance(2500);await advance(1000);await advance(2000);
 assert(windows.every(w=>w.closed));
 await advance(3999);assert.equal(windows.length,2);
 await advance(1);assert.equal(windows.length,4);
 assert(windows.slice(2).every(w=>w.states===1));assert.equal(pipe.ready,1);
});
test('simulated sleep, wake, reload and auxiliary window closure',async t=>{
 const {windows,pipe,advance}=harness(t);
 await tick();
 t.mock.timers.setTime(100000);await advance(2500);
 assert.equal(windows.length,4);assert(windows[0].closed);
 windows[2].live='';pipe.pages=['main'];await advance(2500);
 assert(windows[3].closed);assert.equal(windows[2].states,2);
});
test('settings sync across windows; invalid and retired senders ignored',async t=>{
 const {home,windows,pipe,advance}=harness(t);
 await tick();const [main,aux]=windows;
 const patch=(w,patch)=>w.handle(JSON.stringify({type:'patchConfig',patch}));
 patch(aux,{accent:'mono'});await tick();
 assert.equal(readConfig(home).accent,'mono');assert.equal(main.states,2);
 patch(main,{accent:'amber',wallpaper:[]});
 patch(main,{accent:'amber',unexpected:true});
 pipe.pages=['main'];await advance(2500);
 patch(aux,{accent:'amber'});assert.equal(readConfig(home).accent,'mono');
});
test('abort during launch stops retries and releases sessions',async t=>{
 const {pipe,stop,done,windows}=harness(t);
 pipe.pages=[];await tick();stop.abort();await done;
 assert(windows.every(w=>w.closed));
});
test('auxiliary window can reopen after a failed connection',async t=>{
 const {windows,pipe,advance}=harness(t);
 await tick();
 windows[1].closed=true;
 const attach=pipe.attach;
 pipe.attach=async()=>{throw Error('window changed');};
 await advance(2500);
 pipe.attach=attach;
 await advance(2500);
 assert.equal(windows.length,3);
 assert.equal(windows[2].id,'detached');
 assert.equal(windows[2].states,1);
 assert.equal(windows[0].closed,false);
});
test('Mac update bridge ignores invalid senders, only calls the Mac feed and shares status',async t=>{
  const calls=[];
  t.mock.method(globalThis,'fetch',async url=>{calls.push(url);return new Response(null,{status:404});});
  const {windows,advance,pipe}=harness(t);
  await tick();
  const [main,aux]=windows;
  const check=(w,props)=>w.handle(JSON.stringify({type:'uiUpdate',access:UPDATE_ACCESS,action:'check',...props}));
  check(main,{access:'wrong'});
  check(aux,{url:'https://invalid.example'});
  assert.deepEqual(calls,[]);
  check(main);
  await tick();
  assert.deepEqual(calls,['https://api.github.com/repos/YZLSHAKE/codex-prism-mac/releases/latest']);
  assert.equal(main.update.phase,'unpublished');
  assert.deepEqual(aux.update,main.update);
  pipe.pages=['main'];await advance(2500);
  check(aux);assert.equal(calls.length,1);
});

const requestActivity=(w,id,extra={})=>
  w.handle(JSON.stringify({type:'studioActivity',access:UPDATE_ACCESS,id,...extra}));
const sample={days:[['2026-12-20',798654321]],summary:{currentStreakDays:2}};
const setAppearance=(w,patch)=>w.handle(JSON.stringify({type:'patchConfig',patch}));

test('Home activity queues the latest boot request until first sync and replies only to the requesting main window',async t=>{
  const atRead=[];
  let main;
  const {windows,home,advance}=harness(t,{
    pages:['main','other','detached'],
    onBoot(w){
      if (w.id==='other') return;
      if (w.id==='main') main=w;
      requestActivity(w,1);
      requestActivity(w,2);
      requestActivity(w,3,{access:'invalid'});
    },
    dailyUsage:async()=>{atRead.push(main.states);return sample;}
  });
  await tick();
  const [,other,aux]=windows;
  assert.deepEqual(atRead,[1]);
  assert.deepEqual(main.activity,[[2,sample]]);
  assert.deepEqual(other.activity,[]);
  assert.deepEqual(aux.activity,[]);
  await advance(2500);
  assert.equal(atRead.length,1);
  requestActivity(other,4);
  await tick();
  assert.deepEqual(other.activity,[[4,sample]]);
  assert.deepEqual(main.activity,[[2,sample]]);
  assert.deepEqual(aux.activity,[]);
  const paths=getPaths(home);
  for (const file of [paths.configFile,paths.logFile]) {
    if (fs.existsSync(file)) assert.doesNotMatch(fs.readFileSync(file,'utf8'),/798654321|2026-12-20/);
  }
});

test('Home activity ignores malformed, detached and disabled requests without starting a read',async t=>{
  let calls=0;
  const {windows}=harness(t,{dailyUsage:async()=>{calls++;return sample;}});
  await tick();
  const [main,aux]=windows;
  for (const id of [null,0,-1,'1',1.5,Number.MAX_SAFE_INTEGER+1]) requestActivity(main,id);
  requestActivity(main,1,{access:'invalid'});
  requestActivity(main,1,{access:undefined});
  requestActivity(main,1,{span:7});
  requestActivity(aux,1);
  for (const key of ['homeActivity','enabled']) {
    setAppearance(main,{[key]:false});
    requestActivity(main,2);
    await tick();
    setAppearance(main,{[key]:true});
    await tick();
  }
  assert.equal(calls,0);
  assert.deepEqual(main.activity,[]);
  assert.deepEqual(aux.activity,[]);
  requestActivity(main,3);
  await tick();
  assert.equal(calls,1);
  assert.deepEqual(main.activity,[[3,sample]]);
});

test('Home activity discards late reads after replacement, opt-out, reload and retirement',async t=>{
  const pending=[];
  const {windows,advance,pipe}=harness(t,{dailyUsage(signal){
    const {promise,resolve}=Promise.withResolvers();
    pending.push({signal,resolve});
    return promise;
  }});
  await tick();
  const [main,aux]=windows;
  requestActivity(main,1);
  await advance(2000);
  requestActivity(main,2);
  assert.equal(pending[0].signal.aborted,true);
  pending[1].resolve(sample);
  await tick();
  pending[0].resolve(null);
  await tick();
  assert.deepEqual(main.activity,[[2,sample]]);
  await advance(2500);
  requestActivity(main,3);
  setAppearance(main,{homeActivity:false});
  pending[2].resolve(sample);
  await tick();
  setAppearance(main,{homeActivity:true});
  await advance(2500);
  requestActivity(main,4);
  main.live='';
  await advance(2500);
  assert.equal(pending[3].signal.aborted,true);
  pending[3].resolve(sample);
  requestActivity(main,5);
  pipe.pages=['detached'];
  await advance(2500);
  assert.equal(pending[4].signal.aborted,true);
  pending[4].resolve(sample);
  requestActivity(main,6);
  await tick();
  assert.equal(pending.length,5);
  assert.deepEqual(main.activity,[[2,sample]]);
  assert.deepEqual(aux.activity,[]);
});

test('Home activity failures return only a null reading and never log provider errors',async t=>{
  const {home,windows}=harness(t,{dailyUsage:async()=>{throw Error('PRIVATE_FIXTURE');}});
  await tick();
  const [main,aux]=windows;
  requestActivity(main,11);
  await tick();
  assert.deepEqual(main.activity,[[11,null]]);
  assert.deepEqual(aux.activity,[]);
  const paths=getPaths(home);
  for (const file of [paths.configFile,paths.logFile]) {
    if (fs.existsSync(file)) assert.doesNotMatch(fs.readFileSync(file,'utf8'),/PRIVATE_FIXTURE/);
  }
});

// 2026-12-31 · GPL-3.0-only · Synthetic renderer delays, no live tasks.
test('A slow first window does not delay appearance recovery in its sibling',async t=>{
  const {windows,advance,pipe}=harness(t);
  await tick();
  const [main,aux]=windows;
  const original=main.evaluate.bind(main),gate=Promise.withResolvers();
  main.evaluate=code=>code===WINDOW_STATUS ? gate.promise : original(code);
  aux.live='';
  pipe.pages.push('detached');
  try {
    await advance(2500);
    assert.equal(main.states,1);
    assert.equal(aux.states,2);
    assert.equal(windows.length,2);
    assert.equal(pipe.ready,1);
  }finally{gate.resolve(main.live);await tick();}
});

test('A blocked theme delivery keeps its queue while other renderers update immediately',async t=>{
  const {windows}=harness(t,{pages:['main','other','detached']});
  await tick();
  const [slow,fast,source]=windows;
  const original=slow.evaluate.bind(slow),gate=Promise.withResolvers();
  slow.evaluate=async code=>{
    if(code.startsWith('window.__codexPrismApplyHostState'))await gate.promise;
    return original(code);
  };
  try {
    setAppearance(source,{accent:'mono'});await tick();
    setAppearance(source,{accent:'amber'});await tick();
    assert.equal(fast.states,3);
    assert.equal(slow.states,1);
    assert.equal(source.states,1);
  }finally{gate.resolve();await tick();}
  assert.equal(slow.states,3);
});

test('Studio 716 quota reads stay separate from daily totals and confined to enabled Borealis main windows',async t=>{
  const data={rateLimits:{limitId:'codex',primary:{usedPercent:54,windowDurationMins:300}}};
  let calls=0;
  const {windows}=harness(t,{dailyUsage:async()=>sample,readLimits:async()=>{calls++;return data;}});
  const ask=(w,id,patch={})=>w.handle(JSON.stringify({type:'studioQuota',access:UPDATE_ACCESS,id,...patch}));
  await tick();
  const [main,aux]=windows;
  ask(main,1);await tick();
  setAppearance(main,{themeFamily:'borealis',homeActivity:true,borealisStage:true,borealisLive:true,borealisCli:'all'});
  await tick();
  ask(aux,1);ask(main,2,{access:'invalid'});ask(main,3,{path:'unused'});ask(main,0);
  await tick();
  assert.equal(calls,0);
  ask(main,4);requestActivity(main,5);
  await tick();
  assert.deepEqual(main.quota,[[4,data]]);
  assert.deepEqual(main.activity,[[5,sample]]);
  assert.deepEqual(aux.quota,[]);
  setAppearance(main,{homeActivity:false});await tick();
  ask(main,6);await tick();
  assert.equal(calls,1);
});

test('718 Borealis enforces overview only and off at the host',async t=>{
  let reads=0,days=0;
  const {windows,advance}=harness(t,{dailyUsage:async()=>{days++;return sample;},readLimits:async()=>{reads++;return {};}});
  const ask=(w,id)=>w.handle(JSON.stringify({type:'studioQuota',access:UPDATE_ACCESS,id}));
  await tick();
  const [main]=windows;
  setAppearance(main,{themeFamily:'borealis',homeActivity:true,borealisCli:'overview'});await tick();
  ask(main,1);requestActivity(main,2);await tick();
  assert.deepEqual([reads,days],[0,1]);
  setAppearance(main,{borealisCli:'off'});await advance(1700);
  ask(main,3);requestActivity(main,4);await tick();
  assert.deepEqual([reads,days],[0,1]);
  setAppearance(main,{borealisCli:'all'});await tick();
  ask(main,5);await tick();
  assert.equal(reads,1);
});

test('718 local defaults enable on-open reads and preserve explicit off and overview-only modes',async()=>{
  const {normalizeConfig}=await import('../src/config/schema.mjs');
  for(const [previous,expected] of [[undefined,'all'],['usage','all'],['all','all'],['overview','overview'],
    ['off','off'],['unknown','off'],[false,'off']]){
    const config=normalizeConfig({borealisCli:previous});
    assert.equal(config.borealisCli,expected);
    assert.equal(normalizeConfig(config).borealisCli,expected);
  }
});
