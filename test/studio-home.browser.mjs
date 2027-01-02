/* Studio 732 · modified 2027-01-03 · GPL-3.0-only */
/* Studio 725 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 724 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 723 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 722 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 721 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 720 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 719 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 718 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 717 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 716 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 714 · modified 2027-01-01 · GPL-3.0-only */
// Codex Prism · Mac Studio 704 · GPL-3.0-only · 2026-12-22
// These tests only use synthetic counters in an offline, temporary browser.
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {compileRuntimeBundle} from '../src/runtime/bundle-compiler.mjs';
import {borealisBundle} from '../src/runtime/borealis-assets.mjs';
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

async function fixture(t,{width=960,height=860,mode='sample',placement='home',settings={},live=false,markup=host}={}){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1.5,
    offline:true,timezoneId:'Asia/Shanghai'});
  p.setDefaultTimeout(5000);
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push('Unexpected request')});
  t.after(async()=>{await p.close();assert.deepEqual(issues,[])});
  await p.setContent(markup.replace('data-composer-placement="home"','data-composer-placement="'+placement+'"'));
  const cfg=normalizeConfig({language:'zh-CN',themeMode:'auto',accent:'follow',
    darkPalette:'copper-dark',lightPreset:'grove-light',mascot:{enabled:false},motionLevel:'off',
    ripple:'off',intensity:0,statsLayout:'off',...settings});
  if(live)await p.exposeFunction('readScene',()=>borealisBundle());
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
      if(type==='borealisStage' && window.readScene){
        window.readScene().then(s=>Function(s)());
        return;
      }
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

async function ceramicLayout(p){
  await p.locator('.cp-clay-title').waitFor();
  await paintFrames(p);
  assert.equal(await p.locator(card+',#codex-prism-mascot-host,.cp-atmosphere,#codex-prism-wallpaper-layer').count(),0);
  assert.equal(await p.evaluate(()=>requests.length),0);
  assert.equal(await p.locator('h1').isVisible(),false);
  const headline=await p.locator('.cp-clay-title').boundingBox();
  const input=await p.locator('[data-composer-placement]').boundingBox();
  assert.ok(headline.y+headline.height<input.y && input.y+input.height<=p.viewportSize().height);
  for(const target of ['.ProseMirror','#send','#project']){
    assert.ok(await p.locator(target).evaluate(node=>{
      const r=node.getBoundingClientRect();
      return node.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }),target);
  }
}
test('Borealis clock, orb and original editor fit together and yield to Dot, small windows and motion preferences',async t=>{
  const p=await fixture(t,{settings:{motionLevel:'smooth',themeFamily:'borealis',borealisMode:'light',borealisPalette:'terracotta'}});
  await ceramicLayout(p);
  const clock=p.locator('.cp-clay-clock');
  await clock.waitFor();
  const top=await p.locator('.cp-clay-title').boundingBox();
  const header=await clock.boundingBox();
  assert.ok(header.y+header.height<top.y);
  assert.equal(await p.locator('.cp-clay-orb').evaluate(el=>el.getAnimations().length),1);
  const state=()=>p.locator('.cp-clay-orb').evaluate(el=>getComputedStyle(el).animationPlayState);
  await p.evaluate(()=>{Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>false});window.dispatchEvent(new Event('blur'))});
  assert.equal(await state(),'paused');
  await p.evaluate(()=>{delete document.hasFocus;window.dispatchEvent(new Event('focus'))});
  await paintFrames(p);
  assert.equal(await state(),'running');
  const shape=()=>clock.evaluate(n=>n.style.getPropertyValue('--shape'));
  const before=await shape();
  await clock.click();await p.waitForTimeout(800);
  assert.notEqual(await shape(),before);
  await clock.press('Space');
  await clock.locator('i').waitFor();
  await clock.press('Space');
  await clock.locator('strong').waitFor();
  await clock.evaluate(el=>el.blur());
  await p.mouse.move(1,1);
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/light.png'});
  await clock.dblclick();
  await clock.locator('i').waitFor();
  await p.evaluate(()=>sync({borealisMode:'dark'}));
  await p.mouse.move(1,1);await p.waitForTimeout(500);
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/dark.png'});
  await p.emulateMedia({reducedMotion:'reduce'});
  await paintFrames(p);
  assert.equal(await p.locator('.cp-clay-orb').evaluate(el=>el.getAnimations().length),0);
  await p.setViewportSize({width:490,height:570});await ceramicLayout(p);
  await clock.waitFor();
  await p.setViewportSize({width:960,height:860});await clock.waitFor();
  await p.evaluate(()=>sync({homeActivity:false}));
  await clock.waitFor();
  assert.equal(await p.locator(card).count(),0);
  await p.evaluate(()=>document.querySelector('main').classList.add('messaging-embedded'));
  await clock.waitFor({state:'detached'});
  await p.evaluate(()=>document.querySelector('main').classList.remove('messaging-embedded'));
  await clock.waitFor();
  await p.evaluate(()=>sync({borealisStage:false}));
  await clock.waitFor({state:'detached'});
  await p.evaluate(()=>sync({borealisStage:true}));
  await clock.waitFor();
  await p.evaluate(()=>route('thread'));
  await clock.waitFor({state:'detached'});
});

test('Borealis stays within a static split pane, gives way to native buttons and cleans up on theme change',async t=>{
  const p=await fixture(t,{width:1240,height:920,settings:{themeFamily:'borealis',borealisPalette:'mint',motionLevel:'smooth',
    intensity:44,ripple:'home',mascot:{enabled:true,group:'quad'}}});
  const main=p.locator('main[data-app-shell-main-surface]');
  await p.evaluate(()=>{
    sync({borealisStage:false});
    const pane=document.querySelector('main');
    Object.assign(pane.style,{marginLeft:'310px',position:'static'});
    sync({borealisStage:true});
  });
  await ceramicLayout(p);
  const clock=p.locator('.cp-clay-clock');
  await clock.waitFor();
  const r=await clock.boundingBox();
  assert.ok(r.x>310 && r.y>=44,JSON.stringify(r));
  await p.evaluate(()=>sync({performanceMode:true}));
  await paintFrames(p);
  assert.equal(await p.locator('.cp-clay-orb').evaluate(el=>el.getAnimations().length),0);
  await p.evaluate(()=>sync({performanceMode:false}));
  await p.waitForTimeout(410);
  await picture(p,'mint');
  await p.evaluate(r=>{
    const native=document.createElement('button');
    native.textContent='Menu';native.id='menu';
    Object.assign(native.style,{position:'fixed',top:(r.y+15)+'px',left:(r.x+15)+'px'});
    document.querySelector('main').append(native);
    sync({borealisStage:true});
  },r);
  await clock.waitFor({state:'hidden'});
  await p.locator('#menu').click();
  await p.evaluate(()=>{document.querySelector('#menu').remove();sync({borealisStage:true})});
  await clock.waitFor();
  await p.evaluate(()=>sync({themeFamily:'prism',darkPalette:'warm'}));
  await clock.waitFor({state:'detached'});
  assert.equal(await main.getAttribute('data-cp-clay-host'),null);
  assert.equal(await main.evaluate(n=>getComputedStyle(n).position),'static');
  await layout(p);
});

test('Borealis and Prism keep the same native draft through switches, resize, attachments and cleanup',async t=>{
  const p=await fixture(t,{width:998,height:805,settings:{themeFamily:'borealis',borealisMode:'dark',
    themeMode:'light',lightPreset:'grove-light',accent:'amber',mascot:{enabled:true,group:'quad'},
    motionLevel:'smooth',intensity:72,ripple:'home',wallpaper:{enabled:true,scene:'iris'}}});
  await ceramicLayout(p);
  await p.waitForTimeout(300);await picture(p,'lilac-home');
  const editor=p.locator('.ProseMirror');
  const orb=p.locator('.cp-clay-orb');
  const pos=await orb.boundingBox();
  await p.mouse.move(pos.x+pos.width/2,pos.y+pos.height/2);
  await p.locator('.cp-clay-orb[data-near]').waitFor();
  await editor.fill('保留这段草稿');
  await p.evaluate(()=>{
    window.savedEditor=document.querySelector('.ProseMirror');
    const tiles=document.createElement('div');
    tiles.id='tiles';tiles.style.height='88px';tiles.textContent='example.txt';
    document.querySelector('[data-composer-input-layout]').prepend(tiles);
  });
  await p.setViewportSize({width:740,height:515});
  await ceramicLayout(p);
  await p.setViewportSize({width:998,height:805});
  await p.evaluate(()=>document.querySelector('#tiles').remove());
  for(let i=0;i<2;i++){
    await p.evaluate(()=>sync({themeFamily:'prism'}));
    await layout(p);
    await p.locator('#codex-prism-mascot-host').waitFor({state:'attached'});
    await p.locator('.cp-atmosphere').waitFor({state:'attached'});
    assert.equal(await p.locator('html').getAttribute('data-codex-prism-skin'),'grove-light');
    assert.equal(await p.locator('html').getAttribute('data-codex-prism-accent'),'amber');
    assert.equal(await p.locator('html').getAttribute('data-codex-prism-wallpaper'),'1');
    assert.equal(await p.locator('.cp-borealis-stage,[data-cp-clay-input],[data-cp-clay-host]').count(),0);
    const count=await p.evaluate(()=>requests.length);
    await p.evaluate(()=>sync({themeFamily:'borealis'}));await paintFrames(p);
    assert.equal(await p.evaluate(()=>requests.length),count);
    assert.equal(await p.locator('.cp-borealis-stage').count(),1);
    assert.equal(await p.locator('html').getAttribute('data-codex-prism-skin'),'borealis-lilac-dark');
    assert.equal(await p.locator('#codex-prism-mascot-host,.cp-atmosphere,#codex-prism-activity,#codex-prism-wallpaper-layer').count(),0);
    assert.equal(await editor.evaluate(n=>n===window.savedEditor && n.innerText),'保留这段草稿');
  }
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await p.locator('.cp-borealis-stage,[data-cp-clay-input],[data-cp-clay-host]').count(),0);
  assert.equal(await p.locator('h1').isVisible(),true);
});

test('Borealis live stage flips, drags, switches palettes and preserves native input',async t=>{
  const p=await fixture(t,{live:true,width:1184,height:780,settings:{themeFamily:'borealis',borealisMode:'light',borealisPalette:'terracotta',motionLevel:'smooth'}});
  p.setDefaultTimeout(10000);
  const frame=p.frameLocator('.cp-clay-frame');
  const title=frame.locator('.ag-br-home-title');
  await title.waitFor();
  await p.waitForTimeout(1900);
  const preview=async name=>{
    if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/'+name+'.png'});
  };
  const dots=frame.locator('.cb-ambient-dots-canvas');
  await dots.waitFor();
  const contrast=()=>dots.evaluate(n=>{
    const {width:w,height:h}=n,ctx=n.getContext('2d');
    const count=(x)=>ctx.getImageData(Math.round(x*w),Math.round(h*.28),Math.floor(w*.3),Math.floor(h*.48)).data
      .filter((c,i)=>i%4===3 && c>40).length;
    return [count(.05),count(.65)];
  });
  await p.mouse.move(240,420);
  await p.waitForTimeout(340);
  const left=await contrast();
  await preview('warm');
  await p.mouse.move(940,420,{steps:6});
  await p.waitForTimeout(440);
  const right=await contrast();
  assert.ok(left[0]>100 && right[1]>100 && left[0]>left[1]*2 && right[1]>right[0]*2,JSON.stringify({left,right}));
  await frame.locator('button[data-action=pause]').click();
  await frame.locator('html[data-cb-still]').waitFor();
  await frame.locator('button[data-action=reset]').click();
  await frame.locator('html[data-cb-still]').waitFor({state:'detached'});
  assert.equal(await frame.locator('button[data-preset]').count(),4);
  assert.equal(await frame.locator('button[data-skin]').count(),4);
  assert.ok(await frame.locator('#orb').evaluate(n=>n.width>0&&n.height>0));
  const before=await title.textContent();
  await title.dblclick();
  await p.waitForTimeout(1100);
  assert.notEqual(await title.textContent(),before);
  const orb=await frame.locator('#orb').boundingBox();
  const center=async()=>{const r=await frame.locator('#orb').boundingBox();return r.x+r.width/2;};
  const x=await center(),y=orb.y+orb.height/2;
  await p.mouse.move(x,y);
  const initialOrb=await p.screenshot({clip:orb});
  await p.mouse.down();
  await p.mouse.move(x-110,y+65,{steps:8});
  await p.waitForTimeout(300);
  await preview('drag');
  const dragged=await p.screenshot({clip:orb});
  await p.mouse.up();
  assert.ok(!initialOrb.equals(dragged),'Dragging rotates the velvet texture in place');
  await frame.locator('[data-skin="amber_gold"]').click();
  await frame.locator('[data-skin="amber_gold"][aria-pressed="true"]').waitFor();
  await frame.locator('[data-preset="lilac_mint"]').click();
  await p.waitForSelector('html[data-codex-prism-borealis="lilac"]');
  await p.waitForTimeout(800);
  await p.evaluate(()=>sync({borealisMode:'dark',borealisPalette:'lilac',borealisSkin:'amber_gold'}));
  await frame.locator('html[data-ag-borealis-polarity="dark"]').waitFor();
  // Some host versions put the editor and native menu under a stacking context.
  await p.evaluate(()=>{
    const box=document.querySelector('[data-composer-placement]');
    const wrap=document.createElement('div'),menu=document.createElement('button');
    wrap.style.cssText='position:relative;width:100%;display:grid;justify-items:center;transform:translateZ(0)';
    menu.id='host-menu';
    menu.textContent='Menu';
    menu.style.cssText='position:absolute;right:12px;top:8px';
    box.before(wrap);wrap.append(box,menu);
    sync({borealisMode:'dark',borealisPalette:'lilac',borealisSkin:'amber_gold'});
  });
  await paintFrames(p);
  for(const target of ['.ProseMirror','#send','#project','#host-menu']){
    assert.ok(await p.locator(target).evaluate(n=>{
      const r=n.getBoundingClientRect();
      return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }),target);
  }
  const suggestion=frame.locator('.ag-br-inspire-bubble').first();
  await suggestion.waitFor();
  const first=await suggestion.textContent();
  await frame.locator('.ag-br-inspire-refresh').click();
  await p.waitForTimeout(560);
  assert.notEqual(await suggestion.textContent(),first);
  await suggestion.click();
  assert.ok((await p.locator('.ProseMirror').textContent()).length>4);
  await suggestion.waitFor({state:'hidden'});
  await p.locator('.ProseMirror').fill('keep this draft');
  await p.evaluate(()=>dispatchEvent(new MessageEvent('message',{source:window,origin:location.origin,
    data:{type:'mcp-notification',method:'account/rateLimits/updated',params:{rateLimits:{primary:{windowDurationMins:300,usedPercent:15},secondary:{windowDurationMins:10080,usedPercent:40}}}}})));
  await frame.locator('[data-panel="quotas"]:has-text("85%")').click();
  await frame.locator('[role=meter][aria-valuenow="85"]').waitFor();
  await frame.locator('[data-panel="overview"]').click();
  await frame.locator('.hv4-pixel-dot').first().waitFor();
  await frame.locator('[data-period="7d"].hv4-period-btn').click();
  assert.equal(await frame.locator('.hv4-pixel-dot').count(),7);
  await frame.locator('[data-period="26w"].hv4-period-btn').click();
  assert.equal(await frame.locator('.hv4-pixel-dot').count(),182);
  await p.waitForTimeout(850);
  await preview('overview');
  await p.keyboard.press('Escape');
  await p.locator('.ProseMirror').waitFor();
  await p.evaluate(()=>sync({themeFamily:'prism'}));
  await p.locator('.cp-clay-frame').waitFor({state:'detached'});
  assert.equal(await p.locator('.ProseMirror').textContent(),'keep this draft');
  assert.equal(await p.locator('[data-cb-open],[data-cp-clay-layer]').count(),0);
});

