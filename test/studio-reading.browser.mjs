/* Studio 720 · modified 2027-01-02 · GPL-3.0-only */
/* Codex Prism Mac · GPL-3.0-only · added 2026-12-21.
 * Isolated renderer coverage. No real prompts, files or client sessions. */
import { test,before,after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { compileRuntimeBundle } from '../src/runtime/bundle-compiler.mjs';
import { BOREALIS, LOOKS } from '../src/config/studio.mjs';
import { normalizeConfig } from '../src/config/schema.mjs';
const {chromium}=createRequire(import.meta.url)('playwright-core');
let browser;
before(async()=>{browser=await chromium.launch({headless:true,...(process.env.PRISM_BROWSER_PATH?
  {executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'})});});
after(async()=>{await browser?.close();});
const opts={language:'zh-CN',motionLevel:'off',mascot:{enabled:false},codeFolding:true,wrapCode:true,softDiff:true,turnNavigator:true};
const long=Array.from({length:48},(_,i)=>'const line'+i+'=0;').join('\n');
const snippet=(id,source=long)=>`<div data-code-block id="${id}">
<header><div data-code-block-controls role="presentation"><button class="copy">Copy</button></div></header>
<div data-code-block-source><pre><code>${source}</code></pre></div></div>`;
async function fixture(t) {
  const page=await browser.newPage({viewport:{width:900,height:700}});
  const errors=[];
  page.setDefaultTimeout(3000);
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[]);});
  await page.setContent(`<!doctype html><html lang="zh-CN" data-theme="dark"><style>
    [data-app-action-timeline-scroll]{height:620px;overflow:auto}
    [data-turn-transcript]{min-height:620px}
    [data-user-message-bubble]{width:60%}
    pre{white-space:pre}
    </style><div id="root"><main data-app-shell-main-surface>
      <div data-app-shell-active-page="false" hidden><div data-app-action-timeline-scroll>
        <div data-user-message-bubble>Secret</div></div></div>
      <div data-app-shell-active-page="true"><div data-app-action-timeline-scroll id="thread">
        <div data-turn-transcript><div data-user-message-bubble>第一条提问</div>
          <div data-markdown-text-style="assistant-message">${snippet('complete')}${snippet('small','abc')}</div>
          <div data-live-response-surface>${snippet('live')}</div>
        </div>
        <div data-turn-transcript><div data-user-message-bubble>第二条提问</div><diffs-container></diffs-container></div>
        <div data-turn-transcript><div data-user-message-bubble>Third test</div></div>
        <div data-composer-surface-variant="default"><div contenteditable="true">${snippet('input')}</div></div>
      </div></div>
    </main></div></html>`);
  await page.evaluate(script=>{
    window.__codexPrismHostCall=()=>{};
    document.querySelector('diffs-container').attachShadow({mode:'open'}).innerHTML='<span style="background:var(--diffs-bg-addition-override)">+</span>';
    Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
  },compileRuntimeBundle(opts).script);
  await page.locator('#complete .cp-code-fold').waitFor();
  return page;
}
test('Reading • fold only finished sources, preserve copy, respond to native switches and dispose',async t=>{
  const page=await fixture(t);
  assert.equal(await page.locator('.cp-code-fold').count(),1);
  const fold=page.getByRole('button',{name:'折叠 48 行代码'});
  const source=page.locator('#complete [data-code-block-source]');
  await fold.click();
  assert.equal(await source.isVisible(),false);
  assert.equal(await source.textContent(),long);
  assert.equal(await page.locator('#complete .copy').isVisible(),true);
  await page.getByRole('button',{name:'展开 48 行代码'}).click();
  assert.equal(await source.isVisible(),true);
  await page.locator('[data-live-response-surface]').evaluate(n=>n.removeAttribute('data-live-response-surface'));
  await page.locator('#live .cp-code-fold').waitFor();
  await page.locator('#complete .cp-code-fold').click();
  await page.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await page.locator('.cp-code-fold,.cp-outline,[data-cp-folded],[data-cp-code-header]').count(),0);
  assert.equal(await source.isVisible(),true);
});
test('Reading • wrapping and diff preferences survive independent changes without touching drafts',async t=>{
  const page=await fixture(t);
  const ws=sel=>page.locator(sel).evaluate(n=>getComputedStyle(n).whiteSpace);
  const tint=()=>page.locator('diffs-container span').evaluate(n=>getComputedStyle(n).backgroundColor);
  assert.equal(await ws('#complete pre'),'pre-wrap');
  assert.equal(await ws('#input pre'),'pre');
  assert.notEqual(await tint(),'rgba(0, 0, 0, 0)');
  await page.evaluate(settings=>window.__codexPrismApplyHostState(settings,false),
    normalizeConfig({...opts,wrapCode:false,softDiff:false,turnNavigator:false}));
  assert.equal(await ws('#complete pre'),'pre');
  assert.equal(await tint(),'rgba(0, 0, 0, 0)');
  assert.equal(await page.locator('.cp-outline').count(),0);
  assert.equal(await page.locator('.cp-code-fold').count(),1);
});
test('Reading • outline filters mounted prompts, respects IME, jumps and forgets snippets on close',async t=>{
  const page=await fixture(t);
  await page.setViewportSize({width:410,height:520});
  const trigger=page.locator('.cp-outline-open');
  await trigger.click();
  assert.equal(await page.locator('.cp-outline-row').count(),3);
  const search=page.locator('.cp-outline-search');
  await search.fill('提问');
  assert.equal(await page.locator('.cp-outline-row').count(),2);
  await search.dispatchEvent('keydown',{isComposing:true,key:'Enter'});
  assert.equal(await search.isVisible(),true);
  await search.press('ArrowDown');
  assert.match(await page.locator('.cp-outline-row[aria-current]').innerText(),/第二/);
  await search.press('Enter');
  assert.ok(await page.locator('#thread').evaluate(t=>t.scrollTop>300));
  assert.equal(await page.locator('.cp-outline-row').count(),0);
  await trigger.click();
  await search.fill('THIRD');
  assert.equal(await page.locator('.cp-outline-row').count(),1);
  await search.press('Escape');
  assert.equal(await page.locator('.cp-outline-panel').count(),0);
  await trigger.click();
  await page.locator('#thread').evaluate(n=>n.parentElement.dataset.appShellActivePage='false');
  await trigger.waitFor({state:'detached'});
});

test('720 Markdown links, file icons and syntax colors track every Prism and Borealis palette in place',async t=>{
  const page=await fixture(t);
  await page.evaluate(()=>{
    const root=document.querySelector('[data-markdown-text-style]');
    root.insertAdjacentHTML('afterbegin',`
      <style>
        a,.file-icon,.file-text,.hljs-keyword,.text-codex-syntax-keyword,code {color:#ccaaff}
        .Mention-test {--inline-mention-color:var(--inline-mention-resolved-base-color,#ccaaff);color:var(--inline-mention-color)}
        .hljs-attr {color:var(--color-codex-syntax-attribute,#ccaaff)}
        pre {background:#302449}
      </style>
      <a href="https://example.invalid/" id="link">Docs</a>
      <button data-file-link id="file"><svg class="file-icon"></svg><span class="file-text">folder</span></button>
      <button class="Mention-test" id="mention">README</button>
      <code id="inline">mode</code>
      <div data-code-block-preview><a href="#preview" id="preview">native</a></div>`);
    window.sample=document.querySelector('#small code');
    window.sample.innerHTML=`<span class="hljs-keyword">const</span> <span class="hljs-title">val</span>
      <span class="text-codex-syntax-keyword">=</span> <span class="hljs-number">3</span>;
      <span class="hljs-string">'demo'</span><span class="hljs-comment">// note</span>
      <span class="hljs-attr">style</span><span id="custom" style="color:#6655bb">opaque</span>`;
    document.querySelector('#input code').innerHTML='<a href="#draft" id="draft">draft</a>';
    window.hexColor=(selector,prop='color')=>{
      const ctx=document.createElement('canvas').getContext('2d');
      ctx.fillStyle=getComputedStyle(document.querySelector(selector))[prop];
      ctx.fillRect(0,0,1,1);
      return Array.from(ctx.getImageData(0,0,1,1).data.slice(0,3));
    };
  });
  const check=async patch=>{
    await page.evaluate(next=>window.__codexPrismApplyHostState(next,false),normalizeConfig({...opts,autoTint:false,...patch}));
    return page.evaluate(()=>{
      const rgb=window.hexColor;
      return {link:rgb('#link'),file:rgb('#file'),icon:rgb('.file-icon'),name:rgb('.file-text'),mention:rgb('#mention'),
        keyword:rgb('.hljs-keyword'),operator:rgb('.text-codex-syntax-keyword'),inline:rgb('#inline'),
        tokens:['.hljs-keyword','.hljs-string','.hljs-title','.hljs-number','.hljs-comment','.hljs-attr'].map(x=>rgb(x)),
        code:rgb('#small pre','backgroundColor'),surface:rgb('#small','backgroundColor'),custom:rgb('#custom'),
        preview:rgb('#preview'),draft:rgb('#draft'),same:sample===document.querySelector('#small code')};
    });
  };
  const luminance=rgb=>rgb.map(x=>x/255).reduce((sum,x,i)=>sum+[.2126,.7152,.0722][i]*
    (x<=.04045?x/12.92:((x+.055)/1.055)**2.4),0);
  const native=[204,170,255],colors=new Set();
  for(const mode of ['dark','light']){
    const classic=mode==='dark'?['warm','obsidian']:['crystal','alabaster'];
    const variants=[...classic,...LOOKS.map(x=>x.id+'-'+mode)].map(key=>({themeMode:mode,
      [mode==='dark'?'darkPalette':'lightPreset']:key}));
    variants.push(...BOREALIS.map(x=>({themeFamily:'borealis',borealisMode:mode,borealisPalette:x.id.slice(9)})));
    for(const variant of variants){
      const s=await check(variant);
      for(const key of ['file','icon','name','mention','operator','keyword'])assert.deepEqual(s[key],s.link,key);
      assert.notDeepEqual(s.inline,native);
      assert.notDeepEqual(s.link,native);
      assert.deepEqual(s.surface,s.code);
      assert.equal(new Set(s.tokens.map(String)).size,s.tokens.length);
      for(const c of s.tokens){
        const a=luminance(c),b=luminance(s.code);
        assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,JSON.stringify({variant,c,bg:s.code}));
      }
      colors.add(String(s.link));
      assert.ok(s.same);
      assert.deepEqual(s.custom,[102,85,187]);
      assert.deepEqual(s.preview,native);
      assert.deepEqual(s.draft,native);
    }
  }
  assert.equal(colors.size,24);
  const link=page.locator('#link');
  const before=await link.evaluate(n=>getComputedStyle(n).color);
  await link.hover();
  assert.notEqual(await link.evaluate(n=>getComputedStyle(n).color),before);
  await page.mouse.move(0,0);
  for(const patch of [{themeMode:'dark',darkPalette:'host'},{enabled:false}]){
    const s=await check(patch);
    for(const key of ['link','icon','name','mention','operator','keyword','inline'])assert.deepEqual(s[key],native,key);
    assert.deepEqual(s.code,[48,36,73]);
  }
});
