// Codex Prism · Mac Studio 704 · GPL-3.0-only · 2026-12-22
// These tests only use synthetic counters in an offline, temporary browser.
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {compileRuntimeBundle} from '../src/runtime/bundle-compiler.mjs';
import {normalizeConfig} from '../src/config/schema.mjs';

const {chromium}=createRequire(import.meta.url)('playwright-core');
let browser;
before(async()=>browser=await chromium.launch({headless:true,ignoreDefaultArgs:["--hide-scrollbars"],...(process.env.PRISM_BROWSER_PATH?
  {executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'})}));
after(async()=>browser?.close());

const card='#codex-prism-activity';
const ready=card+'[data-state="ready"]';
const composer='[data-composer-surface-variant]';
const host=`<!doctype html><html lang="zh-CN" data-theme="dark">
<style>
  *{box-sizing:border-box}
  body{margin:0;background:var(--cp-bg);color:var(--cp-ink);font:14px/20px system-ui}
  header{height:44px;display:flex;align-items:center;padding:0 20px;color:var(--cp-muted);font-size:13px}
  main{position:relative;isolation:isolate;height:calc(100vh - 44px);display:flex;align-items:center;
    justify-content:center;flex-direction:column;padding:12px 20px 24px}
  h1{margin:0 0 30px;line-height:1.3;font-size:clamp(21px,3vw,29px);font-weight:630}
  [data-composer-placement]{width:100%;max-width:704px;position:relative}
  [data-composer-placement] button{font:inherit;background:none;color:inherit;border:none;padding:0}
  [data-composer-surface-variant]{padding:14px;position:relative}
  [data-composer-input-layout]{min-height:58px}
  .ProseMirror{outline:none;min-height:40px;padding-inline:3px}
  .ProseMirror:empty::before{content:"和 Codex 一起工作";color:var(--cp-muted)}
  [data-composer-body],[data-composer-trailing-controls]{display:flex;align-items:center;gap:16px}
  [data-composer-body]{justify-content:space-between}
  #plus{font-size:24px;width:30px;height:30px}
  #send{border-radius:50%;width:30px;height:30px;font-size:21px}
  [data-composer-utility-rail]{padding:8px 18px;font-size:13px}
  #project{margin-left:16px}
  @media(max-height:550px){h1{margin-bottom:16px} [data-composer-input-layout]{min-height:38px}}
</style><div id="root"><div data-app-shell-frame data-app-shell-page-surface="true">
  <header data-app-shell-titlebar="true">Codex　/　新聊天</header>
  <main data-app-shell-main-surface>
    <h1>接下来做什么？</h1>
    <div data-composer-placement="home">
      <div data-role="composer"><div data-codex-composer-root>
        <div data-composer-surface-variant="default" data-composer-layout="multiline">
          <div data-composer-input-layout="multiline" data-rich-text-layout><div class="ProseMirror" contenteditable="true"></div></div>
          <div data-composer-body>
            <button id="plus" data-composer-leading-controls>＋</button>
            <div data-composer-trailing-controls>
              <button data-selected-reasoning-effort>GPT <span data-reasoning-effort>高</span> ﹀</button>
              <button id="send" type="submit" aria-label="发送">↑</button>
            </div>
          </div>
        </div>
      </div></div>
      <div data-composer-utility-rail data-composer-rail-placement="below">
        <div data-responsive-home-utility-bar><div data-composer-utility-bar-scroll-area>
          <button data-composer-navigation-target="environment"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M3 4h14v10H3zM6 17h8M10 14v3"/></svg><span data-composer-dropdown-foreground="tertiary">此计算机</span><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 4l4 4 4-4"/></svg></button>
          <button id="project" data-composer-navigation-target="project"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M2 5h6l2 2h8v10H2z"/></svg><span data-composer-dropdown-foreground="tertiary">选择项目</span><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 4l4 4 4-4"/></svg></button>
        </div></div>
      </div>
    </div>
  </main>
</div></div></html>`;

async function fixture(t,{width=960,height=860,mode='sample',placement='home',settings={}}={}){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1.5,
    offline:true,timezoneId:'Asia/Shanghai'});
  p.setDefaultTimeout(5000);
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push('Unexpected request')});
  t.after(async()=>{await p.close();assert.deepEqual(issues,[])});
  await p.setContent(host.replace('data-composer-placement="home"','data-composer-placement="'+placement+'"'));
  const cfg=normalizeConfig({language:'zh-CN',themeMode:'auto',accent:'follow',
    darkPalette:'copper-dark',lightPreset:'grove-light',mascot:{enabled:false},motionLevel:'off',
    ripple:'off',intensity:0,statsLayout:'off',...settings});
  await p.evaluate(({script,cfg,mode})=>{
    const dates=Array.from({length:182},(_,i)=>{
      const d=new Date();
      d.setHours(12,0,0,0);
      d.setDate(d.getDate()-i);
      return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    });
    const days=dates.map((date,i)=>[date, i%11===5 || i%7===4 ? 0 : 1000+((71*i+19)**2%294003)]);
    window.dates=dates;
    window.sample={days,summary:{lifetimeTokens:29132011,peakDailyTokens:318493,
      currentStreakDays:4,longestStreakDays:12}};
    window.small={days:[[dates[0],123],[dates[1],106],[dates[2],0],[dates[8],68],[dates[30],305]],
      summary:{lifetimeTokens:965,peakDailyTokens:305,currentStreakDays:2,longestStreakDays:6}};
    window.requests=[];
    window.replyMode=mode;
    window.__codexPrismHostCall=wire=>{
      const {type,id}=JSON.parse(wire);
      if(type!=='studioActivity')return;
      requests.push(id);
      if(replyMode!=='manual'){
        const data=replyMode==='error'?null:window[replyMode];
        queueMicrotask(()=>window.__codexPrismActivity(id,data));
      }
    };
    Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
    window.sync=patch=>window.__codexPrismApplyHostState(Object.assign(cfg,patch));
    window.route=to=>document.querySelector('[data-composer-placement]').dataset.composerPlacement=to;
  },{...compileRuntimeBundle(cfg),cfg,mode});
  await p.locator('#codex-prism-dock-host').waitFor({state:'attached'});
  return p;
}

const paintFrames=p=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));

