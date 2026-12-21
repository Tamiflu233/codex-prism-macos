/* GPL-3.0-only · Studio 703 · 2026-12-21 · synthetic host controls */
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {compileRuntimeBundle} from '../src/runtime/bundle-compiler.mjs';
import {normalizeConfig} from '../src/config/schema.mjs';
import {LOOKS} from '../src/config/studio.mjs';
const {chromium}=createRequire(import.meta.url)('playwright-core');
let browser;
before(async()=>browser=await chromium.launch({headless:true,...(process.env.PRISM_BROWSER_PATH?
  {executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'})}));
after(async()=>browser?.close());

async function fixture(t,{english=false,layout='split',withList=false}={}) {
  const p=await browser.newPage({viewport:{width:english?260:384,height:withList?436:240},deviceScaleFactor:2,colorScheme:english?'light':'dark'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  p.setDefaultTimeout(2500);
  const label=english?'Reasoning effort':'推理等级',value=english?'High':'极高';
  const range='<span id="range" class="Range-test" aria-hidden="true"><span class="MaxEffects-test"></span></span>';
  await p.setContent(`<!doctype html><html data-theme="${english?'light':'dark'}" lang="${english?'en':'zh-CN'}">
    <style>
      *{box-sizing:border-box}body{margin:0;font:14px/20px system-ui;background:var(--cp-bg)}
      .test-menu{position:absolute;inset:72px 20px auto;padding:16px 16px 20px;border-radius:18px}
      .test-label{display:flex;justify-content:space-between;margin:6px 0 14px;font-weight:600}
      .test-label span{color:var(--cp-tint)}
      [data-model-picker-power-slider]{padding:2px 6px}
      .test-rail{position:relative;height:28px;--position:calc(100% - 14px);touch-action:none}
      .test-rail[data-dragging=true]{cursor:grabbing}
      .Track-test,.Fill-test{border-radius:12px;position:absolute;inset:2px 0;overflow:hidden;pointer-events:none}
      .Visuals-test,[data-model-picker-power-slider-orbit-field]{pointer-events:none;position:absolute;inset:0}
      .Range-test{position:absolute;inset:0;transform:translateX(calc(var(--position) - 100%));overflow:hidden}
      .Fill-test{clip-path:inset(0 calc(100% - var(--position)) 0 0)}
      [role=slider]{position:absolute;inset:0;outline:none}
      .Thumb-test{position:absolute;width:28px;height:28px;top:0;left:var(--position);transform:translateX(-50%);border-radius:50%;pointer-events:none}
      [role=slider]:focus-visible .Thumb-test{outline:2px solid currentColor}
      [data-model-picker-list]{display:grid;gap:4px;padding-top:10px}
      [data-model-picker-list] button{height:34px;border:0;text-align:left;font:inherit}
      [data-model-picker-view-toggle]{height:28px;padding:0 8px}
      #other{position:absolute;top:211px}
    </style><div id="root"><div data-app-shell-frame><main data-app-shell-main-surface></main></div></div>
    <div id="menu" class="test-menu" role="menu"><div data-model-picker-view>
      ${withList?'<button id="switch" data-model-picker-view-toggle>Models</button>':''}
      <div id="label" class="test-label">${label}<span>${value}</span></div>
      <div data-model-picker-power-slider data-keyboard-focused="false">
        <div id="rail" class="test-rail" data-css-animations="${layout==='split'}" data-locked="false" data-dragging="false" data-reduced-motion="false">
          <span class="Track-test">${layout==='single'?range:''}</span>
          ${layout==='split'?'<div class="Visuals-test"><div class="Track-test" aria-hidden="true">'+range+'</div></div>':''}
          ${layout==='orbit'?'<div data-model-picker-power-slider-orbit-field aria-hidden="true"><div id="range" class="Fill-test"></div></div>':''}
          <div role="slider" tabindex="0" data-reasoning-slider aria-valuenow="3" aria-valuemin="0" aria-valuemax="3" aria-label="${label}" aria-valuetext="${value}">
            <span id="thumb" class="Thumb-test"></span>
          </div>
        </div>
      </div>
      ${withList?`<div data-model-picker-list>
        <button id="alpha" role="menuitemradio" aria-checked="true">Model A</button>
        <button id="beta" role="menuitemradio" aria-checked="false">Model B</button>
        <button id="gamma" role="menuitemradio" aria-disabled="true" disabled>Model C</button>
      </div>`:''}
    </div></div>
    <div id="other" role="menu"><div class="Track-test"><div class="Range-test"></div></div></div>
    </html>`);
  const cfg=normalizeConfig({language:english?'en':'zh-CN',darkPalette:'iris-dark',lightPreset:'iris-light',
    motionLevel:'smooth',intensity:0,mascot:{enabled:false}});
  await p.evaluate(({cfg,script})=>{
    const rail=document.getElementById('rail'),control=rail.querySelector('[role=slider]');
    const bounds=()=>[rail,control,document.getElementById('thumb')].map(el=>el.getBoundingClientRect().toJSON());
    window.menuGeometry=()=>Array.from(document.querySelectorAll('#menu button,#menu [data-model-picker-list],#menu [role=slider]'),el=>{
      const box=el.getBoundingClientRect();
      const hit=[.15,.5,.85].map(r=>document.elementFromPoint(box.x+box.width*r,box.y+box.height/2)?.closest('button,[role=slider]')?.id);
      return {id:el.id,role:el.getAttribute('role'),checked:el.getAttribute('aria-checked'),disabled:el.disabled,
        label:el.textContent,tabIndex:el.tabIndex,rect:box.toJSON(),hit};
    });
    window.initialMenu=menuGeometry();
    window.initial=bounds();
    window.bounds=bounds;
    // An independent control handles pointer and keyboard input. Prism should
    // never intercept these events or alter its value/accessible name.
    window.inputs=[];
    control.addEventListener('keydown',e=>{inputs.push(e.key);rail.parentElement.dataset.keyboardFocused='true'});
    control.addEventListener('pointerdown',e=>{
      inputs.push('down');control.setPointerCapture(e.pointerId);rail.dataset.dragging='true';
    });
    control.addEventListener('pointermove',e=>{
      if(!e.buttons)return;
      rail.style.setProperty('--position',Math.round(e.clientX-rail.getBoundingClientRect().left)+'px');
    });
    control.addEventListener('pointerup',()=>{inputs.push('up');rail.dataset.dragging='false'});
    window.sync=patch=>window.__codexPrismApplyHostState({...cfg,...patch},false);
    Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
  },{cfg,...compileRuntimeBundle(cfg)});
  await p.waitForTimeout(175);
  return p;
}

const style=p=>p.locator('#range').evaluate(el=>{
  const star=getComputedStyle(el,'::before'),shine=getComputedStyle(el,'::after');
  return {stars:star.backgroundImage.includes('radial-gradient'),sweep:shine.animationName,
    hits:star.pointerEvents,iterations:shine.animationIterationCount};
});
test('Effort glass follows the host range without moving, swallowing or relabeling the control',async t=>{
  const p=await fixture(t);
  const handle=p.getByRole('slider',{name:'推理等级'});
  assert.deepEqual(await p.evaluate(()=>bounds()),await p.evaluate(()=>initial));
  assert.equal(await handle.getAttribute('aria-valuetext'),'极高');
  assert.equal(await p.locator('#other .Range-test').evaluate(el=>getComputedStyle(el,'::before').content),'none');
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/effort.png',clip:{x:0,y:54,width:384,height:146}});
  await handle.hover();
  assert.deepEqual(await style(p),{stars:true,sweep:'cp-effort-reflection',hits:'none',iterations:'infinite'});
  await p.mouse.down();
  assert.equal(await handle.evaluate(el=>getComputedStyle(el).cursor),'grabbing');
  assert.equal((await style(p)).sweep,'cp-effort-comet');
  const {x,y,width}=await handle.boundingBox();
  await p.mouse.move(x+width/3,y+14,{steps:4});
  await p.mouse.up();
  const thumb=await p.locator('#thumb').boundingBox();
  assert.ok(Math.abs(thumb.x+thumb.width/2-x-width/3)<1);
  await p.mouse.move(0,0);
  await handle.press('ArrowLeft');
  assert.deepEqual(await p.evaluate(()=>inputs),['down','up','ArrowLeft']);
  assert.equal(await p.locator('#thumb').evaluate(el=>getComputedStyle(el).outlineStyle),'solid');
  assert.equal((await style(p)).sweep,'cp-effort-reflection');
  const sweep=await p.locator('#range').evaluate(el=>{
    const layers=el.getAnimations({subtree:true}).filter(a=>a.animationName?.startsWith('cp-effort-'));
    const glint=layers.find(a=>a.animationName==='cp-effort-reflection');
    glint.pause();
    const samples=[0,440,950,2800].map(ms=>{
      glint.currentTime=ms;
      return Number(getComputedStyle(el,'::after').opacity);
    });
    return {layers:layers.length,samples};
  });
  assert.deepEqual(sweep,{layers:2,samples:[0,1,0,0]});
  assert.equal(await p.locator('#range').evaluate(el=>getComputedStyle(el,'::before').animationName),'cp-effort-twinkle');
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.equal((await style(p)).stars,false);
});

test('Narrow light slider respects host motion, low power, contrast, lock and disabled states',async t=>{
  const p=await fixture(t,{english:true,layout:'single'});
  const handle=p.getByRole('slider',{name:'Reasoning effort'});
  await p.evaluate(()=>document.getElementById('menu').setAttribute('role','group'));
  await p.locator('#rail').evaluate(el=>el.style.setProperty('--position','65%'));
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/effort-light.png',clip:{x:0,y:54,width:260,height:146}});
  await p.locator('#rail').evaluate(el=>el.style.removeProperty('--position'));
  await handle.hover();
  assert.equal((await style(p)).stars,true);
  assert.equal(await handle.getAttribute('aria-valuetext'),'High');
  assert.deepEqual(await p.evaluate(()=>bounds()),await p.evaluate(()=>initial));
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),260);
  for(const config of [{motionLevel:'off'},{motionLevel:'reduced'},{performanceMode:true},{reduceCodexMotion:true}]){
    await p.evaluate(c=>sync(c),config);
    assert.equal((await style(p)).sweep,'none');
  }
  await p.evaluate(()=>sync({}));
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal((await style(p)).sweep,'none');
  await p.emulateMedia({reducedMotion:'no-preference',forcedColors:'active'});
  assert.equal((await style(p)).stars,false);
  await p.emulateMedia({forcedColors:'none'});
  await p.locator('#rail').evaluate(el=>el.dataset.reducedMotion='true');
  assert.equal((await style(p)).sweep,'none');
  for(const name of ['data-locked','data-disabled','aria-disabled']){
    await p.locator('#rail').evaluate((el,k)=>el.setAttribute(k,'true'),name);
    assert.equal((await style(p)).stars,false);
    await p.locator('#rail').evaluate((el,k)=>el.removeAttribute(k),name);
  }
  assert.equal((await style(p)).stars,true);
});

test('Orbital variant preserves clipping and leaves the host canvas and lens layers intact',async t=>{
  const p=await fixture(t,{layout:'orbit'});
  const initial=await p.locator('#range').evaluate(el=>getComputedStyle(el).clipPath);
  assert.match(initial,/inset/);
  assert.equal((await style(p)).stars,true);
  await p.locator('[data-model-picker-power-slider-orbit-field]').evaluate(box=>box.insertAdjacentHTML('beforeend','<canvas></canvas><svg></svg>'));
  assert.equal(await p.locator('[data-model-picker-power-slider-orbit-field] > :is(canvas,svg)').evaluateAll(els=>
    els.every(e=>getComputedStyle(e).display!=='none')),true);
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await p.locator('#range').evaluate(el=>getComputedStyle(el).clipPath),initial);
});

// Assemble six live CSS examples by replaying resolved per-theme variables.
// This preview never changes a user's theme or touches the desktop client.
async function themePreview(p,rows){
  await p.setViewportSize({width:736,height:612});
  await p.evaluate(rows=>{
    const original=document.getElementById('menu'),grid=document.createElement('section');
    grid.style.cssText='display:grid;grid-template-columns:1fr 1fr;position:absolute;inset:56px 0 auto';
    for(const {label,mode,vars} of rows){
      const tile=document.createElement('section'),card=original.cloneNode(true);
      tile.style.cssText='padding:17px 20px 22px;background:var(--cp-bg);color:var(--cp-ink)';
      tile.style.colorScheme=mode;
      for(const [key,value] of Object.entries(vars))tile.style.setProperty(key,value);
      for(const node of [card,...card.querySelectorAll('[id]')])node.removeAttribute('id');
      card.style.cssText='position:relative;inset:auto';
      const caption=document.createElement('div');
      caption.textContent=label+'  ·  '+(mode==='light'?'浅色':'深色');
      caption.style.cssText='margin:0 4px 9px;font-size:12px;letter-spacing:.3px;color:var(--cp-muted)';
      tile.append(caption,card);grid.append(tile);
    }
    original.hidden=true;
    document.body.append(grid);
  },rows);
  const grid=p.locator('body > section');
  await p.waitForFunction(()=>Array.from(document.querySelectorAll('body > section .test-menu')).every(e=>e.getAnimations().every(a=>a.playState==='finished')));
  const fills=await grid.locator('.Range-test').evaluateAll(els=>els.map(el=>getComputedStyle(el).backgroundImage));
  assert.deepEqual(fills,rows.map(row=>row.fill));
  await grid.screenshot({path:process.env.PRISM_PREVIEW+'/effort-themes.png'});
}

test('Crystal uses the active palette and responds to manual accent overrides',async t=>{
  const p=await fixture(t);
  const rows=[],fills=new Set();
  for(const id of ['iris','copper','grove']){
    const theme=LOOKS.find(item=>item.id===id);
    for(const mode of ['dark','light']){
      const sample=await p.evaluate(({id,mode})=>{
        sync({themeMode:mode,darkPalette:id+'-dark',lightPreset:id+'-light',accent:'follow'});
        const range=getComputedStyle(document.getElementById('range'));
        const vars=Object.fromEntries(['bg','card','ink','line','float','float-shadow','tint','muted']
          .map(key=>['--cp-'+key,range.getPropertyValue('--cp-'+key)]));
        return {vars,fill:range.backgroundImage,gem:range.getPropertyValue('--cp-effort-gem').trim()};
      },{id,mode});
      assert.equal(sample.gem,theme[mode][4]);
      assert.match(sample.fill,/repeating-linear-gradient/);
      fills.add(sample.fill);
      rows.push({...sample,label:theme.name[0],mode});
    }
  }
  assert.equal(fills.size,6);
  for(const mode of ['light','dark']){
    const overrides=new Set();
    for(const accent of ['amber','iris','cobalt','mono']){
      const sample=await p.evaluate(({accent,mode})=>{
        sync({accent,themeMode:mode});
        const rail=getComputedStyle(document.getElementById('rail'));
        return {tint:rail.getPropertyValue('--cp-tint'),gem:rail.getPropertyValue('--cp-effort-gem'),
          fill:getComputedStyle(document.getElementById('range')).backgroundImage};
      },{accent,mode});
      assert.equal(sample.tint,sample.gem);
      overrides.add(sample.fill);
    }
    assert.equal(overrides.size,4);
  }
  if(process.env.PRISM_PREVIEW)await themePreview(p,rows);
});

test('Native model list retains the same button order, geometry, hit areas and selection',async t=>{
  for(const english of [true,false]){
    const p=await fixture(t,{withList:true,english});
    const before=await p.evaluate(()=>initialMenu);
    assert.deepEqual(before.filter(item=>item.id).map(item=>item.id),['switch','alpha','beta','gamma']);
    for(const item of before.filter(item=>item.id))assert.deepEqual(item.hit,Array(3).fill(item.id));
    const same=async()=>assert.deepEqual(await p.evaluate(()=>menuGeometry()),before);
    await same();
    await p.getByRole('slider').hover();
    await same();
    await p.evaluate(()=>sync({accent:'amber'}));
    await same();
    await p.locator('#beta').click({trial:true});
    await same();
    await p.evaluate(()=>window.__codexPrismDispose());
    await same();
  }
});

test('Starlight stays inside native progress, animates only its pseudo-elements and yields to accessibility settings',async t=>{
  for(const layout of ['split','single','orbit']){
    const p=await fixture(t,{layout});
    const rail=p.locator('#rail');
    const read=()=>rail.evaluate(el=>el.getAnimations({subtree:true})
      .filter(a=>a.animationName?.startsWith('cp-effort-')).map(a=>({
        effect:a.animationName, state:a.playState, period:a.effect.getTiming().duration,
        property:[...new Set(a.effect.getKeyframes().flatMap(frame=>Object.keys(frame)))
          ].filter(k=>!['offset','computedOffset','easing','composite'].includes(k)).sort()
      })));
    const running=async()=>{
      const r=await read();
      assert.equal(r.length,2);
      assert.notEqual(r[0].period,r[1].period);
      assert.deepEqual(r.map(a=>a.effect).sort(),['cp-effort-comet','cp-effort-twinkle']);
      for(const a of r){
        assert.equal(a.state,'running');
        assert.deepEqual(a.property,['opacity','transform']);
      }
    };
    await running();
    const menu=p.locator('#menu');
    for(const [attr,value] of [['data-state','closed'],['aria-hidden','true'],['inert',''],['data-active','false']]){
      await menu.evaluate((n,[k,v])=>n.setAttribute(k,v),[attr,value]);
      assert.deepEqual(await read(),[]);
      await menu.evaluate((n,k)=>n.removeAttribute(k),attr);
      await running();
    }
    for(const opt of [{motionLevel:'off'},{motionLevel:'reduced'},{performanceMode:true},{reduceCodexMotion:true},{enabled:false}]){
      await p.evaluate(c=>sync(c),opt);
      assert.deepEqual(await read(),[]);
    }
    await p.evaluate(()=>sync({motionLevel:'ultra'}));
    await running();
    for(const pref of [{reducedMotion:'reduce'},{forcedColors:'active'},{contrast:'more'}]){
      await p.emulateMedia(pref);
      assert.deepEqual(await read(),[]);
      await p.emulateMedia({reducedMotion:'no-preference',forcedColors:'none',contrast:'no-preference'});
      // The media query applies before Chromium dispatches its change event.
      await p.waitForFunction(()=>['smooth','ultra'].includes(document.documentElement.dataset.codexPrismMotion));
    }
    for(const k of ['data-locked','data-disabled','aria-disabled','data-reduced-motion']){
      await rail.evaluate((el,key)=>el.setAttribute(key,'true'),k);
      assert.deepEqual(await read(),[]);
      await rail.evaluate((el,key)=>el.setAttribute(key,'false'),k);
    }
    await running();
    await p.evaluate(()=>window.__codexPrismDispose());
    assert.deepEqual(await read(),[]);
  }
});

test('Control FX stop on blur or invisibility even when general background savings are disabled',async t=>{
  const p=await fixture(t);
  const active=()=>p.locator('#range').evaluate(n=>n.getAnimations({subtree:true}).length);
  await p.evaluate(()=>{
    sync({deepSleep:false,blurSaver:false});
    let focus=true,hidden=false;
    Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>focus});
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden});
    window.updateFocus=(f,h,ev)=>{
      focus=f;hidden=h;
      (ev==='visibilitychange'?document:window).dispatchEvent(new Event(ev));
    };
  });
  for(const [f,h,ev] of [[false,false,'blur'],[false,true,'visibilitychange'],[true,true,'focus'],[true,false,'visibilitychange'],[false,false,'blur'],[true,false,'focus']]){
    await p.evaluate(args=>updateFocus(...args),[f,h,ev]);
    assert.equal(await active(),f && !h?2:0);
    assert.equal(await p.locator('html').getAttribute('data-codex-prism-win-blur'),null);
  }
  await p.evaluate(()=>{updateFocus(false,false,'blur');window.__codexPrismDispose();});
  assert.equal(await p.locator('html').getAttribute('data-codex-prism-fx-paused'),null);
});

