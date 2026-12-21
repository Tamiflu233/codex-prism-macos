/* Codex Prism Mac · GPL-3.0-only · New 2026-12-21
 * Synthetic count-based checks. Timings, CPU usage and real conversations
 * are deliberately outside this isolated renderer test. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {compileRuntimeBundle} from '../src/runtime/bundle-compiler.mjs';
import {normalizeConfig} from '../src/config/schema.mjs';
const {chromium}=createRequire(import.meta.url)('playwright-core');

test('Studio scheduling and teardown on a 121-turn transcript',async t=>{
  const browser=await chromium.launch({headless:true,...(process.env.PRISM_BROWSER_PATH?
    {executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'})});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const config=normalizeConfig({turnNavigator:true,codeFolding:true,ambientAurora:true,inkFlow:true,
    mascot:{enabled:false},ripple:'none',ambientGlow:false,smoothCaret:false,liquidGlass:false,
    taskIsland:false,taskFlow:false,petWorkbench:false,motionLevel:'smooth'});
  const card='<div data-code-block><pre data-code-block-source>'+('sample\n'.repeat(60))+'</pre></div>';
  await page.setContent(`<!doctype html><html data-theme="dark"><style>
    main{position:relative;isolation:isolate} #thread{height:550px;overflow:auto}
    [data-composer-surface-variant]{position:relative;height:95px;width:620px}
    </style><div id="root"><main data-app-shell-main-surface><div id="thread" data-app-action-timeline-scroll>
    ${Array.from({length:120},(_,i)=>'<article data-turn-transcript><div data-user-message-bubble>Q'+i+'</div>'+
      (i%5?'answer':card)+'</article>').join('')}
    <article data-turn-transcript data-talvt-turn-state="in_progress"><div data-live-response-surface><p id="reply">A</p></div></article>
    </div><div data-composer-placement="thread"><div data-composer-surface-variant="default">
    <div class="ProseMirror" contenteditable="true"><p id="draft">D</p></div></div></div></main></div></html>`);
  const results=await page.evaluate(async({script,config})=>{
    const nativeFrame=requestAnimationFrame.bind(window);
    const frames=async n=>{while(n--)await new Promise(resolve=>nativeFrame(resolve));};
    let counts;
    const reset=()=>counts={raf:0,timers:0,historyQueries:0,historyReads:0,mutationBatches:0};
    reset();
    const watchers=new Set();
    window.MutationObserver=class extends MutationObserver {
      constructor(cb){super(function(...args){counts.mutationBatches++;return cb.apply(this,args);});}
      observe(...args){watchers.add(this);return super.observe(...args);}
      disconnect(){watchers.delete(this);super.disconnect();}
    };
    for(const method of ['requestAnimationFrame','setTimeout','setInterval']){
      const native=window[method].bind(window);
      window[method]=(...args)=>{
        counts[method==='requestAnimationFrame'?'raf':'timers']++;
        return native(...args);
      };
    }
    const all=s=>document.querySelectorAll(s);
    const history=new Set(all('[data-user-message-bubble],[data-code-block-source]'));
    const text=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
    Object.defineProperty(Node.prototype,'textContent',{...text,get(){
      if(history.has(this))counts.historyReads++;
      return text.get.call(this);
    }});
    for(const scope of [document,document.querySelector('#root'),document.querySelector('main'),document.querySelector('#thread')]){
      const query=scope.querySelectorAll.bind(scope);
      scope.querySelectorAll=s=>{
        if(/data-(user-message-bubble|turn-transcript|code-block|app-action-timeline-scroll)/.test(s))counts.historyQueries++;
        return query(s);
      };
    }
    const ink=()=>Array.from(CSS.highlights).reduce((n,[name,set])=>n+(name.startsWith('cp-mac-ink-')?set.size:0),0);
    const state=()=>({observers:watchers.size,ink:ink(),folds:all('.cp-code-fold').length,
      outlines:all('.cp-outline').length,lights:all('.cp-studio-aurora').length});
    const apply=patch=>window.__codexPrismApplyHostState({...config,...patch},false);
    window.__codexPrismHostCall=()=>{};
    Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
    await frames(6);
    const baseline=state();
    const reply=document.querySelector('#reply').firstChild,draft=document.querySelector('#draft').firstChild;
    reset();
    for(let i=0;i<160;i++){reply.appendData('文');await Promise.resolve();}
    const stream={...counts,ranges:ink()};
    const editor=draft.parentElement;
    reset();
    editor.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));
    for(let i=0;i<160;i++){
      draft.appendData('字');editor.dispatchEvent(new InputEvent('input',{bubbles:true}));await Promise.resolve();
    }
    await frames(3);
    const typing={...counts,ranges:ink()};
    editor.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true}));
    const idle=async()=>{
      await frames(8);reset();await frames(12);
      return {...counts,phase:document.querySelector('.cp-studio-aurora')?.dataset.motion??'detached'};
    };
    apply({motionLevel:'reduced'});
    const reduced=await idle();
    apply({});
    Object.defineProperty(document,'hidden',{configurable:true,value:true});
    document.dispatchEvent(new Event('visibilitychange'));
    const background=await idle();
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
    let disabled;
    for(let i=0;i<6;i++){
      apply({enabled:false});await frames(2);disabled=state();
      apply({});await frames(2);
    }
    await frames(6);
    const restored=state();
    window.__codexPrismDispose();
    await frames(4);
    return {baseline,stream,typing,reduced,background,disabled,restored,disposed:state()};
  },{config,script:compileRuntimeBundle(config).script});
  t.diagnostic(JSON.stringify(results));
  assert.deepEqual(errors,[]);
  assert.deepEqual([results.baseline.folds,results.baseline.outlines,results.baseline.lights],[24,1,1]);
  for(const burst of [results.stream,results.typing]){
    assert.equal(burst.historyReads,0);
    assert.ok(burst.historyQueries<=2);
    assert.ok(burst.raf<=5);
  }
  assert.ok(results.stream.ranges>0 && results.stream.ranges<=48);
  assert.equal(results.typing.ranges,0);
  for(const idle of [results.reduced,results.background]){
    assert.notEqual(idle.phase,'live');
    assert.ok(idle.raf<=1 && idle.timers<=1);
  }
  assert.deepEqual(results.restored,results.baseline);
  for(const off of [results.disabled,results.disposed])assert.deepEqual([off.folds,off.outlines,off.lights,off.ink],[0,0,0,0]);
  assert.equal(results.disposed.observers,0);
});
