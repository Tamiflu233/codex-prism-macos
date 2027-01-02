/* Studio 728 · 2027-01-02 · GPL-3.0-only
 * Offline Codex shells. Check the rendered pixels behind the navigation,
 * not just the opacity of the panel above them. */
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

const paint=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
const preview=(p,name)=>process.env.PRISM_PREVIEW && p.screenshot({path:process.env.PRISM_PREVIEW+'/sidebar-'+name+'.png'});
const wall=scene=>({enabled:true,scene,dim:12,convOverlay:0});
const media='.cp-wp-media';
async function fixture(t,layout){
  const p=await browser.newPage({offline:true,viewport:{width:1100,height:700}});
  p.setDefaultTimeout(3500);
  const errors=[];
  p.on('pageerror',error=>errors.push(error.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  const external=layout==='grid';
  const side=`<aside id="left" ${external?'data-app-shell-left-panel-appearance':''}>
    <div ${layout==='nested'?'data-app-shell-left-panel-appearance':''}>
      <nav data-sidebar-navigation-root data-sidebar-flat="true">
        <h2>Codex</h2><button id="new">＋　新聊天</button>
        <div class="sidebar-item" data-app-action-sidebar-thread-row data-app-action-sidebar-thread-selected="true">
          <button id="thread">桌面光影实验</button>
        </div>
      </nav>
    </div>
  </aside>`;
  const title=`<div data-app-shell-titlebar-strip><header data-app-shell-titlebar="true">
    桌面光影实验<button id="actions">•••</button></header></div>`;
  await p.setContent(`<!doctype html><html data-theme="dark" data-codex-window-type="electron"><style>
    *{box-sizing:border-box}body{margin:0;background:#151518;color:var(--cp-ink);font:14px/1.5 system-ui}
    [data-app-shell-frame]{--left:228px;height:100vh;${external?'display:grid;grid-template-columns:var(--left) 1fr;grid-template-rows:46px 1fr':''}}
    [data-app-shell-workspace-row]{position:relative;isolation:isolate;display:flex;height:100%;overflow:hidden;background:#12131a}
    #left{grid-area:1/1/-1/2;position:relative;width:var(--left);flex:none;overflow:hidden;background:#171821}
    #left>div,nav{height:100%}nav{padding:12px}h2{margin:8px}
    button{font:inherit;border:none;color:inherit;background:none;border-radius:8px;padding:8px 12px;-webkit-app-region:no-drag}
    main{flex:1;isolation:isolate;position:relative;overflow:hidden;background:#10121d;border-top-left-radius:12px}
    .inset{position:relative;isolation:isolate;height:100%}
    .inset::before{content:"";position:absolute;inset:0 16px;background:#062331;z-index:-1}
    [data-app-shell-titlebar-strip],header{height:46px;background:#15151c;-webkit-app-region:drag}
    header{display:flex;align-items:center;justify-content:space-between;padding:0 62px 0 24px}
    [data-composer-placement]{position:absolute;bottom:36px;left:10%;width:80%}
    [data-composer-surface-variant]{height:96px;padding:12px 16px}
    .ProseMirror{height:46px}
  </style><div id="root"><div data-app-shell-frame data-app-shell-sidebar-open="true">
    ${external?side+title:''}
    <div data-app-shell-workspace-row>${external?'':side}
      <section hidden data-app-shell-active-page="false"><aside data-app-shell-left-panel-appearance></aside></section>
      <main data-app-shell-main-surface><div class="inset electron:before:bg-surface">
        ${external?'':title}
        <div data-app-shell-main-pane data-app-shell-workspace-layout>
          <section data-app-shell-active-page="true"><article data-turn-transcript></article>
            <div data-composer-placement="thread"><div data-composer-surface-variant="default">
              <div data-composer-input-layout="multiline"><div class="ProseMirror" contenteditable="true">保留草稿</div></div>
              <div data-composer-body><button data-composer-leading-controls>＋</button></div>
            </div></div>
          </section>
        </div>
      </div></main>
    </div>
  </div></div></html>`);
  const cfg=normalizeConfig({language:'zh-CN',themeMode:'dark',titleStyle:'clear',motionLevel:'off',
    intensity:0,ambientGlow:false,mascot:{enabled:false},wallpaper:wall('sakura')});
  await p.evaluate(({cfg,script})=>{
    window.__codexPrismHostCall=()=>{};
    Function('location',script)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
    window.sync=patch=>window.__codexPrismApplyHostState(Object.assign(cfg,patch),false);
    window.taps=[];
    for(const b of document.querySelectorAll('button[id]'))b.onclick=()=>taps.push(b.id);
  },{cfg,script:compileRuntimeBundle(cfg).script});
  await p.locator(media).evaluate(img=>{window.initial=img;return img.decode()});
  await paint(p);
  return p;
}
async function patch(p,changes){
  await p.evaluate(changes=>sync(changes),changes);
  if(changes.wallpaper?.enabled)await p.locator(media).evaluate(n=>n.decode());
  await paint(p);
}

// The empty strip below the controls must contain the landscape's light
// and dark rows. A solid panel with a different tint cannot pass this check.
async function strip(p,x=36){
  const png=await p.screenshot({clip:{x,y:182,width:120,height:440}});
  return p.evaluate(async bytes=>{
    const image=await createImageBitmap(new Blob([new Uint8Array(bytes)],{type:'image/png'}));
    const ctx=new OffscreenCanvas(1,22).getContext('2d');
    ctx.drawImage(image,0,0,1,22);
    image.close();
    const rgb=ctx.getImageData(0,0,1,22).data;
    return Array.from({length:22},(_,i)=>(rgb[i*4]+rgb[i*4+1]+rgb[i*4+2])/3);
  },[...png]);
}
const range=values=>Math.max(...values)-Math.min(...values);

for(const layout of ['row','nested','grid'])test('728 '+layout+' navigation shares one wallpaper independently of the title',async t=>{
  const p=await fixture(t,layout);
  const head=()=>p.screenshot({clip:{x:495,y:5,width:360,height:30}});
  const controls=p.locator('#thread,#actions');
  const rects=()=>controls.evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().toJSON()));
  const before=await rects(),plain=await strip(p);
  assert.ok(range(plain)<4,'The sidebar is opt-in');
  await preview(p,layout+'-off');
  await patch(p,{immersiveSidebar:true});
  const titleOn=await head(),blossom=await strip(p);
  await preview(p,layout+'-on');
  const accent=await p.locator('#thread').evaluate(button=>{
    const row=button.parentElement;
    return [parseFloat(getComputedStyle(row,'::before').height),row.offsetHeight];
  });
  assert.ok(accent[0]>0 && accent[0]<accent[1],'Selected thread marker fits its own row');
  assert.ok(range(blossom)>8,'The actual landscape must appear behind the left navigation');
  await patch(p,{immersiveTitle:false});
  const titleOff=await head();
  assert.ok(!titleOff.equals(titleOn),'The default title must show the same wallpaper as the sidebar');
  await patch(p,{wallpaper:wall('grove')});
  const grove=await strip(p);
  assert.ok(grove.some((value,i)=>Math.abs(value-blossom[i])>8),'Changing wallpaper must repaint navigation');
  assert.ok(titleOff.equals(await head()),'With title immersion off the title must remain opaque');
  await patch(p,{immersiveTitle:true});
  assert.ok(!titleOff.equals(await head()));
  assert.ok(range(await strip(p))>8);
  assert.deepEqual(await rects(),before);
  for(const id of ['new','thread','actions'])await p.locator('#'+id).click();
  assert.deepEqual(await p.evaluate(()=>taps),['new','thread','actions']);
  await patch(p,{immersiveSidebar:false,wallpaper:wall('sakura')});
  assert.deepEqual(await strip(p),plain);
  assert.equal(await p.locator(media).evaluate(n=>n===initial),true);
  assert.equal(await p.locator('.ProseMirror').innerText(),'保留草稿');
});

