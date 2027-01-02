/* Studio 727 · 2027-01-02 · GPL-3.0-only
 * Synthetic, offline conversation controls. No model requests. */
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {compileRuntimeBundle} from '../src/runtime/bundle-compiler.mjs';
import {normalizeConfig} from '../src/config/schema.mjs';

const {chromium}=createRequire(import.meta.url)('playwright-core');
let browser;
before(async()=>{
  const launch=process.env.PRISM_BROWSER_PATH?{executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'};
  browser=await chromium.launch({...launch,headless:true});
});
after(async()=>browser?.close());

const island='#codex-prism-task-island';
const phase=(p,value)=>p.waitForSelector(island+'[data-phase="'+value+'"]',{state:'attached'});
const idle=p=>p.waitForSelector(island,{state:'detached'});
const paint=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
async function fixture(t,markup) {
  const p=await browser.newPage({offline:true,viewport:{width:1060,height:740}});
  p.setDefaultTimeout(3000);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[]);});
  await p.setContent(`<!doctype html><html data-theme="dark" lang="zh-CN"><style>
    main{position:relative;height:680px}
    [data-composer-surface-variant]{position:relative;min-height:95px;width:710px}
    [data-thread-scroll-footer]{position:absolute;bottom:10px}
  </style><div id="root"><div data-app-shell-frame><main data-app-shell-main-surface>
    <div data-app-shell-active-page="false"><div data-turn-transcript data-turn-status="running"></div></div>
    <div data-app-shell-active-page="true"><div data-app-action-timeline-scroll id="turns">${markup}</div>
    <div data-thread-scroll-footer><div data-composer-placement="thread">
      <div data-composer-surface-variant="default" id="composer"><div class="ProseMirror" contenteditable="true"></div></div>
    </div></div></div></main></div></div></html>`);
  const cfg=normalizeConfig({language:'zh-CN',taskIsland:true,taskFlow:false,homeActivity:false,
    motionLevel:'off',intensity:0,mascot:{enabled:false}});
  await p.evaluate(script=>{
    window.__codexPrismHostCall=()=>{};
    Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
  },compileRuntimeBundle(cfg).script);
  await p.waitForSelector('#codex-prism-dock-host',{state:'attached'});
  await paint(p);
  return p;
}

test('Explicit turn and tool states work without a Stop button, including wrapper and sibling summaries',async t=>{
  const p=await fixture(t,`<section data-turn-status="running" id="current">
    <div data-turn-summary-slot><button data-turn-disclosure-button aria-label="Editing file"></button></div>
    <article data-turn-transcript></article>
  </section>`);
  await phase(p,'editing');
  await p.locator('button[data-turn-disclosure-button]').evaluate(n=>n.setAttribute('aria-label','运行测试'));
  await phase(p,'testing');
  await p.evaluate(()=>{
    current.dataset.turnStatus='in_progress';
    current.querySelector('[data-turn-summary-slot]').remove();
    current.insertAdjacentHTML('afterend','<div data-turn-summary-slot aria-label="已修改 4 个文件"><span data-activity-text-slot aria-label="Executing command"></span></div>');
  });
  await phase(p,'running');
  assert.match(await p.locator(island).innerText(),/4 个文件/);
  await p.evaluate(()=>{
    current.dataset.toolKind='shell';
    document.querySelector('[data-activity-text-slot]').setAttribute('aria-label','Running tests');
  });
  await phase(p,'testing');
  await p.evaluate(()=>document.querySelector('[data-activity-text-slot]').setAttribute('aria-label','Awaiting approval'));
  await phase(p,'approval');
  for(const [tool,state] of [['apply_patch','editing'],['run_tests','testing'],['exec_command','running']]){
    await p.evaluate(tool=>{
      document.querySelector('[data-activity-text-slot]')?.remove();
      current.dataset.toolKind=tool;
    },tool);
    await phase(p,state);
  }
  await p.evaluate(()=>current.dataset.turnStatus='completed');
  await phase(p,'done');
});

