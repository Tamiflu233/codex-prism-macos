/* Studio 731 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 730 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 729 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 727 · 2027-01-02 · GPL-3.0-only
 * Offline shells with separate title surfaces. No real sessions or accounts. */
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {compileRuntimeBundle} from '../src/runtime/bundle-compiler.mjs';
import {normalizeConfig} from '../src/config/schema.mjs';

const {chromium}=createRequire(import.meta.url)('playwright-core');
let browser;
before(async()=>browser=await chromium.launch({headless:true,...(process.env.PRISM_BROWSER_PATH?
  {executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'})}));
after(async()=>browser?.close());

const island='#codex-prism-task-island';
const layer='#codex-prism-wallpaper-layer';
const idle=page=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
async function shell(t,{external=false,deviceScaleFactor=1,...prefs}={}){
  const p=await browser.newPage({offline:true,deviceScaleFactor,viewport:{width:1080,height:700}});
  p.setDefaultTimeout(3500);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  const title=`<div data-app-shell-titlebar-strip>
    <div class="group/content-titlebar" data-app-shell-titlebar="true">
      <strong>新对话</strong><div data-app-shell-header-slot="end"><button id="actions">•••</button></div>
    </div>
  </div>`;
  await p.setContent(`<!doctype html><html lang="zh-CN" data-theme="dark" data-codex-window-type="electron">
  <style>
    *{box-sizing:border-box}body{margin:0;background:#151518;color:var(--cp-ink);font:14px/1.55 system-ui}
    [data-app-shell-frame]{height:100vh;display:grid;grid-template-columns:170px 1fr;grid-template-rows:${external?'46px 1fr':'1fr'}}
    aside{grid-area:1/1/-1/2;background:#151518;padding:14px 18px}
    [data-app-shell-workspace-row]{position:relative;isolation:isolate;overflow:hidden;background:#111}
    main{height:100%;overflow:hidden;position:relative;isolation:isolate}
    .inset{position:relative;isolation:isolate;height:100%}
    .inset::before{content:"";background:#072031;position:absolute;inset:0 16px;z-index:-1}
    [data-app-shell-titlebar-strip]{height:46px;background:linear-gradient(#212126,#17171c);-webkit-app-region:drag}
    [data-app-shell-titlebar]{background:#15151b;display:flex;align-items:center;justify-content:space-between;height:100%;padding:0 60px 0 24px}
    button{color:inherit;background:none;border:0;-webkit-app-region:no-drag;font:inherit;border-radius:7px}
    button:hover{background:#8882}
    [data-composer-surface-variant]{position:absolute;bottom:36px;left:10%;width:80%;height:108px;padding:12px 16px}
    .ProseMirror{height:52px;outline:none}[data-composer-body]{display:flex;justify-content:space-between}
    #actions{padding:3px 10px;background:rgba(133,133,133,.23)}
    article{padding:100px 12% 0;font-size:16px}
  </style><div id="root"><div data-app-shell-frame><aside data-app-shell-left-panel-appearance>Codex</aside>
  ${external?title:''}
  <div data-app-shell-workspace-row><main data-app-shell-main-surface>
    <div class="inset electron:before:bg-surface">
      ${external?'':title}
      <div data-app-shell-main-pane data-app-shell-workspace-layout>
        <section data-app-shell-active-page="true">
          <article data-turn-transcript></article>
          <div data-composer-placement="thread"><div data-composer-surface-variant="default">
            <div data-composer-input-layout="multiline" data-rich-text-layout><div contenteditable="true" class="ProseMirror"></div></div>
            <div data-composer-body><button data-composer-leading-controls>＋</button><button type="submit">↑</button></div>
          </div></div>
        </section>
      </div>
    </div>
  </main></div></div></div></html>`);
  const cfg=normalizeConfig({language:'zh-CN',darkPalette:'fjord-dark',themeMode:'dark',titleStyle:'clear',
    motionLevel:'off',intensity:0,ambientGlow:false,ripple:'off',mascot:{enabled:false},
    wallpaper:{enabled:true,scene:'sakura',dim:12,convOverlay:0},...prefs});
  await p.evaluate(({script,cfg})=>{
    document.getElementById('actions').onclick=()=>window.invoked=true;
    window.__codexPrismHostCall=()=>{};
    Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
    window.sync=patch=>window.__codexPrismApplyHostState({...cfg,...patch},false);
  },{script:compileRuntimeBundle(cfg).script,cfg});
  // On Retina the cached thumbnail is replaced asynchronously. Decode the
  // selected plate only after that swap, otherwise the first decode can abort.
  if(deviceScaleFactor>1)await p.waitForFunction(()=>document.querySelector('#codex-prism-wallpaper-layer img')?.naturalWidth>=1920);
  await p.locator(layer+' img').evaluate(img=>{window.original=img;return img.decode()});
  await idle(p);
  return p;
}

for(const external of [false,true])test('727 wallpaper follows the '+(external?'sibling':'nested')+' title bar without moving controls',async t=>{
  const p=await shell(t,{external});
  const bar=p.locator('[data-app-shell-titlebar-strip]');
  const button=p.locator('#actions'),rect=await button.boundingBox();
  const sample=()=>p.screenshot({clip:{x:445,y:4,width:360,height:30}});
  const shot=name=>process.env.PRISM_PREVIEW && p.screenshot({path:process.env.PRISM_PREVIEW+'/title-'+name+'.png'});
  const patch=async change=>{await p.evaluate(change=>sync(change),change);await idle(p)};
  const sidebar=()=>p.locator('aside').evaluate(el=>getComputedStyle(el).backgroundColor);
  const before=await sidebar();
  const a=await sample();
  await shot('clear');
  await patch({wallpaper:{enabled:true,scene:'grove',dim:12,convOverlay:0}});
  await p.locator(layer+' img').evaluate(n=>n.decode());
  assert.ok(!a.equals(await sample()),'Wallpaper changes must reach the pixels behind the title');
  const check=async()=>{
    assert.equal(await p.locator(layer).count(),1);
    assert.equal((await p.locator(layer).boundingBox()).y,0);
    assert.equal(await p.evaluate(()=>original===document.querySelector('.cp-wp-media')),true);
    assert.equal(await bar.evaluate(el=>getComputedStyle(el).webkitAppRegion),'drag');
    assert.equal(await sidebar(),before);
  };
  await check();
  await patch({titleStyle:'mist'});
  const glass=()=>bar.evaluate(el=>getComputedStyle(el).backdropFilter);
  assert.match(await glass(),/blur/);
  await shot('mist');
  await patch({titleStyle:'mist',energySaver:true});
  assert.equal(await glass(),'none');
  await patch({titleStyle:'veil'});
  await check();
  await shot('veil');
  assert.deepEqual(await button.boundingBox(),rect);
  await button.click();
  assert.equal(await p.evaluate(()=>window.invoked),true);
  await patch({immersiveTitle:false});
  const off=await sample();
  await shot('off');
  await patch({immersiveTitle:false,wallpaper:{enabled:true,scene:'grove',dim:12,convOverlay:0}});
  await p.locator(layer+' img').evaluate(n=>n.decode());
  assert.ok(off.equals(await sample()),'Disabling immersive should restore the opaque title');
  await patch({titleStyle:'clear'});
  await p.setViewportSize({width:900,height:604});
  await idle(p);
  await check();
  const image=await p.locator(layer).boundingBox();
  assert.deepEqual([image.x,image.width,image.height],[170,730,604]);
  await patch({wallpaper:{enabled:false}});
  assert.equal(await p.locator(layer).count(),0);
});

test('730 split macOS title paints one continuous surface past Share and the control edge',async t=>{
  const p=await shell(t,{titleStyle:'veil',darkPalette:'copper-dark'});
  const strip=p.locator('[data-app-shell-titlebar-strip]');
  const title=p.locator('[data-app-shell-titlebar]');
  await strip.evaluate(el=>{
    const body=el.firstElementChild;
    body.querySelector('strong').textContent='Chrome 插件安装指南   ⌄';
    body.querySelector('button').textContent='⇧';
    body.insertAdjacentHTML('afterbegin','<div data-app-shell-fade></div>');
    el.insertAdjacentHTML('beforeend','<div data-app-shell-control-edge="end"><button id="list">☷</button><button>◫</button></div>');
  });
  await p.addStyleTag({content:`
    [data-app-shell-titlebar-strip]{display:flex;height:36px}
    [data-app-shell-titlebar]{position:relative;padding:0 8px 0 16px;flex:1;font-size:13px}
    [data-app-shell-titlebar]::before,[data-app-shell-fade]{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(#0001,transparent)}
    [data-app-shell-control-edge]{display:flex;align-items:center;width:112px;gap:4px}
    [data-app-shell-control-edge] button{font-size:18px}
    #actions{font-size:18px;background:none}
    #codex-prism-wallpaper-layer img{visibility:hidden}
    #codex-prism-wallpaper-layer{background:linear-gradient(100deg,#926858,#462a3b)}
  `});
  await idle(p);
  const seam=async()=>{
    const r=await title.boundingBox();
    const png=await p.screenshot({clip:{x:r.x+r.width-3,y:r.y+2,width:6,height:2}});
    return p.evaluate(async bytes=>{
      const image=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}));
      const ctx=new OffscreenCanvas(6,2).getContext('2d');
      ctx.drawImage(image,0,0);
      image.close();
      const rgb=ctx.getImageData(0,0,6,2).data;
      return Math.max(...[0,1,2].map(i=>Math.abs(rgb[i+8]-rgb[i+12])));
    },[...png]);
  };
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/split.png',clip:{x:170,y:0,width:910,height:50}});
  for(const titleStyle of ['veil','mist','clear']){
    await p.evaluate(titleStyle=>sync({titleStyle}),titleStyle);
    await idle(p);
    assert.ok(await seam()<=2,'No vertical color step at the share button in '+titleStyle);
    assert.equal(await title.evaluate(n=>getComputedStyle(n,'::before').backgroundImage),'none');
    assert.equal(await p.locator('[data-app-shell-fade]').evaluate(n=>getComputedStyle(n).backdropFilter),'none');
    assert.equal(await strip.evaluate(n=>getComputedStyle(n).webkitAppRegion),'drag');
    assert.equal(await p.locator('#list').evaluate(n=>getComputedStyle(n).webkitAppRegion),'no-drag');
  }
  await p.locator('#actions').click();
  assert.equal(await p.evaluate(()=>window.invoked),true);
  await p.evaluate(()=>sync({immersiveTitle:false}));
  assert.notEqual(await strip.evaluate(n=>getComputedStyle(n).backgroundColor),'rgba(0, 0, 0, 0)');
});

test('729 task light follows attachment expansion and collapse without stretching or restarting',async t=>{
  const p=await shell(t,{taskIsland:false,taskFlow:true,motionLevel:'smooth',cornerStyle:'soft'});
  await p.addStyleTag({content:'[data-composer-surface-variant]{transition:none!important}'});
  for(const finish of [false,true]){
    await p.evaluate(done=>document.querySelector('article').dataset.turnStatus=done?'completed':'running',finish);
    const beam=p.locator('.cp-task-flow[data-finish='+finish+']');
    await beam.waitFor({state:'attached'});
    const result=await beam.evaluate(async svg=>{
      const box=svg.parentElement;
      const animation=svg.getAnimations()[0];
      animation.pause();
      await animation.ready;
      animation.currentTime=250;
      const sizes=[];
      for(const [width,height] of [[470,350],[720,68]]){
        box.style.width=width+'px';
        box.style.height=height+'px';
        await new Promise(requestAnimationFrame);
        sizes.push([...svg.children].map(rect=>{
          const {x,y,width:w,height:h}=rect.getBBox();
          const {a,d}=rect.getScreenCTM();
          return [x,y,w-box.clientWidth,h-box.clientHeight,a,d,rect.rx.baseVal.value,rect.pathLength.baseVal];
        }));
      }
      const same=svg.isConnected && svg.getAnimations()[0]===animation && animation.currentTime===250;
      animation.finish();
      return {sizes,same};
    });
    assert.equal(result.same,true);
    for(const rects of result.sizes)assert.deepEqual(rects,Array(4).fill([1,1,-2,-2,1,1,23,1000]));
    await beam.waitFor({state:'detached'});
  }
});

test('727 live task follows the active header, ignores closed modals, and keeps timing through editor remounts',async t=>{
  const p=await shell(t,{taskIsland:true,motionLevel:'smooth',taskFlow:true});
  const chip=p.locator(island), timer=chip.locator('.cp-status-clock');
  await p.evaluate(()=>{
    document.body.insertAdjacentHTML('beforeend','<div role="dialog" data-state="closed" aria-modal="true"></div>');
    const turn=document.querySelector('article');
    turn.dataset.turnId='a';
    turn.dataset.turnStatus='running';
    turn.dataset.toolKind='apply_patch';
  });
  await p.locator(island+'[data-phase=editing]').waitFor();
  const center=async()=>{
    await chip.evaluate(el=>Promise.allSettled(el.getAnimations().map(a=>a.finished)));
    const r=await chip.boundingBox();
    return Math.round(r.y+r.height/2);
  };
  assert.equal(await center(),23);
  await p.waitForFunction(()=>document.querySelector('.cp-status-clock').textContent!=='0:00');
  const first=await timer.textContent();
  await p.evaluate(()=>{
    const box=document.querySelector('[data-composer-surface-variant]');
    box.replaceWith(box.cloneNode(true));
    document.querySelector('article').dataset.toolKind='run_tests';
  });
  await p.locator(island+'[data-phase=testing]').waitFor();
  assert.ok((await timer.textContent())>=first);
  assert.equal(await p.locator('.cp-task-flow').count(),0);
  await p.evaluate(()=>{
    const title=document.querySelector('[data-app-shell-titlebar]');
    title.querySelector('strong').style.width='85%';
    title.querySelector('strong').textContent='带有很长标题的活动会话';
    title.replaceWith(title.cloneNode(true));
  });
  await p.waitForFunction(()=>parseFloat(document.querySelector('#codex-prism-task-island').style.top)>46);
  assert.ok(await center()>46);
  await p.evaluate(()=>{
    document.querySelector('article').dataset.turnId='b';
    document.querySelector('article').dataset.approvalPending='true';
    document.querySelector('strong').style.removeProperty('width');
  });
  await p.locator(island+'[data-phase=approval]').waitFor();
  assert.equal(await timer.textContent(),'0:00');
  await idle(p);
  assert.equal(await center(),23);
  await p.evaluate(()=>document.querySelector('[aria-modal]').dataset.state='open');
  await chip.waitFor({state:'hidden'});
  await p.evaluate(()=>document.querySelector('[aria-modal]').remove());
  await chip.waitFor();
  await p.evaluate(()=>{
    const turn=document.querySelector('article');
    delete turn.dataset.approvalPending;
    turn.dataset.turnStatus='completed';
  });
  await p.locator(island+'[data-phase=done]').waitFor();
  await p.locator('.cp-task-flow[data-finish=true]').waitFor({state:'attached'});
  await chip.waitFor({state:'detached',timeout:4000});
  assert.equal(await p.locator('.cp-task-flow').count(),0);
});

// A home page reserves the title row, unlike a thread that scrolls under
// the header. Its pane shadow can paint a stripe even without a host border.
for(const immersiveSidebar of [false,true])test('731 seamless new chat with '+(immersiveSidebar?'shared':'column')+' wallpaper',async t=>{
  const p=await shell(t,{external:true,titleStyle:'veil',darkPalette:'copper-dark',immersiveSidebar,
    homeActivity:false,deviceScaleFactor:immersiveSidebar?2:1});
  await p.evaluate(()=>{
    document.querySelector('article').remove();
    document.querySelector('[data-composer-placement]').dataset.composerPlacement='home';
    document.querySelector('[data-app-shell-titlebar] strong').textContent='';
    document.querySelector('#actions').textContent='◫';
    document.querySelector('main').classList.add('mt-(--app-shell-titlebar-height)');
  });
  await p.addStyleTag({content:`
    [data-app-shell-frame]{grid-template-rows:42px 1fr}
    [data-app-shell-workspace-row]{overflow:visible}
    main{border-left:1px solid #aaa;${immersiveSidebar?'clip-path:inset(-12px 0 0 0 round 12px)':''}}
    [data-app-shell-titlebar-strip]{display:contents}
    [data-app-shell-titlebar]{height:42px;position:relative;-webkit-app-region:drag}
    #actions{font-size:18px;background:none}
    #codex-prism-wallpaper-layer img{visibility:hidden}
    #codex-prism-wallpaper-layer{background:linear-gradient(100deg,#76564d,#482735)}
  `});
  await idle(p);
  const png=await p.screenshot({clip:{x:170,y:0,width:910,height:84}});
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/home-'+immersiveSidebar+'.png',clip:{x:148,y:0,width:932,height:84}});
  const result=await p.evaluate(async bytes=>{
    const img=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}));
    const ctx=new OffscreenCanvas(img.width,img.height).getContext('2d');
    ctx.drawImage(img,0,0);
    const d=devicePixelRatio;
    const rgb=ctx.getImageData(250*d,24*d,1,36*d).data;
    img.close();
    const row=y=>rgb[4*y*d];
    return {edge:Math.abs(row(18)-row(19)),shade:row(8)-row(17),step:Math.abs(row(17)-row(18))};
  },[...png]);
  assert.ok(result.edge<=2 && result.step<=2 && result.shade<=2,JSON.stringify(result));
  const main=p.locator('main[data-app-shell-main-surface]');
  assert.equal(await main.evaluate(el=>getComputedStyle(el).borderLeftWidth),'1px');
  assert.equal((await main.boundingBox()).y,42);
  await p.locator('#actions').click();
  assert.equal(await p.evaluate(()=>window.invoked),true);
  await p.evaluate(()=>sync({immersiveTitle:false}));
  await idle(p);
  assert.notEqual(await main.evaluate(el=>getComputedStyle(el).boxShadow),'none');
});