// Studio 716 · Measure both visible controls, not their wider scroll viewport.
test('Borealis centers the device and project pair over the native editor with a growing scroll area',async t=>{
  const p=await fixture(t,{width:1006,height:782,settings:{themeFamily:'borealis',borealisMode:'dark',borealisPalette:'mint'}});
  const group=p.locator('[data-composer-utility-bar-scroll-area]');
  const device=p.locator('#machine'),project=p.locator('#project');
  await p.locator('[data-cp-clay-input]').waitFor();
  await group.evaluate(n=>{
    n.parentElement.style.display='flex';
    n.style.flex='1 1 auto';
    const device=n.querySelector('button');
    device.id='machine';
    for(const b of n.querySelectorAll('button')){
      b.querySelector('svg:last-child')?.remove();
      b.onclick=()=>b.setAttribute('aria-expanded','true');
    }
    const shell=document.createElement('span');
    device.before(shell);shell.append(device);
    device.removeAttribute('data-composer-navigation-target');
    device.setAttribute('aria-haspopup','menu');
  });
  const verify=async()=>{
    await paintFrames(p);await paintFrames(p);
    const [a,b,box]=await Promise.all([device.boundingBox(),project.boundingBox(),p.locator(composer).boundingBox()]);
    const offset=(a.x+b.x+b.width)/2-(box.x+box.width/2);
    assert.ok(Math.abs(offset)<=1,JSON.stringify({offset,a,b,box}));
    assert.ok(a.x>=box.x-1 && b.x+b.width<=box.x+box.width+1 && a.x+a.width<b.x);
    assert.ok(a.width>25 && b.width>25 && Math.max(a.y+a.height,b.y+b.height)<box.y);
    for(const button of [device,project]){
      await button.click({timeout:1500});
      assert.equal(await button.getAttribute('aria-expanded'),'true');
      await button.evaluate(n=>n.removeAttribute('aria-expanded'));
    }
  };
  await verify();
  await picture(p,'borealis-center');
  await p.setViewportSize({width:308,height:782});
  await p.locator('[data-cp-clay-input]').waitFor({state:'detached'});
  await verify();
  await p.locator('#project span').evaluate(n=>n.textContent='Long project 开发项目 '.repeat(8));
  for(const [width,zoom] of [[1006,1.25],[455,1],[375,1.15],[1006,.85]]){
    await p.setViewportSize({width,height:782});
    await p.evaluate(z=>document.documentElement.style.zoom=z,zoom);
    await verify();
  }
  await p.evaluate(()=>sync({themeFamily:'prism',homeActivity:false}));
  await p.locator('[data-cp-clay-input]').waitFor({state:'detached'});
  assert.ok(!(await group.evaluate(n=>getComputedStyle(n).justifyContent.includes('center'))));
});

test('Borealis keeps dark backgrounds and a fresh dot canvas across home and thread transitions',async t=>{
  const p=await fixture(t,{width:1006,height:823,live:true,settings:{
    themeFamily:'borealis',borealisMode:'dark',borealisPalette:'mint',motionLevel:'smooth'}});
  const frame=p.frameLocator('.cp-clay-frame');
  // A lost canvas can render solid white while the computed CSS underneath
  // is still dark. Sample the composited pixels away from props and controls.
  async function checkBackground(where){
    const clip={x:8,y:315,width:40,height:28};
    const png=await p.screenshot({clip,scale:'css'});
    const rgb=await p.evaluate(async bytes=>{
      const bitmap=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}));
      const ctx=new OffscreenCanvas(1,1).getContext('2d');
      ctx.drawImage(bitmap,0,0,1,1);
      bitmap.close();
      return [...ctx.getImageData(0,0,1,1).data].slice(0,3);
    },[...png]);
    assert.ok(Math.max(...rgb)<100,where+' expected dark background, got '+rgb);
  }
  for(const [i,where] of ['home','thread','home','thread','home'].entries()){
    if(i)await p.evaluate(next=>{route(next);sync({});},where);
    const dots=(where==='home'?frame:p).locator('.cb-ambient-dots-canvas');
    await dots.waitFor();
    assert.ok(await dots.evaluate(n=>n.ownerDocument===document && n instanceof HTMLCanvasElement));
    assert.equal(await dots.evaluate(n=>n.getContext('2d').isContextLost()),false);
    await checkBackground(where);
    if(i===1 || i===2){
      assert.equal(await dots.evaluate(n=>{
        n.dispatchEvent(new Event('contextlost'));
        return n.style.visibility;
      }),'hidden');
      await checkBackground(where+' during loss');
      await dots.evaluate(n=>n.dispatchEvent(new Event('contextrestored')));
      await dots.waitFor();
      assert.equal(await dots.evaluate(n=>n.style.visibility),'');
      await checkBackground(where+' after recovery');
    }
  }
});

test('Studio 716 opens quota without an earlier notification, retries, ignores late reads and clears on account switch',async t=>{
  const p=await fixture(t,{live:true,width:1006,height:823,settings:{borealisCli:'all',
    themeFamily:'borealis',borealisMode:'dark',borealisPalette:'mint',motionLevel:'smooth'}});
  const f=p.frameLocator('.cp-clay-frame');
  const btn=f.locator('[data-panel="quotas"]');
  const panel=f.locator('#cb-quotas');
  const refresh=panel.locator('.cb-refresh-btn');
  await btn.waitFor();
  await p.locator('[data-composer-utility-bar-scroll-area]').evaluate(n=>{
    n.parentElement.style.display='flex';n.style.flex='1 1 auto';
    for(const b of n.querySelectorAll('button'))b.querySelector('svg:last-child')?.remove();
  });
  await p.waitForTimeout(750);
  const [device,project,field]=await Promise.all([p.locator('[data-composer-navigation-target=environment]').boundingBox(),
    p.locator('#project').boundingBox(),p.locator(composer).boundingBox()]);
  assert.ok(Math.abs(device.x+project.x+project.width-2*field.x-field.width)<=2);
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/home.png'});
  await p.evaluate(()=>{
    const orig=window.__codexPrismHostCall;
    window.quotaIds=[];
    window.__codexPrismHostCall=json=>{
      const msg=JSON.parse(json);
      if(msg.type==='studioQuota')quotaIds.push(msg.id);
      else orig(json);
    };
    window.limits=used=>({rateLimits:{limitId:'codex',primary:{windowDurationMins:300,usedPercent:used},
      secondary:{windowDurationMins:10080,usedPercent:39,resetsAt:Math.ceil(Date.now()/1000)+4000}}});
    window.tell=(method,params)=>dispatchEvent(new MessageEvent('message',{source:window,origin:location.origin,
      data:{type:'mcp-notification',method,params}}));
  });
  await btn.click();
  const value=x=>panel.locator('[role=meter][aria-valuenow="'+x+'"]');
  assert.equal(await refresh.isDisabled(),true);
  assert.deepEqual(await p.evaluate(()=>[quotaIds.length,requests.length]),[1,0]);
  await p.evaluate(()=>__codexPrismQuota(quotaIds[0],limits(14)));
  await value(86).waitFor();await value(61).waitFor();
  assert.equal(await refresh.isDisabled(),false);
  await p.waitForTimeout(680);
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/quota.png'});
  await p.keyboard.press('Escape');
  await btn.click();
  assert.equal(await p.evaluate(()=>quotaIds.length),1);
  await refresh.click();
  await p.evaluate(()=>{
    tell('account/rateLimits/updated',limits(35));
    __codexPrismQuota(quotaIds[1],limits(55));
  });
  await value(65).waitFor();
  assert.equal(await value(45).count(),0);
  await refresh.click();
  await p.evaluate(()=>__codexPrismQuota(quotaIds.at(-1),null));
  assert.ok((await panel.innerText()).includes('刷新失败'));
  await refresh.click();
  await p.evaluate(()=>__codexPrismQuota(quotaIds.at(-1),{rateLimits:{limitId:'codex'}}));
  await value(65).waitFor();
  assert.match(await panel.innerText(),/上次读数/);
  await refresh.click();
  await p.evaluate(()=>__codexPrismQuota(quotaIds.at(-1),null));
  assert.ok((await panel.innerText()).includes('刷新失败'));
  await refresh.click();
  // A weekly-only plan must not render an empty or made-up five-hour card.
  await p.evaluate(()=>__codexPrismQuota(quotaIds.at(-1),{rateLimits:{secondary:limits(5).rateLimits.secondary}}));
  await value(61).waitFor();
  assert.equal(await panel.locator('[role=meter]').count(),1);
  if(process.env.PRISM_PREVIEW){
    await p.waitForTimeout(740);
    await p.screenshot({path:process.env.PRISM_PREVIEW+'/week.png'});
  }
  await refresh.click();
  await p.evaluate(()=>tell('account/updated',{}));
  await btn.waitFor();
  await p.evaluate(()=>window.__codexPrismQuota?.(quotaIds.at(-1),limits(10)));
  assert.equal(await value(90).count(),0);
  await btn.click();
  await p.evaluate(()=>__codexPrismQuota(quotaIds.at(-1),{rateLimits:{limitId:'codex'}}));
  assert.match(await panel.innerText(),/没有可显示/);
  assert.equal(await panel.locator('[role=meter]').count(),0);
  await refresh.click();
  await p.evaluate(()=>__codexPrismQuota(quotaIds.at(-1),null));
  assert.match(await panel.innerText(),/读取失败/);
  await p.evaluate(()=>sync({themeFamily:'prism'}));
  await p.locator('.cp-clay-frame').waitFor({state:'detached'});
  assert.equal(await p.evaluate(()=>typeof window.__codexPrismQuota),'undefined');
});

async function titleFixture(t,sidebar='',heading=''){
  const markup=host.replace('<header data-app-shell-titlebar', '<nav data-sidebar-navigation-root>'+sidebar+'</nav><header data-app-shell-titlebar')
    .replace('Codex　/　新聊天',heading)
    .replace('<h1>接下来做什么？</h1>',
      '<div data-app-action-timeline-scroll><article data-turn-transcript><div data-user-message-bubble>检查新聊天标题</div></article></div>');
  const p=await fixture(t,{markup,placement:'thread',settings:{
    themeFamily:'borealis',borealisMode:'dark',borealisPalette:'lilac',borealisThread:true}});
  const label=p.locator('.cp-clay-thread-title');
  await label.waitFor();
  const check=async expected=>{
    await paintFrames(p);
    assert.equal(await label.textContent(),expected);
  };
  return {p,check};
}

test('732 Borealis reads the selected title label, not its boolean marker or the pin button',async t=>{
  const {p,check}=await titleFixture(t,`
    <div data-app-action-sidebar-thread-selected="true" data-app-action-sidebar-thread-title="搭建开发环境">
      <button>固定</button><span data-thread-title="true">搭建开发环境</span><time>刚刚</time>
    </div>`);
  await check('搭建开发环境');
  const row=p.locator('[data-sidebar-navigation-root] div');
  await row.evaluate(n=>n.dataset.appActionSidebarThreadTitle='安装工具');
  await check('安装工具');
  await row.evaluate(n=>n.removeAttribute('data-app-action-sidebar-thread-title'));
  await check('搭建开发环境');
  await row.locator('span').evaluate(n=>n.firstChild.data='测试重命名');
  await check('测试重命名');
  await row.locator('span').evaluate(n=>n.textContent='true');
  await check('true');
  assert.equal(await row.locator('span').getAttribute('data-thread-title'),'true');
});

test('732 Borealis skips page and heading flags and follows native labels without reading a draft',async t=>{
  const {p,check}=await titleFixture(t,'','<span data-thread-title="true">窗口标题</span>');
  await check('窗口标题');
  await p.locator('[data-app-shell-main-surface]').evaluate(n=>n.dataset.threadTitle='true');
  await check('窗口标题');
  await p.locator('header [data-thread-title]').evaluate(n=>{n.dataset.threadTitle='false';n.textContent='';});
  await check('检查新聊天标题');
  await p.locator('[data-user-message-bubble]').evaluate(n=>n.textContent='');
  await p.locator('.ProseMirror').evaluate(n=>n.innerHTML='<span data-thread-title="true">草稿内容</span>');
  await check('当前对话');
  await p.locator('header [data-thread-title]').evaluate(n=>n.textContent='已生成的标题');
  await check('已生成的标题');
  await p.locator('[data-app-shell-main-surface]').evaluate(n=>n.dataset.threadTitle='  自定义  名称  ');
  await check('自定义 名称');
});

test('732 Borealis updates when the selected sidebar row arrives, changes or is recycled',async t=>{
  const {p,check}=await titleFixture(t);
  await check('检查新聊天标题');
  const nav=p.locator('[data-sidebar-navigation-root]');
  await nav.evaluate(n=>n.innerHTML=`
    <div data-app-action-sidebar-thread-selected="false" data-app-action-sidebar-thread-title="第一项"></div>
    <div data-app-action-sidebar-thread-selected="false"><span data-thread-title="true">第二项</span></div>`);
  await nav.evaluate(n=>n.firstElementChild.dataset.appActionSidebarThreadSelected='true');
  await check('第一项');
  await nav.evaluate(n=>{
    n.firstElementChild.dataset.appActionSidebarThreadSelected='false';
    n.lastElementChild.dataset.appActionSidebarThreadSelected='true';
  });
  await check('第二项');
  await nav.evaluate(n=>n.innerHTML='<div data-app-action-sidebar-thread-selected="true"><span data-thread-title>第三项</span></div>');
  await check('第三项');
  await nav.evaluate(n=>n.replaceChildren());
  await check('检查新聊天标题');
  await nav.evaluate(n=>n.innerHTML='<div data-app-action-sidebar-thread-selected="true"><span data-thread-title="true">第四项</span></div>');
  await check('第四项');
});

test('732 Borealis handles nested title metadata, icon prefixes and delayed title menus',async t=>{
  const {p,check}=await titleFixture(t,`
    <div data-app-action-sidebar-thread-selected="true">
      <a data-app-action-sidebar-thread-title="完整标题"><span data-thread-title="true">
        <span aria-hidden="true">图标</span><span dir="auto"><bdi>可见标题</bdi></span>
      </span></a>
    </div>`);
  await check('完整标题');
  await p.locator('[data-sidebar-navigation-root] a').evaluate(n=>n.removeAttribute('data-app-action-sidebar-thread-title'));
  await check('可见标题');
  await p.locator('[data-sidebar-navigation-root]').evaluate(n=>n.replaceChildren());
  await check('检查新聊天标题');
  const bar=p.locator('[data-app-shell-titlebar]');
  await bar.evaluate(n=>n.innerHTML='<button data-chat-title-menu="true" aria-description="项目名"><span aria-hidden="true">项目</span><span class="truncate">顶栏标题</span></button>');
  await check('顶栏标题');
  await bar.locator('.truncate').evaluate(n=>n.textContent='自动生成的名称');
  await check('自动生成的名称');
  await bar.evaluate(n=>n.replaceChildren());
  await check('检查新聊天标题');
});

