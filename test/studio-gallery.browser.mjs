/* Studio 729 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 726 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 718 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 717 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 714 · modified 2027-01-01 · GPL-3.0-only */
/* GPL-3.0-only · Mac Studio 700 · 2026-12-21 · entirely synthetic Codex fixture */
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {compileRuntimeBundle} from '../src/runtime/bundle-compiler.mjs';
import {LOOKS} from '../src/config/studio.mjs';
import {normalizeConfig} from '../src/config/schema.mjs';
const {chromium}=createRequire(import.meta.url)('playwright-core');
let browser;
before(async()=>browser=await chromium.launch({headless:true,...(process.env.PRISM_BROWSER_PATH?
  {executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'})}));
after(async()=>browser?.close());
async function pageFor(t,settings={},fallback=false,deviceScaleFactor=1){
  const page=await browser.newPage({deviceScaleFactor,viewport:{width:1210,height:846},colorScheme:'dark'});
  page.setDefaultTimeout(4000);
  const problems=[];
  page.on('pageerror',err=>problems.push(err.message));
  page.on('request',req=>{if(/^https?:/.test(req.url()))problems.push('external request')});
  t.after(async()=>{await page.close();assert.deepEqual(problems,[])});
  await page.setContent(`<!doctype html><html lang="zh-CN" data-theme="dark"><style>
    *{box-sizing:border-box}body{margin:0;color:var(--color-text);background:var(--color-surface);font:15px/1.65 -apple-system,BlinkMacSystemFont,sans-serif}
    header{display:flex;height:42px;padding:0 22px;gap:8px;align-items:center;font-size:13px}
    header i{width:12px;height:12px;background:#ff6058;border-radius:50%}header i+i{background:#ffbd45}header i+i+i{background:#26c840;margin-right:16px}
    main{height:calc(100vh - 42px);width:100%;position:relative;isolation:isolate}
    section{position:relative;width:min(720px,58vw);margin-left:3.3vw;height:100%;padding-top:7vh}
    #bubble{padding:11px 18px;width:fit-content;margin:0 0 35px auto}h2{font-size:23px;letter-spacing:-.4px;margin-bottom:12px}
    strong{color:var(--cp-tint)} article{padding:18px 0} article+article{margin-top:32px}
    #composer{position:absolute;bottom:38px;width:100%}
    [data-composer-surface-variant]{padding:14px;position:relative}
    [data-composer-input-layout]{height:49px;color:var(--cp-muted)}
    [data-composer-body],[data-composer-trailing-controls]{display:flex;justify-content:space-between;align-items:center;gap:12px}
    button{background:none;border:0;color:inherit;font:inherit}
    button[type=submit]{border-radius:100%;width:31px;height:31px;font-size:21px}
    pre{margin:0;padding:16px;line-height:1.65;font:14px/1.75 Menlo,monospace;background:var(--cp-card);border-radius:12px}
    pre b{color:var(--cp-tint)}pre i{color:var(--codex-prism-studio-second)}
    #ring{width:12px;height:12px;border-radius:50%;border:2px solid var(--cp-tint)}
    p{margin:0 0 13px}#draft{font-size:14px}
    </style><div id="root"><div data-app-shell-frame><header data-app-shell-titlebar="true"><i></i><i></i><i></i>Codex Prism　 /　 macOS</header>
    <main data-app-shell-main-surface><section data-app-action-timeline-scroll><article data-turn-transcript>
    <div id="bubble" data-user-message-bubble>如何让阅读界面跟随系统切换深浅色？</div>
    <div data-markdown-text-style="assistant-message"><h2>让主题跟随 macOS</h2>
    <p id="body">在「外观」里选择 <strong>跟随系统</strong>，再选一组喜欢的配色。日间和夜间会使用同一组色调，背景与文字亮度随系统外观变化。</p>
    <p>在网页里也可以用媒体查询监听系统外观。</p>
    <div data-code-block><pre data-code-block-source><b>const</b> system = matchMedia(<i>'(prefers-color-scheme: dark)'</i>)\n<b>const</b> sync = () => {\n  document.documentElement.dataset.theme =\n    system.matches ? <i>'dark'</i> : <i>'light'</i>\n}\nsystem.addEventListener(<i>'change'</i>, sync)\nsync()</pre></div>
    </div></article>
    <div id="composer" data-composer-placement="thread"><div data-composer-surface-variant="default"><div data-composer-input-layout="multiline"><div class="ProseMirror" contenteditable="true"><p id="draft">询问下一步</p></div></div>
    <div data-composer-body><button data-composer-leading-controls>＋</button><div data-composer-trailing-controls><span id="ring" aria-label="上下文用量 43%"></span><button data-selected-reasoning-effort>6.3 Astra 中</button><button type="submit">↑</button></div></div>
    </div></div></section></main></div></div></html>`);
  if(fallback)await page.evaluate(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      if(type==='webgl2' && this.classList.contains('cp-horizon'))return null;
      return original.call(this,type,...args);
    };
  });
  const cfg=normalizeConfig({dockWidth:424,motionLevel:'smooth',mascot:{enabled:false},...settings});
  await page.evaluate(({script,cfg})=>{
    window.patches=[];
    window.__codexPrismHostCall=raw=>{const obj=JSON.parse(raw);if(obj.patch)patches.push(obj.patch)};
    window.sync=patch=>window.__codexPrismApplyHostState({...cfg,...patch},false);
    Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
  },{...compileRuntimeBundle(cfg),cfg});
  await page.keyboard.press('Alt+Shift+p');
  await page.locator('.studio-looks').waitFor();
  return page;
}
const shot=async(p,file)=>{
  if(!process.env.PRISM_PREVIEW)return;
  await p.mouse.move(15,15);
  await p.locator('.notice').evaluate(n=>n.hidden=true);
  await p.locator('.dock-main').evaluate(n=>n.scrollTop=0);
  await p.waitForTimeout(450);
  await p.screenshot({path:process.env.PRISM_PREVIEW+'/'+file+'.png'});
};
test('App and system mode show their source when matching and track only the selected source when they diverge',async t=>{
  const p=await pageFor(t,{language:'zh-CN',darkPalette:'iris-dark',lightPreset:'iris-light'});
  const controls=p.getByRole('group',{name:'明暗模式'});
  const select=name=>controls.getByRole('button',{name,exact:true}).click();
  const verify=async(source,side)=>{
    const dark=side==='dark';
    await p.waitForSelector('html[data-codex-prism-skin="iris-'+side+'"]');
    assert.equal(await p.locator('.studio-variant').innerText(),source+' · '+(dark?'深色':'浅色'));
    assert.equal(await controls.locator('[aria-pressed=true]').innerText(),source==='固定'?(dark?'深色':'浅色'):source);
  };
  await verify('跟随应用','dark');
  await select('跟随系统');
  await verify('跟随系统','dark');
  assert.match(await p.locator('.notice').innerText(),/应用和系统明暗相同/);
  await select('跟随系统');
  assert.deepEqual(await p.evaluate(()=>window.patches),[{themeMode:'system'}]);
  await p.emulateMedia({colorScheme:'light'});
  await verify('跟随系统','light');
  await select('跟随应用');
  await verify('跟随应用','dark');
  const app=side=>p.evaluate(side=>document.documentElement.dataset.theme=side,side);
  await app('light');
  await verify('跟随应用','light');
  await p.emulateMedia({colorScheme:'dark'});
  await verify('跟随应用','light');
  await select('跟随系统');
  await verify('跟随系统','dark');
  await select('浅色');
  await app('dark');
  await verify('固定','light');
  await select('深色');
  await p.emulateMedia({colorScheme:'light'});
  await app('light');
  await verify('固定','dark');
});
test('729 each gallery card applies its own wallpaper with both palettes, including a repeated selection',async t=>{
  const p=await pageFor(t,{accent:'amber',mascot:{enabled:true,group:'quad'},darkPalette:'iris-dark',lightPreset:'iris-light',ambientAurora:true});
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>{window.copy=s}}}));
  const look=id=>p.locator('[data-look='+id+']');
  const skin=()=>p.locator('html').getAttribute('data-codex-prism-skin');
  const matching=p.getByRole('switch',{name:'配套壁纸'});
  const media=p.locator('.cp-wp-media');
  assert.equal(await media.count(),0,'An existing paired palette alone must not enable art at startup');
  await p.getByRole('button',{name:'跟随系统',exact:true}).click();
  for(const item of LOOKS){
    await look(item.id).click();
    assert.equal(await skin(),item.id+'-dark');
    assert.equal(await p.evaluate(()=>getComputedStyle(document.body).getPropertyValue('--cp-bg').trim()),item.dark[0]);
    const patch=await p.evaluate(()=>patches.at(-1));
    assert.equal(patch.darkPalette,item.id+'-dark');
    assert.equal(patch.lightPreset,item.id+'-light');
    assert.equal(patch.wallpaper.recent[0],item.id);
    assert.equal(await matching.getAttribute('aria-checked'),'true');
    await media.evaluate(img=>img.decode());
    assert.equal(await media.getAttribute('data-source'),item.id);
  }
  await look('iris').click();
  await matching.click();
  assert.equal(await media.count(),0);
  await shot(p,'dark');
  await look('iris').click();
  assert.equal(await matching.getAttribute('aria-checked'),'true');
  assert.deepEqual(await p.evaluate(()=>patches.at(-1).wallpaper.recent),['iris','tide','copper','sakura','grove','fjord']);
  await media.evaluate(img=>img.decode());
  await shot(p,'art');
  // Exercise a scheme change with the wallpaper running, after leaving
  // the gallery card and its hover animation.
  await p.mouse.move(15,15);
  await p.waitForTimeout(500);
  await p.emulateMedia({colorScheme:'light'});
  await p.waitForSelector('html[data-codex-prism-skin="iris-light"]');
  assert.equal(await matching.getAttribute('aria-checked'),'true');
  assert.equal(await media.getAttribute('data-source'),'iris');
  await matching.click();
  await p.emulateMedia({colorScheme:'dark'});
  await p.waitForSelector('html[data-codex-prism-skin="iris-dark"]');
  assert.equal(await media.count(),0);
  await p.emulateMedia({colorScheme:'light'});
  await p.waitForSelector('html[data-codex-prism-skin="iris-light"]');
  await p.getByRole('button',{name:'复制原生主题',exact:true}).click();
  assert.equal(await p.evaluate(()=>JSON.parse(window.copy.split('codex-theme-v1:')[1]).theme.surface),LOOKS[4].light[0]);
  await p.locator('[data-tab=studio]').click();
  await shot(p,'light');
});
test('729 manual art survives appearance changes, undo and reopening a paired theme',async t=>{
  const start={language:'zh-CN',themeMode:'system',darkPalette:'fjord-dark',lightPreset:'fjord-light',
    wallpaper:{enabled:true,scene:'fjord',recent:['fjord'],favorites:['moon'],sceneBlur:2}};
  const p=await pageFor(t,start);
  await p.locator('[data-tab=wallpaper]').click();
  await p.locator('.preview[data-scene=moon]').click();
  await p.locator('[data-tab=appearance]').click();
  await p.emulateMedia({colorScheme:'light'});
  await p.waitForSelector('html[data-codex-prism-skin="fjord-light"]');
  const media=p.locator('.cp-wp-media');
  assert.equal(await media.getAttribute('data-source'),'moon');
  await p.locator('[data-look=copper]').click();
  assert.equal(await media.getAttribute('data-source'),'copper');
  await p.locator('.notice button').click();
  assert.equal(await media.getAttribute('data-source'),'moon');
  const saved=(await p.evaluate(()=>patches)).reduce((cfg,patch)=>normalizeConfig({
    ...cfg,...patch,wallpaper:{...cfg.wallpaper,...patch.wallpaper}
  }),normalizeConfig(start));
  assert.equal(saved.darkPalette,'fjord-dark');
  assert.equal(saved.lightPreset,'fjord-light');
  assert.deepEqual(saved.wallpaper.recent,['moon','fjord']);
  assert.deepEqual(saved.wallpaper.favorites,['moon']);
  assert.equal(saved.wallpaper.sceneBlur,2);
  const next=await pageFor(t,saved);
  assert.equal(await next.locator('.cp-wp-media').getAttribute('data-source'),'moon');
  assert.equal(await next.getByRole('switch',{name:'配套壁纸'}).getAttribute('aria-checked'),'false');
});
test('Display presets round-trip and reading preferences spare draft and code', async t=>{
  const p=await pageFor(t);
  await p.locator('[data-tab=studio]').click();
  await p.locator('[data-kit=book]').click();
  const size=()=>p.evaluate(()=>['#body','#draft','pre'].map(s=>getComputedStyle(document.querySelector(s)).fontSize));
  assert.deepEqual(await size(),['16px','14px','14px']);
  await p.getByRole('button',{name:'保存 01'}).click();
  const presets=await p.evaluate(()=>patches.at(-1).presets);
  assert.equal(presets[0].turnNavigator,true);
  await p.evaluate(slots=>window.sync({presets:slots}),presets);
  await p.getByRole('button',{name:'载入 01'}).click();
  assert.deepEqual(await size(),['16px','14px','14px']);
  await p.locator('[data-kit=leaf]').click();
  assert.equal(await p.locator('html').getAttribute('data-codex-prism-perf-mode'),'performance');
  await p.locator('.notice button').click();
  assert.equal(await p.locator('html').getAttribute('data-codex-prism-perf-mode'),null);
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await p.locator('[data-codex-prism-studio],.cp-outline,#codex-prism-dock-host').count(),0);
});
test('Narrow Studio views fit in Chinese and English and ignore IME shortcuts',async t=>{
  for(const language of ['zh-CN','en']){
    const p=await pageFor(t,{language,dockWidth:380});
    await p.setViewportSize({width:390,height:615});
    for(const tab of ['appearance','studio']){
      await p.locator('[data-tab='+tab+']').click();
      await p.evaluate(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP',shiftKey:true,altKey:true,isComposing:true})));
      assert.equal(await p.locator('.dock-main').isVisible(),true);
      await p.waitForFunction(()=>document.getElementById('codex-prism-dock-host').getBoundingClientRect().left>280);
      assert.ok(await p.locator('.dock-main').evaluate(n=>n.scrollWidth<=n.clientWidth+1),language+' '+tab);
      if(tab==='appearance'){
        const controls=p.locator('.studio-choice button');
        assert.deepEqual(await controls.allInnerTexts(),language==='en'?
          ['Follow app','Follow system','Light','Dark']:['跟随应用','跟随系统','浅色','深色']);
        assert.ok(await controls.evaluateAll(buttons=>buttons.every(n=>n.scrollWidth<=n.clientWidth+1)));
        assert.equal(await p.locator('.studio-variant').innerText(),language==='en'?'Follow app · Dark':'跟随应用 · 深色');
      }
      await shot(p,language+'-'+tab);
      if(tab==='appearance'){
        await p.setViewportSize({width:320,height:615});
        await p.locator('.studio-choice button').nth(1).click();
        assert.ok(await p.locator('.studio-choice').evaluate(n=>
          n.scrollWidth<=n.clientWidth+1 && [...n.children].every(button=>button.scrollWidth<=button.clientWidth+1)));
        assert.equal(await p.locator('.studio-variant').innerText(),language==='en'?'Follow system · Dark':'跟随系统 · 深色');
        await p.setViewportSize({width:390,height:615});
      }
    }
  }
});
test('Low Power Mode limits this launch only and switching off restores the previous choices',async t=>{
  const p=await pageFor(t,{macSaver:true,liquidGlass:true,motionLevel:'ultra'});
  const before=process.env.CODEX_PRISM_MAC_LOW_POWER;
  process.env.CODEX_PRISM_MAC_LOW_POWER='1';
  let compiler;
  try{compiler=await import('../src/runtime/bundle-compiler.mjs?power');}
  finally{
    if(before===undefined)delete process.env.CODEX_PRISM_MAC_LOW_POWER;
    else process.env.CODEX_PRISM_MAC_LOW_POWER=before;
  }
  const bundle=compiler.compileRuntimeBundle({language:'zh-CN',macSaver:true,motionLevel:'ultra',liquidGlass:true});
  await p.evaluate(src=>Function('location',src)({protocol:'app:',host:'-',pathname:'/index.html',search:''}),bundle.script);
  const state=()=>p.evaluate(()=>{
    const data=document.documentElement.dataset;
    return [data.codexPrismMotion,data.codexPrismPerfMode||'',data.codexPrismGlass||''];
  });
  assert.deepEqual(await state(),['reduced','performance','']);
  await p.keyboard.press('Alt+Shift+p');
  await p.locator('[data-tab=studio]').click();
  await p.locator('[data-setting=macSaver]').click();
  assert.deepEqual(await state(),['ultra','','1']);
  assert.deepEqual(await p.evaluate(()=>patches.at(-1)),{macSaver:false});
});
test('A mixed classic/paired slot follows the effective side and clearing it can be undone',async t=>{
  const p=await pageFor(t);
  await p.getByRole('button',{name:'跟随系统',exact:true}).click();
  await p.locator('[data-look=fjord]').click();
  await p.emulateMedia({colorScheme:'light'});
  await p.waitForSelector('html[data-codex-prism-skin="fjord-light"]');
  await p.locator('.studio-classic summary').click();
  await p.locator('[data-theme-key=crystal]').click();
  assert.equal(await p.getByRole('button',{name:'跟随系统',exact:true}).getAttribute('aria-pressed'),'true');
  await p.locator('[data-tab=studio]').click();
  await p.getByRole('button',{name:'保存 01'}).click();
  assert.match(await p.locator('.studio-slot').first().innerText(),/经典/);
  await p.getByRole('button',{name:'清空搭配 01'}).click();
  assert.equal(await p.getByRole('button',{name:'载入 01'}).count(),0);
  await p.locator('.notice button').click();
  await p.emulateMedia({colorScheme:'dark'});
  await p.waitForSelector('html[data-codex-prism-skin="fjord-dark"]');
  assert.match(await p.locator('.studio-slot').first().innerText(),/冰川/);
});

// Studio 707 · 2026-12-31 · GPL-3.0-only · offline classic palette motion
const flow='.cp-atmosphere';
const flowState=p=>p.locator(flow).evaluate(n=>['::before','::after'].map(part=>{
  const css=getComputedStyle(n,part);
  return [css.animationName,css.animationPlayState,css.transform];
}));
const dotsState=p=>p.locator('.cp-halftone').evaluate(el=>['::before','::after'].map(part=>{
  const style=getComputedStyle(el,part);
  return [style.animationName,style.animationPlayState,style.transform];
}));
const flowFrames=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
test('Canvas2D fallback drifts over the sleeping horizon, keep their palette and preserve input geometry',async t=>{
  const p=await pageFor(t,{darkPalette:'warm',accent:'follow',ripple:'off',liquidGlass:false,onDemand:true},true);
  await p.keyboard.press('Alt+Shift+p');
  await p.waitForTimeout(550);
  const draft=p.locator('#draft'), box=await draft.boundingBox();
  const seen=new Set();
  for(const skin of ['warm','obsidian','alabaster','crystal']){
    const light=skin==='crystal'||skin==='alabaster';
    await p.evaluate(([skin,light])=>sync(light?{themeMode:'light',lightPreset:skin}:{themeMode:'dark',darkPalette:skin}),[skin,light]);
    await flowFrames(p);
    const state=await flowState(p);
    assert.deepEqual(state.map(x=>x.slice(0,2)),[['cp-ebb','running'],['cp-tide','running']]);
    assert.deepEqual((await dotsState(p)).map(x=>x.slice(0,2)),[['cp-dot-wave','running'],['cp-dot-return','running']]);
    seen.add(await p.locator(flow).evaluate(n=>getComputedStyle(n,'::after').backgroundImage));
    await p.waitForTimeout(200);
    assert.notDeepEqual(await flowState(p),state);
    assert.deepEqual(await draft.boundingBox(),box);
    assert.equal(await p.locator('.cp-atmosphere canvas').count(),1);
    if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/'+skin+'.png'});
  }
  assert.equal(seen.size,4);
  await p.evaluate(()=>sync({accent:'mono'}));
  assert.equal(await p.locator(flow).evaluate(n=>getComputedStyle(n).getPropertyValue('--flow-primary')===getComputedStyle(n).getPropertyValue('--flow-return')),true);
  await p.evaluate(()=>sync({}));
  await p.waitForTimeout(800);
  await p.evaluate(()=>{
    window.repaints=0;
    for(const [type,key] of [[WebGL2RenderingContext,'drawArrays'],[CanvasRenderingContext2D,'clearRect']]){
      const original=type.prototype[key];
      type.prototype[key]=function(...args){
        if(this.canvas.matches?.('.cp-horizon'))window.repaints++;
        return original.apply(this,args);
      };
    }
  });
  await p.waitForTimeout(5300);
  // Isolate the dots after the idle timeout. Neither glow nor the horizon
  // canvas can account for a visible change between the sampled frames.
  await p.addStyleTag({content:`
    main section,.cp-atmosphere canvas{visibility:hidden!important}
    .cp-atmosphere::before,.cp-atmosphere::after{background:none!important}
  `});
  const frame=()=>p.screenshot({clip:{x:90,y:635,width:345,height:145}});
  const dots=await dotsState(p), first=await frame();
  const idle=await flowState(p);
  await p.waitForTimeout(450);
  assert.notDeepEqual(await flowState(p),idle);
  const next=await dotsState(p);
  dots.forEach((d,i)=>assert.notEqual(d[2],next[i][2]));
  const second=await frame();
  assert.ok(!first.equals(second),'isolated dot texture is stationary');
  assert.equal(await p.evaluate(()=>repaints),0);
  assert.deepEqual(await draft.boundingBox(),box);
});
test('Classic motion pauses on composition, scroll, blur and hiding and respects motion choices',async t=>{
  const p=await pageFor(t,{darkPalette:'warm',deepSleep:false,blurSaver:false,ripple:'off'},true);
  await p.keyboard.press('Alt+Shift+p');await p.waitForTimeout(450);
  const editor=p.locator('.ProseMirror');
  const expect=async state=>{
    await p.waitForFunction(state=>getComputedStyle(document.querySelector('.cp-atmosphere'),'::before').animationPlayState===state,state);
    assert.deepEqual((await flowState(p)).map(x=>x[1]),[state,state]);
    assert.deepEqual((await dotsState(p)).map(x=>x[1]),[state,state]);
  };
  await editor.focus();await editor.dispatchEvent('compositionstart');await expect('paused');
  await editor.dispatchEvent('compositionend');await expect('running');
  await p.locator('section[data-app-action-timeline-scroll]').dispatchEvent('wheel',{deltaY:90});
  await expect('paused');await expect('running');
  for(const key of ['focus','hide'])for(const wait of [true,false]){
    await p.evaluate(([key,wait])=>{
      if(key==='focus'){
        Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>!wait});
        window.dispatchEvent(new Event(wait?'blur':'focus'));
      }else{
        Object.defineProperty(document,'hidden',{configurable:true,value:wait});
        document.dispatchEvent(new Event('visibilitychange'));
      }
    },[key,wait]);
    await expect(wait?'paused':'running');
  }
  for(const cfg of [{motionLevel:'off'},{motionLevel:'reduced'},{performanceMode:true},{reduceCodexMotion:true},
      {classicFlow:false},{darkPalette:'host'}]){
    await p.evaluate(cfg=>sync(cfg),cfg);
    assert.equal((await flowState(p))[0][0],'none',JSON.stringify(cfg));
    assert.equal(await p.locator('.cp-halftone').count(),0,JSON.stringify(cfg));
  }
  await p.evaluate(()=>sync({}));
  await p.emulateMedia({reducedMotion:'reduce'});
  await flowFrames(p);assert.equal((await flowState(p))[0][0],'none');
  await p.emulateMedia({reducedMotion:'no-preference'});await flowFrames(p);
  await p.evaluate(()=>sync({intensity:0}));
  assert.equal(await p.locator(flow).count(),0);
  await p.evaluate(()=>{sync({});window.__codexPrismDispose()});
  assert.equal(await p.locator(flow).count(),0);
});
test('Classic gallery previews on hover and the switch disables only the drifting light',async t=>{
  const p=await pageFor(t,{darkPalette:'warm',language:'zh-CN'},true);
  const toggle=p.getByRole('switch',{name:'背景光影'});
  const warm=p.locator('[data-theme-key=warm] .model-chat');
  await warm.hover();
  const name=()=>warm.evaluate(n=>getComputedStyle(n,'::before').animationName);
  assert.equal(await name(),'cp-card-ebb');
  await toggle.click();await warm.hover();
  assert.equal(await name(),'none');
  assert.equal((await flowState(p))[0][0],'none');
  assert.equal(await p.locator('.cp-horizon').count(),1);
  assert.equal(await p.evaluate(()=>patches.at(-1).classicFlow),false);
  await toggle.click();
  assert.equal((await flowState(p))[0][0],'cp-ebb');
});