test('731 removes only horizontal title decorations, preserving tab, panel and dialog edges',async t=>{
  const p=await shell(t,{titleStyle:'veil'});
  const bar=p.locator('[data-app-shell-titlebar="true"]');
  await bar.evaluate(el=>{
    el.insertAdjacentHTML('beforeend',`
      <i data-app-shell-header-divider="workspace" aria-hidden="true"></i>
      <i aria-hidden="true" class="pointer-events-none absolute border-b-hairline top-[var(--app-shell-page-header-offset,0px)]"></i>
      <div data-app-shell-main-titlebar></div>
      <div data-app-shell-panel-header></div>
      <div role="tab"></div>`);
    document.querySelector('main').insertAdjacentHTML('afterbegin',
      '<div class="pointer-events-none absolute top-toolbar -mt-px border-t" aria-hidden="true"></div>'+
      '<div role="dialog"><header data-app-shell-titlebar></header></div>');
  });
  await p.addStyleTag({content:`
    [data-app-shell-titlebar],[role=tab],.border-b-hairline{border-bottom:1px solid red}
    [data-app-shell-header-divider],.top-toolbar{border-top:1px solid red}
    [data-app-shell-titlebar]::after,[data-app-shell-main-titlebar]::after{content:"";border-bottom:1px solid red}
    [data-app-shell-panel-header]{border-left:1px solid red}
  `});
  const edges=()=>bar.evaluate(el=>{
    const bottom=(n,pseudo)=>getComputedStyle(n,pseudo).borderBottomColor;
    return [bottom(el),bottom(el,'::after'),bottom(el.querySelector('[data-app-shell-main-titlebar]'),'::after'),
      bottom(el.querySelector('.border-b-hairline')),getComputedStyle(el.querySelector('[data-app-shell-header-divider]')).borderTopColor,
      getComputedStyle(document.querySelector('.top-toolbar')).borderTopColor];
  });
  const red='rgb(255, 0, 0)';
  for(const titleStyle of ['clear','veil','mist']){
    await p.evaluate(titleStyle=>sync({titleStyle}),titleStyle);
    await idle(p);
    assert.deepEqual(await edges(),Array(6).fill('rgba(0, 0, 0, 0)'));
    assert.equal(await bar.locator('[role=tab]').evaluate(n=>getComputedStyle(n).borderBottomColor),red);
    assert.equal(await bar.locator('[data-app-shell-panel-header]').evaluate(n=>getComputedStyle(n).borderLeftColor),red);
    assert.equal(await p.locator('[role=dialog] header[data-app-shell-titlebar]').evaluate(n=>getComputedStyle(n,'::after').borderBottomColor),red);
  }
  await p.evaluate(()=>sync({immersiveTitle:false}));
  await idle(p);
  assert.deepEqual(await edges(),Array(6).fill(red));
});
