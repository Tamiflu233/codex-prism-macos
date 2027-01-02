/* Studio 716 · modified 2027-01-01 · GPL-3.0-only */
/* Mac Studio 707 · 2026-12-31 · GPL-3.0-only */
/* Codex Prism Mac Studio 704 · GPL-3.0-only · 2026-12-22
 * Offline tests. The only child executed is this suite's temporary mock. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as wait} from 'node:timers/promises';
import {readActivity,readQuota} from '../src/daemon/activity.mjs';

const blank = {lifetimeTokens:null,peakDailyTokens:null,currentStreakDays:null,longestStreakDays:null};
const failed = {name:'Error',message:'Activity unavailable'};
function fixture(t,body,quota=false) {
  const dir = mkdtempSync(join(tmpdir(),'Studio activity '));
  t.after(() => rmSync(dir,{recursive:true,force:true}));
  const path = join(dir,'mock-cli.cjs');
  const marker = join(dir,'pid');
  const mock = String.raw`#!/usr/bin/env node
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
assert.deepEqual(process.argv.slice(2),['app-server','--listen','stdio://']);
assert.equal(process.cwd(),'/');
assert.equal(process.env.PRISM_TEST_PRIVATE,undefined);
const transcript=path.join(__dirname,'requests');
fs.writeFileSync(path.join(__dirname,'pid'),String(process.pid));
const send = reply => process.stdout.write(JSON.stringify(reply)+'\n');
const sleep = ms => new Promise(resolve => setTimeout(resolve,ms));
const input=require('node:readline').createInterface({input:process.stdin});
let round=0;
process.stderr.write('PRISM_TEST_PRIVATE\n');
input.on('line',async line => {
  const request=JSON.parse(line);
  fs.appendFileSync(transcript,request.method+'\n');
  if (round++ === 0) {
    assert.deepEqual(request,{id:0,method:'initialize',params:{clientInfo:{
      name:'prism_heatmap',title:'Prism Heatmap',version:'1.0.0'
    }}});
    if (MODE==='reject') return send({id:0,error:{message:'PRISM_TEST_PRIVATE'}});
    send({id:0,result:{}});
    return;
  }
  if (round===2) {
    assert.deepEqual(request,{method:'initialized',params:{}});
    return;
  }
  assert.equal(round,3);
  assert.deepEqual(request,REPORT);
  JOB
});
`;
  writeFileSync(path,mock.replace('MODE',body==='reject' ? "'reject'" : "'ok'")
    .replace('REPORT',JSON.stringify(quota?{id:1,method:'account/rateLimits/read',params:{excludeResetCreditDetails:true}}:{id:1,method:'account/usage/read'}))
    .replace('JOB',body==='reject' ? '' : body),{mode:0o700});
  return {path,marker,requests:()=>readFileSync(join(dir,'requests'),'utf8').trim().split('\n')};
}
function series(t,result) {
  const {path} = fixture(t,'send({id:1,result:'+JSON.stringify(result)+'});');
  return readActivity(path);
}

test('Activity reads only the daily summary, handles split frames and drops all unrelated fields',async t => {
  const mock=fixture(t,`
    send({id:1,method:'other',result:{summary:{lifetimeTokens:99}}});
    send({method:'notice'});
    send({id:99,error:{message:'PRISM_TEST_PRIVATE'}});
    send({id:0,result:{}});
    const frame=Buffer.from(JSON.stringify({id:1,result:{
      unknown:'棱镜'+'A'.repeat(100000),user:'PRISM_TEST_PRIVATE',
      summary:{lifetimeTokens:123,peakDailyTokens:17,currentStreakDays:0,longestStreakDays:8,private:true},
      dailyUsageBuckets:[{startDate:'2026-01-01',tokens:7},{startDate:'2024-02-29',tokens:0}]
    }}));
    const at=frame.indexOf('棱')+1;
    process.stdout.write(frame.subarray(0,at));
    await sleep(5);
    process.stdout.write(frame.subarray(at));
    process.stdout.write('\\r\\n');
  `);
  const prior=process.env.PRISM_TEST_PRIVATE;
  process.env.PRISM_TEST_PRIVATE='mock';
  try {
    assert.deepEqual(await readActivity(mock.path),{
      days:[['2024-02-29',0],['2026-01-01',7]],
      summary:{lifetimeTokens:123,peakDailyTokens:17,currentStreakDays:0,longestStreakDays:8}
    });
    assert.deepEqual(mock.requests(),['initialize','initialized','account/usage/read']);
  } finally {
    if (prior===undefined) delete process.env.PRISM_TEST_PRIVATE;
    else process.env.PRISM_TEST_PRIVATE=prior;
  }
});

test('Activity distinguishes missing daily data from an empty series and rejects unsafe metrics',async t => {
  assert.deepEqual(await series(t,{dailyUsageBuckets:[]}),{days:[],summary:blank});
  assert.deepEqual(await series(t,{dailyUsageBuckets:null,summary:{
    lifetimeTokens:Number.MAX_SAFE_INTEGER+1,peakDailyTokens:-1,currentStreakDays:'0',longestStreakDays:true
  }}),{days:null,summary:blank});
  assert.deepEqual(await series(t,{summary:{currentStreakDays:0}}),
    {days:null,summary:{...blank,currentStreakDays:0}});
});

test('Activity never adds conflicting dates, shifts labels or invents a missing day',async t => {
  const day={startDate:'2024-02-29',tokens:1};
  for (const invalid of [day,{...day,startDate:'2026-02-29'},{...day,startDate:'2024-02-29T00:00Z'},
                        {startDate:'2026-01-01',tokens:-3},{startDate:'2026-01-01',tokens:0.5}]) {
    const data=await series(t,{summary:{lifetimeTokens:10},dailyUsageBuckets:[day,invalid]});
    assert.deepEqual(data,{days:null,summary:{...blank,lifetimeTokens:10}});
  }
});

test('Activity errors are generic on unsupported, unavailable, malformed or oversized input',async t => {
  for (const mode of ['reject',"send({id:1,error:{message:'PRISM_TEST_PRIVATE'}});",
                      'send({id:1,result:{}});process.stdin.destroy();',
                      "process.stdout.write('malformed');process.exit(1);",
                      "process.stdout.write('Z'.repeat(2200000));"]) {
    const mock=fixture(t,mode);
    await assert.rejects(readActivity(mock.path,{timeoutMs:2000}),failed);
  }
  for (const path of [null,'relative/path','/private/tmp/no-such-cli-PRISM_TEST_PRIVATE','/bad\x00path']) {
    await assert.rejects(readActivity(path),failed);
  }
});

test('Activity aborts, times out and reaps a stalled child even after a valid reply',async t => {
  const stall="process.on('SIGTERM',()=>{});setInterval(()=>{},1000);";
  const unused=fixture(t,stall);
  await assert.rejects(readActivity(unused.path,{signal:AbortSignal.abort()}),failed);
  await assert.rejects(readActivity(unused.path,{timeoutMs:NaN}),failed);
  assert.equal(existsSync(unused.marker),false);
  for (const mode of ['timeout','abort','completed']) {
    const mock=fixture(t,stall+(mode==='completed'?'send({id:1,result:{dailyUsageBuckets:[]}});':''));
    const abort=new AbortController();
    const started=performance.now();
    // Leave room for cold process startup alongside the rest of npm test.
    const task=readActivity(mock.path,{signal:abort.signal,timeoutMs:mode==='timeout'?1800:6000});
    if (mode==='abort') {
      const rejection=assert.rejects(task,failed);
      for (let i=0;i<300 && !existsSync(mock.marker);i++) await wait(10);
      abort.abort();
      await rejection;
    } else if (mode==='timeout') await assert.rejects(task,failed);
    else assert.deepEqual(await task,{days:[],summary:blank});
    assert.ok(performance.now()-started < 5000);
    const pid=Number(readFileSync(mock.marker,'utf8'));
    if(mode==='completed'){
      // A valid result is available even while this mock ignores EOF and TERM.
      assert.doesNotThrow(()=>process.kill(pid,0));
      for(let i=0;i<100;i++){
        try{process.kill(pid,0);}catch{break;}
        await wait(10);
      }
    }
    assert.throws(()=>process.kill(pid,0),{code:'ESRCH'});
  }
});

test('Studio 716 reads only Codex periods, excludes credits, personal fields, expired and foreign limits',async t=>{
  const hours={usedPercent:11.5,windowDurationMins:300,resetsAt:Math.ceil(Date.now()/1000)+600};
  const week={usedPercent:100,windowDurationMins:10080,resetsAt:null};
  const mock=fixture(t,'send({id:1,result:'+JSON.stringify({
    rateLimitsByLimitId:{codex:{primary:{...week,privateValue:'ignore'},secondary:hours,credits:'ignore'}},
    rateLimits:{limitId:'other',primary:hours}
  })+'});',true);
  assert.deepEqual(await readQuota(mock.path),{rateLimits:{limitId:'codex',primary:week,secondary:hours}});
  assert.deepEqual(mock.requests(),['initialize','initialized','account/rateLimits/read']);
  const expire=fixture(t,'send({id:1,result:{rateLimits:{primary:{usedPercent:2,windowDurationMins:300,resetsAt:1},secondary:{usedPercent:107,windowDurationMins:10080}}}});',true);
  assert.deepEqual(await readQuota(expire.path),{rateLimits:{limitId:'codex'}});
  const other=fixture(t,'send({id:1,result:{rateLimits:{limitId:"image",primary:{usedPercent:5,windowDurationMins:300}}}});',true);
  await assert.rejects(readQuota(other.path));
});
