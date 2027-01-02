/* Studio 720 · modified 2027-01-02 · GPL-3.0-only */
/* Codex Prism for macOS · GPL-3.0-only · Studio renderer tests 2026-12-21
 * Isolated Chromium fixture for the RMvdesi-inspired conversation effects. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { compileRuntimeBundle } from '../src/runtime/bundle-compiler.mjs';
import { normalizeConfig } from '../src/config/schema.mjs';

const {chromium}=createRequire(import.meta.url)('playwright-core');
let browser;
before(async()=>{
  const launch=process.env.PRISM_BROWSER_PATH?{executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'};
  browser=await chromium.launch({...launch,headless:true});
});
after(async()=>{await browser?.close();});

async function fixture(t, options={}) {
  const page=await browser.newPage({viewport:{width:1200,height:840}});
  page.setDefaultTimeout(3000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[]);});
  await page.setContent(`<!doctype html><html data-theme="dark" lang="zh-CN"><style>
    main{isolation:isolate;position:relative;height:760px}
    [data-composer-surface-variant]{position:relative;min-height:95px;width:710px}
    [data-thread-scroll-footer]{position:absolute;bottom:10px}
  </style><div id="root"><div data-app-shell-frame><main data-app-shell-main-surface>
    <div data-app-action-timeline-scroll>
      <article data-turn-transcript data-talvt-turn-state="complete"><p id="old" data-live-response-surface>History</p></article>
      <article data-turn-transcript data-talvt-turn-state="in_progress" id="turn">
        <div data-live-response-surface><div data-markdown-text-style="assistant-message">
          <p id="prose">Before</p><pre id="code">Code</pre><p data-user-message-bubble id="user">User</p>
        </div></div>
      </article>
      <div data-thread-scroll-footer><div data-composer-placement="thread">
        <div data-composer-surface-variant="default"><div class="ProseMirror" contenteditable="true"><p>Draft</p></div></div>
      </div></div>
    </div></main></div></div></html>`);
  const config=normalizeConfig({inkFlow:true,ambientAurora:true,motionLevel:'smooth',
    ambientGlow:false,ripple:'none',liquidGlass:false,mascot:{enabled:false},...options});
  await page.evaluate(({script,config})=>{
    window.__codexPrismHostCall=()=>{};
    window.reconfigure=patch=>window.__codexPrismApplyHostState({...config,...patch},false);
    window.inks=()=>Array.from(CSS.highlights).filter(([name])=>name.startsWith('cp-mac-ink-'))
      .flatMap(([name,group])=>[...group].map(r=>[name,r.startContainer.parentElement.id,r.startOffset,r.endOffset]));
    Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
  },{script:compileRuntimeBundle(config).script,config});
  await page.waitForSelector('#codex-prism-dock-host',{state:'attached'});
  return page;
}

test('Only new prose in the live turn gets ink. Selection, host highlights and DOM are preserved',async t=>{
  const page=await fixture(t);
  const result=await page.evaluate(async()=>{
    CSS.highlights.set('host-search',new Highlight());
    const text=document.querySelector('#prose').firstChild;
    const selection=getSelection();
    selection.setBaseAndExtent(text,0,text,3);
    for(const id of ['old','code','prose','user'])document.getElementById(id).firstChild.appendData('新字');
    await Promise.resolve();
    return [inks(),selection.toString(),text.parentElement.childNodes.length];
  });
  assert.deepEqual(result,[[['cp-mac-ink-0','prose',6,8]],'Bef',1]);
  await page.waitForFunction(()=>inks().length===0);
  assert.equal(await page.evaluate(()=>CSS.highlights.has('host-search')),true);
  assert.deepEqual(await page.evaluate(async()=>{
    document.querySelector('#prose').insertAdjacentHTML('beforeend','<strong id="new">続き</strong>');
    await Promise.resolve();
    return inks();
  }),[['cp-mac-ink-0','new',0,2]]);
  await page.evaluate(()=>document.querySelector('#turn').dataset.talvtTurnState='complete');
  await page.waitForFunction(()=>inks().length===0);
  assert.deepEqual(await page.evaluate(async()=>{
    document.querySelector('#prose').firstChild.appendData('Completed');
    await Promise.resolve();
    return inks();
  }),[]);
});

test('Ambient light stays below text and halts during IME, scroll and reduced motion',async t=>{
  const page=await fixture(t);
  const glow=page.locator('.cp-studio-aurora');
  const live=()=>page.waitForSelector('.cp-studio-aurora[data-motion="live"]',{state:'attached'});
  await live();
  assert.deepEqual(await glow.evaluate(n=>{
    const css=getComputedStyle(n),light=getComputedStyle(n,'::before');
    return [n.dataset.phase,css.pointerEvents,css.zIndex,light.animationPlayState,light.backgroundImage.includes('radial-gradient')];
  }),['working','none','-1','running',true]);
  await page.locator('.ProseMirror').dispatchEvent('compositionstart');
  assert.equal(await glow.getAttribute('data-motion'),'still');
  await page.locator('.ProseMirror').dispatchEvent('compositionend');
  await live();
  await page.locator('main[data-app-shell-main-surface]').dispatchEvent('wheel',{deltaY:32});
  assert.equal(await glow.getAttribute('data-motion'),'still');
  await live();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForSelector('.cp-studio-aurora[data-motion="still"]',{state:'attached'});
  assert.deepEqual(await page.evaluate(async()=>{
    document.querySelector('#prose').firstChild.appendData('静');
    await Promise.resolve();
    return inks();
  }),[]);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await live();
  await page.evaluate(()=>reconfigure({performanceMode:true}));
  assert.equal(await glow.getAttribute('data-motion'),'still');
  await page.evaluate(()=>reconfigure({inkFlow:false,ambientAurora:false}));
  assert.equal(await glow.count(),0);
  await page.evaluate(()=>reconfigure({}));
  assert.equal(await glow.count(),1);
  const cleared=await page.evaluate(async()=>{
    document.querySelector('#prose').firstChild.appendData('结束');
    await Promise.resolve();
    const before=inks().length;
    window.__codexPrismDispose();
    return [before,inks().length,document.querySelectorAll('.cp-studio-aurora').length];
  });
  assert.deepEqual(cleared,[1,0,0]);
});

// One-pixel local fixtures, red then blue, plus a single-frame GIF.
test('720 Eco freezes only animated wallpaper, keeps its URL and discards stale decodes',async t=>{
  const p=await fixture(t);
  const sample={
    gif:'R0lGODlhAQABAIAAAP8AAAAA/yH/C05FVFNDQVBFMi4wAwEAAAAh+QQAFAAAACwAAAAAAQABAAACAkQBACH5BAAUAAAALAAAAAABAAEAAAICTAEAOw==',
    apng:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACGFjVEwAAAACAAAAAPONk3AAAAAaZmNUTAAAAAAAAAABAAAAAQAAAAAAAAAAAAEABQAAUSN37QAAAA1JREFUeJxj+M/A8B8ABQAB/4mZPR0AAAAaZmNUTAAAAAEAAAABAAAAAQAAAAAAAAAAAAEABQAAylCdOQAAABFmZEFUAAAAAnicY2Bg+P8fAAMCAf/1e6XXAAAAAElFTkSuQmCC',
    webp:'UklGRsIAAABXRUJQVlA4WAoAAAACAAAAAAAAAAAAQU5JTQYAAAAAAAAAAABBTk1GSAAAAAAAAAAAAAAAAAAAAMgAAABWUDggMAAAANABAJ0BKgEAAQABQCYloAJ0ugH4AAOwAP7y63/82BXNc+/3/9Lg/S4P0uD/0pAAAEFOTUZGAAAAAAAAAAAAAAAAAAAAyAAAAFZQOCAuAAAAkAEAnQEqAQABAAFAJiWgAnS6AAOYAP77VeP/pcH/0uD/6XB/6XB/G7LOG6QAAA==',
    simplegif:'R0lGODlhAQABAIAAAP8AAAAA/yH5BAAUAAAALAAAAAABAAEAAAICRAEAOw==',
  };
  const still=p.locator('canvas.cp-still-frame'),img=p.locator('img.cp-wp-media');
  const load=async (name,power=true)=>{
    const format=name.match(/gif|png|webp/)[0];
    const cfg=normalizeConfig({energySaver:power,wallpaper:{enabled:true,file:name+'.'+format,mime:'image/'+format}});
    await p.evaluate(({cfg,data})=>{
      window.eco=energySaver=>window.__codexPrismApplyHostState({...cfg,energySaver},false);
      window.__codexPrismIncomingMedia=[data];
      window.__codexPrismApplyHostState(cfg,true);
    },{cfg,data:sample[name]});
  };
  for(const k of ['gif','apng','webp']){
    await load(k);
    await still.waitFor();
    assert.equal(await img.isVisible(),false);
    const url=await img.evaluate(n=>n.src);
    await still.evaluate(n=>window.frozen=n);
    await p.evaluate(()=>eco(true));
    assert.ok(await still.evaluate(n=>n===frozen && n.getContext('2d').getImageData(0,0,1,1).data[3]===255));
    await p.evaluate(()=>eco(false));
    assert.equal(await still.count(),0);
    assert.equal(await img.evaluate(n=>n.src),url);
    assert.ok(await img.isVisible());
    assert.equal(await p.evaluate(()=>frozen.width),0);
  }
  await img.evaluate(n=>{
    const decode=n.decode.bind(n);
    n.decode=()=>new Promise(ok=>{window.finish=ok;n.decode=decode;});
    eco(true);
  });
  await p.waitForFunction(()=>!!window.finish);
  await load('simplegif');
  await img.evaluate(n=>n.decode());
  await p.evaluate(()=>finish());
  await p.waitForTimeout(70);
  assert.equal(await still.count(),0);
  assert.ok(await img.isVisible());
  await load('gif');
  await still.waitFor();
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await p.locator('#codex-prism-wallpaper-layer,.cp-still-frame').count(),0);
});
