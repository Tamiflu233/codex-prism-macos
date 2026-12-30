/* Mac Studio 701 · GPL-3.0-only · 2026-12-21 · synthetic title bars only */
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {compileRuntimeBundle} from '../src/runtime/bundle-compiler.mjs';
import {normalizeConfig} from '../src/config/schema.mjs';

const {chromium}=createRequire(import.meta.url)('playwright-core');
let browser;
before(async()=>browser=await chromium.launch({headless:true,...(process.env.PRISM_BROWSER_PATH?
  {executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'})}));
after(async()=>browser?.close());

const hostId='#codex-prism-dock-host';
const actions=`<div data-app-shell-header-slot="end"><div data-app-shell-control-edge="end">
<button id="list" aria-label="目录"><svg viewBox="0 0 20 20"><circle cx="5" cy="6" r="2"/><circle cx="5" cy="14" r="2"/><path d="M10 6h7M10 14h7"/></svg></button>
<button id="side" aria-label="侧栏"><svg viewBox="0 0 20 20"><rect x="2" y="3.5" width="16" height="13" rx="3"/><path d="M12 4v12"/></svg></button>
</div></div>`;
async function fixture(t,{detached=false,overlay=false}={}){
  const page=await browser.newPage({viewport:{width:920,height:500},deviceScaleFactor:2});
  const problems=[];
  page.on('pageerror',e=>problems.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(problems,[])});
  page.setDefaultTimeout(3500);
  await page.setContent(`<!doctype html><html lang="zh-CN" data-theme="dark"><style>
    *{box-sizing:border-box} body{margin:0;font:14px -apple-system,sans-serif;background:#141416}
    [data-app-shell-frame]{--spacing-token-safe-header-left:78px;--spacing-token-safe-header-right:0px}
    header{position:fixed;top:0;right:0;left:0;display:flex;align-items:center;height:40px;
      color:#f4f2ee;border-bottom:1px solid #ffffff12;-webkit-app-region:drag}
    h1{margin:0 0 0 80px;font:600 14px system-ui;color:inherit}
    [data-app-shell-header-slot]{position:absolute;right:10px}
    [data-app-shell-control-edge]{display:flex;align-items:center;gap:6px}
    button{cursor:pointer;color:inherit;border:0;background:none;padding:0;border-radius:50%;
      height:28px;width:28px;-webkit-app-region:no-drag}
    button:hover{background:#ffffff0f}
    svg{display:block;width:18px;margin:auto;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round}
    main{min-height:100vh}
  </style><div id="root"><div data-app-shell-frame>
   <section hidden data-app-shell-active-page="false"><header data-app-shell-titlebar="true"></header></section>
   <main data-app-shell-main-surface data-app-shell-active-page="true">
     <header ${detached?'data-window-titlebar':'data-app-shell-titlebar'}="true">
       <h1>查询优化记录</h1>${actions}
     </header>
   </main></div></div></html>`);
  const cfg=normalizeConfig({motionLevel:'off',mascot:{enabled:false}});
  await page.evaluate(({script,detached,overlay})=>{
    if(overlay)Object.defineProperty(navigator,'windowControlsOverlay',{configurable:true,value:Object.assign(new EventTarget(),{
      visible:true,getTitlebarAreaRect(){return new DOMRect(90,0,innerWidth-170,40)}
    })});
    document.querySelector('#side').onclick=e=>e.currentTarget.dataset.used='1';
    Function('location',script)({protocol:'app:',host:'-',pathname:detached?'/detached-window.html':'/index.html',search:''});
  },{...compileRuntimeBundle(cfg),detached,overlay});
  await page.waitForSelector(hostId+' .trigger');
  return page;
}

async function safe(page){
  await page.waitForFunction(()=>{
    const opener=document.getElementById('codex-prism-dock-host').shadowRoot.querySelector('.trigger');
    const r=opener.getBoundingClientRect();
    return r.width>0 && r.left>=78 && r.right<=innerWidth &&
      [...document.querySelectorAll('header button,header [role=button],header h1')].every(node=>{
        const b=node.getBoundingClientRect();
        return !b.width || b.left>=r.right+3 || b.right<=r.left-3;
      });
  });
}

test('Mac title trigger clears absolute native actions, including a 0px safe inset and late changes',async t=>{
  const page=await fixture(t);
  const trigger=page.locator(hostId+' .trigger');
  await safe(page);
  await page.locator('#side').click();
  assert.equal(await page.locator('#side').getAttribute('data-used'),'1');
  await page.locator('#list').hover();
  if(process.env.PRISM_PREVIEW)await page.screenshot({path:process.env.PRISM_PREVIEW+'/title.png',
    clip:{x:585,y:0,width:335,height:60}});
  await trigger.click();
  await page.waitForSelector(hostId+' .dock-main');
  await trigger.click();
  await page.locator('[data-app-shell-control-edge]').evaluate(n=>{
    n.insertAdjacentHTML('afterbegin','<div role="button" style="height:30px;width:60px">工具</div>');
  });
  await safe(page);
  await page.locator('[data-app-shell-control-edge]').evaluate(n=>{
    n.querySelector('[role=button]').style.width='122px';
    n.style.transform='translateX(-14px)';
  });
  await safe(page);
  for(const width of [530,1250,650,435]){
    await page.setViewportSize({width,height:450});
    await safe(page);
  }
  await page.locator('[data-app-shell-header-slot]').evaluate(n=>n.hidden=true);
  await page.waitForFunction(()=>document.getElementById('codex-prism-dock-host').getBoundingClientRect().right===innerWidth);
  await page.locator('[data-app-shell-header-slot]').evaluate(n=>n.hidden=false);
  await safe(page);
  await page.locator('#root main').evaluate(n=>n.style.opacity='0');
  await page.locator('[data-codex-prism-titlebar-anchor]').waitFor({state:'detached'});
  await page.locator('#root main').evaluate(n=>{
    n.style.transition='opacity 150ms';
    n.style.opacity='1';
  });
  await safe(page);
  await page.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await page.locator(hostId+',[data-codex-prism-titlebar-anchor]').count(),0);
  assert.equal(await page.locator('#side').getAttribute('data-used'),'1');
});

test('A full title bar releases the hit target but keeps the shortcut and restores it on a cached page',async t=>{
  const page=await fixture(t);
  await page.setViewportSize({width:246,height:520});
  await page.locator(hostId+' .trigger').waitFor({state:'hidden'});
  await page.keyboard.press('Alt+Shift+p');
  await page.waitForSelector(hostId+' .dock-main');
  await page.keyboard.press('Alt+Shift+p');
  await page.evaluate(()=>{
    for(const el of document.querySelectorAll('[data-app-shell-active-page]')){
      el.hidden=!el.hidden;
      el.dataset.appShellActivePage=String(!el.hidden);
    }
  });
  await safe(page);
  assert.equal(await page.locator('[hidden] [data-codex-prism-titlebar-anchor]').count(),0);
});

test('A detached title bar respects overlay coordinates, zoomed slots and no-drag controls',async t=>{
  const page=await fixture(t,{detached:true,overlay:true});
  await page.locator('[data-app-shell-header-slot]').evaluate(n=>{
    n.style.right='70px';
    n.style.zoom='1.15';
  });
  await safe(page);
  const trigger=page.locator(hostId+' .trigger');
  const right=await trigger.evaluate(n=>n.getBoundingClientRect().right);
  assert.ok(right<=920-80);
  await page.locator('#side').click();
  assert.equal(await page.locator('#side').getAttribute('data-used'),'1');
  await page.locator('[data-app-shell-header-slot]').evaluate(n=>n.remove());
  await page.waitForFunction(()=>document.getElementById('codex-prism-dock-host').getBoundingClientRect().right===innerWidth-80);
});

// Studio 706 · 2026-12-30 · GPL-3.0-only
test('The preview close button owns the title corner until the viewer closes',async t=>{
  const p=await fixture(t), trigger=p.locator(hostId+' .trigger');
  await safe(p);
  const rect=await trigger.boundingBox();
  await p.evaluate(({x,y})=>{
    const overlay=document.createElement('section');
    overlay.id='preview';overlay.dataset.state='open';
    overlay.innerHTML='<button data-image-preview-toolbar style="position:fixed;z-index:200;left:'+x+'px;top:'+y+'px">×</button>';
    overlay.firstChild.onclick=()=>overlay.dataset.state='closed';
    document.body.append(overlay);
  },rect);
  assert.equal(await trigger.isVisible(),false);
  await p.locator('#preview button').click();
  await safe(p);
  await p.locator('#preview').evaluate(n=>{n.hidden=true;n.dataset.state='open'});
  await safe(p);
});