test('Effort patterns follow the accessible level without a fixed brand color or inferred numeric scale',async t=>{
  const p=await fixture(t,{withList:true});
  const patterns=await p.evaluate(()=>{
    const range=document.getElementById('range'),control=document.querySelector('#rail [role=slider]');
    const samples={};
    for(const value of ['低','Low','中','Medium','高','High','极高','Ultra','unknown']) {
      control.setAttribute('aria-valuetext',value);
      const s=getComputedStyle(range);
      samples[value]={pattern:s.backgroundImage,tone:s.getPropertyValue('--cp-effort-gem'),label:control.getAttribute('aria-valuetext')};
    }
    return samples;
  });
  const fills=new Set();
  for(const [zh,en] of [['低','Low'],['中','Medium'],['高','High'],['极高','Ultra']]){
    assert.equal(patterns[zh].pattern,patterns[en].pattern);
    assert.equal(patterns[zh].tone,patterns.Ultra.tone);
    assert.equal(patterns[zh].label,zh);
    assert.notEqual(patterns[zh].pattern,'none');
    fills.add(patterns[zh].pattern);
  }
  assert.equal(fills.size,4);
  assert.equal(patterns.unknown.pattern,patterns.Ultra.pattern);
  assert.deepEqual(await p.evaluate(()=>menuGeometry()),await p.evaluate(()=>initialMenu));
  const samples=await p.locator('#range').evaluate(el=>{
    const a=el.getAnimations({subtree:true}).find(x=>x.animationName==='cp-effort-comet');
    const {duration,delay}=a.effect.getTiming();
    a.pause();
    return [.18,.39,.59,.8].map(fraction=>{
      a.currentTime=delay+duration*(1+fraction);
      const s=getComputedStyle(el,'::after');
      return [new DOMMatrix(s.transform).m41,Number(s.opacity),s.pointerEvents];
    });
  });
  assert.ok(samples[0][0]<samples[1][0] && samples[1][0]<samples[2][0]);
  assert.ok(samples[1][1]>.9 && samples[3][1]===0);
  assert.ok(samples.every(s=>s[2]==='none'));
});