test('732 Borealis ignores a cached inactive conversation and preserves literal title text',async t=>{
  const {p,check}=await titleFixture(t,`
    <div hidden data-app-action-sidebar-thread-selected="true" data-app-action-sidebar-thread-title="旧标题"></div>
    <div data-app-action-sidebar-thread-selected="true"><span data-thread-title="true">真实标题</span></div>`,
    '<span data-app-shell-active-page="false"><span data-thread-title="true">缓存的标题</span></span>');
  await check('真实标题');
  await p.locator('[data-sidebar-navigation-root] span').evaluate(n=>n.textContent='false');
  await check('false');
});

test('Studio 716 conversation heading follows the first turn, title, workspace and task without replacing host controls',async t=>{
  const p=await fixture(t,{width:960,height:882,placement:'thread',settings:{
    themeFamily:'borealis',borealisMode:'dark',borealisPalette:'mint',motionLevel:'smooth'}});
  await p.addStyleTag({content:`
    main{padding:0;display:flex;justify-content:flex-start}
    [data-app-action-timeline-scroll]{width:100%;overflow:auto;min-height:0;padding:0 18px;scrollbar-width:none}
    [data-composer-placement]{margin:20px auto;flex:none}
    [data-composer-utility-rail]{display:none}
    [data-turn-transcript]{max-width:760px;margin:auto;line-height:1.65;min-height:1000px}
    [data-user-message-bubble]{margin-left:auto;width:fit-content;max-width:90%;padding:15px 20px}
    [data-turn-disclosure-button]{background:none;border:0;font:inherit;font-size:13px;padding:0;cursor:pointer}
    [data-markdown-text-style]{margin-block:14px 10px}
    .turn-actions{display:flex;justify-content:flex-end;gap:12px;margin:7px 8px 16px;color:var(--cp-dim);font-size:12px}
    .turn-actions button{cursor:pointer;color:inherit;border:none;background:none;padding:0;font:inherit}
    [data-turn-transcript] h3{font-size:16px;margin-bottom:8px}
    [data-turn-transcript] ul{padding-left:20px}
  `});
  await p.evaluate(()=>{
    const main=document.querySelector('main');
    main.querySelector('h1').remove();
    main.dataset.threadTitle='安装开发工具';
    main.dataset.workspaceDiffCount='0';
    const scroller=document.createElement('div');
    scroller.setAttribute('data-app-action-timeline-scroll','');
    scroller.innerHTML=`<article data-turn-transcript data-turn-id="test-turn">
      <div data-user-message-bubble>帮我检查一下开发环境</div>
      <div class="turn-actions"><span>刚刚</span><button id="copy">复制</button><button>重试</button></div>
      <button data-turn-disclosure-button>⚙　已工作 1m　›</button>
      <div data-markdown-text-style="assistant-message">正在检查本机开发环境。先确认 <code>Node.js</code> 和 <code>Git</code> 的版本，再逐项检查项目依赖。</div>
      <button data-turn-disclosure-button>⚙　已工作 31s　›</button>
      <div data-markdown-text-style="assistant-message">项目使用 <code>pnpm</code> 管理依赖，当前版本符合 <code>package.json</code> 中的要求。</div>
      <button data-turn-disclosure-button>⚙　已工作 11s　›</button>
      <div data-markdown-text-style="assistant-message">所需工具已经就绪。<h3>检查结果</h3><ul><li>运行环境与项目版本匹配。</li><li>依赖完整，可以运行本地测试。</li></ul></div>
    </article>`;
    main.prepend(scroller);
    window.copies=0;
    document.querySelector('#copy').onclick=()=>copies++;
    sync({});
  });
  const head=p.locator('.cp-clay-thread'), label=p.locator('.cp-clay-thread-title');
  const detail=p.locator('.cp-clay-thread-info'), state=p.locator('.cp-clay-thread-status');
  await head.waitFor();
  assert.equal(await label.textContent(),'安装开发工具');
  assert.equal(await detail.textContent(),'工作区净空');
  assert.equal(await state.textContent(),'Codex 待命');
  assert.match(await p.locator('.cp-clay-thread-clock').getAttribute('datetime'),/^\d\d:\d\d$/);
  const a=await head.boundingBox(),b=await p.locator('[data-user-message-bubble]').boundingBox();
  assert.ok(a.x===100 && b.y>=a.y+a.height-1 && b.y<=a.y+a.height+10);
  await p.mouse.move(272,194);await p.waitForTimeout(490);
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/thread.png'});
  await p.locator('#copy').click();
  assert.equal(await p.evaluate(()=>copies),1);
  await p.evaluate(()=>{
    const main=document.querySelector('main');main.dataset.threadTitle='新的名称';
    main.dataset.workspaceDiffCount='3';
    document.querySelector('#send').setAttribute('data-stop-response','true');
  });
  await state.filter({hasText:'工作中'}).waitFor();
  assert.equal(await detail.textContent(),'3 个文件更改');
  assert.equal(await label.textContent(),'新的名称');
  await p.evaluate(()=>{
    const main=document.querySelector('main');
    delete main.dataset.workspaceDiffCount;
    main.dataset.threadTitle='This title is very long '.repeat(55);
    document.querySelector('#send').removeAttribute('data-stop-response');
  });
  await p.setViewportSize({width:365,height:720});
  await paintFrames(p);
  assert.equal(await head.count(),1);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.ok(!(await detail.textContent()).includes('净空'));
  const rail=p.locator('[data-app-action-timeline-scroll]');
  await rail.evaluate(n=>n.scrollTop=300);
  assert.ok((await head.boundingBox()).y<0);
  await p.evaluate(()=>sync({borealisThread:false}));
  await head.waitFor({state:'detached'});
  await p.evaluate(()=>sync({borealisThread:true}));
  await head.waitFor({state:'attached'});
  await p.evaluate(()=>{document.querySelector('article').dataset.itemIndex='9';sync({});});
  await head.waitFor({state:'detached'});
  await p.evaluate(()=>{delete document.querySelector('article').dataset.itemIndex;sync({});});
  await head.waitFor({state:'attached'});
  await p.evaluate(()=>sync({themeFamily:'prism'}));
  await head.waitFor({state:'detached'});
  assert.equal(await p.locator('#copy').count(),1);
});

test('717 keeps local quota updates across navigation without a CLI and discards old account or expired data',async t=>{
  const p=await fixture(t,{live:true,width:1006,height:823,placement:'thread',settings:{
    themeFamily:'borealis',borealisCli:'overview',borealisMode:'dark',borealisPalette:'mint',motionLevel:'smooth'}});
  const f=p.frameLocator('.cp-clay-frame'),btn=f.locator('[data-panel=quotas]'),panel=f.locator('#cb-quotas');
  const dashboard=panel.locator('a.cb-usage-link');
  await p.evaluate(()=>{
    const orig=window.__codexPrismHostCall;
    window.quotaCalls=0;
    window.__codexPrismHostCall=wire=>{
      if(JSON.parse(wire).type==='studioQuota')quotaCalls++;
      else orig(wire);
    };
    window.nativeMsg=(method,params,hostId='local')=>dispatchEvent(new MessageEvent('message',{source:window,
      origin:location.origin,data:{type:'mcp-notification',method,params,hostId}}));
    window.notifyLimit=(usedPercent,hostId,mins=10080)=>nativeMsg('account/rateLimits/updated',
      {rateLimitsByLimitId:{codex:{limitId:'codex',secondary:{windowDurationMins:mins,usedPercent,
        resetsAt:Math.round(Date.now()/1000)+3600}}}},hostId);
    notifyLimit(13);notifyLimit(49,'remote');route('home');
  });
  await btn.click();
  const meter=v=>panel.locator('[role=meter][aria-valuenow="'+v+'"]');
  await meter(87).waitFor();
  assert.equal(await panel.locator('[role=meter]').count(),1);
  assert.equal(await panel.locator('.cb-refresh-btn').isVisible(),false);
  assert.ok((await panel.innerText()).includes('客户端'));
  if(process.env.PRISM_PREVIEW){
    await p.waitForTimeout(800);
    await p.screenshot({path:process.env.PRISM_PREVIEW+'/native.png'});
  }
  await p.evaluate(()=>notifyLimit(28,'local',300));
  await meter(72).waitFor();
  await meter(87).waitFor();
  await p.evaluate(()=>nativeMsg('account/updated',{},'remote'));
  await paintFrames(p);
  assert.equal(await btn.getAttribute('aria-expanded'),'true');
  await meter(87).waitFor();
  await p.evaluate(()=>nativeMsg('account/updated',{}));
  await btn.click();
  await dashboard.waitFor();
  assert.equal(await dashboard.getAttribute('href'),'https://chatgpt.com/codex/settings/usage');
  assert.equal(await dashboard.getAttribute('rel'),'noopener noreferrer');
  assert.equal(await panel.locator('[role=meter]').count(),0);
  assert.equal(await dashboard.evaluate(n=>{const r=n.getBoundingClientRect();return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),true);
  if(process.env.PRISM_PREVIEW){
    await p.waitForTimeout(540);
    await p.screenshot({path:process.env.PRISM_PREVIEW+'/no-reading.png'});
  }
  await p.evaluate(()=>sync({borealisCli:'off'}));
  await f.locator('[data-panel=overview]').click();
  await f.locator('#cb-overview a.cb-usage-link').waitFor();
  await p.evaluate(()=>route('thread'));
  await p.locator('.cp-clay-frame').waitFor({state:'detached'});
  await p.evaluate(()=>{
    notifyLimit(7);
    const now=Date.now();
    Date.now=()=>now+901000;
    route('home');
  });
  await btn.click();
  await dashboard.waitFor();
  assert.deepEqual(await p.evaluate(()=>[quotaCalls,requests.length]),[0,0]);
});

test('Borealis home keeps the titlebar inset and live scene on one background across palettes',async t=>{
  const p=await fixture(t,{live:true,width:1080,height:820,settings:{
    themeFamily:'borealis',borealisStage:false,borealisMode:'dark',borealisPalette:'lilac',motionLevel:'smooth'}});
  await p.addStyleTag({content:`
    [data-app-shell-main-surface]{height:100vh;position:relative;isolation:isolate}
    .inset{isolation:isolate;background:var(--cp-side)}
    .inset::before{content:'';position:absolute;inset:0 16px;z-index:-1;background:var(--cp-bg)}
    header{height:46px;background:var(--codex-titlebar-tint)}
    [data-app-shell-fade]{position:absolute;inset:31px 0 auto;height:15px;background:linear-gradient(transparent,#0003)}
    main{height:calc(100vh - 46px)}
  `});
  await p.evaluate(()=>{
    const main=document.querySelector('main'),bar=document.querySelector('header');
    main.removeAttribute('data-app-shell-main-surface');
    main.setAttribute('data-app-shell-main-pane','');
    bar.before(Object.assign(document.createElement('section'),{innerHTML:
      '<div class="inset electron:before:bg-surface"><div data-app-shell-fade></div></div>'}));
    const inset=document.querySelector('.inset');
    inset.parentElement.setAttribute('data-app-shell-main-surface','');
    inset.append(bar,main);
    sync({borealisStage:true});
  });
  const frame=p.frameLocator('.cp-clay-frame');
  for(const [borealisMode,borealisPalette] of [['dark','lilac'],['light','mint'],['dark','midnight']]){
    await p.evaluate(v=>sync(v),{borealisMode,borealisPalette});
    await frame.locator('html[data-ag-borealis-polarity="'+borealisMode+'"]').waitFor();
    await paintFrames(p);
    // The WebGL palette transition can span multiple frames. Average small
    // patches so that a single animated dot cannot change the result.
    let colors;
    for(let n=0;n<20;n++){
      const png=await p.screenshot({clip:{x:0,y:0,width:180,height:62},scale:'css'});
      colors=await p.evaluate(async bytes=>{
        const bitmap=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}));
        const ctx=new OffscreenCanvas(1,1).getContext('2d');
        ctx.imageSmoothingQuality='high';
        const samples=[[8,10],[118,10],[118,39],[8,53]].map(([x,y])=>{
          ctx.drawImage(bitmap,x-3,y-3,6,6,0,0,1,1);
          return [...ctx.getImageData(0,0,1,1).data].slice(0,3);
        });
        bitmap.close();
        return samples;
      },[...png]);
      if(colors.every(rgb=>rgb.every((c,i)=>Math.abs(c-colors.at(-1)[i])<=1)))break;
      await p.waitForTimeout(100);
    }
    for(const rgb of colors)assert.ok(rgb.every((c,i)=>Math.abs(c-colors.at(-1)[i])<=1),JSON.stringify(colors));
  }
  await p.evaluate(()=>route('thread'));
  await p.locator('.cp-clay-frame').waitFor({state:'detached'});
  assert.equal(await p.evaluate(()=>document.documentElement.style.getPropertyValue('--codex-prism-clay-home')),'');
  assert.match(await p.locator('[data-app-shell-fade]').evaluate(n=>getComputedStyle(n).backgroundImage),/gradient/);
});

test('717 centers the actual pills when a nested native scroller reserves an empty trailing slot',async t=>{
  const p=await fixture(t,{live:true,width:1006,height:823,settings:{
    themeFamily:'borealis',borealisMode:'dark',borealisPalette:'lilac',motionLevel:'smooth'}});
  await p.locator('.cp-clay-frame').waitFor();
  await p.evaluate(()=>{
    const area=document.querySelector('[data-composer-utility-bar-scroll-area]');
    area.parentElement.style.display='flex';
    area.style.cssText='flex:1 1 auto; width:360px!important';
    const wrap=document.createElement('div');
    wrap.style.cssText='display:flex;align-items:center;width:100%;gap:8px;justify-content:start!important';
    for(const b of area.querySelectorAll('button')){
      b.querySelector('svg:last-child')?.remove();
      b.onclick=()=>window.tapped=b.dataset.composerNavigationTarget;
    }
    wrap.append(...area.childNodes);area.append(wrap);
  });
  const field=p.locator(composer),a=p.locator('[data-composer-navigation-target=environment]'),b=p.locator('#project');
  const check=async()=>{
    await paintFrames(p);await paintFrames(p);
    const [left,right,box]=await Promise.all([a.boundingBox(),b.boundingBox(),field.boundingBox()]);
    const error=(left.x+right.x+right.width-2*box.x-box.width)/2;
    assert.ok(Math.abs(error)<=1 && left.x+left.width<right.x && left.x>=box.x-1 && right.x+right.width<=box.x+box.width+1,
      JSON.stringify({error,left,right,box}));
    for(const btn of [a,b]){
      await btn.click({timeout:1400});
      assert.equal(await p.evaluate(()=>window.tapped),await btn.getAttribute('data-composer-navigation-target'));
    }
  };
  await check();
  await p.mouse.move(5,5);
  if(process.env.PRISM_PREVIEW){
    await p.waitForTimeout(750);
    await p.screenshot({path:process.env.PRISM_PREVIEW+'/center-717.png'});
  }
  await p.locator('#project span').evaluate(n=>n.textContent='切换到其他项目');
  await check();
  await p.locator('#project span').evaluate(n=>n.textContent='选择项目');
  for(const [width,zoom] of [[625,1],[482,1],[364,1.15],[1006,.85]]){
    await p.setViewportSize({width,height:823});
    await p.evaluate(z=>document.documentElement.style.zoom=z,zoom);
    await check();
  }
  await p.evaluate(()=>sync({themeFamily:'prism',homeActivity:false}));
  await paintFrames(p);
  assert.equal(await p.locator('[data-composer-utility-bar-scroll-area]').evaluate(n=>n.style.getPropertyValue('--cp-pair-x')),'');
});