test('726 all four classic cards drop matching Sakura art and keep the theme horizon',async t=>{
  const p=await pageFor(t,{language:'zh-CN',classicFlow:true,ambientGlow:true},true);
  for(const skin of ['warm','obsidian','crystal','alabaster']){
    await p.locator('[data-look=sakura]').click();
    await p.locator('.cp-wp-media[data-source=sakura]').evaluate(img=>img.decode());
    await p.locator('.studio-classic summary').click();
    const card=p.locator('[data-theme-key='+skin+']');
    await card.click();
    await flowFrames(p);
    assert.equal(await card.getAttribute('aria-pressed'),'true',skin);
    assert.equal(await p.locator('html').getAttribute('data-codex-prism-skin'),skin);
    assert.equal(await p.locator('html').getAttribute('data-codex-prism-wallpaper'),'0',skin);
    assert.equal(await p.locator('#codex-prism-wallpaper-layer,.cp-wp-media').count(),0,skin);
    assert.equal(await p.locator('.cp-halftone').count(),1,skin);
    assert.equal((await flowState(p))[0][0],'cp-ebb',skin);
    if(skin==='warm')await shot(p,'classic-warm');
  }
});

test('726 reselecting the active classic turns off manual art across reload and keeps it available',async t=>{
  const start={language:'zh-CN',darkPalette:'warm',themeMode:'dark',classicFlow:false,
    wallpaper:{enabled:false,scene:'lantern',favorites:['lantern'],blur:6}};
  const p=await pageFor(t,start);
  await p.locator('[data-tab=wallpaper]').click();
  await p.locator('.preview[data-scene=sakura]').click();
  await p.locator('.cp-wp-media[data-source=sakura]').evaluate(img=>img.decode());
  await p.locator('[data-tab=appearance]').click();
  const warm=p.locator('[data-theme-key=warm]');
  assert.equal(await warm.getAttribute('aria-pressed'),'true');
  await warm.click();
  assert.equal(await p.locator('.cp-wp-media').count(),0);
  assert.equal(await p.getByRole('switch',{name:'背景光影'}).getAttribute('aria-checked'),'false');
  const saved=(await p.evaluate(()=>patches)).reduce((cfg,patch)=>normalizeConfig({
    ...cfg,...patch,wallpaper:{...cfg.wallpaper,...patch.wallpaper}
  }),normalizeConfig(start));
  assert.equal(saved.wallpaper.enabled,false);
  assert.equal(saved.wallpaper.scene,'sakura');
  assert.equal(saved.wallpaper.recent[0],'sakura');
  assert.deepEqual(saved.wallpaper.favorites,['lantern']);
  assert.equal(saved.wallpaper.blur,6);
  const next=await pageFor(t,saved);
  assert.equal(await next.locator('.cp-wp-media').count(),0);
  await next.locator('[data-tab=wallpaper]').click();
  const power=next.getByRole('switch',{name:'壁纸',exact:true});
  assert.equal(await power.getAttribute('aria-checked'),'false');
  await power.click();
  await next.locator('.cp-wp-media[data-source=sakura]').evaluate(img=>img.decode());
  assert.equal(await next.locator('html').getAttribute('data-codex-prism-skin'),'warm');
});

