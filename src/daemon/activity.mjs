/* Studio 716 · modified 2027-01-01 · GPL-3.0-only */
/* Mac Studio 707 · 2026-12-31 · GPL-3.0-only */
/* Codex Prism Mac Studio 704 · GPL-3.0-only · 2026-12-22
 * Account activity only, via the documented Codex app-server stdio protocol.
 * https://learn.chatgpt.com/docs/app-server#7-token-usage-chatgpt */
import {spawn} from 'node:child_process';
import {isAbsolute} from 'node:path';

const maxBytes = 2 * 1024 * 1024;
const metrics = ['lifetimeTokens','peakDailyTokens','currentStreakDays','longestStreakDays'];
const count = value => Number.isSafeInteger(value) && value >= 0 ? value : null;
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const unavailable = () => new Error('Activity unavailable');

function dailySeries(buckets) {
  if (!Array.isArray(buckets) || buckets.length > 4096) return null;
  const seen = new Map();
  for (const bucket of buckets) {
    const day = bucket?.startDate;
    const tokens = count(bucket?.tokens);
    // Keep the service's date label. Never shift it through a local time zone
    // or sum duplicate days whose intervals might overlap.
    if (typeof day !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(day) || day.startsWith('0000') ||
        tokens === null || seen.has(day)) return null;
    const date = new Date(day + 'T00:00:00Z');
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== day) return null;
    seen.set(day,tokens);
  }
  return [...seen].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0);
}

function snapshot(result) {
  if (!Object.hasOwn(result,'summary') && !Object.hasOwn(result,'dailyUsageBuckets')) return null;
  const summary = Object.fromEntries(metrics.map(key => [key,count(result.summary?.[key])]));
  return {days:dailySeries(result.dailyUsageBuckets),summary};
}

// The caller supplies the trusted CLI path. Neither paths nor request fields
// come from the renderer. Leave authentication to the CLI's own sign-in.
export function readActivity(executable,options) {
  return readReport(executable,{id:1,method:'account/usage/read'},snapshot,options);
}

// Retain only the two published Codex windows. Do not pass through the account,
// plan, credits, unrelated products, or an arbitrary server error string.
function quotaSnapshot(result) {
  const limits=result.rateLimitsByLimitId?.codex ?? result.rateLimits;
  if (!record(limits) || (limits.limitId ? limits.limitId!=='codex' :
      limits.limitName && !/^codex$/i.test(limits.limitName)))return null;
  const rateLimits={limitId:'codex'};
  for (const key of ['primary','secondary']) {
    const w=limits[key];
    if(!record(w))continue;
    const {usedPercent,windowDurationMins,resetsAt}=w;
    if(!Number.isFinite(usedPercent) || usedPercent<0 || usedPercent>100 ||
       !Number.isSafeInteger(windowDurationMins) ||
       Math.min(Math.abs(windowDurationMins-300),Math.abs(windowDurationMins-10080))>1)continue;
    if(resetsAt!=null && (!Number.isSafeInteger(resetsAt) || resetsAt>8640000000000 || resetsAt*1000<=Date.now()))continue;
    rateLimits[key]={usedPercent,windowDurationMins,resetsAt:resetsAt??null};
  }
  return {rateLimits};
}
export function readQuota(executable,options) {
  return readReport(executable,{id:1,method:'account/rateLimits/read',params:{excludeResetCreditDetails:true}},
    quotaSnapshot,options);
}

async function readReport(executable,request,parse,{signal,timeoutMs=12000}={}) {
  if (typeof executable !== 'string' || !isAbsolute(executable) || signal?.aborted ||
      !Number.isFinite(timeoutMs) || timeoutMs <= 0 || timeoutMs > 60000) throw unavailable();
  const env = {};
  for (const key of ['HOME','CODEX_HOME','TMPDIR','PATH','USER','LOGNAME','LANG','LC_ALL']) {
    if (process.env[key] !== undefined) env[key] = process.env[key];
  }
  let child;
  try {
    child = spawn(executable,['app-server','--listen','stdio://'],{
      cwd:'/',env,stdio:['pipe','pipe','ignore']
    });
  } catch { throw unavailable(); }

  return new Promise((resolve,reject) => {
    let grace, force, delivered=false;
    let expected = 0, bytes = 0, partial = '', done = false;
    const fail = () => finish(null);
    const deadline = setTimeout(fail,timeoutMs);
    function clear() {
      clearTimeout(deadline);
      signal?.removeEventListener('abort',fail);
    }
    function finish(value) {
      if (done) return;
      done = true;
      // Display a validated reply immediately. Reap the child independently
      // with the same bounded EOF/TERM/KILL cleanup, even if it stalls.
      if(value){delivered=true;resolve(value);}
      clear();
      // EOF ends a normal stdio session. Bound cleanup if the CLI stalls.
      child.stdin.end();
      child.stdout.destroy();
      if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;
      if (value) grace = setTimeout(() => child.kill('SIGTERM'),150);
      else child.kill('SIGTERM');
      force = setTimeout(() => child.kill('SIGKILL'),350);
    }
    child.on('error',fail);
    child.stdin.on('error',fail);
    child.stdout.on('error',fail);
    child.once('close',() => {
      clear();
      clearTimeout(grace);
      clearTimeout(force);
      if (!delivered) reject(unavailable());
    });
    signal?.addEventListener('abort',fail,{once:true});

    function send(message) {
      if (!done) child.stdin.write(JSON.stringify(message) + '\n');
    }
    function receive(line) {
      let reply;
      try { reply = JSON.parse(line); } catch { return; }
      // Ignore notifications, unrelated IDs and server-initiated requests.
      if (!record(reply) || reply.id !== expected || Object.hasOwn(reply,'method')) return;
      if (reply.error != null || !record(reply.result)) return fail();
      if (expected === 0) {
        expected = 1;
        send({method:'initialized',params:{}});
        send(request);
      } else finish(parse(reply.result));
    }
    child.stdout.setEncoding('utf8');
    child.stdout.on('data',chunk => {
      if (done) return;
      bytes += Buffer.byteLength(chunk);
      if (bytes > maxBytes) return fail();
      let offset = 0;
      for (let end; (end = chunk.indexOf('\n',offset)) >= 0; offset = end + 1) {
        receive(partial + chunk.slice(offset,end));
        if (done) return;
        partial = '';
      }
      partial += chunk.slice(offset);
    });
    child.stdout.once('end',() => {
      if (!done && partial) receive(partial);
      if (!done) fail();
    });
    send({id:0,method:'initialize',params:{
      clientInfo:{name:'prism_heatmap',title:'Prism Heatmap',version:'1.0.0'}
    }});
  });
}