test('718 Deep Night joins the 16px inset, nested titlebar and live canvas without tinting the sidebar',async t=>{
  const p=await fixture(t,{live:true,width:1160,height:820,placement:'thread',settings:{
    themeFamily:'borealis',borealisMode:'dark',borealisPalette:'midnight',motionLevel:'smooth'}});
  // The backing is a sibling of the surface. The first <main> hosting the
  // scene is several levels below it, and the draggable band is a div.
  await p.addStyleTag({content:`
    [data-app-shell-frame]{display:grid;grid-template-columns:170px 1fr;height:100vh}
    aside{padding:14px 16px;background:var(--cp-side);color:var(--cp-muted)}
    [data-app-shell-surface-backing],[data-app-shell-main-surface]{
      grid-area:1/2;position:relative;isolation:isolate;border-top-left-radius:12px;overflow:hidden}
    [data-app-shell-surface-backing]{background:var(--app-color-background-surface)}
    [data-app-shell-surface-backing]::before{content:"";position:absolute;inset:0;background:var(--codex-base-surface)}
    .inset{position:relative;isolation:isolate}
    .inset::before{content:"";position:absolute;inset:0 16px;z-index:-1;background:var(--color-surface)}
    [data-app-shell-titlebar]{height:45px;display:flex;align-items:center;justify-content:flex-end;
      padding-right:68px;background:var(--codex-titlebar-tint)}
    #more{border:0;border-radius:8px;width:32px;height:26px;color:var(--cp-ink);background:var(--cp-card)}
    [data-app-shell-fade]{position:absolute;inset:30px 0 auto;height:15px;background:linear-gradient(transparent,#0003)}
    main{height:calc(100vh - 45px)}
  `});
  await p.evaluate(()=>{
    const main=document.querySelector('main');
    main.removeAttribute('data-app-shell-main-surface');
    document.querySelector('header').outerHTML=`
      <aside data-app-shell-left-panel-appearance><b>Codex</b>　　 ‹　 ›<p>＋　新聊天</p></aside>
      <div data-app-shell-surface-backing></div>
      <section data-app-shell-main-surface><div class="group">
        <div class="inset electron:before:bg-surface">
          <div data-app-shell-titlebar><button id="more" aria-label="更多">•••</button></div>
          <div data-app-shell-fade></div><div data-app-shell-main-pane></div>
        </div>
      </div></section>`;
    document.querySelector('[data-app-shell-main-pane]').append(main);
    document.querySelector('#more').onclick=()=>window.moreClicked=true;
    sync({});
  });
  const paints=()=>p.evaluate(()=>{
    const bg=(s,pseudo)=>getComputedStyle(document.querySelector(s),pseudo).backgroundColor;
    return {sidebar:bg('aside'),button:bg('#more'),inset:bg('.inset','::before'),
      backing:[bg('[data-app-shell-surface-backing]'),bg('[data-app-shell-surface-backing]','::before')],
      fade:getComputedStyle(document.querySelector('[data-app-shell-fade]')).backgroundImage};
  });
  await paintFrames(p);
  const before=await paints();
  await p.evaluate(()=>route('home'));
  await p.frameLocator('.cp-clay-frame').locator('html[data-ag-borealis-preset="deep_night"]').waitFor();
  await paintFrames(p);
  const active=await paints();
  assert.equal(active.sidebar,before.sidebar);
  assert.equal(active.button,before.button);
  for(const color of active.backing)assert.ok(['rgba(0, 0, 0, 0)','rgb(6, 8, 16)'].includes(color),color);
  // Median samples reject isolated animated dots. Include the bottom fade
  // and the first few pixels of the actual canvas below the 45px band.
  const png=await p.screenshot({clip:{x:170,y:0,width:160,height:62},scale:'css'});
  const samples=await p.evaluate(async bytes=>{
    const bitmap=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}));
    const ctx=new OffscreenCanvas(bitmap.width,bitmap.height).getContext('2d');
    ctx.drawImage(bitmap,0,0);
    bitmap.close();
    return [[8,18],[72,18],[8,40],[72,40],[8,54],[72,54]].map(([x,y])=>{
      const pixels=ctx.getImageData(x-2,y-2,5,5).data;
      return [0,1,2].map(i=>pixels.filter((_,j)=>j%4===i).sort()[12]);
    });
  },[...png]);
  for(const rgb of samples)assert.ok(rgb.every((c,i)=>Math.abs(c-[6,8,16][i])<=1),JSON.stringify(samples));
  if(process.env.PRISM_PREVIEW)await p.waitForTimeout(1050);
  await picture(p,'header-718');
  await p.locator('#more').click();
  assert.equal(await p.evaluate(()=>window.moreClicked),true);
  await p.evaluate(()=>route('thread'));
  await p.locator('.cp-clay-frame').waitFor({state:'detached'});
  await paintFrames(p);
  assert.deepEqual(await paints(),before);
});

test('718 reads on open, reuses results across navigation and respects new client updates and expiry',async t=>{
  const p=await fixture(t,{live:true,width:1024,height:806,settings:{
    themeFamily:'borealis',borealisCli:'usage',borealisMode:'dark',borealisPalette:'midnight',motionLevel:'smooth'}});
  const f=p.frameLocator('.cp-clay-frame'),btn=f.locator('[data-panel=quotas]'),panel=f.locator('#cb-quotas');
  const meter=v=>panel.locator('[role=meter][aria-valuenow="'+v+'"]');
  const calls=()=>p.evaluate(()=>quotaIds.length);
  await p.evaluate(()=>{
    const orig=window.__codexPrismHostCall;
    window.quotaIds=[];
    window.__codexPrismHostCall=wire=>{
      const {type,id}=JSON.parse(wire);
      if(type==='studioQuota')quotaIds.push(id);
      else orig(wire);
    };
    const realNow=Date.now;
    window.offset=0;
    Date.now=()=>realNow()+window.offset;
    window.quotaValue=usedPercent=>({rateLimits:{limitId:'codex',secondary:{usedPercent,windowDurationMins:10080}}});
    window.reply=x=>window.__codexPrismQuota(quotaIds.at(-1),x==null?null:quotaValue(x));
    window.pushQuota=x=>dispatchEvent(new MessageEvent('message',{source:window,origin:location.origin,
      data:{type:'mcp-notification',method:'account/rateLimits/updated',params:quotaValue(x)}}));
  });
  await btn.waitFor();
  assert.equal(await calls(),0);
  await btn.click();
  assert.equal(await calls(),1);
  // In-flight reads also survive the temporary loss of the iframe.
  await p.evaluate(()=>route('thread'));
  await p.locator('.cp-clay-frame').waitFor({state:'detached'});
  await p.evaluate(()=>route('home'));
  await btn.click();
  assert.equal(await calls(),1);
  assert.equal(await panel.getAttribute('aria-busy'),'true');
  await p.evaluate(()=>reply(26));
  await meter(74).waitFor();
  assert.match(await panel.innerText(),/本机 CLI/);
  await p.evaluate(()=>route('thread'));
  await p.locator('.cp-clay-frame').waitFor({state:'detached'});
  await p.evaluate(()=>route('home'));
  await btn.click();
  await meter(74).waitFor();
  assert.equal(await calls(),1);
  await p.evaluate(()=>pushQuota(48));
  await meter(52).waitFor();
  assert.match(await panel.innerText(),/客户端/);
  await p.keyboard.press('Escape');
  await btn.click();
  assert.equal(await calls(),1);
  await p.evaluate(()=>window.offset+=61000);
  await paintFrames(p);
  assert.equal(await calls(),1);
  await p.keyboard.press('Escape');
  await btn.click();
  assert.equal(await calls(),2);
  await p.evaluate(()=>reply(null));
  await meter(52).waitFor();
  assert.match(await panel.innerText(),/刷新失败/);
  await p.keyboard.press('Escape');
  await btn.click();
  assert.equal(await calls(),2);
  await panel.locator('.cb-refresh-btn').click();
  assert.equal(await calls(),3);
  await p.evaluate(()=>{pushQuota(15);reply(80);});
  await meter(85).waitFor();
  assert.equal(await meter(20).count(),0);
  await panel.locator('.cb-refresh-btn').click();
  await p.evaluate(()=>route('thread'));
  await p.locator('.cp-clay-frame').waitFor({state:'detached'});
  await p.evaluate(()=>{reply(49);route('home');});
  await btn.click();
  await meter(51).waitFor();
  assert.equal(await calls(),4);
  await p.evaluate(()=>route('thread'));
  await p.locator('.cp-clay-frame').waitFor({state:'detached'});
  await p.evaluate(()=>{window.offset+=61000;route('home');});
  await btn.click();
  await meter(51).waitFor();
  assert.equal(await calls(),5);
  await p.evaluate(()=>reply(null));
  await meter(51).waitFor();
  assert.match(await panel.innerText(),/刷新失败/);
  await p.evaluate(()=>sync({borealisCli:'off'}));
  await panel.locator('.cb-refresh-btn').waitFor({state:'hidden'});
  assert.equal(await meter(51).count(),0);
  await meter(85).waitFor();
  assert.match(await panel.innerText(),/客户端/);
  await p.keyboard.press('Escape');
  await p.evaluate(()=>window.offset+=901000);
  await btn.click();
  assert.equal(await panel.locator('[role=meter]').count(),0);
  assert.equal(await calls(),5);
  assert.equal(await p.evaluate(()=>requests.length),0);
});

test('719 Borealis home follows the native voice and send buttons, leaving dictation and native clicks alone',async t=>{
  const p=await fixture(t,{live:true,width:1080,height:800,placement:'thread',settings:{
    themeFamily:'borealis',borealisMode:'dark',borealisPalette:'mint',motionLevel:'smooth'}});
  const frame=p.locator('.cp-clay-frame'),voice=p.locator('[data-composer-voice-start]');
  const mic=p.locator('[data-dictation-button]'),send=p.locator('#send');
  await p.evaluate(()=>{
    window.hits=[];
    window.gaze=[];
    window.sends=0;
    const controls=document.querySelector('[data-composer-trailing-controls]');
    window.nativeSend=controls.querySelector('#send');
    nativeSend.outerHTML=`
      <button id="mic" type="button" data-dictation-button aria-label="语音听写">◉</button>
      <button id="voice" type="button" data-composer-voice-start style="width:30px;height:30px">
        <svg width="18" height="18"><path d="M4 6v6M9 3v12M14 6v6" stroke="currentColor"/></svg>
      </button>`;
    window.nativeVoice=controls.querySelector('#voice');
    for(const button of [nativeVoice,nativeSend,controls.querySelector('#mic')]){
      button.addEventListener('click',e=>{if(e.isTrusted && !e.defaultPrevented)hits.push(button.id);});
    }
    route('home');
  });
  await voice.locator('.cp-clay-voice').waitFor({state:'attached'});
  assert.equal(await mic.locator('.cp-clay-voice').count(),0);
  await p.frameLocator('.cp-clay-frame').locator('#orb').waitFor();
  await p.locator('#voice[data-cp-clay-voice=home]').waitFor();
  assert.equal(await voice.locator('canvas.cp-clay-action').count(),0);
  // Observe the real stage's interaction surface, without mocking the orb
  // engine or requiring a specific renderer, shader or animation timing.
  await frame.evaluate(node=>{
    const w=node.contentWindow;
    w.addEventListener('ag-borealis-home-send',()=>window.sends++);
    for(const type of ['pointerover','pointerout'])w.document.addEventListener(type,e=>{
      if(e.target.matches('[data-testid="send-button"],[data-testid="voice-start-button"]')){
        const r=e.target.getBoundingClientRect(),f=node.getBoundingClientRect();
        const scale=f.width/node.clientWidth;
        window.gaze.push({type,id:e.target.dataset.testid,x:f.x+(r.x+r.width/2)*scale,y:f.y+(r.y+r.height/2)*scale});
      }
    },true);
  });
  const follow=async button=>{
    await button.hover();
    const b=await button.boundingBox(),spot=await p.evaluate(()=>gaze.at(-1));
    assert.equal(spot?.type,'pointerover');
    assert.ok(Math.abs(spot.x-b.x-b.width/2)<2 && Math.abs(spot.y-b.y-b.height/2)<2,JSON.stringify({spot,b}));
    await button.click();
    await mic.hover();
    assert.deepEqual(await p.evaluate(()=>gaze.splice(0).map(v=>v.type)),['pointerover','pointerout']);
  };
  await mic.hover();
  await mic.click();
  assert.deepEqual(await p.evaluate(()=>gaze),[]);
  await follow(voice);
  assert.equal(await p.frameLocator('.cp-clay-frame').locator('.cp-voice-halo').count(),0);
  assert.deepEqual(await p.evaluate(()=>[hits,sends]),[['mic','voice'],0]);
  await p.evaluate(()=>sync({borealisLiteOrb:true}));
  await voice.hover();
  const halo=p.frameLocator('.cp-clay-frame').locator('.cp-voice-halo');
  await halo.waitFor({state:'attached'});
  assert.equal(await halo.locator('svg').count(),2);
  await halo.waitFor({state:'detached'});
  await p.locator('.ProseMirror').fill('草稿');
  await p.evaluate(()=>nativeVoice.replaceWith(nativeSend));
  // A stationary pointer can immediately enter the replacement send button.
  // Verify the departing voice target independently, then leave both slots.
  await p.waitForFunction(()=>gaze.some(e=>e.type==='pointerout' && e.id==='voice-start-button'));
  await mic.hover();
  const events=await p.evaluate(()=>gaze.splice(0));
  assert.deepEqual(events.filter(e=>e.id==='voice-start-button').map(e=>e.type),['pointerover','pointerout']);
  assert.equal(events.at(-1).type,'pointerout');
  await follow(send);
  assert.deepEqual(await p.evaluate(()=>[hits,sends]),[['mic','voice','send'],1]);
  await p.evaluate(()=>{nativeSend.replaceWith(nativeVoice);route('thread');});
  await frame.waitFor({state:'detached'});
  await voice.hover();
  await mic.hover();
  assert.deepEqual(await p.evaluate(()=>gaze),[]);
  await p.evaluate(()=>sync({themeFamily:'prism'}));
  await p.locator('.cp-clay-voice').waitFor({state:'detached'});
  await voice.click();
  assert.deepEqual(await p.evaluate(()=>[hits,sends]),[['mic','voice','send','voice'],1]);
});

// Studio 720 · modified 2027-01-02 · GPL-3.0-only
async function threadClock720(t){
  const p=await fixture(t,{placement:'thread',settings:{
    themeFamily:'borealis',borealisThread:true,borealisMode:'dark',borealisPalette:'terracotta',motionLevel:'smooth'}});
  await p.evaluate(()=>{
    const main=document.querySelector('main');
    main.dataset.threadTitle='时钟交互';
    main.querySelector('h1').outerHTML='<div data-app-action-timeline-scroll style="width:100%">'+
      '<article data-turn-transcript data-turn-id="clock-turn"><div data-user-message-bubble>检查工作区</div></article></div>';
    sync({});
  });
  const clock=p.locator('.cp-clay-thread-clock');
  const button=clock.locator('button[type="button"]');
  await button.waitFor();
  return {p,clock,button};
}

