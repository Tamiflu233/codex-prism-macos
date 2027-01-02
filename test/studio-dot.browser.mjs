// Codex Prism · Mac Studio 705 · GPL-3.0-only · 2026-12-22
// Synthetic Dot layouts only. No account or desktop client access.
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {normalizeConfig} from '../src/config/schema.mjs';
import {compileRuntimeBundle} from '../src/runtime/bundle-compiler.mjs';

const {chromium}=createRequire(import.meta.url)('playwright-core');
const card='#codex-prism-activity', stage='#codex-prism-mascot-host';
let browser;
before(async()=>browser=await chromium.launch({headless:true,...(process.env.PRISM_BROWSER_PATH?
  {executablePath:process.env.PRISM_BROWSER_PATH}:{channel:'chrome'})}));
after(async()=>browser?.close());
const settle=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))));

async function fixture(t,kind) {
  const p=await browser.newPage({viewport:{width:832,height:682},offline:true,deviceScaleFactor:1.5});
  p.setDefaultTimeout(4500);
  const issues=[];
  p.on('pageerror',e=>issues.push(e.message));
  p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push('Unexpected request')});
  t.after(async()=>{await p.close();assert.deepEqual(issues,[])});
  const nested=kind==='nested',dot=nested||kind==='dot';
  await p.setContent(`<!doctype html><html lang="zh-CN" data-theme="dark"><style>
    *{box-sizing:border-box}body{margin:0;font:15px/1.55 system-ui;color:var(--cp-ink);background:var(--cp-bg)}
    main{position:relative;display:flex;flex-direction:column;justify-content:center;margin:auto;width:min(736px,94vw);height:100vh}
    .message-bubble{background:var(--cp-card);border-radius:18px;padding:16px 20px;max-width:72%}
    .message-list{position:absolute;top:36px;width:100%}
    .conversation-footer{position:absolute;bottom:16px;width:100%}
    #box{padding:7px 10px;border-radius:22px}
    [data-composer-body],[data-composer-trailing-controls]{display:flex;gap:14px;align-items:center}
    [data-composer-input-layout]{flex:1;min-width:0}
    .ProseMirror{min-height:26px;outline:none}.ProseMirror:empty::before{content:'发送消息';opacity:.45}
    button{font:18px system-ui;background:transparent;color:inherit;border:0;width:30px;height:30px;border-radius:100%}
    #send{background:rgb(0,177,255)}
    </style><div id="root"><div data-app-shell-frame><div id="surface" ${dot?'class="messaging-root messaging-embedded"':''}>
    ${nested?'<div class="messaging-root messaging-embedded">':''}
    <main data-app-shell-main-surface ${dot?'class="thread-pane"':''}>
      ${dot?'<div class="message-list"><div class="message-bubble">可以使用快捷键打开录屏工具。</div></div>':''}
      <div id="wrap" ${dot?'class="conversation-footer"':''} ${nested||kind==='home'?'data-composer-placement="home"':''}>
        <div ${dot?'class="composer-wrap"':''}><div data-role="composer"><div data-codex-composer-root>
          <div id="box" data-composer-surface-variant="default" data-composer-layout="single-line">
            <div data-composer-body><button aria-label="添加" data-composer-leading-controls>＋</button>
            <div data-composer-input-layout="single-line"><div contenteditable="true" class="ProseMirror"></div></div>
            <div data-composer-trailing-controls><button data-dictation-button>◉</button>
            <button type="submit" class="size-token-button-composer bg-composer-primary" id="send" aria-label="发送" disabled>↑</button>
            </div></div>
          </div>
        </div></div></div>
      </div>
    </main>${nested?'</div>':''}</div></div></div></html>`);
  const {script}=compileRuntimeBundle({language:'zh-CN',accent:'amber',darkPalette:'warm',homeActivity:true,
    intensity:0,motionLevel:'off',ripple:'off',mascot:{enabled:true,group:'quad',size:'md'}});
  await p.evaluate(js=>{
    window.requests=[];
    window.__codexPrismHostCall=raw=>{
      const msg=JSON.parse(raw);
      if(msg.type==='studioActivity')window.requests.push(msg.id);
    };
    Function('location',js)({protocol:'app:',host:'-',pathname:'/index.html',search:''});
  },script);
  await p.locator(stage+' .cp-rig-mascot-actor').first().waitFor({state:'attached'});
  await settle(p);
  return p;
}