test('Native utility classes may precede component names in all three slider structures',async t=>{
  for(const layout of ['single','split','orbit']){
    const p=await fixture(t,{layout,withList:true});
    const visual=()=>p.evaluate(()=>{
      const range=document.querySelector('#range'),thumb=document.querySelector('#thumb');
      return [getComputedStyle(range).backgroundImage,getComputedStyle(thumb).backgroundImage,
        getComputedStyle(range,'::before').animationName,getComputedStyle(range,'::after').animationName];
    });
    const before=await visual();
    assert.equal(before[2],'cp-effort-twinkle');
    await p.evaluate(()=>{
      for(const n of document.querySelectorAll('#rail [class]')) n.className='flex size-control '+n.className;
      const unrecognized=document.createElement('span');
      unrecognized.className='NotTrack-wrapper';
      unrecognized.innerHTML='<span id="unknown" class="NotRange-placeholder"></span>';
      document.querySelector('#rail').append(unrecognized);
    });
    assert.deepEqual(await visual(),before);
    assert.deepEqual(await p.evaluate(()=>menuGeometry()),await p.evaluate(()=>initialMenu));
    assert.equal(await p.locator('#unknown').evaluate(n=>getComputedStyle(n,'::after').content),'none');
    await p.getByRole('slider').press('ArrowLeft');
    assert.deepEqual(await p.evaluate(()=>inputs),['ArrowLeft']);
  }
});