test('720 thread clock hover is subtle, clicks switch faces and double clicks celebrate without changing modes',async t=>{
  const {p,clock,button}=await threadClock720(t);
  const face=button.locator('.cp-clock-face'),burst=p.locator('.cp-clock-burst');
  const mode=()=>button.getAttribute('aria-pressed');
  const title=p.locator('.cp-clay-thread-title');
  const initial=await face.boundingBox(),label=await title.boundingBox();
  assert.equal(await mode(),'false');
  await button.hover();
  await p.waitForFunction(w=>document.querySelector('.cp-clock-face').getBoundingClientRect().width>w+.3,initial.width);
  await p.waitForTimeout(350);
  const hover=await face.boundingBox();
  assert.ok(hover.width>initial.width && hover.width<initial.width*1.2,JSON.stringify({initial,hover}));
  assert.deepEqual(await title.boundingBox(),label);
  assert.equal(await burst.count(),0);
  assert.equal(await mode(),'false');
  const celebrate=async expected=>{
    await button.dblclick();
    await burst.first().waitFor({state:'attached'});
    await burst.first().waitFor({state:'detached'});
    await p.waitForTimeout(350);
    assert.equal(await mode(),expected);
    assert.deepEqual(await title.boundingBox(),label);
  };
  await celebrate('false');
  await button.click();
  await p.waitForTimeout(350);
  assert.equal(await mode(),'true');
  assert.equal(await burst.count(),0);
  await celebrate('true');
  const moveThread=transform=>p.locator('[data-app-action-timeline-scroll]').evaluate((n,t)=>n.style.transform=t,transform);
  await moveThread('translateY(-200vh)');
  await p.locator('time.cp-clay-thread-clock[data-moving]').waitFor({state:'detached'});
  assert.equal(await clock.evaluate(n=>n.getAnimations({subtree:true}).length),0);
  await moveThread('');
  await p.locator('time.cp-clay-thread-clock[data-moving]').waitFor();
  await button.click();
  await p.waitForTimeout(350);
  assert.equal(await mode(),'false');
  await button.press('Enter');
  assert.equal(await mode(),'true');
  await button.press('Space');
  assert.equal(await mode(),'false');
  await p.emulateMedia({reducedMotion:'reduce'});
  await paintFrames(p);
  const before=await mode();
  await button.click();
  await p.waitForTimeout(350);
  assert.notEqual(await mode(),before);
  await button.dblclick();
  assert.equal(await burst.count(),0);
  await p.emulateMedia({reducedMotion:'no-preference'});
  await paintFrames(p);
  await button.dblclick();
  await burst.first().waitFor({state:'attached'});
  await p.evaluate(()=>sync({themeFamily:'prism'}));
  await clock.waitFor({state:'detached'});
  assert.equal(await burst.count(),0);
  assert.equal(await p.locator('[data-turn-id="clock-turn"]').count(),1);
});

test('720 thread clock hands match local time, including the hour fraction and midnight rollover',async t=>{
  const {p,clock,button}=await threadClock720(t);
  await button.press('Enter');
  const dial=button.locator('svg.cp-clock-dial');
  await dial.waitFor();
  const angle=async cls=>{
    const value=await dial.locator('line.'+cls).getAttribute('transform');
    const rotation=/^rotate\(\s*(-?[\d.]+)[,\s]+50[,\s]+50\s*\)$/.exec(value);
    assert.ok(rotation,value);
    return (Number(rotation[1])%360+360)%360;
  };
  for(const [day,hhmm,hour,minute] of [['02','13:16',38,96],['02','23:59',359.5,354],['03','00:00',0,0]]){
    await p.clock.setFixedTime(new Date('2027-01-'+day+'T'+hhmm+':00+08:00'));
    await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
    await p.locator('.cp-clay-thread-clock[datetime="'+hhmm+'"]').waitFor();
    assert.equal(await clock.getAttribute('datetime'),hhmm);
    assert.equal(await angle('cp-clock-hour'),hour);
    assert.equal(await angle('cp-clock-minute'),minute);
  }
  await button.press('Space');
  const digits=button.locator('.cp-clock-digital');
  await digits.waitFor();
  assert.equal((await digits.textContent()).replace(/\D/g,''),'0000');
});

test('721 Borealis composer lifts the whole editor on thread hover and explicit home input',async t=>{
  const p=await fixture(t,{placement:'thread',settings:{
    themeFamily:'borealis',borealisPalette:'terracotta',borealisMode:'dark',motionLevel:'smooth',
    borealisStage:false,homeActivity:false}});
  const field=p.locator('.ProseMirror'),surface=p.locator(composer);
  const style=async()=>{
    await p.waitForTimeout(445);
    return surface.evaluate(n=>{
      const s=getComputedStyle(n);
      return {shadow:s.boxShadow,fill:s.backgroundColor};
    });
  };
  const geometry=()=>p.evaluate(()=>{
    const editor=document.querySelector('.ProseMirror');
    const range=document.createRange();
    range.setStart(editor.firstChild,0);
    range.collapse(true);
    const elements=[editor,editor.closest('[data-composer-surface-variant]'),document.querySelector('#send'),range];
    return elements.map(el=>{
      const {x,y,width,height}=el.getBoundingClientRect();
      return [x,y,width,height];
    });
  });
  // The caret, text and controls must all move with the surface without
  // changing line wrapping, centre alignment or their local coordinates.
  const checkLift=async (prior,scale,dy)=>{
    const current=await geometry(),[x,y,w,h]=prior[1];
    const cx=x+w/2,cy=y+h/2;
    for(const [i,[left,top,width,height]] of prior.entries()){
      const expected=[cx+(left-cx)*scale,cy+(top-cy)*scale+dy,width*scale,height*scale];
      for(const [j,value] of expected.entries())assert.ok(Math.abs(value-current[i][j])<.15,
        'element '+i+' expected '+expected+' got '+current[i]);
    }
  };
  await field.evaluate(n=>n.textContent='输入示例');
  await p.locator('[data-cp-clay-depth=thread]').waitFor();
  const rest=await style(),bounds=await geometry();
  assert.notEqual(rest.shadow,'none');
  await field.hover();
  const raised=await style();
  assert.notEqual(raised.shadow,rest.shadow);
  assert.equal(raised.fill,rest.fill);
  await field.click();
  const focused=await style();
  assert.notEqual(focused.fill,rest.fill);
  await checkLift(bounds,1.003,-1);
  await p.mouse.move(15,20);
  assert.notEqual((await style()).shadow,focused.shadow);
  await field.blur();
  assert.deepEqual(await style(),rest);
  assert.deepEqual(await geometry(),bounds);
  await p.evaluate(()=>route('home'));
  await p.locator('[data-cp-clay-depth=home]').waitFor();
  const idle=await style(),before=await geometry();
  await field.hover();
  assert.deepEqual(await style(),idle);
  await field.click();
  const lift=await style();
  assert.notEqual(lift.shadow,idle.shadow);
  await checkLift(before,1.012,0);
  await p.mouse.move(12,15);
  assert.deepEqual(await style(),lift);
  await field.blur();
  assert.deepEqual(await style(),idle);
  assert.deepEqual(await geometry(),before);
  await field.focus();
  assert.deepEqual(await style(),idle);
  await p.keyboard.insertText('再试');
  assert.deepEqual(await style(),lift);
  await p.evaluate(()=>sync({performanceMode:true}));
  await p.locator('[data-cp-clay-depth]').waitFor({state:'detached'});
  assert.equal(await p.locator('[data-cp-clay-engaged]').count(),0);
  await p.evaluate(()=>sync({performanceMode:false,borealisMode:'light'}));
  await p.locator('[data-cp-clay-depth=home]').waitFor();
  await p.evaluate(()=>{document.querySelector('[data-composer-placement]').className='messaging-embedded';route('thread');});
  await p.locator('[data-cp-clay-depth]').waitFor({state:'detached'});
  await p.evaluate(()=>{document.querySelector('[data-composer-placement]').className='';route('home');});
  await p.locator('[data-cp-clay-depth=home]').waitFor();
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.locator('[data-cp-clay-depth]').waitFor({state:'detached'});
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.locator('[data-cp-clay-depth=home]').waitFor();
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await p.locator('[data-cp-clay-depth],[data-cp-clay-engaged]').count(),0);
});

test('720 Energy saver leaves the Borealis usage rail usable and respects manual pause',async t=>{
  const p=await fixture(t,{live:true,width:1060,height:820,settings:{themeFamily:'borealis',
    borealisMode:'dark',borealisPalette:'mint',motionLevel:'smooth',borealisCli:'off',energySaver:true}});
  const f=p.frameLocator('.cp-clay-frame');
  const rail=f.locator('[data-panel="quotas"]');
  const play=f.locator('[data-action="pause"]');
  const still=f.locator('html[data-cb-still][data-clay-paused]');
  await still.waitFor();
  assert.ok(await play.isDisabled());
  assert.equal(await f.locator('.cb-ambient-dots-canvas').count(),0);
  await rail.click();
  await f.locator('#cb-quotas').waitFor();
  await p.mouse.move(50,230,{steps:4});
  assert.ok(await still.count());
  await p.evaluate(()=>sync({energySaver:false}));
  await still.waitFor({state:'detached'});
  await f.locator('.cb-ambient-dots-canvas').waitFor();
  assert.ok(await play.isEnabled());
  await play.click();
  await still.waitFor();
  await p.evaluate(()=>sync({energySaver:true}));
  await f.locator('[data-action="pause"]:disabled').waitFor();
  await p.evaluate(()=>sync({energySaver:false}));
  await f.locator('[data-action="pause"]:enabled').waitFor();
  assert.ok(await still.count());
  await play.click();
  await still.waitFor({state:'detached'});
});

// Studio 721 · The live iframe can only survive a connected, state-preserving move.
async function liveHome721(t,{legacy=false,clock=false}={}){
  const p=await fixture(t,{live:true,width:1060,height:820,placement:'thread',settings:{
    themeFamily:'borealis',borealisMode:'dark',borealisPalette:'mint',motionLevel:'smooth',borealisCli:'off'}});
  p.setDefaultTimeout(10000);
  if(legacy)await p.evaluate(()=>Object.defineProperty(Element.prototype,'moveBefore',{value:undefined,configurable:true}));
  else if(!await p.evaluate(()=>typeof Element.prototype.moveBefore==='function')){
    t.skip('Browser lacks state-preserving DOM moves');
    return;
  }
  if(clock)await p.clock.install();
  await p.evaluate(()=>route('home'));
  const frame=p.frameLocator('.cp-clay-frame');
  await frame.locator('#fluidBgCanvas').waitFor();
  await p.evaluate(()=>{
    window.firstScene=document.querySelector('.cp-clay-frame').contentDocument;
  });
  return {p,frame};
}

test('721 reuses the live scene, suspends painting in threads and rebinds suggestions to a replacement editor',async t=>{
  const scene=await liveHome721(t);
  if(!scene)return;
  const {p,frame}=scene;
  // Count actual fluid backdrop draws, including after resume. A visible canvas
  // displaying its last frame would otherwise pass the visibility checks.
  await p.evaluate(()=>{
    const ctx=firstScene.querySelector('#fluidBgCanvas').getContext('2d');
    const fill=ctx.fillRect.bind(ctx);
    window.backdropPaints=0;
    ctx.fillRect=(...args)=>{backdropPaints++;return fill(...args);};
    window.oldEditor=document.querySelector('.ProseMirror');
  });
  await p.waitForFunction(()=>backdropPaints>=2);
  await p.locator('.ProseMirror').fill('旧会话草稿');
  await p.evaluate(()=>oldEditor.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true})));
  await frame.locator('html[data-has-draft]').waitFor({state:'attached'});
  await frame.locator('[data-panel="quotas"]').click();
  await frame.locator('#cb-quotas[data-open="true"]').waitFor();
  await p.evaluate(()=>route('thread'));
  await p.locator('iframe.cp-clay-parked').waitFor({state:'attached'});
  assert.equal(await p.locator('.cp-clay-frame,[data-cb-open]').count(),0);
  assert.ok(await p.evaluate(()=>firstScene.documentElement.hasAttribute('data-cb-still') &&
    !firstScene.querySelector('#cb-quotas[data-open="true"]')));
  await paintFrames(p);
  const paused=await p.evaluate(()=>backdropPaints);
  await p.mouse.move(300,220,{steps:4});
  await p.waitForTimeout(260);
  assert.equal(await p.evaluate(()=>backdropPaints),paused);
  await p.evaluate(markup=>{
    const next=new DOMParser().parseFromString(markup,'text/html').querySelector('[data-composer-placement]');
    document.querySelector('[data-composer-placement]').replaceWith(next);
  },host);
  await frame.locator('#fluidBgCanvas').waitFor();
  assert.ok(await p.evaluate(()=>document.querySelector('.cp-clay-frame').contentDocument===firstScene));
  assert.equal(await p.locator('.cp-clay-parked').count(),0);
  await p.mouse.move(180,200,{steps:4});
  await p.waitForFunction(n=>backdropPaints>=n+3,paused);
  await frame.locator('html[data-has-draft]').waitFor({state:'detached'});
  await frame.locator('[data-panel="quotas"]').click();
  await p.locator('[data-composer-placement="home"][data-cb-open]').waitFor({state:'attached'});
  await p.keyboard.press('Escape');
  await frame.locator('.ag-br-inspire-bubble').first().click();
  assert.ok((await p.locator('.ProseMirror').textContent()).length>4);
  assert.equal(await p.evaluate(()=>oldEditor.textContent),'旧会话草稿');
  await frame.locator('html[data-has-draft]').waitFor({state:'attached'});
});

for(const [reason,patch] of [
  ['account change',null],['Prism selection',{themeFamily:'prism'}],['energy saver',{energySaver:true}],
  ['live scene disabled',{borealisLive:false}],['disposal',null]
]){
  test('721 releases the parked scene on '+reason,async t=>{
    const scene=await liveHome721(t);
    if(!scene)return;
    const {p}=scene;
    await p.evaluate(()=>route('thread'));
    await p.locator('iframe.cp-clay-parked').waitFor({state:'attached'});
    if(patch)await p.evaluate(value=>sync(value),patch);
    else if(reason==='account change')await p.evaluate(()=>dispatchEvent(new MessageEvent('message',{
      source:window,origin:location.origin,data:{type:'mcp-notification',method:'account/updated',params:{}}})));
    else await p.evaluate(()=>window.__codexPrismDispose());
    await p.locator('.cp-clay-parked,.cp-clay-frame').waitFor({state:'detached'});
    assert.ok(await p.evaluate(()=>!firstScene.defaultView?.frameElement?.isConnected));
  });
}

test('721 expires the parked scene after its 30 second reuse window',async t=>{
  const scene=await liveHome721(t,{clock:true});
  if(!scene)return;
  const {p,frame}=scene;
  await p.evaluate(()=>route('thread'));
  const parked=p.locator('iframe.cp-clay-parked');
  await parked.waitFor({state:'attached'});
  await p.clock.fastForward(31000);
  await parked.waitFor({state:'detached'});
  await p.evaluate(()=>route('home'));
  await frame.locator('#fluidBgCanvas').waitFor();
  assert.ok(await p.evaluate(()=>document.querySelector('.cp-clay-frame').contentDocument!==firstScene));
});

