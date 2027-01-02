/* Studio 723 · modified 2027-01-02 · GPL-3.0-only */
// Studio 703 · GPL-3.0-only · offline fixture only
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {compileRuntimeBundle} from '../src/runtime/bundle-compiler.mjs';
const {chromium}=createRequire(import.meta.url)('playwright-core');
let browser;
before(async()=>browser=await chromium.launch({headless:true,...(process.env.PRISM_BROWSER_PATH?
  {executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'})}));
after(async()=>browser?.close());

async function fixture(t,language,narrow=false){
  const page=await browser.newPage({viewport:{width:narrow?390:1190,height:690},offline:true});
  const issues=[];
  page.on('pageerror',error=>issues.push(error.message));
  page.on('request',request=>{if(/^https?:/.test(request.url()))issues.push('Network request')});
  t.after(async()=>{await page.close();assert.deepEqual(issues,[])});
  page.setDefaultTimeout(4000);
  await page.setContent(`<!doctype html><html data-theme="dark"><style>
    header,aside,section{height:48px}main{height:430px}#box{max-width:705px;position:relative}
    [data-composer-input-layout]{height:62px}
    [data-composer-body]{display:flex;align-items:center;height:36px;justify-content:space-between}
    [data-composer-trailing-controls]{display:flex;gap:8px}#ring{width:14px;height:14px}
    </style><div id="root"><div data-app-shell-frame>
    <header data-app-shell-titlebar="true">fixture-title</header>
    <aside data-app-shell-left-panel-appearance hidden></aside>
    <div data-app-shell-workspace-row>
    <aside data-sidebar><div data-sidebar-navigation-root>fixture-sidebar</div></aside>
    <main data-app-shell-main-surface>
    <section data-app-action-timeline-scroll>fixture-message</section>
    <div data-composer-placement="thread"><div id="box" data-composer-surface-variant="default" data-composer-layout="multiline">
    <div data-composer-input-layout="multiline"><div contenteditable="true" class="ProseMirror">fixture-draft</div></div>
    <div data-composer-body><button data-composer-leading-controls>＋</button><div data-composer-trailing-controls>
    <span id="ring" aria-label="Context usage 53%"></span><button data-selected-reasoning-effort>fixture-model</button>
    <button>↑</button></div></div></div></div></main></div></div></div></html>`);
  const {script}=compileRuntimeBundle({language,dockWidth:380,intensity:0,mascot:{enabled:false},statsLayout:narrow?'off':'auto'});
  await page.evaluate(script=>{
    window.calls=0;
    window.__codexPrismHostCall=()=>{window.calls++};
    Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
  },script);
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('[data-tab=system]').click();
  return page;
}

test('Compatibility snapshot is manual, local and content-free. Refresh replaces stale rows.',async t=>{
  const page=await fixture(t,'zh-CN');
  const check=page.getByRole('button',{name:'检查当前窗口'});
  const rows=page.locator('.compat-results');
  await check.waitFor();
  assert.equal(await rows.locator('.setting').count(),0);
  const calls=await page.evaluate(()=>window.calls);
  await check.click();
  assert.equal(await rows.locator('.setting').count(),14);
  const state=name=>rows.locator('.setting').filter({hasText:name}).locator('span').last().innerText();
  for(const label of ['Prism 样式','主页面','标题栏','侧栏','输入框','输入工具栏','统计条','模型入口','阅读区域'])
    assert.equal(await state(label),'已识别',label);
  assert.equal(await state('壁纸'),'已关闭');
  assert.equal(await state('伙伴'),'已关闭');
  assert.equal(await state('新聊天布局'),'未显示');
  assert.equal(await state('互动首页'),'已关闭');
  assert.equal(await state('实时 3D'),'已关闭');
  assert.doesNotMatch(await rows.innerText(),/fixture-|53%/);
  assert.equal(await page.locator('.ProseMirror').innerText(),'fixture-draft');
  await page.locator('[data-sidebar]').evaluate(n=>n.hidden=true);
  assert.equal(await state('侧栏'),'已识别');
  await check.click();
  assert.equal(await state('侧栏'),'未显示');
  assert.equal(await rows.locator('.setting').count(),14);
  assert.equal(await page.evaluate(()=>window.calls),calls);
  await page.locator('[data-tab=appearance]').click();
  await page.locator('.studio-looks').waitFor();
  await page.locator('[data-tab=system]').click();
  assert.equal(await rows.locator('.setting').count(),0);
  await page.getByRole('button',{name:'检查更新',exact:true}).waitFor();
});

test('Narrow English system card tolerates collapsed controls and a blank page',async t=>{
  const page=await fixture(t,'en',true);
  await page.locator('#root main').evaluate(n=>n.replaceChildren());
  await page.getByRole('button',{name:'Check this window'}).click();
  const result=page.locator('.compat-results');
  assert.match(await result.innerText(),/Composer\s*Not shown/);
  assert.match(await result.innerText(),/Usage strip\s*Off/);
  assert.doesNotMatch(await result.innerText(),/incompatible|failed/i);
  assert.ok(await result.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  await page.keyboard.press('Escape');
  await page.locator('.dock-main').waitFor({state:'hidden'});
});