test('Scene selection repaints the conversation through the inset shell and survives remount',async t=>{
  const p=await pageFor(t,{darkPalette:'fjord-dark',classicFlow:false,autoTint:false,motionLevel:'off',intensity:0});
  await p.addStyleTag({content:`
    .inset,[data-app-shell-main-pane],[data-app-shell-active-page=true]{height:100%;background:#151619}
    .inset{position:relative;isolation:isolate}
    .inset::before{content:"";position:absolute;inset:0;z-index:-1;background:#18181b}
  `});
  await p.evaluate(()=>{
    const surface=document.querySelector('main');
    surface.insertAdjacentHTML('beforeend','<div class="inset electron:before:bg-surface"><div data-app-shell-main-pane><div data-app-shell-active-page="true"></div></div></div>');
    surface.querySelector('[data-app-shell-active-page]').append(surface.querySelector('section'));
  });
  await p.locator('[data-tab=wallpaper]').click();
  await p.getByRole('button',{name:'清晰原图'}).click();
  assert.equal(await p.evaluate(()=>patches.at(-1).wallpaper.blur),0);
  const seen=new Set();
  const snap=async()=> (await p.screenshot({clip:{x:45,y:122,width:252,height:60}})).toString('base64');
  const media=p.locator('#codex-prism-wallpaper-layer img');
  for(const pick of await p.locator('.preview[data-scene]').all()){
    const key=await pick.getAttribute('data-scene');
    await pick.click();
    assert.equal(await pick.getAttribute('aria-pressed'),'true');
    await media.evaluate(n=>n.decode());
    assert.equal(await media.getAttribute('data-source'),key);
    assert.equal(await media.evaluate(n=>n.naturalWidth),1920);
    assert.equal(await p.evaluate(()=>patches.at(-1).wallpaper.scene),key);
    const image=await snap();
    assert.ok(!seen.has(image),key+' hidden by the shell');
    seen.add(image);
    if(['cascade','lantern','zenith'].includes(key) && process.env.PRISM_PREVIEW){
      await p.screenshot({path:process.env.PRISM_PREVIEW+'/'+key+'.png'});
    }
  }
  assert.equal(seen.size,15);
  await p.locator('#codex-prism-wallpaper-layer').evaluate(n=>n.remove());
  await p.locator('.preview[data-scene=zenith]').click();
  await media.evaluate(n=>n.decode());
  assert.equal(await p.locator('.cp-wp-media').count(),1);
  const power=p.getByRole('switch',{name:'壁纸',exact:true});
  await power.click();
  assert.equal(await media.count(),0);
  assert.ok(!seen.has(await snap()));
  await power.click();
  await media.evaluate(n=>n.decode());
  assert.equal(await media.getAttribute('data-source'),'zenith');
});