async function checkDot(p,count=0) {
  assert.equal(await p.locator(card).count(),0);
  assert.equal(await p.evaluate(()=>window.requests.length),count);
  const pets=await p.locator(stage).boundingBox(), box=await p.locator('#box').boundingBox();
  // Stage art intentionally extends nine pixels over the editor's rounded edge.
  assert.ok(Math.abs(pets.y+pets.height-box.y-9)<=2,JSON.stringify({pets,box}));
  for(const selector of ['.ProseMirror','#send'])assert.ok(await p.locator(selector).evaluate(n=>{
    const b=n.getBoundingClientRect();
    return n.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));
  }),selector);
}

test('Dot never requests activity, even with a nested pane and stale home placement',async t=>{
  for(const kind of ['dot','nested','generic']){
    const p=await fixture(t,kind);
    await checkDot(p);
    if(kind==='dot' && process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/dot.png',timeout:15000});
    const send=p.locator('#send');
    assert.equal(await send.isDisabled(),true);
    assert.notEqual(await send.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(0, 177, 255)');
    await p.locator('.ProseMirror').fill('本地草稿');
    await send.evaluate(n=>n.disabled=false);
    assert.match(await send.evaluate(n=>getComputedStyle(n).backgroundImage),/linear-gradient/);
    await p.setViewportSize({width:550,height:540});
    await settle(p);
    await checkDot(p);
    assert.equal(await p.locator('.ProseMirror').innerText(),'本地草稿');
  }
});

test('A reused home composer entering Dot drops the panel and ignores late activity',async t=>{
  const p=await fixture(t,'home');
  await p.locator(card).waitFor();
  await p.waitForFunction(()=>window.requests.length===1);
  const toggle=()=>p.locator('#surface').evaluate(n=>n.classList.toggle('messaging-root'));
  await toggle();
  await p.locator(card).waitFor({state:'detached'});
  await p.evaluate(()=>window.__codexPrismActivity(window.requests[0],{days:[],summary:{lifetimeTokens:123}}));
  await settle(p);
  await checkDot(p,1);
  await toggle();
  await p.locator(card).waitFor();
  await p.waitForFunction(()=>window.requests.length===2);
  assert.equal(await p.locator(card).count(),1);
});

test('Dot pets track a changing tray above the editor without disturbing the draft',async t=>{
  const p=await fixture(t,'dot');
  await p.locator('.ProseMirror').fill('我的草稿');
  await p.locator('#box').evaluate(n=>{
    const tray=document.createElement('div');
    tray.id='tray';
    tray.style.height='70px';
    n.before(tray);
  });
  for(const height of [70,115,0]){
    await p.locator('#tray').evaluate((n,h)=>n.style.height=h+'px',height);
    await settle(p);
    await checkDot(p);
    assert.equal(await p.locator('.ProseMirror').innerText(),'我的草稿');
  }
  await p.evaluate(()=>window.__codexPrismDispose());
  assert.equal(await p.locator(stage).count(),0);
});

test('Embedded Dot follows scene, palette and opt-out without requesting the home panel',async t=>{
  const p=await fixture(t,'nested');
  await p.evaluate(()=>{
    const root=document.querySelector('#surface');
    root.classList.remove('messaging-root');
    const pane=document.createElement('div');
    pane.style.cssText='height:100vh;position:relative';
    pane.className='thread-pane';
    const main=document.querySelector('main');
    pane.append(...main.childNodes);
    main.replaceWith(pane);
  });
  const update=async patch=>{
    await p.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),normalizeConfig({
      language:'zh-CN',darkPalette:'iris-dark',homeActivity:true,ripple:'home',
      mascot:{enabled:true,group:'quad',size:'md'},...patch}));
    await settle(p);
    await checkDot(p);
    assert.equal(await p.locator('.cp-runes').count(),0);
  };
  await update({});
  const paint=()=>p.locator('#surface').evaluate(n=>getComputedStyle(n).backgroundImage);
  assert.match(await paint(),/radial-gradient/);
  assert.equal(await p.locator('#surface .cp-atmosphere[data-cp-flow]').count(),1);
  await update({wallpaper:{enabled:true,scene:'zenith',blur:0}});
  await p.locator('.cp-wp-media').evaluate(n=>n.decode());
  assert.equal(await paint(),'none');
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/dot-scene.png'});
  await update({dotBackground:false});
  assert.equal(await paint(),'none');
  assert.equal(await p.locator('.cp-atmosphere[data-cp-flow]').count(),0);
});