// Test real hit targets and viewport bounds, not just the presence of a node.
async function layout(p){
  await p.locator(ready+' .cp-activity-title').waitFor();
  await paintFrames(p);
  const box=await p.locator(card).boundingBox();
  const {width,height}=p.viewportSize();
  assert.ok(box.width>64 && box.height>16 && box.x>=-1 && box.y>=-1 &&
    box.x+box.width<=width+1 && box.y+box.height<=height+1,JSON.stringify(box));
  for(const selector of ['h1',composer,'[data-composer-utility-rail]']){
    const b=await p.locator(selector).boundingBox();
    assert.ok(b && (box.y+box.height<=b.y+1 || box.y>=b.y+b.height-1),
      JSON.stringify({box,selector,b}));
  }
  for(const target of ['.ProseMirror','#send','#project']){
    assert.ok(await p.locator(target).evaluate(node=>{
      const r=node.getBoundingClientRect();
      return node.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }),target);
  }
  assert.ok(await p.locator(card).evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  assert.equal(await p.locator(card).count(),1);
}
async function picture(p,name){
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/'+name+'.png',timeout:15000});
}

test('New chat opens with the heatmap, its live palette and usable native controls',async t=>{
  const p=await fixture(t);
  await layout(p);
  const date=await p.evaluate(()=>dates[1]);
  const filled=p.locator(card+' .cp-day[data-date="'+date+'"]');
  await filled.waitFor();
  const paint=()=>filled.evaluate(n=>{
    const css=getComputedStyle(n);
    return [css.backgroundColor,css.backgroundImage];
  });
  const dark=await paint();
  assert.equal(await p.locator(card+' .cp-key i').evaluateAll(nodes=>
    new Set(nodes.map(n=>getComputedStyle(n).backgroundColor)).size),6);
  await picture(p,'home');
  await p.evaluate(()=>document.documentElement.dataset.theme='light');
  await p.waitForSelector('html[data-codex-prism-theme="light"]',{state:'attached'});
  await layout(p);
  assert.notDeepEqual(await paint(),dark);
  await picture(p,'home-light');
  await p.setViewportSize({width:510,height:420});
  await layout(p);
  await picture(p,'home-compact');
  assert.equal(await p.evaluate(()=>requests.length),1);
  await p.locator('.ProseMirror').fill('草稿');
  assert.equal(await p.locator('.ProseMirror').innerText(),'草稿');
});

test('Windows spanning 7, 30 and 182 days use local totals, only refresh requests data',async t=>{
  const p=await fixture(t,{mode:'small'});
  const panel=p.locator(ready);
  await panel.waitFor();
  for(const [span,total] of [[7,229],[30,297],[182,602]]){
    await panel.locator('[data-span="'+span+'"]').click();
    assert.match(await panel.innerText(),new RegExp('\\b'+total+'\\b'));
  }
  const first=await p.evaluate(()=>[...requests]);
  assert.equal(first.length,1);
  assert.ok(Number.isSafeInteger(first[0]));
  await p.evaluate(()=>{small.days[0][1]+=100});
  await panel.locator('[data-refresh]').click();
  await p.waitForFunction(()=>requests.length===2);
  await panel.waitFor();
  assert.match(await panel.innerText(),/\b702\b/);
  assert.notEqual(await p.evaluate(()=>requests[1]),first[0]);
  const expanded=await panel.boundingBox();
  await panel.locator('[data-fold]').click();
  await p.waitForFunction(([s,h])=>document.querySelector(s)?.offsetHeight<h-1,[card,expanded.height]);
  assert.ok((await panel.boundingBox()).height<expanded.height);
  await panel.locator('[data-fold]').click();
  await panel.locator('[data-span="30"]').waitFor();
  assert.equal(await p.evaluate(()=>requests.length),2);
});

test('Thread navigation, turning off the home card and disposal remove it cleanly',async t=>{
  const p=await fixture(t,{placement:'thread'});
  await paintFrames(p);
  assert.equal(await p.evaluate(()=>requests.length),0);
  assert.equal(await p.locator(card).count(),0);
  await p.evaluate(()=>route('home'));
  await layout(p);
  await p.evaluate(()=>route('thread'));
  await p.locator(card).waitFor({state:'detached'});
  const calls=await p.evaluate(()=>requests.length);
  await p.evaluate(()=>{sync({homeActivity:false});route('home')});
  await paintFrames(p);
  assert.equal(await p.locator(card).count(),0);
  assert.equal(await p.evaluate(()=>requests.length),calls);
  await p.evaluate(()=>sync({homeActivity:true}));
  await layout(p);
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await p.locator(card).count(),0);
  assert.equal(await p.evaluate(()=>typeof window.__codexPrismActivity),'undefined');
});