test('721 rebuilds a usable home when state-preserving DOM moves are unavailable',async t=>{
  const {p,frame}=await liveHome721(t,{legacy:true});
  await p.evaluate(()=>route('thread'));
  await p.locator('.cp-clay-frame').waitFor({state:'detached'});
  assert.equal(await p.locator('.cp-clay-parked').count(),0);
  await p.locator('.ProseMirror').fill('保留草稿');
  await p.evaluate(()=>route('home'));
  await frame.locator('#fluidBgCanvas').waitFor();
  assert.ok(await p.evaluate(()=>document.querySelector('.cp-clay-frame').contentDocument!==firstScene));
  await frame.locator('[data-panel="quotas"]').click();
  await frame.locator('#cb-quotas[data-open="true"]').waitFor();
  await p.keyboard.press('Escape');
  assert.equal(await p.locator('.ProseMirror').textContent(),'保留草稿');
});

test('721 text at the right of a lifted composer stays aligned with its smooth caret',async t=>{
  const p=await fixture(t,{settings:{themeFamily:'borealis',borealisMode:'light',motionLevel:'smooth',
    smoothCaret:true,borealisStage:false,homeActivity:false}});
  const field=p.locator('.ProseMirror');
  await field.click();
  await p.waitForTimeout(420);
  await p.keyboard.insertText('测量输入光标位置'.repeat(5));
  await p.locator('.cp-smooth-caret[data-codex-prism-caret-visible]').waitFor();
  await p.waitForTimeout(260);
  const [caret,text,width]=await field.evaluate(n=>[
    document.querySelector('.cp-smooth-caret').getBoundingClientRect().left,
    getSelection().getRangeAt(0).getBoundingClientRect().left,n.getBoundingClientRect().left]);
  assert.ok(text-width>400);
  assert.ok(Math.abs(caret-text)<1.5,'caret '+caret+', range '+text);
});

test('721 loads local artwork once on idle and reserves the home rail before the assets arrive',async t=>{
  const p=await fixture(t,{placement:'thread',settings:{themeFamily:'borealis',borealisMode:'dark',
    motionLevel:'smooth',energySaver:true}});
  await p.exposeFunction('readPendingScene',()=>borealisBundle());
  await p.evaluate(()=>{
    window.calls=[];
    window.__codexPrismHostCall=wire=>calls.push(JSON.parse(wire).type);
    sync({});
  });
  await p.waitForTimeout(120);
  assert.equal(await p.evaluate(()=>calls.includes('borealisStage')),false);
  await p.evaluate(()=>sync({energySaver:false}));
  await p.waitForFunction(()=>calls.includes('borealisStage'));
  assert.equal(await p.locator('.cp-clay-frame,.cp-clay-parked').count(),0);
  await p.evaluate(()=>route('home'));
  const placement=p.locator('[data-cp-clay-input]');
  await placement.waitFor();
  const first=await placement.boundingBox();
  await p.evaluate(async()=>Function(await readPendingScene())());
  await p.frameLocator('.cp-clay-frame').locator('.ag-br-home-title').waitFor();
  await paintFrames(p);
  assert.equal(await p.evaluate(()=>calls.filter(x=>x==='borealisStage').length),1);
  assert.equal(await p.evaluate(()=>calls.some(x=>['studioActivity','studioQuota'].includes(x))),false);
  assert.deepEqual(await placement.boundingBox(),first);
});

// ChatGPT keeps the find marker even on its landing page. The feed has
// no layout box and there is no Codex project rail or separate input row.
const chatHome722=host.replace('</style>',`
  .feed{display:contents}
  .heading-xl{font-size:28px;line-height:36px;margin-bottom:24px}
  form[data-chatgpt-composer]{max-width:640px;margin:0}
  form [data-composer-surface-variant]{padding:7px 8px;border-radius:22px}
  form [data-composer-body],form [data-composer-trailing-controls]{gap:6px}
  form [data-composer-input-layout]{min-height:20px;min-width:0;flex:1}
  form .ProseMirror{min-height:20px;overflow-wrap:anywhere;white-space:pre-wrap}
  form button{min-width:30px;height:30px;flex:none}
</style>`).replace(/<h1>[\s\S]*?<\/main>/,`
  <div class="feed" data-app-shell-active-page="true" id="chat">
    <div class="GreetingRegion-abc"><div class="heading-xl">今天想聊点什么？</div></div>
    <form data-chatgpt-composer="true" data-composer-placement="home" data-thread-find-composer="true">
      <div data-role="composer"><div data-composer-surface-variant="default" data-composer-layout="single-line">
        <div data-composer-body>
          <button type="button" data-composer-leading-controls>＋</button>
          <div data-composer-input-layout="single-line" data-rich-text-layout>
            <div class="ProseMirror" role="textbox" contenteditable="true" aria-label="询问 ChatGPT"><br></div>
          </div>
          <div data-composer-trailing-controls>
            <button type="button" data-selected-reasoning-effort="medium">6.3 Astra <span data-reasoning-effort="medium">中</span></button>
            <button type="button" data-dictation-button aria-label="听写">◉</button>
            <button type="button" data-composer-voice-start aria-label="开启语音聊天"><svg width="16" height="16"></svg></button>
          </div>
        </div>
      </div></div>
    </form>
  </div>
</main>`);
const chatSettings722={statsLayout:'auto',motionLevel:'smooth',intensity:81,ripple:'home',
  mascot:{enabled:true,group:'quad'}};

async function chatHits722(p){
  const hits=await p.locator('form [data-composer-body] :is(button,.ProseMirror)').evaluateAll(nodes=>
    nodes.map(n=>{
      const r=n.getBoundingClientRect();
      return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }));
  assert.deepEqual(hits,[true,true,true,true,true]);
}

// Retain the inactive tab and its editor so stale bindings are observable.
async function switchHome722(p,id){
  await p.evaluate(({id,markup})=>{
    if(!document.getElementById('work')){
      const tab=document.createElement('div');
      tab.id='work';
      tab.append(new DOMParser().parseFromString(markup,'text/html').querySelector('[data-composer-placement]'));
      document.querySelector('main').append(tab);
    }
    for(const n of document.querySelectorAll('#chat,#work')){
      n.dataset.appShellActivePage=String(n.id===id);
      n.style.display=n.id===id?'contents':'none';
    }
  },{id,markup:host});
  await p.locator('#'+id+' [data-cp-home-placement]').waitFor();
  assert.equal(await p.locator('[data-cp-home-placement]').count(),1);
}

test('722 Prism ChatGPT home labels Codex usage and preserves the compact editor and wrapped draft',async t=>{
  const p=await fixture(t,{markup:chatHome722,settings:chatSettings722});
  await p.locator(ready).waitFor();
  await p.locator('form #codex-prism-mascot-host canvas').first().waitFor();
  await p.locator('canvas.cp-runes').waitFor();
  assert.equal(await p.locator(ready+' .cp-activity-title').innerText(),'Codex 用量');
  assert.equal(await p.locator('form '+card+',[data-composer-utility-rail]').count(),0);
  const draft='中文草稿'.repeat(24);
  for(const value of ['',draft]){
    if(value){
      await p.locator('.ProseMirror').fill(value);
      await p.evaluate(()=>{
        document.querySelector('[data-composer-layout]').dataset.composerLayout='multiline';
        document.querySelector('[data-composer-input-layout]').dataset.composerInputLayout='multiline';
      });
    }
    await paintFrames(p);
    const box=await p.locator(composer).boundingBox(),panel=await p.locator(ready).boundingBox();
    assert.ok(value?box.height>44:box.height===44,JSON.stringify(box));
    assert.ok(box.y-panel.y-panel.height>=40 && box.y+box.height<=p.viewportSize().height,JSON.stringify({box,panel}));
    assert.equal(await p.locator('.cp-usage,[data-cp-stats=inline]').count(),0);
    await chatHits722(p);
  }
  assert.equal(await p.locator('.ProseMirror').textContent(),draft);
  assert.equal(await p.evaluate(()=>requests.length),1);
});

test('722 cold calendar can paint and leave before the first glyph atlas starts',async t=>{
  const p=await fixture(t,{markup:chatHome722,placement:'thread',settings:chatSettings722});
  await paintFrames(p);
  await p.evaluate(()=>{
    window.runeStarts=0;
    let leaving=false;
    window.homeObserver=new MutationObserver(changes=>{
      for(const change of changes)for(const node of change.addedNodes)
        if(node.matches?.('canvas.cp-runes'))window.runeStarts++;
      if(!leaving && document.getElementById('codex-prism-activity')){
        leaving=true;
        requestAnimationFrame(()=>route('thread'));
      }
    });
    homeObserver.observe(document.querySelector('main'),{subtree:true,childList:true});
    route('home');
  });
  await p.locator('form[data-composer-placement="thread"]').waitFor();
  await paintFrames(p);
  assert.equal(await p.evaluate(()=>window.runeStarts),0);
  assert.equal(await p.locator(card+',canvas.cp-runes').count(),0);
  await p.evaluate(()=>route('home'));
  await p.locator('canvas.cp-runes').waitFor();
  assert.equal(await p.evaluate(()=>{homeObserver.disconnect();return window.runeStarts;}),1);
});

test('722 ChatGPT reuses its form across thread, home, Dot and conflicting find markers',async t=>{
  const p=await fixture(t,{markup:chatHome722,placement:'thread',settings:chatSettings722});
  const onHome=async()=>{
    await p.locator(ready).waitFor();
    await p.locator('canvas.cp-runes').waitFor();
    assert.equal(await p.locator('form[data-cp-home-placement]').count(),1);
  };
  const offHome=async()=>{
    await paintFrames(p);
    assert.equal(await p.locator(card+',canvas.cp-runes,[data-cp-home-placement]').count(),0);
  };
  await offHome();
  assert.equal(await p.evaluate(()=>requests.length),0);
  await p.evaluate(()=>route('home'));
  await onHome();
  await p.evaluate(()=>route('thread'));
  await offHome();
  await p.evaluate(()=>route('home'));
  await onHome();
  for(const attr of ['data-thread-find-composer','data-thread-scroll-footer','data-codex-window-type']){
    await p.locator('#chat').evaluate((el,name)=>el.setAttribute(name,name==='data-codex-window-type'?'dot':'true'),attr);
    await offHome();
    await p.locator('#chat').evaluate((el,name)=>el.removeAttribute(name),attr);
    await onHome();
  }
  for(const [tab,title] of [['work','活动热力图'],['chat','Codex 用量']]){
    await switchHome722(p,tab);
    await p.locator('#'+tab+' '+ready).waitFor();
    assert.equal(await p.locator(card+' .cp-activity-title').innerText(),title);
    assert.equal(await p.locator(card).count(),1);
  }
  await p.locator('form').evaluate(form=>form.removeAttribute('data-chatgpt-composer'));
  await offHome();
});

test('722 Borealis ChatGPT forwards voice hover and focus only from the active native home',async t=>{
  const p=await fixture(t,{markup:chatHome722,live:true,settings:{...chatSettings722,
    themeFamily:'borealis',borealisLive:true,borealisLiteOrb:false,borealisCli:'off'}});
  const frame=p.frameLocator('iframe.cp-clay-frame'),editor=p.locator('form .ProseMirror');
  const voice=p.locator('form [data-composer-voice-start]');
  const firstPrompt=frame.locator('.ag-br-inspire-bubble').first();
  await frame.locator('#orb').waitFor();
  await firstPrompt.waitFor({state:'attached'});
  assert.equal(await firstPrompt.textContent(),'整理思路');
  await p.locator('form [data-cp-clay-voice=home]').waitFor();
  assert.equal(await p.locator('.heading-xl').evaluate(n=>getComputedStyle(n).visibility),'hidden');
  assert.equal(await p.locator(card+',#codex-prism-mascot-host').count(),0);
  await chatHits722(p);
  await voice.evaluate(button=>{
    window.events722=[];
    const d=document.querySelector('.cp-clay-frame').contentDocument;
    d.addEventListener('pointerover',e=>{if(e.target.dataset.testid==='voice-start-button')events722.push('hover');});
    d.addEventListener('focusin',e=>{if(e.target.dataset.testid==='agent-input-box')events722.push('focus');});
    button.addEventListener('click',e=>{if(e.isTrusted && !e.defaultPrevented)events722.push('voice');});
  });
  await voice.hover();
  await voice.click();
  assert.deepEqual(await p.evaluate(()=>events722.filter(e=>e!=='focus')),['hover','voice']);
  await p.evaluate(()=>events722.length=0);
  await editor.click();
  assert.ok(await editor.evaluate(n=>document.activeElement===n));
  assert.deepEqual(await p.evaluate(()=>events722),['focus']);
  assert.equal(await p.locator('form [data-cp-clay-engaged]').count(),1);
  await p.keyboard.insertText('ChatGPT 草稿');
  await frame.locator('html[data-has-draft]').waitFor({state:'attached'});
  await switchHome722(p,'work');
  await p.locator('#work [data-cp-clay-input]').waitFor();
  assert.equal(await firstPrompt.textContent(),'梳理近期改动');
  await frame.locator('html[data-has-draft]').waitFor({state:'detached'});
  assert.equal(await p.locator('form[data-cp-clay-input]').count(),0);
  await p.locator('#work .ProseMirror').fill('Codex 草稿');
  await switchHome722(p,'chat');
  await p.locator('form[data-cp-clay-input]').waitFor();
  await frame.locator('html[data-has-draft]').waitFor({state:'attached'});
  assert.equal(await p.locator('[data-cp-clay-input]').count(),1);
  assert.equal(await firstPrompt.textContent(),'整理思路');
  assert.match(await frame.locator('[data-panel=overview]').textContent(),/Codex 用量/);
  assert.equal(await editor.textContent(),'ChatGPT 草稿');
  assert.equal(await p.locator('#work .ProseMirror').textContent(),'Codex 草稿');
  await chatHits722(p);
});

test('722 a quick return keeps the rendered panel and rune atlas but saving power releases the canvas',async t=>{
  const p=await fixture(t,{markup:chatHome722,settings:chatSettings722});
  await p.locator(ready).waitFor();
  await p.locator('.cp-runes').waitFor();
  await p.evaluate(()=>{
    window.panel722=document.querySelector('#codex-prism-activity');
    window.tile722=panel722.querySelector('.cp-day');
    window.field722=document.querySelector('.cp-runes');
    route('thread');
  });
  await p.locator(card).waitFor({state:'detached'});
  await p.locator('.cp-runes').waitFor({state:'detached'});
  await p.evaluate(()=>route('home'));
  await p.locator(ready).waitFor();
  assert.ok(await p.evaluate(()=>panel722.isConnected && tile722.isConnected && field722.isConnected));
  assert.equal(await p.evaluate(()=>requests.length),1);
  await p.evaluate(()=>route('thread'));
  await p.locator('.cp-runes').waitFor({state:'detached'});
  await p.evaluate(()=>{sync({energySaver:true});route('home');});
  await p.locator(ready).waitFor();
  assert.equal(await p.locator('.cp-runes').count(),0);
  await p.evaluate(()=>sync({energySaver:false}));
  await p.locator('.cp-runes').waitFor();
  assert.ok(await p.evaluate(()=>!field722.isConnected));
});

