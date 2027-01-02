/* Studio 725 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 723 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 722 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 721 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 720 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 719 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 718 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 717 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 716 · modified 2027-01-01 · GPL-3.0-only */
// Studio 715 · 2027-01-01 · GPL-3.0-only
// Adapted from TsunamiFisher/codex-borealis src/ui/adapter.js at 0dd8c7d.
// The frame owns the artwork, GPU resources, input reactions and its clock.
// No clone of the native editor, no cross-frame draft or account data.
const clayPresets={lilac:'lilac_mint',mint:'porcelain',midnight:'deep_night',terracotta:'terracotta'};

// Keep IDs unique across home/route changes so a late result cannot be
// mistaken for the next scene's first request.
let clayQuotaSequence=Date.now();
const clayQuotaFreshMs=60000;
function openClayScene(host,box,assets,failure,refreshClay,readQuota){
  const frame=el('iframe','cp-clay-frame');
  frame.tabIndex=-1;
  frame.title=text('Borealis 互动首页','Borealis interactive home');
  const ac=new AbortController();
  const on=(node,type,fn,capture=false)=>node.addEventListener(type,fn,{capture,signal:ac.signal});
  let api,observer,transition,idle,fallback,audio,paused,closed=false,parked=false,binding;
  // A scene can outlive a route. Never hold on to the old native editor.
  const handlers=[];
  const onBox=(type,fn,capture=false)=>handlers.push({type,fn,capture});
  let saving=lowPower();
  let lite=config.borealisLiteOrb;
  function destroy(){
    if(closed)return;
    closed=true;
    binding?.abort();
    ac.abort();
    observer?.disconnect();
    clearTimeout(idle);
    clearTimeout(fallback);
    transition?.skipTransition();
    try{audio?.destroy();}catch{}
    try{api?.destroy();}catch{}
    box?.removeAttribute('data-cb-open');
    frame.remove();
    host?.removeAttribute('data-ceramic');
  }
  try{
    host.append(frame);
    const w=frame.contentWindow,d=w.document,h=d.documentElement;
    const {load,css,textures}=assets;
    const mem=new Map();
    const storage={getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,String(v)),removeItem:k=>mem.delete(k)};
    for(const name of ['localStorage','sessionStorage'])Object.defineProperty(w,name,{value:storage});
    const attr=(key,v)=>setAttr(h,'data-ag-borealis-'+key,v);
    h.lang=text('zh-CN','en');
    h.dataset.agThemeId='borealis';
    attr('home-active',1);
    attr('sidebar-collapsed',1);
    attr('motion',saving?'reduced':'full');
    let preset=clayPresets[config.borealisPalette],skin=config.borealisSkin,polarity=mode();
    attr('preset',preset);
    attr('polarity',polarity);
    h.dataset.agBrFps=String(config.borealisFps);
    const face=new w.FontFace('Google Sans Flex','url('+textures['google-sans-flex-latin-full-normal.woff2']+')',{weight:'100 1000'});
    d.fonts.add(face);
    face.load().catch(()=>{});
    const style=d.createElement('style');
    style.textContent=css;
    d.head.append(style);
    const home=d.createElement('main'),dummy=d.createElement('section');
    home.className='agy-home';
    dummy.dataset.testid='agent-input-box';
    dummy.style.cssText='position:absolute;bottom:84px;visibility:hidden;pointer-events:none';
    home.append(dummy);
    d.body.append(home);

    // Share a single display clock between fluid, props, eyes and orb.
    const raf=w.requestAnimationFrame.bind(w);
    const queue=new Map();
    let serial=0,last=0,running=false,resumeFrames=0;
    function schedule(){
      if(queue.size && !running && !parked && !closed){running=true;raf(tick);}
    }
    function tick(t){
      if(closed || parked){running=false;return;}
      // The engine wakes the backdrop, orb and props on consecutive frames.
      // Don't put a 30 fps delay between each of these three resume steps.
      if((resumeFrames && !paused) || t-last>=1000/config.borealisFps-1){
        if(resumeFrames)resumeFrames--;
        last=t;
        for(const key of [...queue.keys()]){
          const fn=queue.get(key);
          queue.delete(key);
          try{fn?.(t);}catch(err){console.warn('Borealis frame',err.name);}
        }
      }
      running=false;
      schedule();
    }
    w.requestAnimationFrame=cb=>{
      queue.set(++serial,cb);
      schedule();
      return serial;
    };
    w.cancelAnimationFrame=id=>queue.delete(id);
    w.__agPrismBorealisAssetBridge={isParked:()=>parked || closed,takeMeshes:assets.takeMeshes,loadAssetObjectUrl:async name=>{
      const key=name.split('/').pop();
      if(!Object.hasOwn(textures,key))throw Error('Unknown Borealis asset');
      return textures[key];
    }};
    load(w,w,w,d,w.performance,w.requestAnimationFrame,w.cancelAnimationFrame,w.ResizeObserver,w.CustomEvent,
      w.setTimeout.bind(w),w.clearTimeout.bind(w),w.navigator,w.Image,w.HTMLElement,w.Element,w.HTMLCanvasElement,
      storage,storage,w.location);
    const mods=w.__agPrismBorealisModules,ht=mods.homeTheater;
    // Keep the real editor under host control. Only a user-selected prompt
    // can insert text, and only into an empty editor. No automatic submission.
    const editor=()=>box?.querySelector('[contenteditable=true],textarea');
    const empty=n=>n && !(n.value??n.textContent).trim() && !n.querySelector('[contenteditable=false],img');
    function syncDraft(){
      h.toggleAttribute('data-has-draft',!empty(editor()));
    }
    const isChat=()=>box?.dataset.cpHomePlacement==='chatgpt';
    const chatPrompts=text([
      ['整理思路','我有个还不太成形的想法。请先问我三个问题，帮我理清思路。'],
      ['润色文字','帮我润色下面这段话，保留我的语气，让表达更简洁自然。'],
      ['制定计划','我想制定一份可执行的计划。请先问我目标、时间和限制。'],
      ['解释概念','请用一个生活中的例子帮我理解这个概念。'],
      ['头脑风暴','请针对我接下来描述的问题，给出五个不同角度的想法。'],
      ['提炼要点','帮我把以下内容整理成要点和待办事项。'],
      ['比较方案','帮我比较几个方案的优缺点。请先问我最在意的条件。'],
      ['练习表达','我想练习表达，请扮演听众，在我说完后给出具体建议。']
    ],[
      ['Organize ideas','Ask me three questions to help me clarify an idea.'],
      ['Edit writing','Polish the following text for clarity while keeping my voice.'],
      ['Make a plan','Help me plan a project. Ask about my goal, timeline and constraints first.'],
      ['Explain a topic','Explain this concept with an everyday example.'],
      ['Brainstorm','Help me brainstorm five different approaches to the problem I describe.'],
      ['Summarize','Pull out the main points and action items from the following text.'],
      ['Compare options','Help me compare some options. Start by asking which factors matter most.'],
      ['Practice a talk','Listen to my presentation and give me specific feedback when I finish.']
    ]);
    const createRow=ht.createInspirationRowController,focusHint=ht.FOCUS_SUBTITLE;
    let suggestions;
    ht.createInspirationRowController=(page,hooks)=>suggestions=createRow(page,{...hooks,
      chatPrompts:()=>isChat()?chatPrompts:null,
      onSelect(item){
        if(!closed && !parked && !composing && empty(editor()))hooks.onSelect(item);
      }
    });
    ht.writeComposerDraft=(_d,_n,value)=>{
      const target=editor();
      if(!empty(target) || target.disabled || target.readOnly || composing || !target.isConnected)return false;
      target.focus({preventScroll:true});
      if(doc.activeElement!==target || !empty(target))return false;
      if(target.isContentEditable){
        const range=doc.createRange(),sel=doc.getSelection();
        range.selectNodeContents(target);range.collapse(true);
        sel.removeAllRanges();sel.addRange(range);
      }
      const ok=doc.execCommand('insertText',false,value);
      syncDraft();
      return ok;
    };
    let composing=false;
    onBox('compositionstart',()=>{composing=true;});
    onBox('compositionend',()=>{composing=false;syncDraft();dummy.dispatchEvent(new w.Event('compositionend',{bubbles:true}));});
    delete ht.createHomeRailJellyController;
    ht.readCachedUsage=()=>null;
    ht.readSavedSkin=()=>skin||undefined;
    ht.writeSavedSkin=()=>{};
    audio=mods.createCeramicAudioController({config:{soundEnabled:config.borealisSound},
      isSuspended:()=>closed || paused || doc.hidden,isReducedMotion:()=>!moving()});
    const stats={windows:[],quotaState:'idle',cli:config.borealisCli};
    const compact=n=>new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:1}).format(n);
    const label=x=>x.minutes===300?'5 小时':'每周';
    const fill=ht.fillRuler;
    ht.fillRuler=(page,btn)=>{
      const quota=btn.dataset.panel==='quotas';
      const items=quota?stats.windows.map((x,i)=>({label:label(x),value:x.left+'%',dot:i?'is-sage':'is-cobalt',sepBefore:i>0})):
        Number.isFinite(stats.tokens)?[{label:'Token',value:compact(stats.tokens),valFirst:true}]:[];
      return fill(page,btn,items,quota?'剩余额度':isChat()?'Codex 用量':'用量总览');
    };
    const islands=installIslands({w,d,mods,getBox:()=>box,on,getStats:()=>stats,getForecast:()=>null,
      requestRefresh:(force=true)=>!parked && !closed && refreshClay(force),requestQuota,label,num:n=>n.toLocaleString('en-US'),compact,
      time:t=>new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),
      reduce:()=>!moving(),rq:w.requestAnimationFrame,cancel:w.cancelAnimationFrame,playAudio:kind=>audio.play(kind)});
    const redraw=()=>{
      if(closed)return;
      for(const btn of d.querySelectorAll('.ag-br-home-bar [data-panel]'))ht.fillRuler(d,btn);
      islands.updateData();
    };
    let expiry;
    function trim(){
      clearTimeout(expiry);
      const now=Date.now();
      stats.windows=stats.windows.filter(x=>x.until>now && x.at<=now);
      const reset=Math.min(...stats.windows.map(x=>x.until));
      if(Number.isFinite(reset))expiry=setTimeout(trim,Math.min(2147483647,reset-now+1));
      if(!stats.windows.length && stats.quotaState==='ready')stats.quotaState='expired';
      if(stats.windows.length && stats.quotaSync)stats.quotaSync.at=Math.min(...stats.windows.map(x=>x.at));
      redraw();
    }
    function setQuota(values,source){
      const next=[];
      for(const [key,minutes] of [['hours',300],['week',10080]]){
        const v=values[key];
        if(!v)continue;
        next.push({minutes,at:v.at,until:v.until,
          reset:Number.isFinite(v.expires)?v.expires:null,left:Math.round(v.left*10)/10});
      }
      stats.windows=next;
      stats.quotaSync={source};
      stats.quotaState=next.length?'ready':'empty';
      trim();
    }
    function requestQuota(force=false){
      if(closed || parked || !config.homeActivity)return;
      const now=Date.now();
      if(stats.windows.some(x=>x.until<=now || x.at>now))trim();
      if(config.borealisCli!=='all' || (!force && stats.windows.some(x=>now-x.at<clayQuotaFreshMs)))return;
      readQuota(force);
    }
    ac.signal.addEventListener('abort',()=>clearTimeout(expiry));
    function syncTheme(init=false){
      const next=clayPresets[config.borealisPalette];
      if(!init && preset===next && polarity===mode() && skin===config.borealisSkin)return;
      preset=next;polarity=mode();skin=config.borealisSkin;
      attr('preset',preset);
      attr('polarity',polarity);
      api.syncStudio(polarity,preset,{isInit:init,orbSkin:skin||undefined});
    }
    api=mods.homeStage.createHomeStageController(d,{
      initialSkin:skin||undefined,initialOrbMode:lite?'static':'velvet3d',
      onPresetSelected(id){
        const key=Object.keys(clayPresets).find(k=>clayPresets[k]===id);
        if(!closed && key && id!==preset){patchConfig({borealisPalette:key});syncTheme();}
      },
      onSkinSelected(id){
        if(!closed && id!==skin){skin=id;patchConfig({borealisSkin:id});}
      }
    });
    syncTheme(true);
    api.syncVisibility();
    if(!home.querySelector('.ag-br-home-stage-layer'))throw Error('Missing home stage');
    // Reuse the upstream reveal but let a later click supersede a pending one.
    let forwarding=false,sequence=0;
    on(d,'click',e=>{
      const b=e.target.closest?.('button[data-preset]');
      if(!b || forwarding || manual || saving || !d.startViewTransition)return;
      const id=++sequence;
      transition?.skipTransition();
      if(b.dataset.preset===preset)return;
      e.stopImmediatePropagation();e.preventDefault();
      const r=b.getBoundingClientRect();
      h.style.setProperty('--vt-x',r.left+r.width/2+'px');
      h.style.setProperty('--vt-y',r.top+r.height/2+'px');
      h.style.setProperty('--vt-r',Math.ceil(Math.hypot(w.innerWidth,w.innerHeight))+'px');
      let applied=false;
      const swap=()=>{
        if(closed || sequence!==id || applied)return;
        forwarding=applied=true;
        try{b.click();}finally{forwarding=false;}
      };
      try{
        const vt=transition=d.startViewTransition(swap);
        vt.ready.catch(()=>{});
        vt.finished.catch(swap).finally(()=>{if(vt===transition)transition=null;});
      }catch{swap();}
    },true);
    let manual=false;
    const tools=d.createElement('div');
    tools.className='cp-clay-tools';
    function tool(name,label,lines,action){
      const b=d.createElement('button');
      b.type='button';
      b.dataset.action=name;
      b.title=label;
      b.setAttribute('aria-label',label);
      const ns='http://www.w3.org/2000/svg';
      const svg=d.createElementNS(ns,'svg'),path=d.createElementNS(ns,'path');
      svg.setAttribute('viewBox','0 0 24 24');
      path.setAttribute('d',lines);
      svg.append(path);b.append(svg);tools.append(b);
      on(b,'click',action);
      return b;
    }
    const pauseLabel=text('暂停动效','Pause motion'),playLabel=text('继续动效','Resume motion');
    const pauseLines='M8 5v14 M16 5v14';
    function syncBudget(){
      // Pausing the engine stops RAF callbacks, not just their CSS output.
      // Remember a user's separate pause when the temporary override ends.
      const next=saving || manual;
      play.disabled=reset.disabled=saving;
      for(const b of [play,reset])b.style.opacity=saving?'.42':'';
      h.toggleAttribute('data-clay-paused',next);
      play.title=saving?text('能效模式下已暂停','Paused by energy saver'):next?playLabel:pauseLabel;
      play.setAttribute('aria-label',play.title);
      play.querySelector('path').setAttribute('d',next?'M7 4l12 8-12 8z':pauseLines);
      wake();
      win.dispatchEvent(new Event('cp-clay-budget'));
    }
    function manualPause(next){
      manual=next;
      syncBudget();
    }
    const reset=tool('reset',text('摆件与球体归位','Reset sculptures and orb'),'M4 4v6h6 M4 10a8 8 0 1 1 1 7 M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',()=>{
      manualPause(false);
      d.querySelector('.ag-br-orb-reset-btn')?.click();
      api.playReturnBloom?.();
    });
    const play=tool('pause',pauseLabel,pauseLines,()=>manualPause(!manual));
    tool('exit',text('切回棱镜','Return to Prism'),'M12 2v9 M6 5a9 9 0 1 0 12 0',()=>patchConfig({themeFamily:'prism'}));
    tool('settings',text('Borealis 外观','Borealis appearance'),'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',()=>dock?.appearance());
    d.body.append(tools);
    on(w,'keydown',e=>{
      if(!e.isComposing && e.altKey && e.shiftKey && e.code==='KeyP' && !e.metaKey && !e.ctrlKey){
        e.preventDefault();
        if(!e.repeat)dock?.toggle();
      }
    });
    function pause(stop){
      if(closed || stop===paused)return;
      if(stop){
        resumeFrames=0;
        releaseGaze();
        d.querySelector('.cp-voice-halo')?.remove();
      }
      paused=stop;
      h.toggleAttribute('data-cb-still',stop);
      api.setSuspended(stop);
    }
    let lastWake=0;
    function wake(e){
      if(parked || closed || (e && saving && paused))return;
      if(e?.type==='pointermove' && !paused && performance.now()-lastWake<500)return;
      lastWake=performance.now();
      clearTimeout(idle);
      pause(saving || manual || doc.hidden || !doc.hasFocus());
      if(!paused)idle=setTimeout(()=>pause(true),18000);
    }
    for(const target of [win,w]){
      for(const event of ['focus','blur','keydown','pointerdown','pointermove'])on(target,event,wake);
    }
    on(doc,'visibilitychange',wake);
    onBox('input',()=>{syncDraft();wake();dummy.dispatchEvent(new w.Event('input',{bubbles:true}));});
    for(const type of ['focusin','focusout'])onBox(type,()=>dummy.dispatchEvent(new w.FocusEvent(type,{bubbles:true})));
    const isSend=b=>clayActionKind(b)==='send' && !b.matches(':disabled,[aria-disabled=true]');
    onBox('keydown',e=>{
      if(!paused && e.key==='Enter'&&!e.repeat&&!e.shiftKey&&!e.isComposing&&!e.altKey&&!e.ctrlKey&&!e.metaKey &&
        Array.from(box.querySelectorAll('button[type=submit],button[data-testid*="send"]')).some(isSend))w.__agBrTriggerHomeSend?.(dummy);
    },true);
    onBox('click',e=>{
      if(!paused && isSend(e.target.closest?.('button')))w.__agBrTriggerHomeSend?.(dummy);
    },true);
    // Only project geometry. The offscreen target has no click handler.
    const target=d.createElement('span');
    target.style.cssText='position:absolute;pointer-events:none;visibility:hidden';
    home.append(target);
    let lastBeat=0,watching=null;
    function releaseGaze(){
      if(watching)target.dispatchEvent(new w.PointerEvent('pointerout',{bubbles:true}));
      watching=null;
    }
    on(win,'cp-clay-action-change',releaseGaze);
    // The 3D engine draws its own smile and rings. Only the lightweight
    // static orb needs this one-shot visual response to a voice hover.
    function chime(){
      const drop=d.querySelector('.ag-br-orb-drop');
      if(!drop)return;
      drop.querySelector('.cp-voice-halo')?.remove();
      const halo=d.createElement('span');
      halo.className='cp-voice-halo';
      halo.setAttribute('aria-hidden','true');
      halo.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:3';
      drop.append(halo);
      for(let i=0;i<2;i++){
        const svg=d.createElementNS('http://www.w3.org/2000/svg','svg');
        svg.setAttribute('viewBox','0 0 100 100');
        svg.style.cssText='position:absolute;inset:0;width:100%;height:100%;overflow:visible;opacity:0;fill:white';
        const shape=d.createElementNS(svg.namespaceURI,'path');
        shape.setAttribute('fill-rule','evenodd');
        shape.setAttribute('d','M50 2a48 48 0 1 1 0 96a48 48 0 1 1 0-96 M50 2a46.45 47.6 0 1 0 0 95.2A46.45 47.6 0 1 0 50 2'+
          (i?' M17 19q.4 1.5 1.5 1.5Q17 21 17 22q-.4-1.4-1.5-1.5Q17 20 17 19':
          ' M9 15l.4 1 1 .4-1 .4-.4 1-.4-1-1-.4 1-.4Z M79 10l.3 .8.8 .3-.8 .3-.3 .8-.3-.8-.8-.3.8-.3Z'));
        svg.append(shape);halo.append(svg);
        const size=i?1.36:1.56;
        const anim=svg.animate([
          {transform:'scale(.92)',opacity:0},
          {transform:'scale(1.12)',opacity:1,offset:.11,easing:'cubic-bezier(.2,.7,.25,1)'},
          {transform:'scale('+size+')',opacity:.98,offset:.72},
          {transform:'scale('+(size+.04)+')',opacity:0}
        ],{duration:840,delay:i*105});
        if(i)anim.onfinish=()=>halo.remove();
      }
    }
    onBox('pointerover',e=>{
      const btn=e.target.closest?.('button');
      if(!btn || btn.contains(e.relatedTarget))return;
      const kind=clayActionKind(btn);
      if(kind==='voice' || kind==='send'){
        if(paused)wake();
        if(paused || watching===btn || btn.matches(':disabled,[aria-disabled=true]'))return;
        if(kind==='voice' && !btn.closest('[data-composer-trailing-controls]'))return;
        releaseGaze();
        watching=btn;
        target.dataset.testid=kind==='voice'?'voice-start-button':'send-button';
        const br=btn.getBoundingClientRect(),fr=frame.getBoundingClientRect(),s=fr.width/frame.clientWidth||1;
        Object.assign(target.style,{left:(br.left-fr.left)/s+'px',top:(br.top-fr.top)/s+'px',
          width:br.width/s+'px',height:br.height/s+'px'});
        target.dispatchEvent(new w.PointerEvent('pointerover',{bubbles:true,
          clientX:(br.left+br.width/2-fr.left)/s,clientY:(br.top+br.height/2-fr.top)/s}));
        if(kind==='voice' && lite)chime();
        return;
      }
      if(paused || btn.matches('[data-dictation-button],[data-dictation-recording-controls] button') || performance.now()-lastBeat<450)return;
      lastBeat=performance.now();
      api.triggerPianoKeyRipple?.(.55);
      api.triggerOrbAction?.('eye_sweep');
    });
    onBox('pointerout',e=>{
      if(watching?.contains(e.target) && !watching.contains(e.relatedTarget))releaseGaze();
    });
    onBox('pointerleave',()=>{releaseGaze();home.dispatchEvent(new w.PointerEvent('pointerleave'));});
    onBox('pointermove',e=>{
      if(paused)return;
      const r=frame.getBoundingClientRect(),scale=r.width/frame.clientWidth||1;
      home.dispatchEvent(new w.PointerEvent('pointermove',{bubbles:true,clientX:(e.clientX-r.left)/scale,
        clientY:(e.clientY-r.top)/scale,pointerId:e.pointerId,pointerType:e.pointerType}));
    });
    function observeSidebar(){
      const side=doc.querySelector('[data-app-shell-workspace-row] > aside:has([data-sidebar-navigation-root]),[data-sidebar-navigation-root]');
      if(!side)return;
      let prev=side.getBoundingClientRect().width>120;
      observer=new ResizeObserver(()=>{
        if(parked || closed)return;
        const expanded=side.getBoundingClientRect().width>120;
        if(expanded!==prev){
          prev=expanded;
          w.dispatchEvent(new w.CustomEvent('ag-borealis-sidebar-toggle',{detail:{expanded}}));
        }
      });
      observer.observe(side);
    }
    function bind(){
      ht.FOCUS_SUBTITLE=isChat()?text('写下你的问题，也可以添加图片或文件','Ask a question or attach an image or file'):focusHint;
      suggestions?.syncContext(home);
      binding=new AbortController();
      for(const {type,fn,capture} of handlers)box.addEventListener(type,fn,{capture,signal:binding.signal});
      syncDraft();
      if(box.contains(doc.activeElement))dummy.dispatchEvent(new w.FocusEvent('focusin',{bubbles:true}));
      observeSidebar();
      host.setAttribute('data-ceramic','');
      if(saving)syncBudget();
      else wake();
      fallback=setTimeout(()=>{
        if(closed || parked || paused || lite)return;
        if(!api.getDebugState().orb?.ready){
          try{api.setOrbMode('static',{persist:false});}catch{failure();}
        }
      },7000);
    }
    // appendChild would navigate the frame and discard all its WebGL state.
    // Only reuse a still-connected browsing context in this same document.
    function move(parent){
      if(!parent?.isConnected || !frame.isConnected || frame.contentDocument!==d ||
         !home.isConnected || typeof parent.moveBefore!=='function')return false;
      parent.moveBefore(frame,null);
      return frame.contentDocument===d && d.defaultView===w;
    }
    let lost=false;
    on(d,'webglcontextlost',()=>{lost=true;},true);
    function resetAccount(){
      islands.closePanel();
      stats.tokens=stats.daily=stats.usageSync=stats.quotaSync=null;
      stats.quotaState='idle';stats.windows=[];
      trim();
    }
    function park(){
      if(closed || parked || lost || !frame.isConnected)return false;
      const width=frame.offsetWidth,height=frame.offsetHeight;
      parked=true;
      ++sequence;
      transition?.skipTransition();
      transition=null;
      clearTimeout(idle);clearTimeout(fallback);clearTimeout(expiry);
      observer?.disconnect();observer=null;
      binding.abort();binding=null;
      composing=false;
      releaseGaze();
      dummy.dispatchEvent(new w.FocusEvent('focusout',{bubbles:true}));
      pause(true);
      box.removeAttribute('data-cb-open');
      box=host=null;
      h.removeAttribute('data-has-draft');
      resetAccount();
      // Preserve the viewport while suspended so a zero-sized canvas does
      // not trigger texture reallocation or invalidate the last painted frame.
      frame.inert=true;
      frame.setAttribute('aria-hidden','true');
      frame.className='cp-clay-parked';
      frame.style.cssText='position:fixed;inset:0 auto auto 0;visibility:hidden!important;pointer-events:none!important;border:0;width:'+width+'px;height:'+height+'px';
      return move(doc.body);
    }
    function restore(nextHost,nextBox){
      if(closed || !parked || lost || !move(nextHost))return false;
      host=nextHost;box=nextBox;
      frame.className='cp-clay-frame';
      frame.removeAttribute('style');
      frame.removeAttribute('aria-hidden');
      frame.inert=false;
      parked=false;
      bind();
      // The resumed shell may now serve the other desktop mode.
      redraw();
      if(!paused && !lowPower())resumeFrames=3;
      schedule();
      return true;
    }
    bind();
    return {destroy,park,restore,resetAccount,quota(values,source='window'){
      if(!closed && config.homeActivity)setQuota(values,source);
    },readState(state){
      if(closed || !config.homeActivity || config.borealisCli!=='all')return;
      stats.quotaState=state;
      if(stats.quotaSync)stats.quotaSync.stale=state!=='loading';
      trim();
    },update(data,at){
      if(config.borealisCli==='off')return;
      stats.tokens=data?.summary?.lifetimeTokens;
      stats.daily=data?.days?.map(([date,tokens])=>({date,tokens}));
      stats.usageSync=data?{at}:null;
      redraw();
    },layout(room,height,field,br){
      if(h.hasAttribute('data-no-activity')===config.homeActivity){
        h.toggleAttribute('data-no-activity',!config.homeActivity);
        if(!config.homeActivity)resetAccount();
      }
      if(stats.cli!==config.borealisCli){
        stats.cli=config.borealisCli;
        if(stats.cli==='off')stats.tokens=stats.daily=stats.usageSync=null;
        if(stats.cli!=='all'){
          if(stats.quotaSync?.source!=='window'){stats.windows=[];stats.quotaSync=null;}
          stats.quotaState=stats.windows.length?'ready':'idle';
        }
        trim();
      }
      syncTheme();
      if(saving!==lowPower()){
        saving=lowPower();
        if(saving)transition?.skipTransition();
        attr('motion',saving?'reduced':'full');
        api.setReducedMotion(saving);
        syncBudget();
      }
      if(lite!==config.borealisLiteOrb){
        lite=config.borealisLiteOrb;
        api.setOrbMode(lite?'static':'velvet3d',{persist:false});
      }
      if(audio.isEnabled()!==config.borealisSound)audio.setEnabled(config.borealisSound);
      if(h.dataset.agBrFps!==String(config.borealisFps))h.dataset.agBrFps=String(config.borealisFps);
      // The placement only translates vertically. Reuse its horizontal
      // geometry and finish measuring before invalidating the frame's styles.
      const r=frame.getBoundingClientRect(),width=frame.clientWidth,scale=r.width/width||1;
      h.style.setProperty('--gap',height-room+'px');
      dummy.style.left=(br.left-r.left)/scale+'px';
      dummy.style.width=br.width/scale+'px';
      dummy.style.height=field+'px';
      h.toggleAttribute('data-clay-compact',height-room-field<101 || width<660);
      dummy.style.bottom=height-room-field+'px';
      const hero=d.querySelector('.ag-br-home-hero');
      if(hero)hero.style.top=Math.min(height*.335,(room-28)*.57)+'px';
      const sub=d.querySelector('.ag-br-home-subtitle-wrap');
      if(sub)sub.style.visibility=room<300?'hidden':'visible';
    }};
  }catch(error){
    destroy();
    console.warn('Borealis preview',error.message);
    return null;
  }
}