test('Delayed reports after leaving home cannot populate a new request, and failure allows retry',async t=>{
  const p=await fixture(t,{mode:'manual'});
  const pending=p.locator(card+'[data-state="loading"]');
  await pending.waitFor();
  await p.waitForFunction(()=>requests.length===1);
  await p.evaluate(()=>route('thread'));
  await p.locator(card).waitFor({state:'detached'});
  await p.evaluate(()=>window.__codexPrismActivity?.(requests[0],small));
  assert.equal(await p.locator(card).count(),0);
  await p.evaluate(()=>route('home'));
  await p.waitForFunction(()=>requests.length===2);
  await p.evaluate(()=>window.__codexPrismActivity(requests[0],small));
  assert.equal(await pending.count(),1);
  await p.evaluate(()=>window.__codexPrismActivity(requests[1],null));
  await p.locator(card+'[data-state="error"]').waitFor();
  assert.doesNotMatch(await p.locator(card).innerText(),/\b602\b/);
  await p.evaluate(()=>window.replyMode='sample');
  await p.locator(card+' [data-refresh]').click();
  await layout(p);
});

test('Daily details distinguish unreported and zero days and support arrow keys',async t=>{
  const p=await fixture(t,{mode:'small'});
  const panel=p.locator(ready);
  const today=panel.locator('.cp-day[aria-current="date"]');
  const detail=panel.locator('.cp-day-detail');
  await today.focus();
  assert.match(await detail.innerText(),/123 tokens/);
  await p.keyboard.press('ArrowUp');
  assert.match(await detail.innerText(),/106 tokens/);
  await p.keyboard.press('ArrowUp');
  assert.match(await detail.innerText(),/\b0 tokens/);
  await p.keyboard.press('ArrowUp');
  assert.match(await detail.innerText(),/未报告/);
  await p.keyboard.press('End');
  assert.ok(await today.evaluate(n=>n===document.activeElement));
  await p.keyboard.press('ArrowLeft');
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.date===dates[7]),true);
  const previous=p.locator(card+' .cp-day[data-date="'+await p.evaluate(()=>dates[8])+'"]');
  await previous.hover();
  assert.match(await detail.innerText(),/68 tokens/);
  assert.equal(await p.evaluate(()=>requests.length),1);
});

test('Missing buckets leave the summary available and do not fabricate a calendar',async t=>{
  const p=await fixture(t,{mode:'manual'});
  await p.waitForFunction(()=>requests.length===1);
  await p.evaluate(()=>window.__codexPrismActivity(requests[0],{days:null,summary:small.summary}));
  const panel=p.locator(card+'[data-state="empty"]');
  assert.match(await panel.innerText(),/\b965\b/);
  assert.equal(await panel.locator('.cp-day').count(),0);
  await p.evaluate(()=>window.replyMode='small');
  await panel.locator('[data-refresh]').click();
  await p.locator(ready).waitFor();
  assert.equal(await p.locator(ready+' .cp-day').count(),182);
});

test('Delayed home read keeps the editor anchored and account updates invalidate the previous grid',async t=>{
  const p=await fixture(t,{mode:'manual',settings:{mascot:{enabled:true,group:'quad'}}});
  await p.waitForFunction(()=>requests.length===1);
  const before=await p.locator(composer).boundingBox();
  await p.evaluate(()=>window.__codexPrismActivity(requests[0],small));
  await layout(p);
  const after=await p.locator(composer).boundingBox();
  assert.ok(Math.abs(before.y-after.y)<=1,JSON.stringify({before,after}));
  await picture(p,'home-pets');
  await p.evaluate(()=>dispatchEvent(new MessageEvent('message',{origin:location.origin,source:window,
    data:{type:'mcp-notification',method:'account/updated'}})));
  await p.waitForFunction(()=>requests.length===2);
  assert.equal(await p.locator(card+' .cp-day').count(),0);
  await p.evaluate(()=>window.__codexPrismActivity(requests[1],sample));
  await layout(p);
  await p.setViewportSize({width:358,height:490});
  await layout(p);
});

// Studio 706 · 2026-12-30 · GPL-3.0-only
test('A tall attachment tray yields the calendar space and removal restores it without refetch',async t=>{
  const p=await fixture(t,{height:610});
  await layout(p);
  await p.locator(composer).evaluate(n=>{
    const tray=document.createElement('div');tray.id='tray';tray.style.height='340px';
    n.parentElement.prepend(tray);
  });
  await paintFrames(p);await paintFrames(p);
  assert.equal(await p.locator(card).isVisible(),false);
  await p.locator('#send').click({trial:true});
  await p.locator('#tray').evaluate(n=>n.remove());
  await layout(p);
  assert.equal(await p.evaluate(()=>requests.length),1);
});

test('Dark theme Markdown inherits bubble ink without changing explicit links or classic text',async t=>{
  const p=await fixture(t,{placement:'thread'});
  await p.evaluate(()=>{
    document.querySelector('h1').outerHTML='<div data-user-message-bubble><p style="color:var(--color-text-user-message,rgb(8,12,30))">正文<a style="color:rgb(45,145,250)">链接</a></p></div>';
  });
  const ink=s=>p.locator(s).evaluate(n=>getComputedStyle(n).color);
  for(const bubbleStyle of ['prism','aura','classic']){
    await p.evaluate(bubbleStyle=>sync({bubbleStyle}),bubbleStyle);
    await paintFrames(p);
    assert.equal(await ink('p'),bubbleStyle==='classic'?'rgb(8, 12, 30)':await ink('[data-user-message-bubble]'));
    assert.equal(await ink('p a'),'rgb(45, 145, 250)');
  }
});