test('722 home options can remain off and the prompt only writes a native empty draft',async t=>{
  const p=await fixture(t,{markup:chatHome722,live:true,settings:{
    homeActivity:false,themeFamily:'borealis',motionLevel:'smooth',borealisLive:true,borealisStage:false}});
  await paintFrames(p);
  assert.equal(await p.locator(card+',.cp-borealis-stage,[data-cp-clay-input]').count(),0);
  assert.equal(await p.locator('.heading-xl').evaluate(n=>getComputedStyle(n).visibility),'visible');
  await p.evaluate(()=>{
    window.submissions=0;
    document.querySelector('form').addEventListener('submit',e=>{submissions++;e.preventDefault();});
    sync({borealisStage:true});
  });
  const frame=p.frameLocator('.cp-clay-frame');
  await frame.locator('.ag-br-inspire-bubble').first().click();
  assert.match(await p.locator('form .ProseMirror').innerText(),/理清思路/);
  assert.deepEqual(await p.evaluate(()=>[submissions,requests.length]),[0,0]);
  await p.evaluate(()=>sync({themeFamily:'prism'}));
  await p.locator('.cp-borealis-stage').waitFor({state:'detached'});
  assert.equal(await p.locator(card).count(),0);
  assert.match(await p.locator('form .ProseMirror').innerText(),/理清思路/);
});

test('722 leaving mid-decode keeps the same 3D orb after the startup watchdog fires',async t=>{
  const p=await fixture(t,{markup:chatHome722,settings:{themeFamily:'borealis',motionLevel:'smooth',
    borealisLive:true,borealisLiteOrb:false,borealisCli:'off'}});
  if(!await p.evaluate(()=>typeof Element.prototype.moveBefore==='function')){
    t.skip('Browser lacks state-preserving DOM moves');
    return;
  }
  await p.locator('[data-cp-clay-input]').waitFor();
  await p.evaluate(script=>{
    const accept=window.__codexPrismBorealis;
    const gate=new Promise(resolve=>window.finishDecode=resolve);
    window.__codexPrismBorealis=(load,...args)=>accept((w,...rest)=>{
      const original=w.HTMLImageElement.prototype.decode;
      w.HTMLImageElement.prototype.decode=async function(){
        if(this.src.startsWith('data:image/webp')){
          window.loadingOrb=w.document.querySelector('#orb');
          await gate;
        }
        return original.call(this);
      };
      load(w,...rest);
    },...args);
    Function(script)();
  },borealisBundle());
  await p.waitForFunction(()=>window.loadingOrb);
  await p.evaluate(()=>route('thread'));
  await p.locator('.cp-clay-parked').waitFor({state:'attached'});
  await p.waitForTimeout(1600);
  assert.ok(await p.evaluate(()=>document.querySelector('.cp-clay-parked')?.contentDocument.querySelector('#orb')===loadingOrb));
  await p.evaluate(()=>{finishDecode();route('home');});
  await p.waitForFunction(()=>document.querySelector('.cp-clay-frame')?.contentDocument.querySelector('#orb')?.style.opacity!=='0' &&
    document.querySelector('.cp-clay-frame')?.contentDocument.querySelector('#orb')===loadingOrb);
});

// The native ChatGPT empty thread can use exactly the same form, footer
// and find marker as a populated conversation. Only the outer class changes.
const centeredChat723=chatHome722.replace('</style>',`
  main{padding:0}
  .pane723,.scroll723{position:relative;width:100%;height:100%;overflow:hidden}
  .scroll723{overflow-y:auto}
  .footer723{position:absolute;inset-inline:0;bottom:0;z-index:20;pointer-events:none}
  .footer723:is([class~="sm:home-composer-centered"],.home-composer-anchor){top:0;display:flex;flex-direction:column;justify-content:safe center}
  .footer723:has([data-thread-composer-backdrop])::before{content:"";position:absolute;inset:50% 0 0;background:linear-gradient(transparent,black)}
  [data-thread-scroll-footer]{position:relative;flex-shrink:0;width:100%}
  .thread-composer-column{width:min(640px,100% - 32px);margin-inline:auto}
  [data-pip-obstacle]{position:relative;z-index:10;display:flex;flex-direction:column}
  [data-pip-obstacle]>*{pointer-events:auto}
  .heading-xl{font-weight:400;text-align:center}
  .heading-wrap723{display:contents}
</style>`).replace(/<div class="feed"[\s\S]*?<form data-chatgpt-composer="true"/,`
  <div data-app-shell-main-pane class="pane723">
  <div class="feed" data-app-shell-active-page="true" id="chat">
   <div data-app-action-timeline-scroll class="thread-scroll-container scroll723">
    <div id="turns723"></div>
    <div class="footer723 sm:home-composer-centered sm:inset-y-0">
     <div data-thread-scroll-footer="true">
       <div class="thread-composer-column">
        <div data-pip-obstacle="thread-footer" data-thread-composer-backdrop>
         <div class="heading-wrap723"><h2 class="heading-xl">今天有什么安排？</h2></div>
         <div data-thread-find-composer="true" class="feed"><form data-chatgpt-composer=""`)
  .replace('</form>','</form></div></div></div></div></div></div></div>');

test('723 ChatGPT centered empty thread mounts Borealis and responds to a class-only bottom transition',async t=>{
  const p=await fixture(t,{markup:centeredChat723,placement:'thread',live:true,width:842,height:812,
    settings:{...chatSettings722,themeFamily:'borealis',borealisLive:true,borealisPalette:'terracotta',
      borealisStage:true,borealisFps:60,borealisCli:'off'}});
  const form=p.locator('form'),outer=p.locator('.footer723'),stage=p.locator('.cp-borealis-stage');
  const live=p.frameLocator('.cp-clay-frame');
  await live.locator('#orb').waitFor();
  await live.locator('.ag-br-inspire-bubble').first().waitFor();
  assert.equal(await live.locator('.ag-br-inspire-bubble').first().textContent(),'整理思路');
  assert.equal(await form.getAttribute('data-composer-placement'),'thread');
  assert.equal(await p.locator('.heading-xl').isVisible(),false);
  assert.equal(await outer.evaluate(n=>getComputedStyle(n,'::before').content),'none');
  assert.equal(await p.locator('.cb-ambient-host,.cp-usage,#codex-prism-mascot-host').count(),0);
  const field=await form.boundingBox();
  assert.ok(field.y>812*.65 && field.y+field.height<812-70,JSON.stringify(field));
  await chatHits722(p);
  await p.locator('.ProseMirror').fill('不会丢掉的草稿');
  await outer.evaluate(n=>n.className='footer723 bottom-0');
  await stage.waitFor({state:'detached'});
  assert.equal(await p.locator('[data-cp-home-placement],[data-cp-clay-layer],[data-cp-clay-host]').count(),0);
  await outer.evaluate(n=>n.className='footer723 sm:home-composer-centered');
  await live.locator('#orb').waitFor();
  await chatHits722(p);
  assert.equal(await p.locator('.ProseMirror').textContent(),'不会丢掉的草稿');
  assert.equal(await stage.count(),1);
});

test('723 anchored ChatGPT with two find markers keeps Prism outside the form and rejects populated or floating surfaces',async t=>{
  const p=await fixture(t,{markup:centeredChat723.replace('sm:home-composer-centered','home-composer-anchor'),settings:chatSettings722});
  await p.locator(ready).waitFor();
  await p.locator('canvas.cp-runes').waitFor();
  assert.equal(await p.locator(ready+' .cp-activity-title').innerText(),'Codex 用量');
  assert.equal(await p.locator('.footer723').evaluate(n=>getComputedStyle(n,'::before').content),'none');
  assert.equal(await p.locator('form '+card).count(),0);
  await chatHits722(p);
  await p.locator('#turns723').evaluate(n=>n.innerHTML='<div data-chatgpt-conversation-turn="true">现有会话</div>');
  await p.locator(card).waitFor({state:'detached'});
  await p.locator('#turns723').evaluate(n=>n.replaceChildren());
  await p.locator(ready).waitFor();
  for(const name of ['data-floating-chat-surface','data-question-open','data-codex-window-type']){
    await p.locator('#chat').evaluate((n,k)=>n.setAttribute(k,k==='data-codex-window-type'?'dot':'true'),name);
    await p.locator(card).waitFor({state:'detached'});
    await p.locator('#chat').evaluate((n,k)=>n.removeAttribute(k),name);
    await p.locator(ready).waitFor();
  }
  assert.equal(await p.locator(card).count(),1);
});

const mergedChat723=chatHome722
  .replace('<div class="feed" data-app-shell-active-page="true" id="chat">',`
    <div id="chat" data-merged-composer-mode="chat" class="group/home-composer-layout"
      style="display:flex;flex-direction:column;justify-content:center;align-items:center;width:100%;height:100%;overflow-y:auto">`)
  .replace('<form data-chatgpt-composer="true" data-composer-placement="home"',`
    <div class="feed" data-home-feed-composer data-thread-find-composer="true"><form style="width:100%;max-width:640px"`)
  .replace('</form>','</form></div>');

test('723 ChatGPT merged home without a placement or chatgpt-composer flag gets the whole scene',async t=>{
  const p=await fixture(t,{markup:mergedChat723,live:true,width:947,height:790,
    settings:{...chatSettings722,themeFamily:'borealis',borealisLive:true,borealisStage:true,borealisCli:'off'}});
  const live=p.frameLocator('.cp-clay-frame');
  await live.locator('#orb').waitFor();
  await live.locator('.ag-br-inspire-bubble').first().waitFor();
  assert.equal(await live.locator('.ag-br-inspire-bubble').first().textContent(),'整理思路');
  assert.equal(await p.locator('.heading-xl').isVisible(),false);
  await chatHits722(p);
  await p.locator('#chat').evaluate(n=>n.setAttribute('data-merged-composer-mode','work'));
  await p.locator('.cp-borealis-stage').waitFor({state:'detached'});
  await p.locator('#chat').evaluate(n=>n.setAttribute('data-merged-composer-mode','chat'));
  await live.locator('#orb').waitFor();
  await chatHits722(p);
});

test('723 ChatGPT short window keeps its compact composer and returns to live mode when enlarged',async t=>{
  const p=await fixture(t,{markup:centeredChat723,placement:'thread',live:true,width:947,height:481,
    settings:{...chatSettings722,themeFamily:'borealis',borealisLive:true,borealisStage:true,borealisCli:'off'}});
  await p.locator('.cp-borealis-stage .cp-clay-hero').waitFor();
  assert.equal(await p.locator('.heading-xl').isVisible(),false);
  const box=await p.locator('form').boundingBox();
  assert.ok(box.y>300 && box.y+box.height<481);
  await chatHits722(p);
  await p.setViewportSize({width:947,height:790});
  await p.frameLocator('.cp-clay-frame').locator('#orb').waitFor();
  await chatHits722(p);
  await p.setViewportSize({width:947,height:481});
  await p.locator('.cp-borealis-stage .cp-clay-hero').waitFor();
  await chatHits722(p);
});

// Studio 724 · The compact ChatGPT welcome screen may have neither a form
// nor a merged-mode bit. The greeting and editor can be siblings in separate
// regions, while an old transcript is still cached in the main pane.
const desktop724=chatHome722.replace('</style>',`
  main,header{margin-left:250px}
  main{padding:0 16px}
  .center724{width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center}
  .greeting724{font:400 28px/36px system-ui;text-align:center;margin:0 0 20px}
  .editor724{width:min(640px,100%);position:relative;margin:0}
  [data-composer-surface-variant]{padding:7px 8px}
  [data-composer-body],[data-composer-trailing-controls]{gap:6px}
  [data-composer-input-layout]{min-width:0;min-height:20px;flex:1}
  .ProseMirror{min-height:20px}
  [data-composer-body] button{height:30px;min-width:30px}
  .cached724{display:none}
</style>`).replace('<div class="feed" data-app-shell-active-page="true" id="chat">',`
  <div class="cached724"><div data-turn-transcript><h1>Cached</h1></div></div>
  <div id="chat" class="center724" data-app-shell-active-page="true">`)
  .replace('<div class="GreetingRegion-abc"><div class="heading-xl">今天想聊点什么？</div></div>',
    '<h1 class="heading-xl font-normal whitespace-pre-wrap greeting724"><span data-headline="">我们从哪里开始？</span></h1>')
  .replace('<form data-chatgpt-composer="true" data-composer-placement="home" data-thread-find-composer="true">',
    '<div class="editor724" data-thread-find-composer="true">').replace('</form>','</div>');
const live724={...chatSettings722,themeFamily:'borealis',borealisLive:true,borealisPalette:'terracotta',
  borealisStage:true,borealisFps:60,borealisCli:'off'};
async function check724(p){
  await p.frameLocator('.cp-clay-frame').locator('#orb').waitFor();
  assert.equal(await p.locator('[data-cp-home-placement="chatgpt"]').count(),1);
  assert.equal(await p.locator('.greeting724').isVisible(),false);
  const field=await p.locator(composer).boundingBox();
  assert.ok(Math.abs(field.x+field.width/2-743)<2 && field.y>530 && field.y+field.height<=700,JSON.stringify(field));
  const hits=await p.locator('[data-composer-body] :is(button,.ProseMirror)').evaluateAll(ns=>ns.map(n=>{
    const r=n.getBoundingClientRect();
    return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }));
  assert.deepEqual(hits,[true,true,true,true,true]);
}
test('724 recorded ChatGPT layout mounts without a form and follows a late greeting and the first real turn',async t=>{
  const p=await fixture(t,{markup:desktop724,width:1236,height:790,live:true,settings:live724});
  await check724(p);
  await p.locator('.ProseMirror').fill('保留输入');
  await p.evaluate(()=>{
    window.saved=document.querySelector('.greeting724');
    saved.remove();
    const turn=document.createElement('div');
    turn.setAttribute('data-chatgpt-conversation-turn','true');
    turn.append(saved.cloneNode(true));
    document.getElementById('chat').prepend(turn);
  });
  await p.locator('.cp-borealis-stage').waitFor({state:'detached'});
  assert.equal(await p.locator('.greeting724').isVisible(),true);
  await p.locator('[data-chatgpt-conversation-turn]').evaluate(n=>n.remove());
  await paintFrames(p);
  assert.equal(await p.locator('.cp-borealis-stage').count(),0);
  await p.evaluate(()=>document.getElementById('chat').prepend(saved));
  await check724(p);
  assert.equal(await p.locator('.ProseMirror').textContent(),'保留输入');
});

test('724 ChatGPT split welcome regions work with an unmarked form and missing merged-mode bit',async t=>{
  const html=desktop724.replace('class="center724"','class="center724 group/home-composer-layout" data-anchor-first-row="auto-single-line"')
    .replace('<div class="editor724" data-thread-find-composer="true">','<form class="editor724" data-thread-find-composer="true">')
    .replace('</div>\n  </div>\n</main>', '</form>\n  </div>\n</main>');
  const p=await fixture(t,{markup:html,width:1236,height:790,live:true,settings:live724});
  await check724(p);
  await p.evaluate(()=>sync({themeFamily:'prism',homeActivity:true}));
  await p.locator(ready).waitFor();
  assert.equal(await p.locator('form '+card).count(),0);
  assert.equal(await p.locator(ready+' .cp-activity-title').innerText(),'Codex 用量');
  assert.equal(await p.locator('.greeting724').isVisible(),true);
  assert.equal(await p.locator('.cp-borealis-stage').count(),0);
});

