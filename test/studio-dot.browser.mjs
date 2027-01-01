// Codex Prism · Mac Studio 705 · GPL-3.0-only · 2026-12-22
// Synthetic Dot layouts only. No account or desktop client access.
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {normalizeConfig} from '../src/config/schema.mjs';
import {compileRuntimeBundle} from '../src/runtime/bundle-compiler.mjs';

const {chromium}=createRequire(import.meta.url)('playwright-core');
const card='#codex-prism-activity', stage='#codex-prism-mascot-host';
let browser;
before(async()=>browser=await chromium.launch({headless:true,...(process.env.PRISM_BROWSER_PATH?
  {executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'})}));
after(async()=>browser?.close());
const settle=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))));

async function fixture(t,kind) {
  const p=await browser.newPage({viewport:{width:832,height:682},offline:true,deviceScaleFactor:1.5});
  p.setDefaultTimeout(4500);
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push('Unexpected request')});
  t.after(async()=>{await p.close();assert.deepEqual(issues,[])});
  const nested=kind==='nested',dot=nested||kind==='dot';
  await p.setContent(`<!doctype html><html lang="zh-CN" data-theme="dark"><style>
    *{box-sizing:border-box}body{margin:0;font:15px/1.55 system-ui;color:var(--cp-ink);background:var(--cp-bg)}
    main{position:relative;display:flex;flex-direction:column;justify-content:center;margin:auto;width:min(736px,94vw);height:100vh}
    .message-bubble{background:var(--cp-card);border-radius:18px;padding:16px 20px;max-width:72%}
    .message-list{position:absolute;top:36px;width:100%}
    .conversation-footer{position:absolute;bottom:16px;width:100%}
    #box{padding:7px 10px;border-radius:22px}
    [data-composer-body],[data-composer-trailing-controls]{display:flex;gap:14px;align-items:center}
    [data-composer-input-layout]{flex:1;min-width:0}
    .ProseMirror{min-height:26px;outline:none}.ProseMirror:empty::before{content:'发送消息';opacity:.45}
    button{font:18px system-ui;background:transparent;color:inherit;border:0;width:30px;height:30px;border-radius:100%}
    #send{background:rgb(0,177,255)}
    </style><div id="root"><div data-app-shell-frame><div id="surface" ${dot?'class="messaging-root messaging-embedded"':''}>
    ${nested?'<div class="messaging-root messaging-embedded">':''}
    <main data-app-shell-main-surface ${dot?'class="thread-pane"':''}>
      ${dot?'<div class="message-list"><div class="message-bubble">可以使用快捷键打开录屏工具。</div></div>':''}
      <div id="wrap" ${dot?'class="conversation-footer"':''} ${nested||kind==='home'?'data-composer-placement="home"':''}>
        <div ${dot?'class="composer-wrap"':''}><div data-role="composer"><div data-codex-composer-root>
          <div id="box" data-composer-surface-variant="default" data-composer-layout="single-line">
            <div data-composer-body><button aria-label="添加" data-composer-leading-controls>＋</button>
            <div data-composer-input-layout="single-line"><div contenteditable="true" class="ProseMirror"></div></div>
            <div data-composer-trailing-controls><button data-dictation-button>◉</button>
            <button type="submit" class="size-token-button-composer bg-composer-primary" id="send" aria-label="发送" disabled>↑</button>
            </div></div>
          </div>
        </div></div></div>
      </div>
    </main>${nested?'</div>':''}</div></div></div></html>`);
  const {script}=compileRuntimeBundle({language:'zh-CN',accent:'amber',darkPalette:'warm',homeActivity:true,
    intensity:0,motionLevel:'off',ripple:'off',mascot:{enabled:true,group:'quad',size:'md'}});
  await p.evaluate(js=>{
    window.requests=[];
    window.__codexPrismHostCall=raw=>{
      const msg=JSON.parse(raw);
      if(msg.type==='studioActivity')window.requests.push(msg.id);
    };
    Function('location',js)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
  },script);
  await p.locator(stage+' .cp-rig-mascot-actor').first().waitFor({state:'attached'});
  await settle(p);
  return p;
}