test('Queued instructions and the last prompt clear pets without shifting the composer',async t=>{
  const p=await fixture(t,{placement:'thread',settings:{mascot:{enabled:true,group:'quad'}}});
  const pets=p.locator('#codex-prism-mascot-host');
  await pets.waitFor();await paintFrames(p);
  const old=await p.locator(composer).boundingBox();
  await p.evaluate(()=>{
    const rail=document.createElement('div');rail.dataset.composerRail='';rail.id='queued';
    rail.style.cssText='position:absolute;bottom:100%;right:0;height:38px;width:300px';
    document.querySelector('[data-codex-composer-root]').prepend(rail);
  });
  const check=async()=>{
    await paintFrames(p);await paintFrames(p);
    const r=await p.locator('#queued').boundingBox(), s=await pets.boundingBox();
    assert.ok(s && s.y+s.height<=r.y+1,JSON.stringify({s,r}));
    assert.deepEqual(await p.locator(composer).boundingBox(),old);
  };
  await check();
  await p.locator('#queued').evaluate(n=>n.style.height='76px');
  await check();
  await p.locator('#queued').evaluate(n=>{
    const turn=document.createElement('article');turn.dataset.turnTranscript='';
    turn.style.cssText='position:absolute;inset:0;pointer-events:none';
    document.querySelector('main').prepend(turn);
    const y=n.getBoundingClientRect().y-turn.getBoundingClientRect().y;
    delete n.dataset.composerRail;n.dataset.userMessageBubble='';n.style.bottom='auto';n.style.top=y+'px';
    turn.append(n);
  });
  await check();
  await p.locator('#queued').evaluate(n=>n.remove());
  await paintFrames(p);await paintFrames(p);
  assert.ok(Math.abs((await pets.boundingBox()).y+75-old.y)<2);
});

test('Lightweight switches reuse the same pet canvases across mounted threads',async t=>{
  const p=await fixture(t,{placement:'thread',settings:{performanceMode:true,mascot:{enabled:true,group:'quad'}}});
  const stage='#codex-prism-mascot-host';
  await p.locator(stage+' canvas').first().waitFor({state:'attached'});
  await p.evaluate(()=>{
    const first=document.querySelector('[data-composer-placement]');
    first.dataset.appShellActivePage='true';
    window.initialCanvas=document.querySelector('#codex-prism-mascot-host canvas');
    const second=first.cloneNode(true);
    second.querySelector('#codex-prism-mascot-host').remove();
    second.dataset.appShellActivePage='false';second.hidden=true;
    first.after(second);
  });
  for(let i=0;i<6;i++){
    await p.evaluate(()=>{
      for(const n of document.querySelectorAll('[data-composer-placement]')){
        n.hidden=!n.hidden;n.dataset.appShellActivePage=String(!n.hidden);
      }
    });
    await paintFrames(p);
    assert.equal(await p.locator(stage).count(),1);
    assert.ok(await p.evaluate(()=>initialCanvas.isConnected &&
      initialCanvas.closest('[data-composer-placement]').dataset.appShellActivePage==='true'));
  }
});

test('706 visible cached threads keep bottom and history offsets through sidebar scroll',async t=>{
 const p=await fixture(t,{placement:'thread',settings:{performanceMode:true,motionLevel:'smooth',taskIsland:true,longChat:true,mascot:{enabled:true}}});
 await p.waitForSelector('#codex-prism-mascot-host canvas',{state:'attached'});
 await p.evaluate(()=>{
  const nav=document.createElement('nav');
  nav.dataset.appActionSidebarScroll='';
  nav.style.cssText='position:absolute;height:120px;overflow:auto';
  nav.innerHTML='<div style="height:20000px;width:40px"></div>';
  document.querySelector('#root').prepend(nav);
  const main=document.querySelector('main');
  const first=document.querySelector('[data-composer-placement]');
  window.pet=document.querySelector('#codex-prism-mascot-host canvas');
  for(let i=0;i<2;i++){
   const page=document.createElement('div');page.dataset.appShellActivePage=String(!i);
   page.style.cssText='position:absolute;top:10px;width:720px;left:'+(i?'-2000px':'0');
   const timeline=document.createElement('div');timeline.dataset.appActionTimelineScroll='';
   timeline.style.cssText='height:420px;overflow:auto';
   timeline.innerHTML='<div data-turn-transcript style="height:100px">test</div>'.repeat(80);
   page.append(timeline);
   const el=i?first.cloneNode(true):first;
   if(i){el.querySelector('#codex-prism-mascot-host')?.remove();el.querySelector('#send').dataset.stopResponse='';}
   page.append(el);main.append(page);
   timeline.scrollTop=i?1070:timeline.scrollHeight;
  }
 });
 await paintFrames(p);
 for(let i=0;i<6;i++){
  await p.evaluate(()=>{
   for(const n of document.querySelectorAll('[data-app-shell-active-page]')){
    const on=n.dataset.appShellActivePage==='false';n.dataset.appShellActivePage=String(on);n.style.left=on?'0':'-2000px';
   }
   const nav=document.querySelector('nav');
   nav.scrollTop+=20;
   window.spin=setInterval(()=>{nav.scrollTop+=20},12);
  });
  await p.waitForTimeout(100);
  const result=await p.evaluate(()=>{
    clearInterval(spin);
    const rail=document.querySelector('[data-app-shell-active-page=true] [data-app-action-timeline-scroll]');
    return [!!pet.closest('[data-app-shell-active-page=true]'),document.querySelector('#codex-prism-task-island')?.dataset.phase||'idle',rail.scrollTop,rail.scrollHeight-rail.clientHeight];
  });
  assert.ok(result[3]>1070);
  assert.deepEqual(result.slice(0,3),[true,i%2?'idle':'working',i%2?result[3]:1070]);
 }
});