test('728 energy saving, sidebar resize, collapse and disabling wallpaper keep the native layout usable',async t=>{
  const p=await fixture(t,'row');
  await patch(p,{immersiveSidebar:true,energySaver:true});
  const width=async px=>{
    await p.evaluate(px=>{
      const frame=document.querySelector('[data-app-shell-frame]');
      frame.style.setProperty('--left',px+'px');
      frame.dataset.appShellSidebarOpen=String(px>0);
      document.querySelector('#left').hidden=!px;
    },px);
    await paint(p);
    assert.equal((await p.locator('[data-app-shell-main-surface]').boundingBox()).x,px);
    assert.equal(await p.locator(media).evaluate(n=>n===initial),true);
  };
  await width(380);
  assert.ok(range(await strip(p,246))>8,'The expanded side must show the wallpaper too');
  const filters=await p.locator('#left').evaluate(n=>[null,'::before','::after'].map(ps=>getComputedStyle(n,ps).backdropFilter));
  assert.deepEqual(filters,['none','none','none']);
  await width(0);
  assert.ok(range(await strip(p))>8,'The main surface must still reach the left edge when collapsed');
  await width(228);
  assert.ok(range(await strip(p))>8);
  await patch(p,{wallpaper:{enabled:false}});
  assert.equal(await p.locator(media).count(),0);
  const restored=await strip(p);
  await patch(p,{immersiveSidebar:false});
  assert.deepEqual(await strip(p),restored);
  await p.locator('#thread').click();
});