test('Paired themes, matching art and hovered previews animate within the motion budget',async t=>{
  const p=await pageFor(t,{accent:'follow',ripple:'off',deepSleep:false},true);
  const layer=p.locator('#codex-prism-wallpaper-layer');
  const name=n=>n.evaluate(e=>getComputedStyle(e,'::after').animationName);
  for(const look of LOOKS){
    for(const themeMode of ['dark','light']){
      await p.evaluate(([id,themeMode])=>sync({darkPalette:id+'-dark',lightPreset:id+'-light',themeMode}),[look.id,themeMode]);
      assert.equal(await p.locator('.cp-halftone').count(),1);
      assert.equal(await name(p.locator('.cp-atmosphere')),'cp-tide');
    }
    const cover=p.locator('[data-look='+look.id+'] .studio-cover');
    await cover.hover();
    assert.equal(await name(cover),'cp-card-ebb');
    await p.getByRole('switch',{name:'配套壁纸'}).click();
    await layer.locator('img').evaluate(n=>n.decode());
    assert.equal(await layer.getAttribute('data-scene'),look.id);
    assert.match(await name(layer),/^cp-scene-/);
    assert.equal(await p.locator('.cp-halftone').count(),1);
  }
  await p.locator('[data-tab=wallpaper]').click();
  const tile=p.locator('.preview[data-scene=iris]');
  await tile.hover();assert.equal(await name(tile),'cp-card-ebb');
  await p.keyboard.press('Alt+Shift+p');
  await p.waitForTimeout(450);
  const editor=p.locator('.ProseMirror');
  await editor.focus();
  const sample=()=>layer.evaluate(n=>getComputedStyle(n,'::after').transform);
  const current=await sample();
  await p.waitForTimeout(290);
  assert.notEqual(current,await sample());
  await editor.dispatchEvent('compositionstart');
  assert.equal(await layer.evaluate(n=>getComputedStyle(n,'::before').animationPlayState),'paused');
  await editor.dispatchEvent('compositionend');
  for(const opt of [{classicFlow:false},{performanceMode:true},{motionLevel:'off'},{reduceCodexMotion:true}]){
    await p.evaluate(opt=>sync({...opt,wallpaper:{enabled:true,scene:'iris'}}),opt);
    assert.equal(await name(layer),'none');
  }
  await p.evaluate(()=>sync({wallpaper:{enabled:true,scene:'iris'}}));
  await p.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await name(layer),'none');
});