// Studio 707 · 2026-12-31 · GPL-3.0-only
test('Smooth cached switches keep the horizon, actors and folded code in place',async t=>{
  const p=await fixture(t,{placement:'thread',settings:{performanceMode:false,motionLevel:'smooth',
    ambientGlow:true,darkPalette:'warm',intensity:81,longChat:true,codeFolding:true,mascot:{enabled:true,group:'quad'}}});
  await p.waitForSelector('#codex-prism-mascot-host canvas',{state:'attached'});
  await p.evaluate(()=>{
    const first=document.querySelector('main');
    first.dataset.appShellActivePage='true';
    const second=document.createElement('main');
    second.dataset.appShellMainSurface='';
    second.dataset.appShellActivePage='false';
    second.style.display='none';
    const holder=document.createElement('div');
    holder.innerHTML=first.querySelector('[data-composer-placement]').outerHTML;
    holder.querySelector('#codex-prism-mascot-host')?.remove();
    holder.querySelectorAll('canvas').forEach(n=>n.remove());
    holder.querySelector('#send').dataset.stopResponse='';
    second.append(holder.firstChild);first.after(second);
    for(const page of [first,second]){
      const timeline=document.createElement('div');
      timeline.dataset.appActionTimelineScroll='';
      timeline.style.cssText='height:400px;overflow:auto;width:680px';
      const code='let sample = "sample";\n'.repeat(110);
      timeline.innerHTML=('<article data-turn-transcript><div data-code-block><pre>'+code+'</pre></div></article>').repeat(120);
      page.prepend(timeline);
    }
  });
  await p.waitForFunction(()=>document.querySelectorAll('.cp-code-fold').length===240);
  await paintFrames(p);
  const result=await p.evaluate(async()=>{
    const pages=[...document.querySelectorAll('main')];
    const horizon=document.querySelector('.cp-horizon'),actor=document.querySelector('#codex-prism-mascot-host canvas');
    const code=pages[0].querySelector('pre'),desc=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
    let reads=0,rebuilds=0,remounts=0;
    for(const pre of document.querySelectorAll('pre'))Object.defineProperty(pre,'textContent',{configurable:true,
      get(){reads++;return desc.get.call(this);}});
    const times=[],tasks=[];
    const tick=()=>new Promise(done=>requestAnimationFrame(done));
    for(let i=0;i<12;i++){
      await tick();
      const start=performance.now(),target=pages[1-i%2];
      for(const page of pages){
        page.style.display=page===target?'':'none';
        page.dataset.appShellActivePage=String(page===target);
      }
      await new Promise((resolve,reject)=>{
        const watch=new MutationObserver(()=>{
          if(!target.querySelector('.cp-horizon') || !target.querySelector('#codex-prism-mascot-host canvas'))return;
          watch.disconnect();clearTimeout(timer);resolve();
        });
        const timer=setTimeout(()=>{watch.disconnect();reject(Error('switch timeout'));},3000);
        watch.observe(target,{childList:true,subtree:true});
      });
      times.push(Math.round(performance.now()-start));
      if(!horizon || target.querySelector('.cp-horizon')!==horizon)rebuilds++;
      if(!actor || target.querySelector('#codex-prism-mascot-host canvas')!==actor)remounts++;
      tasks.push(target.querySelector('#codex-prism-mascot-host')?.dataset.task);
    }
    await tick();
    const during=reads;
    code.append('more\n');
    await tick();await tick();
    return {reads:during,edits:reads-during,times,rebuilds,remounts,tasks};
  });
  t.diagnostic(JSON.stringify(result));
  assert.equal(result.rebuilds,0);
  assert.equal(result.remounts,0);
  assert.equal(result.reads,0);
  assert.equal(result.edits,1);
  assert.equal(new Set(result.tasks).size,2);
  assert.equal(await p.locator('.cp-atmosphere').count(),1);
});

test('Activity reuses a same-day grid, patches changed dates and expires stale reports',async t=>{
  const p=await fixture(t,{mode:'manual'});
  await p.waitForFunction(()=>requests.length===1);
  const send=data=>p.evaluate(name=>{
    const start=performance.now();
    window.__codexPrismActivity(requests.at(-1),window[name]);
    return performance.now()-start;
  },data);
  const elapsed=await send('sample');
  const start=await p.locator(composer).boundingBox();
  await p.evaluate(()=>{
    window.today=document.querySelector('.cp-day[aria-current]');
    window.dayLabel=today.getAttribute('aria-label');
    window.now=Date.now();
    Date.now=()=>window.now;
  });
  const visit=async ms=>{
    await p.evaluate(()=>route('thread'));
    await p.locator(card).waitFor({state:'detached'});
    return p.evaluate(ms=>new Promise(resolve=>{
      window.now+=ms;
      const begin=performance.now();
      const obs=new MutationObserver(()=>{
        const state=document.querySelector('#codex-prism-activity')?.dataset.state;
        if(!state)return;
        obs.disconnect();resolve([state,Math.round(performance.now()-begin),today.isConnected]);
      });
      obs.observe(document.querySelector('main'),{childList:true,subtree:true});
      route('home');
    }),ms);
  };
  const fresh=await visit(1000);
  assert.equal(fresh[0],'ready');assert.ok(fresh[2]);
  assert.equal(await p.evaluate(()=>requests.length),1);
  const cached=await visit(122000);
  t.diagnostic(JSON.stringify({dataToGridMs:elapsed,returnMs:fresh[1],refreshPreviewMs:cached[1]}));
  assert.equal(cached[0],'refreshing');assert.ok(cached[2]);
  await p.waitForFunction(()=>requests.length===2);
  assert.equal(await p.locator(card+' [data-refresh]').isDisabled(),true);
  await p.evaluate(()=>{today.focus();sample.days[0][1]=123456;});
  await send('sample');
  assert.ok(await p.evaluate(()=>today===document.activeElement && today.getAttribute('aria-label')!==dayLabel));
  assert.match(await p.locator(card+' .cp-day-detail').innerText(),/123,456/);
  assert.deepEqual(await p.locator(composer).boundingBox(),start);
  await p.locator(card+' [data-refresh]').click();
  await p.waitForFunction(()=>requests.length===3);
  await send('missing');
  await p.locator(card+'[data-state="stale"]').waitFor();
  assert.ok(await p.evaluate(()=>today.isConnected));
  assert.match(await p.locator(card+' .cp-activity-title').innerText(),/刷新失败/);
  const expired=await visit(901000);
  assert.equal(expired[0],'loading');assert.equal(expired[2],false);
  assert.equal(await p.locator(card+' .cp-day').count(),0);
  await p.waitForFunction(()=>requests.length===4);
  await send('small');
  await p.locator(ready).waitFor();
  assert.equal(await p.evaluate(()=>today.isConnected),false);
});