test('Hidden, older and inline transcript content cannot supply task states or counts',async t=>{
  const p=await fixture(t,`
    <article data-turn-transcript data-turn-status="running" data-test-status="running" data-changed-file-count="99"></article>
    <article data-turn-transcript id="current">
      <div data-markdown-text-style><span data-tool-kind="test" data-activity-text-slot>Running tests</span></div>
      <pre><span data-activity-text-slot>正在编辑</span></pre>
      <div data-user-message-bubble><span data-approval-request></span></div>
      <div id="ask" hidden><div data-approval-prompt></div></div>
      <span data-test-status="passed" inert></span>
      <span data-activity-text-slot aria-hidden="true">正在测试</span>
      <span style="display:none" data-turn-error="true"></span>
    </article>
    <article hidden data-turn-transcript data-turn-status="running"></article>`);
  await idle(p);
  await p.evaluate(()=>current.dataset.turnStatus='running');
  await phase(p,'working');
  assert.doesNotMatch(await p.locator(island).innerText(),/99|测试通过/);
  await p.evaluate(()=>ask.hidden=false);
  await phase(p,'approval');
  await p.evaluate(()=>ask.setAttribute('aria-hidden','true'));
  await phase(p,'working');
  await p.evaluate(()=>current.dataset.turnStatus='failed');
  await phase(p,'error');
});

test('Replacing status text and short signal gaps keep one task until explicit terminal evidence',async t=>{
  const p=await fixture(t,`<article data-turn-transcript id="current" data-talvt-turn-state="in_progress">
    <span id="caption" data-activity-text-slot>Editing</span></article>`);
  await phase(p,'editing');
  await p.evaluate(()=>caption.firstChild.data='正在执行命令');
  await phase(p,'running');
  await p.evaluate(()=>{
    window.originalChip=document.getElementById('codex-prism-task-island');
    delete current.dataset.talvtTurnState;
  });
  await p.waitForTimeout(180);
  await phase(p,'running');
  await p.evaluate(()=>{
    current.dataset.turnStatus='in_progress';
    caption.textContent='正在运行测试';
  });
  await phase(p,'testing');
  assert.ok(await p.evaluate(()=>originalChip.isConnected));
  await p.evaluate(()=>delete current.dataset.turnStatus);
  await idle(p);
  await p.evaluate(()=>current.dataset.finalResponse='true');
  await paint(p);
  await idle(p);
});

test('Only the new active turn can finish, and stopping wins over a simultaneous final marker',async t=>{
  const p=await fixture(t,`<article data-turn-transcript data-turn-status="completed" data-changed-file-count="8"></article>`);
  await p.evaluate(()=>composer.insertAdjacentHTML('beforeend','<button id="halt" aria-label="停止回复">■</button>'));
  await phase(p,'working');
  assert.doesNotMatch(await p.locator(island).innerText(),/8 个文件/);
  await p.evaluate(()=>turns.insertAdjacentHTML('beforeend','<div data-turn-transcript data-turn-id="new" data-tool-kind="shell" id="current"></div>'));
  await phase(p,'running');
  await p.evaluate(()=>{
    halt.click();
    halt.setAttribute('aria-label','发送');
    current.dataset.finalResponse='true';
  });
  await phase(p,'stopped');
  await idle(p);
});

test('Native turn wrappers retain their sibling summaries across an inner search-key layer',async t=>{
  const p=await fixture(t,`<div data-talvt-turn-state="in_progress" id="current">
    <button data-turn-disclosure-button id="heading">正在编辑</button>
    <section data-content-search-turn-key="one"><article data-turn-transcript></article></section>
  </div>`);
  await phase(p,'editing');
  await p.evaluate(()=>heading.firstChild.data='Running tests');
  await phase(p,'testing');
  await p.evaluate(()=>current.dataset.talvtTurnState='waiting_for_approval');
  await phase(p,'approval');
  await p.evaluate(()=>current.dataset.talvtTurnState='cancelled');
  await phase(p,'stopped');
});

test('A stopped turn with a delayed running marker cannot restart on a rescan',async t=>{
  const p=await fixture(t,'<article data-turn-transcript id="current"></article>');
  await p.evaluate(()=>composer.insertAdjacentHTML('afterend','<button id="action" aria-label="发送">■</button>'));
  await p.evaluate(()=>action.setAttribute('aria-label','Stop streaming'));
  await phase(p,'working');
  await p.evaluate(()=>{
    current.dataset.turnStatus='running';
    current.dataset.toolKind='edit_file';
  });
  await phase(p,'editing');
  await p.evaluate(()=>{action.click();action.setAttribute('aria-label','发送');});
  await phase(p,'stopped');
  await idle(p);
  await p.evaluate(()=>current.dataset.testStatus='passed');
  await paint(p);
  await idle(p);
  await p.evaluate(()=>turns.insertAdjacentHTML('beforeend','<article data-turn-transcript data-turn-status="running" data-tool-kind="test"></article>'));
  await phase(p,'testing');
});