// Three native grid rows with display:contents in front of a compact form.
// The last row is a reserved sibling, not a child of the editor.
const grid724=desktop724.replace('</style>',`
  .center724{width:min(640px,100%);display:grid;grid-template-rows:minmax(0,1fr) auto minmax(0,1fr)}
  .GreetingRegion-test{display:flex;flex-direction:column;justify-content:end;height:100%}
  .ComposerPosition-test{position:relative}
  .ComposerChrome-test{position:relative;min-width:0}
  .home-composer-thread-row{display:flex;flex-direction:column;position:relative}
  .contents{display:contents}
</style>`)
  .replace('<div id="chat" class="center724"',`<div class="contents group/home-composer-layout">
    <div id="chat" class="center724 sm:home-composer-centered" data-anchor-first-row="auto-single-line"`)
  .replace('<h1 class="heading-xl','<div class="GreetingRegion-test"><h1 class="heading-xl')
  .replace('<div class="editor724" data-thread-find-composer="true">',`</div>
    <div class="ComposerPosition-test"><div class="ComposerChrome-test"><div class="home-composer-thread-row">
    <div data-home-feed-composer class="contents"><div class="contents"><div class="contents">
    <form class="editor724" data-thread-find-composer="true">`)
  .replace('</div>\n  </div>\n</main>',`</form></div></div></div></div></div></div>
    <div data-home-below-composer></div></div></div></main>`);

test('724 three-row ChatGPT grid hands off the same editor to both themes and the compatibility shortcut',async t=>{
  const p=await fixture(t,{markup:grid724,width:1236,height:790,live:true,settings:live724});
  await check724(p);
  await p.keyboard.press('Alt+Shift+p');
  await p.locator('[data-tab=appearance]').click();
  await p.getByRole('button',{name:'检查当前窗口'}).click();
  const rows=p.locator('.compat-results');
  await rows.waitFor();
  for(const name of ['新聊天布局','互动首页','实时 3D']){
    assert.match(await rows.locator('.setting').filter({hasText:name}).innerText(),/已识别/);
  }
  await p.keyboard.press('Escape');
  await p.evaluate(()=>sync({themeFamily:'prism',homeActivity:true}));
  await p.locator(ready).waitFor();
  const panel=await p.locator(card).boundingBox(), field=await p.locator(composer).boundingBox();
  assert.ok(panel.y>=43 && panel.y+panel.height<=field.y && field.y+field.height<=780, JSON.stringify({panel,field}));
  assert.equal(await p.locator('form '+card).count(),0);
  await p.evaluate(()=>sync({themeFamily:'borealis'}));
  await check724(p);
});

test('724 greeting detection excludes actual transcripts, work, Dot, dialogs and floating chats',async t=>{
  const p=await fixture(t,{markup:desktop724.replace('id="chat"','id="chat" data-merged-composer-mode="work"'),
    width:1236,height:790,live:true,settings:live724});
  await paintFrames(p);
  for(const [k,v] of [['data-merged-composer-mode','work'],['role','dialog'],['data-floating-chat-surface','true'],
    ['data-codex-window-type','dot'],['data-question-open','true'],['data-chatgpt-conversation-turn','true']]){
    await p.locator('#chat').evaluate((node,[key,value])=>{
      for(const attr of [...node.attributes])if(!['class','id','data-app-shell-active-page'].includes(attr.name))node.removeAttribute(attr.name);
      node.setAttribute(key,value);
    },[k,v]);
    await paintFrames(p);
    assert.equal(await p.locator('.cp-borealis-stage,[data-cp-home-placement]').count(),0,k);
  }
});

test('724 native grid survives a hidden greeting, draft expansion and a cached inactive page',async t=>{
  const p=await fixture(t,{markup:grid724.replace('data-thread-find-composer="true"','data-thread-find-composer="true" data-composer-placement="thread"'),
    width:1236,height:790,live:true,settings:live724});
  await check724(p);
  await p.locator('.ProseMirror').fill('输入时保留');
  await p.evaluate(()=>{
    window.greetingNode=document.querySelector('.greeting724');
    greetingNode.remove();
    window.originalFrame=document.querySelector('.cp-clay-frame');
    document.querySelector('[data-composer-surface-variant]').dataset.composerLayout='multiline';
    document.querySelector('[data-composer-input-layout]').dataset.composerInputLayout='multiline';
  });
  await paintFrames(p);
  assert.equal(await p.evaluate(()=>originalFrame===document.querySelector('.cp-clay-frame')),true);
  await p.evaluate(()=>document.querySelector('.GreetingRegion-test').append(greetingNode));
  await check724(p);
  await p.locator('#chat').evaluate(n=>n.dataset.appShellActivePage='false');
  await p.locator('.cp-borealis-stage').waitFor({state:'detached'});
  await p.locator('#chat').evaluate(n=>n.dataset.appShellActivePage='true');
  await check724(p);
  assert.equal(await p.locator('.ProseMirror').textContent(),'输入时保留');
});

test('724 detached-looking compact editor inside a normal main shell can share a welcome layout with hidden stale turns',async t=>{
  const html=desktop724.replace('data-thread-find-composer="true"','data-codex-composer-root data-composer-placement="thread"')
    .replace('<div class="cached724">','<div class="cached724" data-app-shell-active-page="false">');
  const p=await fixture(t,{markup:html,width:1236,height:790,live:true,settings:live724});
  await check724(p);
  await p.locator('#chat').evaluate(n=>n.insertAdjacentHTML('afterbegin','<div data-chatgpt-assistant-response>Message</div>'));
  await p.locator('.cp-borealis-stage').waitFor({state:'detached'});
  assert.equal(await p.locator('[data-cp-chat-greeting],[data-cp-home-placement]').count(),0);
});

test('724 first resumed ChatGPT frame positions the editor after retiring the conversation clock',async t=>{
  const p=await fixture(t,{markup:grid724,width:1236,height:790,live:true,settings:{...live724,borealisThread:true}});
  await check724(p);
  await p.locator('.ProseMirror').fill('草稿');
  await paintFrames(p);
  const y=await p.locator(composer).evaluate(n=>n.getBoundingClientRect().y);
  await p.locator('#chat').evaluate(n=>n.insertAdjacentHTML('afterbegin','<div data-chatgpt-conversation-turn><p>Turn</p></div>'));
  await p.locator('.cp-clay-thread').waitFor({state:'attached'});
  const first=await p.evaluate(async selector=>{
    document.querySelector('[data-chatgpt-conversation-turn]').remove();
    for(let i=0;i<30;i++){
      await new Promise(requestAnimationFrame);
      if(document.querySelector('.cp-clay-frame'))return document.querySelector(selector).getBoundingClientRect().y;
    }
  },composer);
  assert.ok(Math.abs(first-y)<=1,JSON.stringify({first,y}));
  await check724(p);
  assert.equal(await p.locator('.ProseMirror').textContent(),'草稿');
});

// A startup form can be replaced without changing the native input's
// dimensions. Only the home container, compact editor and heading survive.
const startup725=grid724.replace('data-anchor-first-row="auto-single-line"',
  'data-anchor-first-row="auto-single-line" data-merged-composer-mode="chat"')
  .replace('class="editor724"','class="editor724" data-chatgpt-composer=""');
const account725=()=>window.dispatchEvent(new MessageEvent('message',{origin:location.origin,source:window,
  data:{type:'mcp-notification',method:'account/updated',params:{}}}));
async function replaceStartup725(p) {
  await p.evaluate(()=>{
    const chat=document.querySelector('#chat'), old=chat.querySelector('form');
    const real=old.cloneNode(true);
    for(const node of [real,...real.querySelectorAll('*')]){
      for(const attr of [...node.attributes])if(attr.name.startsWith('data-cp-'))node.removeAttribute(attr.name);
      node.removeAttribute('style');
    }
    real.removeAttribute('data-chatgpt-composer');
    real.dataset.composerPlacement='thread';
    real.insertAdjacentHTML('beforeend','<div data-composer-utility-rail><div data-responsive-home-utility-bar style="opacity:0"></div></div>');
    chat.removeAttribute('data-anchor-first-row');
    chat.removeAttribute('data-merged-composer-mode');
    old.inert=true;
    old.style.position='absolute';
    old.style.visibility='hidden';
    old.before(real);
    window.old725=old;
  });
  await paintFrames(p);
  await p.evaluate(()=>old725.remove());
  await paintFrames(p);
  assert.equal(await p.locator('[data-composer-utility-rail]').isVisible(),false);
}
test('725 ChatGPT keeps the full scene when the startup form hands off after one second',async t=>{
  const p=await fixture(t,{markup:startup725,width:1236,height:790,live:true,settings:live724});
  await check724(p);
  await p.evaluate(()=>window.scene725=document.querySelector('.cp-clay-frame').contentDocument);
  await p.waitForTimeout(1000);
  await replaceStartup725(p);
  assert.equal(await p.locator('form[data-cp-home-placement=chatgpt]').count(),1);
  await check724(p);
  assert.equal(await p.evaluate(()=>scene725===document.querySelector('.cp-clay-frame')?.contentDocument),true);
  await p.locator('.ProseMirror').fill('继续输入');
  await p.evaluate(()=>{
    document.querySelector('.greeting724').remove();
    document.querySelector('[data-composer-layout]').dataset.composerLayout='multiline';
    document.querySelector('[data-composer-input-layout]').dataset.composerInputLayout='multiline';
  });
  await paintFrames(p);
  assert.equal(await p.locator('form[data-cp-home-placement=chatgpt]').count(),1);
  await p.locator('#chat').evaluate(n=>n.insertAdjacentHTML('afterbegin','<div data-chatgpt-conversation-turn>Turn</div>'));
  await p.locator('.cp-borealis-stage').waitFor({state:'detached'});
  assert.equal(await p.locator('.ProseMirror').textContent(),'继续输入');
});
test('725 Prism follows a hydrated ChatGPT form and never takes over actual project controls',async t=>{
  const p=await fixture(t,{markup:startup725,width:1236,height:790,settings:chatSettings722});
  await p.locator(ready).waitFor();
  await replaceStartup725(p);
  assert.equal(await p.locator(ready).count(),1);
  assert.equal(await p.locator(ready+' .cp-activity-title').innerText(),'Codex 用量');
  assert.equal(await p.evaluate(()=>requests.length),1);
  await p.evaluate(()=>{
    document.querySelector('[data-composer-utility-rail]').innerHTML='<button data-composer-navigation-target="environment">Device</button>';
    document.querySelector('#chat').dataset.mergedComposerMode='work';
  });
  await paintFrames(p);
  assert.equal(await p.locator('[data-cp-home-placement=chatgpt],'+card).count(),0);
  assert.equal(await p.locator('[data-composer-navigation-target=environment]').isVisible(),true);
});
test('725 same-size ChatGPT editor recovers after a startup visibility or editor gap',async t=>{
  const p=await fixture(t,{markup:startup725,width:1236,height:790,live:true,settings:live724});
  await check724(p);
  for(const key of ['aria-hidden','inert','editor']){
    await p.evaluate(key=>{
      const n=document.querySelector('#chat');
      if(key==='editor'){
        window.field725=n.querySelector('.ProseMirror');
        field725.remove();
      }else n.setAttribute(key,'true');
      sync({});
    },key);
    await paintFrames(p);
    await p.evaluate(account725);
    await paintFrames(p);
    await p.evaluate(key=>{
      if(key==='editor')document.querySelector('[data-composer-input-layout]').append(field725);
      else document.querySelector('#chat').removeAttribute(key);
    },key);
    await paintFrames(p);
    assert.equal(await p.locator('[data-cp-home-placement=chatgpt]').count(),1,key);
    await check724(p);
  }
});
test('725 an account notification clears data immediately without restarting the active ChatGPT scene',async t=>{
  const p=await fixture(t,{markup:startup725,width:1236,height:790,live:true,settings:{...live724,homeActivity:true,borealisCli:'overview'}});
  await check724(p);
  const frame=p.frameLocator('.cp-clay-frame');
  await frame.locator('[data-panel=overview]').click();
  await frame.locator('#cb-overview .hv4-kpi-val').first().waitFor();
  await p.evaluate(()=>{
    window.saved725=document.querySelector('.cp-clay-frame').contentDocument;
    document.querySelector('.ProseMirror').focus();
  });
  await p.evaluate(account725);
  assert.equal(await p.evaluate(()=>saved725===document.querySelector('.cp-clay-frame')?.contentDocument),true);
  assert.equal(await frame.locator('#cb-overview .hv4-kpi-val').count(),0);
  assert.equal(await frame.locator('[data-panel=overview]').getAttribute('aria-expanded'),'false');
  await check724(p);
});
test('725 merged work marker can still contain a native ChatGPT single-line home with no project actions',async t=>{
  const p=await fixture(t,{markup:startup725,width:1236,height:790,live:true,settings:live724});
  await check724(p);
  await p.evaluate(()=>{
    const chat=document.querySelector('#chat');
    chat.dataset.mergedComposerMode='work';
    chat.removeAttribute('data-anchor-first-row');
    const form=chat.querySelector('form');
    form.removeAttribute('data-chatgpt-composer');
    form.dataset.composerPlacement='home';
    form.insertAdjacentHTML('afterbegin','<div data-composer-utility-rail><div data-responsive-home-utility-bar inert></div></div>');
  });
  await paintFrames(p);
  assert.equal(await p.locator('form[data-cp-home-placement=chatgpt]').count(),1);
  await check724(p);
  await p.locator('form [data-composer-utility-rail]').evaluate(n=>{
    n.innerHTML='<button data-composer-navigation-target="environment">Device</button>';
  });
  await paintFrames(p);
  assert.equal(await p.locator('[data-cp-home-placement=chatgpt]').count(),0);
});
test('725 dropping optional chat markers after initial translation cannot invalidate the same welcome form',async t=>{
  const markup=desktop724.replace('<div class="editor724"','<form data-composer-placement="home" data-chatgpt-composer class="editor724"')
    .replace('</div>\n  </div>\n</main>', '</form>\n  </div>\n</main>');
  const p=await fixture(t,{markup,width:1236,height:790,live:true,settings:live724});
  await check724(p);
  await p.evaluate(()=>{
    const h=document.querySelector('.greeting724');
    h.replaceWith(h.cloneNode(true));
    document.querySelector('form').removeAttribute('data-chatgpt-composer');
  });
  await paintFrames(p);
  assert.equal(await p.locator('[data-cp-home-placement=chatgpt]').count(),1);
  await check724(p);
});
test('725 ChatGPT prefers the real form over a still-focused startup placeholder',async t=>{
  const p=await fixture(t,{markup:startup725,width:1236,height:790,live:true,settings:live724});
  await check724(p);
  await p.evaluate(()=>{
    const old=document.querySelector('form');
    old.querySelector('.ProseMirror').focus();
    old.dataset.placeholder='1';
    old.querySelector('[data-dictation-button]').dataset.dictationButton='pending';
    const real=document.createElement('form');
    real.dataset.threadFindComposer='true';
    real.dataset.composerPlacement='home';
    real.className='editor724';
    real.innerHTML=old.innerHTML;
    real.querySelector('[data-dictation-button]').dataset.dictationButton='';
    old.style.position='absolute';
    old.before(real);
  });
  await paintFrames(p);
  assert.equal(await p.locator('[data-placeholder="1"][data-cp-home-placement]').count(),0);
  assert.equal(await p.locator('form[data-composer-placement=home][data-cp-home-placement=chatgpt]').count(),1);
  await p.locator('form[data-placeholder="1"]').evaluate(n=>n.remove());
  await check724(p);
});