test('Activity never carries a prior calendar day or disabled snapshot into a new home',async t=>{
  const p=await fixture(t);
  await p.locator(ready).waitFor();
  await p.evaluate(()=>{window.replyMode='manual';route('thread');});
  await p.locator(card).waitFor({state:'detached'});
  await p.evaluate(()=>{
    const RealDate=Date;
    window.Date=class extends RealDate {
      constructor(...args){super(...(args.length?args:[RealDate.now()+86400000]));}
    };
    route('home');
  });
  await p.waitForFunction(()=>requests.length===2);
  assert.equal(await p.locator(card+' .cp-day').count(),0);
  await p.evaluate(()=>window.__codexPrismActivity(requests.at(-1),sample));
  await p.locator(ready).waitFor();
  await p.evaluate(()=>{sync({homeActivity:false});sync({homeActivity:true});});
  await p.waitForFunction(()=>requests.length===3);
  assert.equal(await p.locator(card+' .cp-day').count(),0);
});

// Studio 708 · 2026-12-31 · GPL-3.0-only
test('Dashboard switches only the metric cards, paginates days and preserves the 182-day grid',async t=>{
  const p=await fixture(t,{mode:'small'});
  await layout(p);
  const panel=p.locator(ready);
  const tab=k=>panel.locator('[data-view-key="'+k+'"]');
  const values=()=>panel.locator('.cp-totals strong').allTextContents();
  const editor=await p.locator(composer).boundingBox();
  await p.evaluate(()=>window.originalGrid=[...document.querySelectorAll('.cp-day')]);
  assert.deepEqual(await values(),['602','123','305','4','120','5']);
  await tab('daily').click();
  assert.deepEqual(await values(),['123','106','0','—','—','—']);
  const prev=panel.locator('.cp-home-paging button').first();
  const next=panel.locator('.cp-home-paging button').last();
  assert.ok(await next.isDisabled());
  await prev.click();
  assert.deepEqual(await values(),['—','—','68','—','—','—']);
  await next.click();
  await tab('account').click();
  assert.deepEqual(await values(),['965','305','2','6']);
  await picture(p,'home-account');
  await tab('overview').click();
  assert.deepEqual(await p.locator(composer).boundingBox(),editor);
  assert.ok(await p.evaluate(()=>originalGrid.length===182 && originalGrid.every(n=>n.isConnected)));
  await panel.locator('[data-span="7"]').click();
  await tab('daily').click();
  await prev.click();
  assert.deepEqual(await values(),['—']);
  assert.ok(await prev.isDisabled());
  await panel.locator('[data-span="30"]').click();
  assert.ok(await next.isDisabled());
  await picture(p,'home-daily');
  assert.equal(await p.evaluate(()=>requests.length),1);
});

test('Home device and project buttons stay above the editor, clear of pets and clickable at different zooms',async t=>{
  const p=await fixture(t,{settings:{mascot:{enabled:true,group:'quad'},darkPalette:'warm'}});
  await layout(p);
  await p.evaluate(()=>{
    window.hits=[];
    document.querySelectorAll('[data-composer-navigation-target]').forEach(b=>b.onclick=()=>hits.push(b.dataset.composerNavigationTarget));
  });
  const rail=p.locator('[data-composer-utility-rail]');
  const device=p.locator('[data-composer-navigation-target="environment"]');
  const project=p.locator('#project');
  const verify=async()=>{
    await paintFrames(p);await paintFrames(p);
    const [a,b,d,e]=await Promise.all([device.boundingBox(),project.boundingBox(),rail.boundingBox(),p.locator(composer).boundingBox()]);
    assert.ok(a.width>25 && b.width>25 && a.x+a.width<=b.x+1 && b.x+b.width<=d.x+d.width+1,JSON.stringify({a,b,d}));
    assert.ok(Math.max(a.y+a.height,b.y+b.height)<=e.y && Math.abs(d.width-e.width)<=1,JSON.stringify({a,b,d,e}));
    assert.equal(await rail.evaluate(n=>getComputedStyle(n).backgroundImage),'none');
    assert.equal(await project.evaluate(n=>getComputedStyle(n).borderRadius),'99px');
    if(p.viewportSize().width===960){
      const stage=await p.locator('#codex-prism-mascot-host').boundingBox();
      assert.ok(Math.abs(stage.y+stage.height-e.y-9)<=2,JSON.stringify({stage,e}));
    }
    await device.click({timeout:1500});await project.click({timeout:1500});
    assert.deepEqual(await p.evaluate(()=>hits.slice(-2)),['environment','project']);
    assert.equal(await p.locator('#codex-prism-mascot-host').count(),1);
  };
  await verify();
  await picture(p,'home-warm');
  await p.locator('#project span').evaluate(n=>n.textContent='Long project 开发项目 '.repeat(8));
  for(const [width,height,zoom] of [[480,820,1],[375,770,1.15],[680,820,.85],[960,860,1]]){
    await p.setViewportSize({width,height});
    await p.evaluate(z=>document.documentElement.style.zoom=z,zoom);
    await verify();
  }
  await p.evaluate(()=>sync({homeActivity:false}));
  await verify();
  assert.equal(await p.locator(card).count(),0);
  await p.evaluate(()=>document.querySelector('[data-codex-composer-root]').append(document.querySelector('[data-composer-utility-rail]')));
  await verify();
  await p.evaluate(()=>route('thread'));await paintFrames(p);
  assert.equal(await p.locator('[data-cp-home-placement]').count(),0);
});