// Mac shell with a painted intermediate surface and a second background
// above body. Keep the opaque parent intact, including on the old build.
test('Mac wallpaper and continuous horizon share the visible pane above the window fill',async t=>{
  const p=await pageFor(t,{ripple:'off',ambientGlow:true,classicFlow:true,ambientAurora:false,blurSaver:true,
    darkPalette:'grove-dark',accent:'follow',intensity:81,onDemand:true,mascot:{enabled:false}});
  await p.evaluate(()=>{
    const main=document.querySelector('main');
    const row=document.createElement('div');
    row.setAttribute('data-app-shell-workspace-row','true');
    row.style.cssText='position:relative;isolation:isolate;background:#181818!important';
    main.before(row);
    row.append(main);
    document.documentElement.dataset.codexWindowType='electron';
    document.documentElement.dataset.codexOs='darwin';
    window.draws=0;
    for(const [proto,key] of [[WebGL2RenderingContext.prototype,'drawArrays'],[CanvasRenderingContext2D.prototype,'putImageData']]){
      const original=proto[key];
      proto[key]=function(...args){
        if(this.canvas.matches?.('.cp-horizon'))draws++;
        return original.apply(this,args);
      };
    }
  });
  await p.locator('[data-tab=wallpaper]').click();
  // No messages or controls in the sample. Freeze scene decorations
  // here so that motion alone cannot make two blank plates look different.
  await p.addStyleTag({content:'#codex-prism-wallpaper-layer::before,#codex-prism-wallpaper-layer::after{display:none!important}'});
  const snap=()=>p.screenshot({clip:{x:825,y:168,width:206,height:130}});
  const media=p.locator('.cp-wp-media');
  const atmosphere=p.locator('.cp-atmosphere');
  const renderer=await atmosphere.getAttribute('data-cp-native-aura');
  t.diagnostic('native horizon '+renderer);
  await p.locator('.preview[data-scene=grove]').click();
  await media.evaluate(n=>n.decode());
  await p.keyboard.press('Alt+Shift+p');
  await p.waitForTimeout(500);
  const a=await snap();
  await p.keyboard.press('Alt+Shift+p');
  await p.locator('.preview[data-scene=lantern]').click();
  await media.evaluate(n=>n.decode());
  await p.keyboard.press('Alt+Shift+p');
  await p.waitForTimeout(500);
  assert.ok(!a.equals(await snap()),'Wallpaper is invisible behind the native window surface');
  assert.equal(await p.locator('main > #codex-prism-wallpaper-layer').count(),1);
  assert.equal(await atmosphere.getAttribute('data-cp-flow'),'live');
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/lantern.png'});
  const flowSnap=()=>p.screenshot({clip:{x:783,y:602,width:307,height:224}});
  const first=await flowSnap();
  await p.evaluate(()=>window.draws=0);
  await p.waitForTimeout(1100);
  const count=await p.evaluate(()=>window.draws);
  t.diagnostic('draws per 1100 ms '+count);
  if(renderer)assert.ok(count>=4 && count<=23);
  else assert.equal(count,0);
  assert.ok(!first.equals(await flowSnap()),'horizon was still with a wallpaper');
  const edit=p.locator('.ProseMirror');
  await edit.focus();
  await edit.dispatchEvent('compositionstart');
  await p.evaluate(()=>window.draws=0);
  await p.waitForTimeout(340);
  assert.equal(await p.evaluate(()=>window.draws),0);
  await edit.dispatchEvent('compositionend');
  if(renderer)await p.waitForFunction(()=>window.draws>0);
  await p.evaluate(()=>sync({wallpaper:{enabled:false}}));
  await p.waitForTimeout(300);
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/grove.png'});
  assert.equal(await media.count(),0);
  assert.equal(await atmosphere.getAttribute('data-cp-flow'),'live');
  await p.emulateMedia({reducedMotion:'reduce'});
  await flowFrames(p);
  assert.equal(await atmosphere.getAttribute('data-cp-flow'),null);
  await p.evaluate(()=>window.draws=0);
  await p.waitForTimeout(420);
  assert.equal(await p.evaluate(()=>window.draws),0);
});

