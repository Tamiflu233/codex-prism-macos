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
async function pageFor(t,settings={}){
  const page=await browser.newPage({viewport:{width:1210,height:846},colorScheme:'dark'});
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
test('Six local pairs switch day/night, export the displayed palette, and leave the wallpaper optional',async t=>{
  const p=await pageFor(t,{accent:'amber',mascot:{enabled:true,group:'quad'},darkPalette:'iris-dark',lightPreset:'iris-light',ambientAurora:true});
  await p.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>{window.copy=s}}}));
  const look=id=>p.locator('[data-look='+id+']');
  const skin=()=>p.locator('html').getAttribute('data-codex-prism-skin');
  await p.getByRole('button',{name:'跟随系统',exact:true}).click();
  for(const item of LOOKS){
    await look(item.id).click();
    assert.equal(await skin(),item.id+'-dark');
    assert.equal(await p.locator('.cp-wp-media').count(),0);
    assert.equal(await p.evaluate(()=>getComputedStyle(document.body).backgroundColor),await p.evaluate(hex=>{
      const n=document.createElement('p');n.style.color=hex;return n.style.color;
    },item.dark[0]));
  }
  await look('iris').click();
  await shot(p,'dark');
  await p.getByRole('switch',{name:'配套壁纸'}).click();
  await p.locator('.cp-wp-media').evaluate(n=>n.decode());
  await shot(p,'art');
  await p.emulateMedia({colorScheme:'light'});
  await p.waitForSelector('html[data-codex-prism-skin="iris-light"]');
  await p.getByRole('switch',{name:'配套壁纸'}).click();
  await p.getByRole('button',{name:'复制原生主题',exact:true}).click();
  assert.equal(await p.evaluate(()=>JSON.parse(window.copy.split('codex-theme-v1:')[1]).theme.surface),LOOKS[4].light[0]);
  await p.locator('[data-tab=studio]').click();
  await shot(p,'light');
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
test('Classic colors drift over the sleeping horizon, keep their palette and preserve input geometry',async t=>{
  const p=await pageFor(t,{darkPalette:'warm',accent:'follow',ripple:'off',liquidGlass:false,onDemand:true});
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
  const p=await pageFor(t,{darkPalette:'warm',deepSleep:false,blurSaver:false,ripple:'off'});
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
      {classicFlow:false},{darkPalette:'host'},{wallpaper:{enabled:true,scene:'ember'}}]){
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
  const p=await pageFor(t,{darkPalette:'warm',language:'zh-CN'});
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
  const p=await pageFor(t,{accent:'follow',ripple:'off',deepSleep:false});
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
    assert.equal(await p.locator('.cp-halftone').count(),0);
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