// Studio 709 · GPL-3.0-only · 2026-12-31
test('Wrapped location without a navigation marker stays pill-shaped and pets ignore full-width rail shells',async t=>{
  const p=await fixture(t,{settings:{mascot:{enabled:true,group:'quad'},darkPalette:'warm',motionLevel:'smooth',intensity:81}});
  await layout(p);
  await p.evaluate(()=>{
    const strip=document.querySelector('[data-composer-utility-rail]');
    const shell=document.createElement('div');
    shell.dataset.composerRail='';
    shell.dataset.composerRailPlacement='responsive';
    strip.closest('[data-composer-placement]').prepend(shell);shell.append(strip);
    strip.dataset.composerRailItem='utility';
    strip.dataset.composerRailPlacement='responsive';
    const viewport=strip.querySelector('[data-composer-utility-bar-scroll-area]');
    viewport.style.cssText='width:100%!important;max-width:none!important';
    const device=viewport.querySelector('button');
    device.id='machine';
    device.removeAttribute('data-composer-navigation-target');
    const wrap=document.createElement('span');device.before(wrap);wrap.append(device);
    device.setAttribute('aria-haspopup','menu');
    device.querySelector('svg:last-child')?.remove();
    document.querySelector('#project').dataset.composerNavigationTarget='workspace-project';
    device.onclick=()=>device.setAttribute('aria-expanded','true');
  });
  const device=p.locator('#machine'),project=p.locator('#project');
  const paint=btn=>btn.evaluate(n=>{
    const css=getComputedStyle(n);
    return [css.backgroundColor,css.borderTopLeftRadius,css.borderBottomRightRadius,css.borderTopWidth];
  });
  const check=async()=>{
    await paintFrames(p);await paintFrames(p);
    const stage=await p.locator('#codex-prism-mascot-host').boundingBox();
    const input=await p.locator(composer).boundingBox();
    const heat=await p.locator(card).boundingBox();
    assert.ok(Math.abs(stage.y+stage.height-input.y-9)<2,JSON.stringify({stage,input}));
    assert.ok(heat.y+heat.height<input.y-42);
    for(const btn of [device,project]){
      assert.ok(await btn.evaluate(n=>{
        const r=n.getBoundingClientRect();
        return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      }));
    }
  };
  await check();
  const idle=await paint(device);
  assert.deepEqual(idle,await paint(project));
  assert.notEqual(idle[0],'rgba(0, 0, 0, 0)');
  assert.deepEqual(idle.slice(1),['99px','99px','1px']);
  await picture(p,'location');
  const initial=await device.boundingBox();
  await device.hover();await p.waitForTimeout(320);
  const over=await paint(device);
  assert.notEqual(over[0],idle[0]);assert.deepEqual(over.slice(1),idle.slice(1));
  await picture(p,'location-hover');
  await device.click();await p.mouse.move(5,5);await check();
  assert.deepEqual(await device.boundingBox(),initial);
  await device.evaluate(n=>{n.parentElement.dataset.composerNavigationTarget='run-location';n.removeAttribute('aria-haspopup');n.removeAttribute('aria-expanded');});
  await project.hover();
  await project.evaluate(n=>{
    const tip=document.createElement('span');tip.role='tooltip';tip.textContent='选择一个项目来运行聊天';
    tip.style.cssText='position:absolute;top:-32px;left:90px';n.after(tip);
  });
  await check();
  assert.deepEqual((await paint(device)).slice(1),idle.slice(1));
  await p.evaluate(()=>document.querySelector('[role=tooltip]').remove());
  await p.setViewportSize({width:450,height:870});await paintFrames(p);await paintFrames(p);
  const stage=await p.locator('#codex-prism-mascot-host').boundingBox();
  const heat=await p.locator(card).boundingBox();
  assert.ok(heat.y+heat.height<=stage.y+38,JSON.stringify({heat,stage}));
  await p.setViewportSize({width:960,height:860});await check();
  await p.evaluate(()=>document.documentElement.dataset.theme='light');
  await p.mouse.move(5,5);await p.waitForTimeout(320);
  assert.deepEqual(await paint(device),await paint(project));
  // Clients without a location menu may replace the button with a label.
  await device.evaluate(btn=>{
    const label=document.createElement('span');
    label.className='ComposerUtilityBarStaticLabel-local';
    label.textContent=btn.textContent;
    btn.parentElement.replaceWith(label);
  });
  {
    await paintFrames(p);await paintFrames(p);
    const label=p.locator('.ComposerUtilityBarStaticLabel-local');
    assert.deepEqual(await paint(label),await paint(project));
    const stage=await p.locator('#codex-prism-mascot-host').boundingBox();
    assert.ok(Math.abs(stage.y+stage.height-(await p.locator(composer).boundingBox()).y-9)<2);
  }
});