test('Borealis selects four light/dark pairs without changing the wallpaper or injecting a home stage on threads',async t=>{
  const p=await pageFor(t,{language:'zh-CN',wallpaper:{enabled:true,scene:'iris'}});
  const family=p.locator('.studio-family');
  assert.equal(await p.locator('[data-ceramic]').count(),0);
  await family.getByText('Borealis').click();
  const policy=p.getByRole('group',{name:'首页内置 CLI'});
  assert.equal(await policy.locator('[aria-pressed=true]').innerText(),'总览与额度');
  for(const [label,value] of [['关闭','off'],['总览与额度','all'],['仅总览','overview']]){
    await policy.getByRole('button',{name:label,exact:true}).click();
    assert.equal(await policy.locator('[aria-pressed=true]').innerText(),label);
    assert.equal(await p.evaluate(()=>patches.at(-1).borealisCli),value);
    assert.ok(await policy.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
    if(value==='off' && process.env.PRISM_PREVIEW){
      await policy.scrollIntoViewIfNeeded();
      await p.waitForTimeout(300);
      await p.screenshot({path:process.env.PRISM_PREVIEW+'/settings.png'});
    }
  }
  assert.equal(await p.locator('.studio-looks,[data-tab=wallpaper],[data-tab=mascot]').count(),0);
  const looks=p.locator('[data-ceramic]');
  assert.equal(await looks.count(),4);
  for(const id of ['terracotta','mint','midnight','lilac']){
    await p.locator('[data-ceramic=borealis-'+id+']').click();
    await p.waitForSelector('html[data-codex-prism-borealis="'+id+'"]');
    assert.equal(await p.locator('.studio-ceramic[aria-pressed=true]').count(),1);
    assert.equal(await p.locator('.cp-borealis-stage').count(),0);
    assert.equal(await p.locator('html').getAttribute('data-codex-prism-wallpaper'),'0');
    assert.equal(await p.locator('.cp-atmosphere,#codex-prism-mascot-host,#codex-prism-activity').count(),0);
    assert.equal(await p.getByText('配套壁纸',{exact:true}).count(),0);
    for(const [mode,side] of [['浅色','light'],['深色','dark']]){
      await p.locator('.studio-choice').getByText(mode,{exact:true}).click();
      await p.waitForSelector('html[data-codex-prism-skin="borealis-'+id+'-'+side+'"]');
    }
  }
  await shot(p,'gallery');
  await p.locator('[data-tab=motion]').click();
  assert.equal(await p.getByText('桌宠工作台',{exact:true}).count(),0);
  await p.locator('[data-tab=studio]').click();
  assert.equal(await p.locator('[data-setting=ambientAurora]').count(),0);
  await p.locator('[data-tab=appearance]').click();
  await family.getByText('棱镜').click();
  assert.equal(await p.locator('html').getAttribute('data-codex-prism-skin'),'obsidian');
  assert.equal(await p.locator('[data-tab=wallpaper],[data-tab=mascot]').count(),2);
  await p.locator('[data-look=fjord]').click();
  assert.equal(await p.locator('[data-codex-prism-borealis]').count(),0);
  assert.equal(await p.locator('html').getAttribute('data-codex-prism-wallpaper'),'1');
});

// Studio 720 · modified 2027-01-02 · GPL-3.0-only
const powerState720=p=>p.evaluate(()=>{
  const data=document.documentElement.dataset;
  return [data.codexPrismMotion,data.codexPrismPerfMode||'',data.codexPrismGlass||''];
});
test('720 energy saver switches share a reversible preference and the leaf action preserves custom settings',async t=>{
  assert.equal(normalizeConfig({}).energySaver,false);
  const p=await pageFor(t,{language:'zh-CN',motionLevel:'ultra',liquidGlass:true,glassStrength:65,
    ambientGlow:true,highRefresh:true,performanceMode:false,inputPriority:false,macSaver:false});
  const saver=p.locator('[data-setting=energySaver]');
  const check=async enabled=>{
    assert.equal(await saver.count(),1);
    assert.equal(await saver.getAttribute('role'),'switch');
    assert.equal(await saver.getAttribute('aria-checked'),String(enabled));
    assert.deepEqual(await powerState720(p),enabled?['reduced','performance','']:['ultra','','1']);
  };
  await check(false);
  await saver.click();
  await check(true);
  await p.locator('[data-tab=motion]').click();
  await check(true);
  await saver.click();
  await check(false);
  await p.locator('[data-tab=appearance]').click();
  await check(false);
  await p.locator('[data-tab=studio]').click();
  const leaf=p.locator('[data-kit=leaf]');
  await leaf.click();
  assert.deepEqual(await powerState720(p),['reduced','performance','']);
  await leaf.click();
  assert.deepEqual(await powerState720(p),['ultra','','1']);
  await p.locator('.notice button').click();
  assert.deepEqual(await powerState720(p),['reduced','performance','']);
  await p.locator('[data-tab=appearance]').click();
  await check(true);
  await saver.click();
  await check(false);
  assert.deepEqual(await p.evaluate(()=>patches),[true,false,true,false,true,false].map(energySaver=>({energySaver})));
});

test('720 macOS and manual energy saving remain independent and respect disabled motion',async t=>{
  const p=await pageFor(t);
  const before=process.env.CODEX_PRISM_MAC_LOW_POWER;
  process.env.CODEX_PRISM_MAC_LOW_POWER='1';
  let compiler;
  try{compiler=await import('../src/runtime/bundle-compiler.mjs?manualPower720');}
  finally{
    if(before===undefined)delete process.env.CODEX_PRISM_MAC_LOW_POWER;
    else process.env.CODEX_PRISM_MAC_LOW_POWER=before;
  }
  const cfg={macSaver:true,energySaver:true,motionLevel:'smooth',performanceMode:false,liquidGlass:true,glassStrength:60};
  const {script}=compiler.compileRuntimeBundle(cfg);
  await p.evaluate(src=>Function('location',src)({protocol:'app:',host:'-',pathname:'/index.html',search:''}),script);
  const update=patch=>p.evaluate(next=>window.__codexPrismApplyHostState(next,false),normalizeConfig({...cfg,...patch}));
  assert.deepEqual(await powerState720(p),['reduced','performance','']);
  await update({energySaver:false});
  assert.deepEqual(await powerState720(p),['reduced','performance','']);
  await update({macSaver:false});
  assert.deepEqual(await powerState720(p),['reduced','performance','']);
  await update({macSaver:false,motionLevel:'off'});
  assert.deepEqual(await powerState720(p),['off','performance','']);
  await update({macSaver:false,energySaver:false});
  assert.deepEqual(await powerState720(p),['smooth','','1']);
});

test('726 wallpaper stays in the same visible pane between the outgoing and incoming editors', async t=>{
  const p=await pageFor(t,{themeMode:'dark',ripple:'off',mascot:{enabled:false},
    wallpaper:{enabled:true,scene:'grove',blur:3}});
  await p.evaluate(()=>{document.documentElement.dataset.codexWindowType='electron'});
  const media=p.locator('main > #codex-prism-wallpaper-layer[data-in-pane] img');
  await media.evaluate(n=>n.decode());
  await p.keyboard.press('Alt+Shift+p');
  const samples=await p.evaluate(async()=>{
    const main=document.querySelector('main');
    const layer=document.querySelector('#codex-prism-wallpaper-layer');
    const image=layer.querySelector('img'),url=image.src;
    const input=main.querySelector('[data-composer-surface-variant]');
    const editor=input.querySelector('.ProseMirror');
    const parent=input.parentNode;
    const results=[];
    async function frames(label){
      for(let i=0;i<5;i++){
        await new Promise(requestAnimationFrame);
        if(!layer.isConnected || !layer.hasAttribute('data-in-pane') ||
           layer.parentNode!==main || image.parentNode!==layer || image.src!==url ||
           !image.complete || image.clientHeight===0)results.push(label+' '+i);
      }
    }
    await frames('before');
    editor.removeAttribute('contenteditable');
    await frames('inactive');
    editor.setAttribute('contenteditable','true');
    await frames('active');
    input.remove();
    await frames('detached');
    parent.append(input);
    await frames('after');
    input.hidden=true;
    await frames('hidden');
    input.hidden=false;
    await frames('visible');
    return results;
  });
  assert.deepEqual(samples,[]);
});

test('726 a replacement shell receives the existing scene even before its editor mounts',async t=>{
  const p=await pageFor(t,{ripple:'off',wallpaper:{enabled:true,scene:'sakura'}});
  await p.evaluate(()=>{document.documentElement.dataset.codexWindowType='electron'});
  await p.locator('main > #codex-prism-wallpaper-layer img').evaluate(n=>n.decode());
  const result=await p.evaluate(async()=>{
    const image=document.querySelector('.cp-wp-media'),layer=image.parentElement;
    const old=document.querySelector('main'),cached=old.cloneNode(false),next=old.cloneNode(false);
    cached.hidden=true;
    old.before(cached);
    old.replaceWith(next);
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const onNew=layer.parentNode===next && image.isConnected;
    next.append(old.querySelector('section'));
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    return [onNew,layer.parentNode===next,image===document.querySelector('.cp-wp-media')];
  });
  assert.deepEqual(result,[true,true,true]);
});

test('726 Retina gallery and backdrop use separate resolutions and independent optics',async t=>{
  const p=await pageFor(t,{language:'zh-CN',themeMode:'dark',classicFlow:false,
    wallpaper:{enabled:true,scene:'grove',blur:3}},true,2);
  const image=p.locator('img.cp-wp-media');
  await p.waitForFunction(()=>document.querySelector('img.cp-wp-media')?.naturalWidth===3200);
  assert.deepEqual(await image.evaluate(n=>[n.naturalHeight,getComputedStyle(n).filter]),[1800,'none']);
  assert.equal(await p.locator('[data-look=grove] img').evaluate(n=>n.naturalWidth),512);
  await shot(p,'grove-retina');
  await p.locator('[data-tab=wallpaper]').click();
  const blur=p.getByRole('slider',{name:'景深模糊'});
  assert.equal(await blur.inputValue(),'0');
  await blur.press('ArrowRight');
  assert.equal(await p.evaluate(()=>patches.at(-1).wallpaper.sceneBlur),1);
  assert.equal(await image.evaluate(n=>getComputedStyle(n).filter),'blur(1px)');
  await p.getByRole('button',{name:'清晰原图'}).click();
  assert.equal(await image.evaluate(n=>getComputedStyle(n).filter),'none');
  await p.locator('.notice button').click();
  assert.equal(await blur.inputValue(),'1');
  await p.setViewportSize({width:1950,height:1000});
  await p.waitForFunction(()=>document.querySelector('img.cp-wp-media').naturalWidth===3840);
  assert.equal(await image.evaluate(n=>n.naturalHeight),2160);
});

test('726 a late high-resolution landscape cannot overwrite a newer selection',async t=>{
  const p=await pageFor(t,{classicFlow:false},true,2);
  await p.locator('[data-tab=wallpaper]').click();
  await p.evaluate(()=>{
    const encode=HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob=function(done,...options){
      if(this.width<1920)return encode.call(this,done,...options);
      HTMLCanvasElement.prototype.toBlob=encode;
      return encode.call(this,blob=>{window.finishFirst=()=>done(blob)},...options);
    };
  });
  await p.locator('.preview[data-scene=sakura]').click();
  await p.waitForFunction(()=>window.finishFirst!==undefined);
  await p.locator('.preview[data-scene=fjord]').click();
  await p.waitForFunction(()=>document.querySelector('img.cp-wp-media[data-source=fjord]')?.naturalWidth===3200);
  const current=await p.locator('img.cp-wp-media').getAttribute('src');
  await p.evaluate(()=>window.finishFirst());
  await flowFrames(p);
  assert.equal(await p.locator('img.cp-wp-media').getAttribute('src'),current);
});

test('726 disabling energy saver upgrades the visible landscape without a window resize',async t=>{
  const p=await pageFor(t,{energySaver:true,macSaver:false,performanceMode:false,
    wallpaper:{enabled:true,scene:'sakura'}},true,2);
  const image=p.locator('img.cp-wp-media');
  await image.evaluate(n=>n.decode());
  assert.equal(await image.evaluate(n=>n.naturalWidth),1920);
  await p.locator('[data-setting=energySaver]').click();
  await p.waitForFunction(()=>document.querySelector('img.cp-wp-media')?.naturalWidth===3200);
  assert.equal(await image.getAttribute('data-source'),'sakura');
});

test('726 an unavailable Retina encoder keeps full HD instead of leaving a thumbnail',async t=>{
  const p=await pageFor(t,{classicFlow:false},true,2);
  await p.locator('[data-tab=wallpaper]').click();
  await p.evaluate(()=>{
    const encode=HTMLCanvasElement.prototype.toBlob;
    window.failures=0;
    HTMLCanvasElement.prototype.toBlob=function(done,...options){
      if(this.width<1920)return encode.call(this,done,...options);
      window.failures++;
      done(null);
    };
  });
  await p.locator('.preview[data-scene=grove]').click();
  await p.waitForFunction(()=>document.querySelector('img.cp-wp-media')?.naturalWidth===1920);
  assert.equal(await p.evaluate(()=>window.failures),1);
});
