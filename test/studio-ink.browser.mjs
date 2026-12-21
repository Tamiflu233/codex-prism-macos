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