async function checkDot(p,count=0) {
  assert.equal(await p.locator(card).count(),0);
  assert.equal(await p.evaluate(()=>window.requests.length),count);
  const pets=await p.locator(stage).boundingBox(), box=await p.locator('#box').boundingBox();
  // Stage art intentionally extends nine pixels over the editor's rounded edge.
  assert.ok(Math.abs(pets.y+pets.height-box.y-9)<=2,JSON.stringify({pets,box}));
  for(const selector of ['.ProseMirror','#send'])assert.ok(await p.locator(selector).evaluate(n=>{
    const b=n.getBoundingClientRect();
    return n.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));
  }),selector);
}

test('Dot never requests activity, even with a nested pane and stale home placement',async t=>{
  for(const kind of ['dot','nested','generic']){
    const p=await fixture(t,kind);
    await checkDot(p);
    if(kind==='dot' && process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/dot.png',timeout:15000});
    const send=p.locator('#send');
    assert.equal(await send.isDisabled(),true);
    assert.notEqual(await send.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(0, 177, 255)');
    await p.locator('.ProseMirror').fill('本地草稿');
    await send.evaluate(n=>n.disabled=false);
    assert.match(await send.evaluate(n=>getComputedStyle(n).backgroundImage),/linear-gradient/);
    await p.setViewportSize({width:550,height:540});
    await settle(p);
    await checkDot(p);
    assert.equal(await p.locator('.ProseMirror').innerText(),'本地草稿');
  }
});

test('A reused home composer entering Dot drops the panel and ignores late activity',async t=>{
  const p=await fixture(t,'home');
  await p.locator(card).waitFor();
  await p.waitForFunction(()=>window.requests.length===1);
  const toggle=()=>p.locator('#surface').evaluate(n=>n.classList.toggle('messaging-root'));
  await toggle();
  await p.locator(card).waitFor({state:'detached'});
  await p.evaluate(()=>window.__codexPrismActivity(window.requests[0],{days:[],summary:{lifetimeTokens:123}}));
  await settle(p);
  await checkDot(p,1);
  await toggle();
  await p.locator(card).waitFor();
  await p.waitForFunction(()=>window.requests.length===2);
  assert.equal(await p.locator(card).count(),1);
});

test('Dot pets track a changing tray above the editor without disturbing the draft',async t=>{
  const p=await fixture(t,'dot');
  await p.locator('.ProseMirror').fill('我的草稿');
  await p.locator('#box').evaluate(n=>{
    const tray=document.createElement('div');
    tray.id='tray';
    tray.style.height='70px';
    n.before(tray);
  });
  for(const height of [70,115,0]){
    await p.locator('#tray').evaluate((n,h)=>n.style.height=h+'px',height);
    await settle(p);
    await checkDot(p);
    assert.equal(await p.locator('.ProseMirror').innerText(),'我的草稿');
  }
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await p.locator(stage).count(),0);
});

test('Embedded Dot follows scene, palette and opt-out without requesting the home panel',async t=>{
  const p=await fixture(t,'nested');
  await p.evaluate(()=>{
    const root=document.querySelector('#surface');
    root.classList.remove('messaging-root');
    const pane=document.createElement('div');
    pane.style.cssText='height:100vh;position:relative';
    pane.className='thread-pane';
    const main=document.querySelector('main');
    pane.append(...main.childNodes);
    main.replaceWith(pane);
  });
  const update=async patch=>{
    await p.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),normalizeConfig({
      language:'zh-CN',darkPalette:'iris-dark',homeActivity:true,ripple:'home',
      mascot:{enabled:true,group:'quad',size:'md'},...patch}));
    await settle(p);
    await checkDot(p);
    assert.equal(await p.locator('.cp-runes').count(),0);
  };
  await update({});
  const paint=()=>p.locator('#surface').evaluate(n=>getComputedStyle(n).backgroundImage);
  assert.match(await paint(),/radial-gradient/);
  assert.equal(await p.locator('#surface .cp-halftone').count(),1);
  await update({wallpaper:{enabled:true,scene:'zenith',blur:0}});
  await p.locator('.cp-wp-media').evaluate(n=>n.decode());
  assert.equal(await paint(),'none');
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/dot-scene.png'});
  await update({dotBackground:false});
  assert.equal(await paint(),'none');
  assert.equal(await p.locator('.cp-halftone').count(),0);
});