// Mac Studio 710 · 2027-01-01 · GPL-3.0-only
test('Tall greeting and extra rail gap leave the full editor visible while only activity scrolls',async t=>{
  const p=await fixture(t,{width:982,height:805,settings:{mascot:{enabled:true,group:'quad'},darkPalette:'warm',motionLevel:'smooth',intensity:81}});
  await layout(p);
  // The desktop home has an icon, a tall heading and a second gap
  // underneath the panel. The 709 fixture had only a centered title.
  await p.addStyleTag({content:`
    header{height:32px}
    main{height:calc(100vh - 32px);overflow:auto;justify-content:flex-start;padding-top:27px}
    h1{margin:0 0 44px;line-height:38px;font-size:28px;flex:none;text-align:center}
    h1::before{display:block;content:'›_';font:600 25px/44px monospace;width:48px;
      height:48px;margin:0 auto 26px;color:var(--cp-muted);border:3px solid;border-radius:18px}
    [data-composer-placement]{margin-top:42px;max-width:736px;flex:none}
  `});
  await p.locator('h1').evaluate(n=>n.lastChild.nodeValue='我们要构建什么？');
  await paintFrames(p);await paintFrames(p);
  const bounds=()=>p.evaluate(()=>['h1','#codex-prism-activity','.cp-home-head','.cp-home-tools','.cp-home-foot',
    '[data-composer-placement]','#project','#codex-prism-mascot-host','.ProseMirror','#send'].map(s=>{
      const {x,y,width,height}=document.querySelector(s).getBoundingClientRect();
      return [x,y,width,height];
    }));
  const panel=p.locator(card), body=panel.locator('.cp-home-body');
  const before=await bounds();
  assert.ok(before.at(-1)[1]+before.at(-1)[3]<=805-16,JSON.stringify(before));
  await layout(p);
  assert.ok(await body.evaluate(n=>n.scrollHeight>n.clientHeight && getComputedStyle(n).overscrollBehaviorY==='contain'));
  await picture(p,'scroll-start');
  await body.hover();await p.mouse.wheel(0,640);
  await p.waitForFunction(()=>document.querySelector('.cp-home-body').scrollTop>0);
  await p.mouse.wheel(0,600);await paintFrames(p);
  assert.deepEqual(await bounds(),before);
  assert.deepEqual(await p.evaluate(()=>[scrollY,document.querySelector('main').scrollTop]),[0,0]);
  await picture(p,'scroll-end');
  for(const action of ['[data-view-key=daily]','[data-view-key=account]','[data-span="7"]','[data-span="30"]','[data-span="182"]']){
    await panel.locator(action).click();
    assert.deepEqual(await bounds(),before,action);
    assert.equal(await body.evaluate(n=>n.scrollTop),0);
  }
  await panel.locator('[data-view-key=overview]').click();
  await panel.locator('.cp-day[aria-current]').focus();
  for(const key of ['Home','End','ArrowUp','ArrowLeft']){
    await p.keyboard.press(key);
    assert.ok(await body.evaluate(n=>{
      const tile=document.activeElement.getBoundingClientRect(), viewport=n.getBoundingClientRect();
      return tile.top>=viewport.top-1 && tile.bottom<=viewport.bottom+1;
    }));
  }
  assert.deepEqual(await bounds(),before);
  assert.equal(await p.evaluate(()=>requests.length),1);
  await p.locator('#send').click({trial:true});
  await p.locator('.ProseMirror').fill('中文草稿');
  assert.equal(await p.locator('.ProseMirror').innerText(),'中文草稿');
  // The previous card height would leave the entire editor below 640px.
  await p.setViewportSize({width:982,height:640});
  await paintFrames(p);await paintFrames(p);
  await layout(p);
  await p.setViewportSize({width:982,height:805});
  await paintFrames(p);await paintFrames(p);
  await layout(p);
  assert.equal(await p.evaluate(()=>requests.length),1);
  assert.equal(await p.locator('.ProseMirror').innerText(),'中文草稿');
});
test('Compact activity keeps every metric reachable under zoom, editor growth and a clipped pane',async t=>{
  const p=await fixture(t,{width:800,height:710});
  await p.addStyleTag({content:'main{height:480px;overflow:hidden} [data-composer-placement]{flex:none}'});
  const panel=p.locator(card);
  for(const [width,zoom,extra] of [[800,1,0],[460,1,20],[430,1.1,10],[800,1,0]]){
    await p.setViewportSize({width,height:710});
    await p.evaluate(([z,h])=>{
      document.documentElement.style.zoom=z;
      document.querySelector('.ProseMirror').style.minHeight=(40+h)+'px';
    },[zoom,extra]);
    await paintFrames(p);await paintFrames(p);
    await layout(p);
    const details=await p.evaluate(()=>{
      const port=document.querySelector('#codex-prism-activity div[tabindex="0"]');
      const pane=document.querySelector('main');
      const editor=document.querySelector('[data-composer-surface-variant]');
      const bottom=n=>n.getBoundingClientRect().bottom;
      return [port.clientHeight,port.scrollHeight,bottom(editor),bottom(pane),pane.scrollTop];
    });
    assert.ok(details[0]>55 && details[1]>details[0] && details[2]<=details[3] && !details[4],JSON.stringify(details));
    assert.equal(await panel.locator('.cp-totals>div').count(),6);
    await panel.locator('.cp-day[aria-current]').focus();
    await p.keyboard.press('End');
    assert.equal(await p.locator('#root main').evaluate(n=>n.scrollTop),0);
    await p.locator('#send').click({trial:true});
    if(width===460)await picture(p,'short-scroll');
  }
  assert.equal(await p.evaluate(()=>requests.length),1);
});
