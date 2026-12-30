/* Codex Prism Mac Studio · GPL-3.0-only · 2026-12-21
 * Context vial inspired by RMvdesi/obsidian-prism. Isolated renderer fixtures. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { compileRuntimeBundle } from '../src/runtime/bundle-compiler.mjs';
import { normalizeConfig } from '../src/config/schema.mjs';

const { chromium }=createRequire(import.meta.url)('playwright-core');
let browser;
before(async()=>{
  browser=await chromium.launch({headless:true,...(process.env.PRISM_BROWSER_PATH?
    {executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'})});
});
after(async()=>browser?.close());
async function fixture(t,options={}){
  const page=await browser.newPage({viewport:{width:1060,height:620},deviceScaleFactor:2});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[]);});
  page.setDefaultTimeout(3000);
  await page.setContent(`<!doctype html><html data-theme="dark" lang="zh-CN"><style>
    main{height:580px;position:relative}
    [data-composer-surface-variant]{margin:auto;position:relative;max-width:720px;padding:10px}
    [data-composer-input-layout]{height:56px}
    [data-composer-body]{height:36px;display:flex;align-items:center;justify-content:space-between}
    [data-composer-trailing-controls]{display:flex;align-items:center;gap:8px}
    #ring{width:16px;height:16px}
    </style><div id="root"><div data-app-shell-frame>
    <aside><div data-app-action-sidebar-thread-selected="true" data-app-action-sidebar-thread-id="local:demo"></div></aside>
    <main data-app-shell-main-surface><div data-composer-placement="thread">
    <div data-composer-surface-variant="default" data-composer-layout="multiline">
      <div data-composer-input-layout="multiline"><div class="ProseMirror" contenteditable="true">draft</div></div>
      <div data-composer-body><button data-composer-leading-controls>Attach</button>
        <div data-composer-trailing-controls>
          <span id="ring" aria-label="上下文用量：63%"></span>
          <button data-selected-reasoning-effort>Model</button><button id="send">Send</button>
        </div>
      </div>
    </div></div></main></div></div></html>`);
  const cfg=normalizeConfig({language:'zh-CN',motionLevel:'smooth',intensity:0,mascot:{enabled:false},
    contextVial:true,statsLayout:'auto',cacheScope:'session',...options});
  await page.evaluate(({script,cfg})=>{
    window.changes=[];
    window.__codexPrismHostCall=s=>{
      const host=JSON.parse(s);
      if(host.type==='patchConfig')window.changes.push(host.patch);
    };
    Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
    window.sync=patch=>window.__codexPrismApplyHostState(Object.assign(cfg,patch));
    window.report=()=>window.dispatchEvent(new MessageEvent('message',{source:window,origin:location.origin,
      data:{type:'mcp-notification',method:'thread/tokenUsage/updated',hostId:'local',
        params:{threadId:'demo',turnId:'a',tokenUsage:{
          total:{inputTokens:1000,cachedInputTokens:340},last:{inputTokens:200,cachedInputTokens:160}}}}}));
  },{...compileRuntimeBundle(cfg),cfg});
  await page.waitForSelector('.cp-usage[data-cp-stats="inline"]');
  return page;
}

test('Vial tracks localized ring, zero, unknown and reduced motion without duplicating text',async t=>{
  const page=await fixture(t);
  const vial=page.locator('.cp-vial');
  await vial.waitFor();
  assert.equal(await vial.getAttribute('aria-hidden'),'true');
  for(const [label,level,band] of [['63%','63%','normal'],['83,5％','83.5%','near'],['97%','97%','high'],
      ['0%','0%','normal'],['—',null,'normal']]){
    await page.locator('#ring').evaluate((r,s)=>r.setAttribute('aria-label','上下文用量：'+s),label);
    await page.waitForFunction(v=>document.querySelector('.cp-vial')?.getAttribute('data-level')===v,level);
    assert.equal(await page.locator('.cp-usage').getAttribute('data-cp-band'),band);
    assert.equal(await page.locator('.cp-usage-context b').innerText(),level??'—');
    assert.equal(await vial.evaluate(n=>n.style.getPropertyValue('--cp-level')),level??'');
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#ring').evaluate(n=>n.setAttribute('aria-label','上下文用量：50%'));
  await page.waitForSelector('.cp-vial[data-level="50%"]');
  assert.equal(await vial.evaluate(n=>getComputedStyle(n,'::before').transitionDuration),'0s');
  await page.evaluate(()=>window.sync({contextVial:false}));
  await vial.waitFor({state:'detached'});
  assert.equal(await page.locator('.cp-usage-context b').innerText(),'50%');
});

test('Cache toggle keeps focus and writes only the explicitly chosen scope',async t=>{
  const page=await fixture(t);
  await page.evaluate(()=>window.report());
  const cache=page.locator('.cp-usage-cache');
  await page.waitForSelector('.cp-usage-cache b:text-is("34%")');
  await cache.click();
  await page.waitForSelector('.cp-usage-cache b:text-is("80%")');
  assert.match(await cache.getAttribute('aria-label'),/本次请求/);
  await cache.focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('.cp-usage-cache b:text-is("34%")');
  assert.equal(await cache.evaluate(n=>document.activeElement===n),true);
  await page.keyboard.press('Space');
  await page.waitForSelector('.cp-usage-cache b:text-is("80%")');
  assert.equal(await page.locator('.cp-cache-line[data-current] span').first().innerText(),'本次请求');
  await page.keyboard.press('Escape');
  await page.locator('#codex-prism-cache-details').waitFor({state:'detached'});
  await cache.evaluate(n=>n.click());
  assert.deepEqual(await page.evaluate(()=>window.changes),['request','session','request'].map(cacheScope=>({cacheScope})));
  assert.equal(await page.locator('.ProseMirror').innerText(),'draft');
});

test('Compact mode selects a single available metric, never covers an editor and clears samples on Off',async t=>{
  const page=await fixture(t,{statsLayout:'compact'});
  const values=()=>page.locator('.cp-usage b').allTextContents();
  assert.deepEqual(await values(),['63%']);
  await page.evaluate(()=>{window.report();document.querySelector('#ring').remove();});
  await page.waitForSelector('.cp-usage-cache b:text-is("34%")');
  assert.deepEqual(await values(),['34%']);
  const box=page.locator('[data-composer-surface-variant]');
  await box.evaluate(n=>n.dataset.composerLayout='single-line');
  await page.locator('.cp-usage').waitFor({state:'detached'});
  await box.evaluate(n=>n.dataset.composerLayout='multiline');
  await page.waitForSelector('.cp-usage-cache b:text-is("34%")');
  await page.locator('.cp-usage-cache').hover();
  await page.waitForSelector('#codex-prism-cache-details');
  await page.evaluate(()=>window.sync({statsLayout:'off'}));
  await page.locator('.cp-usage,#codex-prism-cache-details').first().waitFor({state:'detached'});
  await page.evaluate(()=>{window.report();window.sync({statsLayout:'auto'});});
  await page.waitForSelector('.cp-usage');
  assert.deepEqual(await values(),['—','—','—']);
  await page.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await page.locator('.cp-usage,.cp-vial,#codex-prism-cache-details').count(),0);
});

async function statsFixture(t,options={}) {
  const page=await fixture(t,{accent:'follow',darkPalette:'iris-dark',lightPreset:'grove-light',...options});
  await page.setViewportSize({width:790,height:500});
  await page.addStyleTag({content:`
    *{box-sizing:border-box}body{font:14px/20px system-ui;margin:0;color:var(--cp-ink);background:var(--cp-bg)}
    [data-app-shell-main-surface]{height:500px;background:radial-gradient(ellipse at 20% 90%,var(--cp-select),transparent 70%)}
    [data-composer-placement]{position:absolute;bottom:32px;width:100%}
    [data-composer-surface-variant]{padding:12px}
    [data-composer-input-layout]{color:var(--cp-muted);padding:2px 5px}
    [data-composer-body]{height:30px}
    [data-composer-leading-controls]{font-size:22px}
    [data-composer-trailing-controls]{gap:12px}
    button{background:none;border:0;color:inherit;font:inherit;padding:0}
    #send{border-radius:50%;width:30px;height:30px;font-size:20px}
    #ring{border:1px solid var(--cp-tint);border-radius:50%;width:12px;height:12px}
  `});
  await page.evaluate(()=>{
    const turnId='bbbbbbbb-1000-2222-8888-cccccccccccc';
    const turn=document.createElement('article');
    turn.dataset.contentSearchTurnKey=turnId;
    document.querySelector('main').prepend(turn);
    const model=document.querySelector('[data-selected-reasoning-effort]');
    model.innerHTML='<span data-model-selection-label>6.3 Astra</span> <span data-reasoning-effort>高</span><span hidden data-reasoning-effort>中</span>';
    document.querySelector('[data-composer-leading-controls]').textContent='＋';
    document.querySelector('.ProseMirror').textContent='询问下一步';
    const send=document.getElementById('send');send.type='submit';send.textContent='↑';
    const ring=document.getElementById('ring');
    ring.setAttribute('aria-label','上下文用量 53%');
    window.relayed=0;ring.addEventListener('pointerover',()=>relayed++);
    window.notify=(method,params,hostId='local',origin=location.origin)=>window.dispatchEvent(new MessageEvent('message',
      {source:window,origin,data:{type:'mcp-notification',method,hostId,params}}));
    window.tokens=(outputTokens,used,capacity=258400)=>notify('thread/tokenUsage/updated',{threadId:'demo',turnId,
      tokenUsage:{total:{inputTokens:10000,cachedInputTokens:9260,outputTokens},last:{totalTokens:used},modelContextWindow:capacity}});
    window.quota=(used,hostId='local',origin=location.origin)=>notify('account/rateLimits/updated',{rateLimitsByLimitId:{codex:{
      limitId:'codex',primary:{windowDurationMins:10080,usedPercent:91},secondary:{windowDurationMins:300,usedPercent:used}
    }}},hostId,origin);
    const real=performance.now.bind(performance);
    let now=1000;
    Object.defineProperty(performance,'now',{configurable:true,value:()=>now});
    tokens(100,136900);now=3500;tokens(239,136952);
    Object.defineProperty(performance,'now',{configurable:true,value:real});
  });
  await page.locator('.cp-usage-limit strong:text-is("258.4k")').waitFor();
  return page;
}
const card='#codex-prism-window-details';
const chip='.cp-usage-context';
test('Context tube shows matched counts, speed, selected cache and real limits without a native double tooltip',async t=>{
  const p=await statsFixture(t);
  await p.evaluate(()=>quota(20));
  await p.locator(chip).hover();
  const panel=p.locator(card);
  await panel.waitFor();
  assert.equal(await p.evaluate(()=>relayed),0);
  assert.equal(await p.locator(chip).evaluate(n=>getComputedStyle(n).cursor),'default');
  assert.equal(await p.locator('.cp-window-model').innerText(),'6.3 Astra');
  assert.equal(await p.locator('.cp-window-tokens').innerText(),'136,952 / 258,400 tokens');
  assert.equal(await p.locator('.cp-consumed').innerText(),'53% 已用 · 47% 剩余');
  assert.equal(await p.locator('.cp-window-speed strong').innerText(),'≈55.6 tok/s');
  assert.equal(await p.locator('.cp-window-cache strong').innerText(),'92.6%');
  assert.deepEqual(await p.locator('.cp-window-quota strong').allTextContents(),['80%','9%']);
  const box=await panel.boundingBox(),trigger=await p.locator(chip).boundingBox();
  assert.ok(box.y>=8 && box.y+box.height<trigger.y && box.x+box.width<=782);
  const shade=()=>p.locator('.cp-liquid').evaluate(n=>getComputedStyle(n).backgroundImage);
  const dark=await shade();
  const composer=await p.locator('[data-composer-surface-variant]').boundingBox();
  assert.ok(box.y+box.height<composer.y);
  assert.equal(await p.locator('.ProseMirror').evaluate(n=>{
    const b=n.getBoundingClientRect();
    return n.contains(document.elementFromPoint(b.left+b.width*.75,b.top+6));
  }),true);
  if(process.env.PRISM_PREVIEW){
    await p.waitForTimeout(340);
    await p.screenshot({path:process.env.PRISM_PREVIEW+'/meter.png',clip:{x:0,y:0,width:790,height:500}});
  }
  await p.evaluate(()=>sync({themeMode:'light'}));
  assert.notEqual(await shade(),dark);
  if(process.env.PRISM_PREVIEW){
    await p.waitForTimeout(360);
    await p.screenshot({path:process.env.PRISM_PREVIEW+'/meter-light.png',clip:{x:0,y:0,width:790,height:500}});
  }
  await panel.hover();
  await p.keyboard.press('Escape');
  await panel.waitFor({state:'detached'});
  await p.locator('.cp-usage-limit').hover();
  await panel.waitFor();
  await p.locator('.cp-usage-cache').hover();
  assert.equal(await panel.count(),0);
  await p.locator('#codex-prism-cache-details').waitFor();
  await p.locator('.cp-usage-speed').hover();
  await panel.waitFor();
  assert.equal(await p.locator('#codex-prism-cache-details').count(),0);
  await p.mouse.move(5,50);
  await panel.waitFor({state:'detached'});
});
test('Context details reject stale counts, wrong host, expired or unrelated limits and clear across accounts',async t=>{
  const p=await statsFixture(t);
  await p.locator(chip).focus();
  const panel=p.locator(card);
  await panel.waitFor();
  const quotaRows=()=>p.locator('.cp-window-quota:visible').count();
  assert.equal(await quotaRows(),0);
  await p.evaluate(()=>{
    quota(1,'other');
    quota(2,'local','https://invalid.example');
    notify('account/rateLimits/updated',{rateLimits:{limitId:'unrelated',primary:{windowDurationMins:300,usedPercent:1}}});
  });
  assert.equal(await quotaRows(),0);
  await p.evaluate(()=>notify('account/rateLimits/updated',{rateLimits:{
    primary:{usedPercent:0,windowDurationMins:300,resetsAt:9},
    secondary:{usedPercent:101,windowDurationMins:10080}
  }}));
  assert.equal(await quotaRows(),0);
  await p.evaluate(()=>quota(0));
  assert.equal(await quotaRows(),2);
  await p.locator('#ring').evaluate(n=>n.setAttribute('aria-label','上下文用量 92%'));
  await p.locator('.cp-usage-limit').waitFor({state:'hidden'});
  assert.equal(await p.locator('.cp-window-tokens').innerText(),'');
  assert.equal(await panel.getAttribute('data-cp-band'),'high');
  await p.evaluate(()=>notify('account/updated',{}));
  await panel.waitFor({state:'detached'});
  await p.locator(chip).blur();await p.locator(chip).focus();
  await panel.waitFor();
  assert.equal(await quotaRows(),0);
  assert.equal(await p.locator('.cp-window-cache strong').innerText(),'—');
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await panel.count(),0);
});
test('Narrow keyboards and read-only meters keep their hit areas, native fallback and reduced motion',async t=>{
  const p=await statsFixture(t,{language:'en'});
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.setViewportSize({width:320,height:500});
  await p.locator(chip).focus();
  const panel=p.locator(card);
  await panel.waitFor();
  assert.equal(await p.locator('.cp-sparks').evaluate(n=>getComputedStyle(n).animationName),'none');
  assert.equal(await panel.evaluate(n=>n.scrollWidth<=n.clientWidth),true);
  const pos=await panel.boundingBox();
  assert.ok(pos.x>=7 && pos.y>=7 && pos.x+pos.width<=313 && pos.y+pos.height<=493);
  await p.evaluate(()=>document.querySelector('[data-composer-surface-variant]').dataset.composerLayout='single-line');
  await panel.waitFor({state:'detached'});
  await p.locator('.cp-usage').waitFor({state:'detached'});
  await p.evaluate(()=>{
    document.querySelector('[data-composer-surface-variant]').dataset.composerLayout='multiline';
    sync({contextVial:false});
  });
  await p.locator(chip).hover();
  assert.equal(await p.evaluate(()=>relayed),1);
  assert.equal(await panel.count(),0);
  assert.notEqual(await p.locator(chip).evaluate(n=>getComputedStyle(n).cursor),'help');
});

test('Mac toolbar keeps statistics inline as approval, native controls, model length and width change',async t=>{
  const p=await statsFixture(t,{darkPalette:'warm',accent:'amber'});
  await p.evaluate(()=>{
    document.querySelector('[data-composer-leading-controls]').textContent='＋　帮我批准';
    document.querySelector('[data-composer-leading-controls]').style.fontSize='14px';
    const button=document.querySelector('[data-selected-reasoning-effort]');
    button.innerHTML='<span data-model-selection-label>GPT-6.3 Astra</span> <span data-reasoning-effort>Ultra</span>';
    button.insertAdjacentHTML('afterend','<button aria-label="语音" style="width:26px">◎</button>');
    document.getElementById('send').textContent='■';
    document.getElementById('ring').setAttribute('aria-label','上下文用量 86.4%');
    tokens(260,223258);
  });
  const check=async(width,visible)=>{
    await p.setViewportSize({width,height:500});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))));
    const state=await p.evaluate(()=>{
      const n=document.querySelector('.cp-usage'), b=n.getBoundingClientRect();
      const box=document.querySelector('[data-composer-surface-variant]');
      const line=document.querySelector('[data-composer-body]').getBoundingClientRect();
      return {visible:!!b.width,mode:n.dataset.cpStats,fit:n.dataset.cpFit||'full',
        same:!b.width || Math.abs(b.top+b.height/2-line.top-line.height/2)<=1,
        hits:[...box.querySelectorAll('button,#ring')].every(item=>{
          const r=item.getBoundingClientRect();
          return !b.width||!r.width||r.right<=b.left||r.left>=b.right;
        }),height:box.offsetHeight};
    });
    assert.ok(state.hits && state.same && state.mode!=='row',JSON.stringify({width,state}));
    if(visible!==undefined)assert.equal(state.visible,visible,JSON.stringify({width,state}));
    return state;
  };
  await p.mouse.move(2,2);
  const full=await check(760,true);
  assert.equal(full.fit,'full');
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/toolbar-760.png',animations:'disabled',clip:{x:0,y:320,width:760,height:180}});
  await check(688,true);
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/toolbar.png',animations:'disabled',clip:{x:0,y:320,width:688,height:180}});
  for(const w of [685,639,585,498,437,380,335,629,760]){
    const state=await check(w,w>490?true:undefined);
    assert.equal(state.height,full.height);
  }
  // Same window, longer approval label, no user action or explicit resize.
  await p.locator('[data-composer-leading-controls]').evaluate(n=>n.style.width='438px');
  await p.locator('.cp-usage').waitFor({state:'hidden'});
  await p.locator('[data-composer-leading-controls]').evaluate(n=>n.style.width='90px');
  await p.locator('.cp-usage').waitFor({state:'visible'});
  // Changing the model can shrink the free gap without a window resize.
  const model=p.locator('[data-model-selection-label]');
  await model.evaluate(n=>n.textContent='GPT-6.3 Astra · Extended reasoning · Long model');
  assert.notEqual((await check(760,true)).fit,'full');
  for(const scale of [1.15,.85,1]){
    await p.locator('[data-composer-surface-variant]').evaluate((n,z)=>n.style.zoom=String(z),scale);
    await check(760,true);
  }
  const settled=await p.evaluate(async()=>{
    const bar=document.querySelector('.cp-usage'), samples=new Set();
    let changes=0;
    const observer=new MutationObserver(batch=>changes+=batch.length);
    observer.observe(bar,{attributes:true,attributeFilter:['data-cp-fit','data-cp-stats']});
    for(let i=0;i<10;i++){
      document.getElementById('ring').setAttribute('aria-label','上下文用量 86.'+(i%3+3)+'%');
      await new Promise(requestAnimationFrame);
      const r=bar.getBoundingClientRect();
      samples.add([r.left,r.top,r.width,r.height].join(','));
    }
    observer.disconnect();
    return [samples.size,changes];
  });
  assert.deepEqual(settled,[1,0]);
  await model.evaluate(n=>n.textContent='GPT-6.3 Astra');
  assert.equal((await check(760,true)).fit,'full');
});

test('A narrow toolbar keeps a live speed reading ahead of unknown cache and context',async t=>{
  const p=await statsFixture(t);
  await p.evaluate(()=>{
    notify('account/updated',{});
    document.getElementById('ring').remove();
    const turnId=document.querySelector('[data-content-search-turn-key]').dataset.contentSearchTurnKey;
    const sample=outputTokens=>notify('thread/tokenUsage/updated',{threadId:'demo',turnId,tokenUsage:{total:{outputTokens}}});
    const real=performance.now.bind(performance);
    let now=1000;
    Object.defineProperty(performance,'now',{configurable:true,value:()=>now});
    sample(10);now+=1000;sample(65);
    Object.defineProperty(performance,'now',{configurable:true,value:real});
  });
  await p.locator('.cp-usage-speed b:text-is("55.0")').waitFor();
  await p.setViewportSize({width:310,height:500});
  await p.locator('.cp-usage[data-cp-fit="one"] .cp-usage-speed').waitFor();
  assert.deepEqual(await p.locator('.cp-usage b:visible').allTextContents(),['55.0']);
});

const rises=page=>page.evaluate(()=>document.getAnimations().filter(a=>a.animationName==='cp-meter-rise').length);

test('Three staggered bubble layers rise and fade inside the actual fill without changing geometry',async t=>{
  const p=await fixture(t);
  assert.equal(await rises(p),0);
  await p.locator(chip).hover();
  const panel=p.locator(card);
  await panel.waitFor();
  assert.equal(await panel.locator('.cp-sample').getAttribute('aria-hidden'),'true');
  assert.equal(await panel.locator('.cp-liquid > *').count(),2);
  assert.equal(await rises(p),3);
  const result=await panel.evaluate(panel=>{
    const liquid=panel.querySelector('.cp-liquid');
    const bubbles=liquid.querySelector('.cp-bubbles');
    const measure=()=>{
      const b=panel.getBoundingClientRect();
      return [b.x,b.y,b.width,b.height,liquid.offsetHeight];
    };
    const list=liquid.getAnimations({subtree:true});
    const frames=list.flatMap(a=>a.effect.getKeyframes());
    const props=[...new Set(frames.flatMap(Object.keys))].filter(k=>!['computedOffset','offset','easing','composite'].includes(k));
    const sample=fraction=>{
      for(const a of list){
        const {delay,duration}=a.effect.getTiming();
        a.pause();
        a.currentTime=delay+duration*(1+fraction); // Keep the seek positive despite negative delays.
      }
      const s=getComputedStyle(bubbles),m=new DOMMatrix(s.transform);
      return [m.m41,m.m42,Number(s.opacity)];
    };
    const before=measure(),low=sample(.3),high=sample(.66),near=sample(.97),after=measure();
    list.forEach(a=>a.play());
    return {
      props:props.sort(),before,after,low,high,near,
      staggered:new Set(list.map(a=>a.effect.getTiming().delay)).size,
      periods:new Set(list.map(a=>a.effect.getTiming().duration)).size,
      repeating:list.every(a=>a.effect.getTiming().iterations===Infinity),
      clipped:getComputedStyle(liquid).overflow,
      events:getComputedStyle(bubbles).pointerEvents,
      paint:getComputedStyle(bubbles).backgroundImage.includes('radial-gradient')
    };
  });
  assert.deepEqual(result.props,['opacity','transform']);
  assert.equal(result.staggered,3);
  assert.equal(result.periods,3);
  assert.equal(result.repeating,true);
  assert.equal(result.clipped,'hidden');
  assert.equal(result.events,'none');
  assert.equal(result.paint,true);
  assert.deepEqual(result.before,result.after);
  assert.ok(result.low[0]>result.high[0] && result.low[1]>result.high[1],JSON.stringify(result));
  assert.ok(result.near[1]<result.high[1] && result.near[2]<.3 && result.high[2]>.9);

  // Change the context level in place. These updates must not inflate tiny
  // values, keep bubbles alive after losing the reading, or leak out of glass.
  for(const [label,pct,count] of [['100%',100,3],['18%',18,3],['17.9%',17.9,0],['0%',0,0],['—',0,0],['45%',45,3]]){
    await p.locator('#ring').evaluate((r,v)=>r.setAttribute('aria-label','上下文用量 '+v),label);
    await p.waitForFunction(label=>document.querySelector('.cp-usage-context b')?.innerText===label,label);
    assert.equal(await rises(p),count,label);
    const level=await panel.evaluate(n=>{
      const tube=n.querySelector('.cp-tube'),liquid=n.querySelector('.cp-liquid');
      const style=getComputedStyle(tube);
      const inside=tube.getBoundingClientRect().height-parseFloat(style.borderTopWidth)-parseFloat(style.borderBottomWidth);
      return liquid.getBoundingClientRect().height*100/inside;
    });
    assert.ok(Math.abs(level-pct)<.1,JSON.stringify({label,level}));
    if(process.env.PRISM_PREVIEW && pct===18){
      // At shallow depth inspect all three bubbles at maximum opacity.
      await panel.locator('.cp-liquid').evaluate(liquid=>{
        liquid.getAnimations({subtree:true}).forEach((a,i)=>{
          const {delay,duration}=a.effect.getTiming();
          a.pause();a.currentTime=delay+duration*(1.3+.2*i);
        });
      });
      await p.locator('.cp-tube').screenshot({path:process.env.PRISM_PREVIEW+'/meter-low.png'});
    }
  }
  await p.mouse.move(0,0);
  await panel.waitFor({state:'detached'});
  assert.equal(await rises(p),0);
});

test('Bubbles stop on reduced motion, power saving, blur, keyboard dismissal and disposal',async t=>{
  const p=await fixture(t,{motionLevel:'ultra'});
  const trigger=p.locator(chip),panel=p.locator(card);
  await trigger.focus();
  await panel.waitFor();
  assert.equal(await rises(p),3);
  for(const patch of [{motionLevel:'off'},{motionLevel:'reduced'},{performanceMode:true},{reduceCodexMotion:true}]){
    await p.evaluate(c=>sync(c),patch);
    assert.equal(await rises(p),0);
    await p.evaluate(()=>sync({motionLevel:'smooth',performanceMode:false,reduceCodexMotion:false}));
    assert.equal(await rises(p),3);
  }
  for(const media of [{reducedMotion:'reduce'},{forcedColors:'active'},{contrast:'more'}]){
    await p.emulateMedia(media);
    assert.equal(await rises(p),0);
    await p.emulateMedia({reducedMotion:'no-preference',forcedColors:'none',contrast:'no-preference'});
    // The media query applies before Chromium dispatches its change event.
    await p.waitForFunction(()=>['smooth','ultra'].includes(document.documentElement.dataset.codexPrismMotion));
    assert.equal(await rises(p),3);
  }
  await p.evaluate(()=>document.documentElement.setAttribute('data-codex-prism-fx-paused','1'));
  assert.equal(await rises(p),0);
  await p.evaluate(()=>document.documentElement.removeAttribute('data-codex-prism-fx-paused'));
  assert.equal(await rises(p),3);
  for(let n=0;n<3;n++){
    await p.keyboard.press('Escape');
    await panel.waitFor({state:'detached'});
    assert.equal(await rises(p),0);
    await trigger.blur();await trigger.focus();await panel.waitFor();
    assert.equal(await rises(p),3);
  }
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await panel.waitFor({state:'detached'});
  assert.equal(await rises(p),0);
  await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await trigger.blur();await trigger.focus();await panel.waitFor();
  assert.equal(await rises(p),3);
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await panel.count(),0);
  assert.equal(await rises(p),0);
});

test('The context rail gleams once, stops and preserves the reported progress',async t=>{
  const p=await fixture(t);
  await p.locator(chip).hover();
  const fill=p.locator(card+' .cp-window-main .cp-meter-track > i');
  const sample=()=>fill.evaluate(i=>{
    const s=getComputedStyle(i,'::after');
    return [s.animationName,s.animationIterationCount,s.pointerEvents,Math.round(i.getBoundingClientRect().width*100/i.parentElement.getBoundingClientRect().width)+'%'];
  });
  assert.deepEqual(await sample(),['cp-meter-glint','1','none','63%']);
  await p.waitForFunction(()=>!document.getAnimations().some(a=>a.animationName==='cp-meter-glint'));
  assert.equal((await sample())[3],'63%');
  assert.equal(await rises(p),3);
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal((await sample())[0],'none');
});

test('Only the live context control is marked when toolbar rings coexist, hide or remount',async t=>{
  const p=await fixture(t,{hideNativeRing:true});
  const check=async(id,value)=>{
    await p.waitForFunction(([id,value])=>{
      const nodes=document.querySelectorAll('[data-cp-context]');
      return nodes.length===1 && nodes[0].id===id && nodes[0].dataset.cpContextSource==='prism' &&
        document.querySelector('.cp-usage-context b')?.textContent===value;
    },[id,value]);
    const bar=await p.locator('.cp-usage[data-cp-stats="inline"]').boundingBox();
    const first=await p.locator('#download').boundingBox();
    assert.ok(bar && first && bar.x+bar.width<=first.x && Math.abs(bar.y+bar.height/2-first.y-first.height/2)<1);
    assert.equal(await p.locator('#download,#quota').evaluateAll(items=>items.every(n=>
      !n.hasAttribute('data-cp-context-source') && getComputedStyle(n).visibility==='visible')),true);
  };
  await p.evaluate(()=>{
    const ring=document.querySelector('#ring');
    const svg='<svg width="16" height="16"><circle r="6" stroke-dasharray="11 6"/></svg>';
    ring.insertAdjacentHTML('beforebegin',
      '<span id="download" aria-label="Download 8%">'+svg+'</span>'+
      '<span id="quota" aria-label="5 小时额度 92%">'+svg+'</span>');
    ring.insertAdjacentHTML('afterend','<span id="next" data-context-usage aria-hidden="true" aria-label="已用 37%">'+svg+'</span>');
    ring.setAttribute('aria-label','Context window: 64%');
  });
  await check('ring','64%');
  await p.evaluate(()=>{
    document.querySelector('#ring').hidden=true;
    document.querySelector('#next').removeAttribute('aria-hidden');
  });
  await check('next','37%');
  await p.evaluate(()=>{
    window.previous=document.querySelector('#next');
    previous.outerHTML='<span id="replacement" aria-label="上下文用量 88%" style="width:16px;height:16px"></span>';
  });
  await check('replacement','88%');
  assert.equal(await p.evaluate(()=>previous.hasAttribute('data-cp-context')||previous.hasAttribute('data-cp-context-source')),false);
  await p.locator('#ring').evaluate(n=>{n.hidden=false;n.setAttribute('aria-hidden','true');});
  await p.locator('#replacement').evaluate(n=>n.setAttribute('aria-label','Context usage 0%'));
  await check('replacement','0%');
});

test('Unrelated or ambiguous rings never supply context, a lone legacy percentage still works',async t=>{
  const p=await fixture(t,{hideNativeRing:true,contextVial:false});
  const expectUnknown=async()=>{
    await p.waitForSelector('.cp-usage-context b:text-is("—")');
    assert.equal(await p.locator('[data-cp-context],[data-cp-context-source]').count(),0);
  };
  await p.evaluate(()=>{
    const ring=document.querySelector('#ring');
    ring.innerHTML='<svg width="16" height="16"><circle r="6" stroke-dasharray="11 6"/></svg>';
    ring.setAttribute('aria-label','下载 74%');
    window.relayed=0;
    ring.addEventListener('pointerover',()=>relayed++);
  });
  await expectUnknown();
  await p.locator(chip).hover();
  assert.equal(await p.evaluate(()=>relayed),0);
  await p.locator('#ring').evaluate(r=>r.setAttribute('aria-label','78,5％'));
  await p.waitForSelector('.cp-usage-context b:text-is("78.5%")');
  await p.locator('#ring').evaluate(r=>{
    const other=r.cloneNode(true);
    other.id='quota';other.removeAttribute('data-cp-context');other.removeAttribute('data-cp-context-source');
    other.setAttribute('aria-label','Quota 28%');
    r.after(other);
  });
  await expectUnknown();
  await p.locator('#quota').evaluate(n=>n.hidden=true);
  await p.waitForSelector('.cp-usage-context b:text-is("78.5%")');
  await p.locator('#ring').evaluate(r=>{r.remove();document.querySelector('#quota').hidden=false;});
  await expectUnknown();
});

// Mac Studio 706 · 2026-12-30 · GPL-3.0-only
test('Scaled popovers stay within the viewport and above the draft at both zoom levels',async t=>{
  const p=await statsFixture(t);
  for(const scale of [1.25,.8]){
    await p.evaluate(z=>{document.body.style.zoom=z;window.dispatchEvent(new Event('resize'))},scale);
    for(const [trigger,popover] of [[chip,card],['.cp-usage-cache','#codex-prism-cache-details']]){
      await p.locator(trigger).hover();
      await p.locator(popover).waitFor();
      await p.waitForTimeout(230);
      const b=await p.locator(popover).boundingBox(), editor=await p.locator('[data-composer-surface-variant]').boundingBox();
      assert.ok(b.x>=0 && b.x+b.width<=791 && b.y>=0 && Math.abs(b.y+b.height-editor.y+8)<3,JSON.stringify({scale,b,editor}));
      await p.mouse.move(1,1);
      await p.keyboard.press('Escape');
      await p.locator(popover).waitFor({state:'detached'});
    }
  }
});