test('728 switching the sidebar keeps a scrolled thread list and fixed menu in place',async t=>{
  const p=await fixture(t,'row');
  await p.locator('[data-sidebar-navigation-root]').evaluate(nav=>{
    // The native menu anchors to the viewport and overlaps the workspace.
    nav.closest('aside').style.zIndex='1';
    const list=document.createElement('div');
    list.setAttribute('data-app-action-sidebar-scroll','');
    list.style.cssText='height:440px;overflow:auto';
    for(let i=0;i<100;i++){
      const row=document.createElement('div');
      row.textContent='Thread '+i;
      row.style.height='32px';
      list.append(row);
    }
    const menu=document.createElement('button');
    menu.id='menu';
    menu.style.cssText='position:fixed;left:248px;top:185px';
    menu.textContent='More';
    menu.onclick=()=>taps.push('menu');
    list.append(menu);
    nav.append(list);
    list.scrollTop=1730;
  });
  const list=p.locator('[data-app-action-sidebar-scroll]'),menu=p.locator('#menu');
  const before=await menu.boundingBox();
  await menu.click();
  for(const immersiveSidebar of [true,false]){
    await patch(p,{immersiveSidebar});
    assert.equal(await list.evaluate(el=>el.scrollTop),1730);
    assert.deepEqual(await menu.boundingBox(),before);
    await menu.click();
    assert.deepEqual(await menu.boundingBox(),before);
  }
  assert.deepEqual(await p.evaluate(()=>taps),['menu','menu','menu']);
});

test('728 the dock mirrors sidebar changes between Appearance and Wallpaper without changing the title',async t=>{
  const p=await fixture(t,'row');
  await p.evaluate(()=>{
    window.patches=[];
    window.__codexPrismHostCall=raw=>{
      const change=JSON.parse(raw).patch;
      if(change)patches.push(change);
    };
  });
  await p.keyboard.press('Alt+Shift+p');
  const sw=p.getByRole('switch',{name:'沉浸式侧边栏',exact:true});
  const title=p.getByRole('switch',{name:'沉浸式标题栏',exact:true});
  assert.equal(await sw.getAttribute('aria-checked'),'false');
  await sw.click();
  assert.equal(await title.getAttribute('aria-checked'),'true');
  await p.locator('[data-tab=wallpaper]').click();
  assert.equal(await sw.getAttribute('aria-checked'),'true');
  assert.ok(range(await strip(p))>8);
  await sw.click();
  await p.locator('[data-tab=appearance]').click();
  assert.equal(await sw.getAttribute('aria-checked'),'false');
  assert.equal(await title.getAttribute('aria-checked'),'true');
  assert.deepEqual(await p.evaluate(()=>patches),[{immersiveSidebar:true},{immersiveSidebar:false}]);
});