// Studio 717 · The avatar sits outside the messaging root, and the inset is a
// painted border. Use stable host roles and deliberately unrelated class suffixes.
test('Studio 717 Dot recolors both sides, the profile and the inset without moving the draft',async t=>{
  const p=await fixture(t,'dot');
  await p.setViewportSize({width:1024,height:680});
  await p.addStyleTag({content:`
    .messaging-root{background:#171923;color:#fafafa}
    main{width:min(736px,92vw);font:14px/1.6 system-ui}
    .message-list{top:92px;bottom:70px;overflow:auto;scrollbar-width:none}
    .message-row{display:flex;margin:0 0 16px}
    .message-row.self{justify-content:flex-end}
    .message-row .message-bubble{max-width:88%;background:#242424;padding:10px 17px;overflow-wrap:anywhere}
    .self .message-bubble{background:#ffc400;color:black}
    .incoming-message-surface{background:#242424}
    .message-markdown :is(p,ol,ul){margin:0}
    .message-markdown>*+*{margin-top:10px!important}
    .message-markdown :is(ol,ul){padding-inline-start:1.6em}
    .message-markdown li{padding-inline-start:3px;line-height:1.85}
    code{padding:2px 5px;font:13px ui-monospace,monospace}
    .message-row time{font-size:12px;margin:4px auto 0}
    .pointer-events-none{pointer-events:none}
    #fade{position:absolute;inset:0 0 auto;height:90px;background:linear-gradient(#131313,transparent)}
    #profile{position:absolute;top:8px;left:50%;transform:translateX(-50%);text-align:center}
    #profile button{width:auto;height:auto;padding:0;display:grid;justify-items:center;gap:5px}
    #profile span{display:flex;gap:4px;align-items:center;padding:4px 11px;border-radius:24px;background:#141414;font:550 14px system-ui}
    #wrap{bottom:0}
    .composer-wrap{border-bottom:16px solid #161e1b}
    [data-codex-composer-root]{position:relative}
    .transcriptBackdrop-a{position:absolute;inset:0;background:#161e1b}
    #box{position:relative}
    #box button{display:grid;place-content:center}
  `});
  await p.evaluate(()=>{
    const dispatch=window.__codexPrismHostCall;
    window.__codexPrismHostCall=raw=>{
      if(JSON.parse(raw).type==='studioQuota')window.requests.push('quota');
      dispatch(raw);
    };
    const icon=path=>`<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
    document.querySelector('#surface').insertAdjacentHTML('afterend',`
      <div id="fade" style="--orbit-messaging-header-a:1" class="pointer-events-none bg-[--app-shell-content-fade]"></div>
      <div id="profile" style="--orbit-messaging-header-b:1">
        <button class="group/orbit-profile" aria-label="Dot 资料">
          <svg width="42" height="42" viewBox="0 0 44 44" aria-hidden="true">
            <path fill="#ffc639" d="M7 14 5 3l10 5 7-8 7 8 10-5-2 11Z"/>
            <rect x="3" y="9" width="38" height="34" rx="14" fill="#ffda56"/>
            <g fill="#241d1c">
              <ellipse cx="15" cy="25" rx="6" ry="8"/><ellipse cx="29" cy="25" rx="6" ry="8"/>
            </g>
            <path fill="white" d="M15 20l1 3 3 1-3 1-1 3-1-3-3-1 3-1Zm14 0 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>
          </svg>
          <span class="pointer-events-none bg-surface">Dot<svg width="7" height="12" viewBox="0 0 7 12"><path d="m1 2 4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8" opacity=".6"/></svg></span>
        </button>
      </div>`);
    document.querySelector('.message-list').innerHTML=`
      <div class="message-row self"><div class="message-bubble">旅行拍了好多照片，怎么整理才方便以后找？</div></div>
      <div class="message-row"><div class="message-bubble"><div class="incoming-message-surface message-markdown">
        <p>先按日期和地点建一个相册，比如 <code>2026-10 杭州</code>。同一次旅行的照片放在一起，回头找起来会轻松很多。</p>
        <ol>
          <li><strong>备份原片</strong>，先把相机和手机里的照片都复制到硬盘。</li>
          <li><strong>挑选照片</strong>，每组连拍先选一张最喜欢的，标记为收藏。</li>
          <li><strong>添加关键词</strong>，试试地名、人物或场景，比如「西湖」「日落」。</li>
        </ol>
        <p>如果你用的是 Mac，可以先在「照片」里新建一个<a href="#album">智能相册</a>，让它自动收集这次旅行的收藏。</p>
      </div></div></div>
      <div class="message-row"><time>今天 10:53</time></div>
      <div class="message-row self"><div class="message-bubble">那视频也可以放一起吗？</div></div>
      <div class="message-row"><div class="message-bubble"><div class="incoming-message-surface message-markdown">
        <p>可以，照片和视频放在同一个旅行相册里就好。</p>
        <ul><li>按拍摄时间排序，能顺着当天的行程回看。</li><li>想单独剪辑时，按媒体类型筛选视频即可。</li></ul>
      </div></div></div>`;
    document.querySelector('#box').insertAdjacentHTML('beforebegin','<div class="transcriptBackdrop-a pointer-events-none"></div>');
    document.querySelector('[data-dictation-button]').innerHTML=icon('M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11a7 7 0 0 0 14 0M12 18v3');
    document.querySelector('#send').innerHTML=icon('M12 20V4m-7 7 7-7 7 7');
  });
  const update=async patch=>{
    await p.evaluate(cfg=>window.__codexPrismApplyHostState(cfg,false),normalizeConfig({
      language:'zh-CN',themeFamily:'borealis',borealisPalette:'lilac',borealisMode:'dark',
      homeActivity:true,motionLevel:'off',mascot:{enabled:true,group:'quad',size:'md'},...patch
    }));
    await settle(p);
  };
  const styles=()=>p.evaluate(()=>{
    const style=(s,pseudo)=>getComputedStyle(document.querySelector(s),pseudo);
    const bg=s=>style(s).backgroundColor;
    const q='.self .message-bubble',a='.message-row:not(.self) .message-bubble';
    return {
      question:bg(q),answer:bg(a),inside:bg('.incoming-message-surface'),badge:bg('#profile span'),
      questionCorner:style(q).borderBottomRightRadius,answerCorner:style(a).borderBottomLeftRadius,
      marker:style('ol li','::marker').color,link:style('.message-markdown a').color,
      code:bg('code'),fade:style('#fade').backgroundImage,backdrop:bg('.transcriptBackdrop-a'),
      inset:style('.composer-wrap').borderBottomColor,height:style('.composer-wrap').borderBottomWidth,
      dots:style('#surface').backgroundImage,
    };
  });
  const clear='rgba(0, 0, 0, 0)';
  const verify=async()=>{
    assert.equal(await p.locator(card+','+stage+',.cp-clay-frame').count(),0);
    assert.deepEqual(await p.evaluate(()=>requests),[]);
    const s=await styles();
    assert.notEqual(s.question,'rgb(255, 196, 0)');
    assert.notEqual(s.answer,'rgb(36, 36, 36)');
    assert.notEqual(s.question,s.answer);
    assert.equal(s.questionCorner,'7px');
    assert.equal(s.answerCorner,'7px');
    assert.equal(s.inside,clear);
    assert.equal(s.marker,s.link);
    assert.notEqual(s.code,clear);
    assert.equal(s.inset,clear);
    assert.equal(s.height,'16px');
    assert.equal(s.backdrop,clear);
    assert.match(s.dots,/radial-gradient/);
    for(const selector of ['#profile button','.ProseMirror','#send'])assert.ok(await p.locator(selector).evaluate(n=>{
      const b=n.getBoundingClientRect();
      return n.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2));
    }),selector);
    return s;
  };
  await update({});
  const dark=await verify();
  if(process.env.PRISM_PREVIEW)await p.screenshot({path:process.env.PRISM_PREVIEW+'/dot-717.png'});
  const draft=p.locator('.ProseMirror');
  await draft.fill('未发送的草稿');
  for(const width of [1024,368]){
    await p.setViewportSize({width,height:680});
    await settle(p);
    const rect=await draft.boundingBox();
    await update({borealisMode:'light'});
    const light=await verify();
    for(const token of ['question','answer','badge','fade','code','link'])assert.notEqual(light[token],dark[token],token);
    assert.deepEqual(await draft.boundingBox(),rect);
    await update({});
    assert.deepEqual(await verify(),dark);
    assert.deepEqual(await draft.boundingBox(),rect);
    assert.equal(await draft.innerText(),'未发送的草稿');
    assert.ok(await draft.evaluate(n=>n===document.activeElement));
    assert.ok(await p.locator('.message-list').evaluate(n=>n.scrollWidth<=n.clientWidth));
  }
  for(const patch of [{dotBackground:false},{enabled:false}]){
    await update(patch);
    const s=await styles();
    assert.equal(s.question,'rgb(255, 196, 0)');
    assert.equal(s.answer,'rgb(36, 36, 36)');
    assert.equal(s.badge,'rgb(20, 20, 20)');
    assert.equal(s.inset,'rgb(22, 30, 27)');
    assert.equal(s.height,'16px');
    assert.equal(s.backdrop,s.inset);
    assert.equal(await draft.innerText(),'未发送的草稿');
    await update({});
    await verify();
  }
});
