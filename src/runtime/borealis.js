/* Studio 725 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 723 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 722 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 721 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 720 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 718 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 717 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 715 · modified 2027-01-01 · GPL-3.0-only */
// Studio 714 · 2027-01-01 · GPL-3.0-only
// Borealis for the Codex new-chat surface. The lobed outline is adapted from
// RMvdesi/prism-borealis-console v0.2.5 src/borealis-home-orb-lite.js.
// Codex placement strategy inspired by TsunamiFisher/codex-borealis 0dd8c7d.
// Native editor, focus and event handlers stay in place. Never clone drafts.
function mountBorealis(rescan,refreshClay){
  let scene,assets,requested=false,failed=false,canvasPalette;
  // This window can receive its only quota update while the home iframe is absent.
  // Keep two validated counters in memory only, each with its own expiry.
  let nativeQuota={};
  // Requests belong to this window, not its disposable home iframe. A trip
  // into a thread and back can reuse both an in-flight read and its result.
  let pending=0, deadline, cliQuota, lastFailure;
  function cancelRead(){
    if(pending)clearTimeout(deadline);
    pending=0;
    if(!scene && win.__codexPrismQuota===received)delete win.__codexPrismQuota;
  }
  function forgetRead(){
    cancelRead();
    cliQuota=lastFailure=null;
  }
  function useNativeOnly(){
    if(!cliQuota && !lastFailure && !pending)return;
    forgetRead();
    replayQuota();
  }
  function forgetQuota(){
    if(nativeQuota.hours || nativeQuota.week)nativeQuota={};
    forgetRead();
  }
  lifetime.signal.addEventListener('abort',forgetQuota,{once:true});
  function mayRead(){
    return !disposed && config.enabled && isBorealis() && config.homeActivity &&
      config.borealisStage && config.borealisLive && config.borealisCli==='all';
  }
  function received(id,params,error='failed'){
    if(!pending || id!==pending)return;
    cancelRead();
    if(!mayRead())return;
    const values=studioQuota(params);
    if(values?.hours || values?.week){
      cliQuota=recordQuota(values);
      lastFailure=null;
      scene?.quota(cliQuota,'cli');
    }else{
      // Missing fields are not a zero balance. Keep a valid older reading
      // with its original timestamp and clearly mark the failed refresh.
      lastFailure={at:Date.now(),state:values?'empty':error};
      scene?.readState(lastFailure.state);
    }
  }
  function readQuota(force){
    if(!scene || doc.hidden || !mayRead() || pending)return;
    // A failed or empty result also suppresses quick reopen retries.
    const now=Date.now();
    if(!force && lastFailure && lastFailure.at<=now && now-lastFailure.at<clayQuotaFreshMs)return;
    const id=pending=++clayQuotaSequence;
    scene.readState('loading');
    deadline=setTimeout(()=>received(id,null,'timeout'),15500);
    try{
      if(!sendHost({type:'studioQuota',id,access:updateAccess}))received(id,null,'offline');
    }catch{received(id,null,'offline');}
  }
  function recordQuota(values,cache={}){
    const at=Date.now();
    for(const key of ['hours','week']){
      const v=values[key];
      if(v)cache[key]={...v,at,until:Math.min(at+900000,v.expires)};
    }
    return cache;
  }
  function replayQuota(){
    // Freshness (1 min) determines whether to query on open. Retention
    // (up to 15 min) determines what can be shown while waiting or offline.
    const now=Date.now();
    for(const cache of [nativeQuota,cliQuota]){
      if(!cache)continue;
      for(const key of Object.keys(cache)){
        const v=cache[key];
        if(now<v.at || now>=v.until)delete cache[key];
      }
    }
    // Never combine readings from potentially different accounts.
    if(cliQuota?.hours || cliQuota?.week)scene?.quota(cliQuota,'cli');
    else if(nativeQuota.hours || nativeQuota.week)scene?.quota(nativeQuota);
    if(pending)scene?.readState('loading');
    else if(lastFailure && lastFailure.at<=now && now-lastFailure.at<clayQuotaFreshMs)scene?.readState(lastFailure.state);
  }
  function receiveQuota(values){
    if(!values?.hours && !values?.week)return;
    forgetRead();
    recordQuota(values,nativeQuota);
    replayQuota();
  }
  // Read the local script, font and textures once in idle time. Do not
  // create WebGL contexts or request any usage data until home is visible.
  let preload=0;
  function requestArtwork(){
    if(assets || requested || failed)return;
    requested=true;
    try{requested=sendHost({type:'borealisStage',access:updateAccess});}
    catch{requested=false;}
  }
  function prepare(pane){
    if(preload || assets || requested || failed || !win.requestIdleCallback ||
       !canAnimate() || !doc.hasFocus() || pane.clientWidth<540 || pane.clientHeight<536)return;
    preload=win.requestIdleCallback(()=>{
      preload=0;
      if(canAnimate() && doc.hasFocus() && pane.isConnected && pane.clientWidth>=540 && pane.clientHeight>=536 &&
         pane.querySelector('[data-composer-placement="thread"]'))requestArtwork();
    });
  }
  // Generate immutable vertex data only, never an offscreen scene. Give
  // way to interaction after each small strip, consume once, then release.
  let meshIdle=0,meshStart=0,meshExpiry,meshWork,prepared;
  function cancelMeshWork(){
    clearTimeout(meshExpiry);
    if(meshIdle)win.cancelIdleCallback(meshIdle);
    meshIdle=0;
    meshWork=prepared=null;
  }
  function idleMeshes(deadline){
    meshIdle=0;
    if(stage)return;
    if(!canAnimate() || config.borealisLiteOrb || !doc.hasFocus() ||
       win.performance.now()-meshStart>1800)return cancelMeshWork();
    const until=performance.now()+Math.min(5,deadline.timeRemaining());
    try{
      meshWork??=assets.prepareMeshes();
      while(performance.now()<until){
        const step=meshWork.next();
        if(step.done){prepared=step.value;meshWork=null;return;}
      }
      meshIdle=win.requestIdleCallback(idleMeshes);
    }catch{cancelMeshWork();}
  }
  function takeMeshes(){
    const result=prepared,work=meshWork;
    cancelMeshWork();
    if(!work)return result;
    // Finish a partially sampled surface instead of restarting on entry.
    let step;
    do {step=work.next();}while(!step.done);
    return step.value;
  }
  lifetime.signal.addEventListener('abort',()=>{
    if(preload)win.cancelIdleCallback(preload);
    cancelMeshWork();
  },{once:true});
  win.__codexPrismBorealis=(load,css,textures,prepareMeshes)=>{
    if(disposed || !requested || assets)return;
    assets={load,css,textures,prepareMeshes,takeMeshes};
    if(stage)rescan();
    else if(prepareMeshes && win.requestIdleCallback && canAnimate() && !config.borealisLiteOrb && doc.hasFocus()){
      meshStart=performance.now();
      // Bound the lifetime even when an idle thread never opens a home.
      meshExpiry=setTimeout(cancelMeshWork,60000);
      meshIdle=win.requestIdleCallback(idleMeshes);
    }
  };
  // Lift only the paths to actual controls past transformed layout wrappers.
  // Empty container space must pass pointer events through to the stage.
  const lifted=new Map();
  function lift(next){
    for(const n of lifted.keys())if(!next.has(n)){
      n.removeAttribute('data-cp-clay-layer');
      lifted.delete(n);
    }
    for(const [n,kind] of next)if(lifted.get(n)!==kind){
      n.setAttribute('data-cp-clay-layer',kind);
      lifted.set(n,kind);
    }
  }
  function keepNative(pane,box){
    const next=new Map();
    function path(node){
      for(let n=node.parentElement;n && n!==pane && !next.has(n);n=n.parentElement)next.set(n,'path');
    }
    path(box);
    for(const n of pane.querySelectorAll('button,a[href],[role=button],input,select,textarea,[contenteditable=true]')){
      if(box.contains(n) || stage.contains(n) || n.contains(box) || inactiveSurface(n) || !n.offsetWidth || !n.offsetHeight)continue;
      const control=n.closest('[role=dialog],[role=menu],[data-radix-popper-content-wrapper],header,nav') || n;
      if(!pane.contains(control) || control.contains(box))continue;
      path(control);
      next.set(control,'control');
    }
    lift(next);
  }
  // One suspended scene per window, bounded even if the user stays in a
  // thread. No secondary renderer, editor clone or background warmup.
  let parked,evictTimer;
  function canAnimate(){
    return !disposed && !doc.hidden && moving() && !lightweight() && !config.reduceCodexMotion &&
      isBorealis() && config.borealisStage && config.borealisLive && !failed &&
      location.pathname==='/index.html';
  }
  function canReuse(){
    return canAnimate() && lang===text('zh','en');
  }
  function evict(){
    clearTimeout(evictTimer);
    parked?.destroy();
    parked=null;
  }
  listen(doc,'visibilitychange',()=>{if(doc.hidden){evict();cancelMeshWork();}});
  lifetime.signal.addEventListener('abort',evict,{once:true});
  function resumeScene(nextHost,nextBox){
    if(!parked)return null;
    if(canReuse()){
      try{
        if(parked.restore(nextHost,nextBox)){
          clearTimeout(evictTimer);
          const active=parked;
          parked=null;
          return active;
        }
      }catch{} // A disconnected or navigated frame requires a fresh scene.
    }
    evict();
    return null;
  }
  function stopScene(reuse=false){
    lift(new Map());
    evict();
    if(scene && reuse && canReuse()){
      try{
        if(scene.park()){
          parked=scene;
          evictTimer=setTimeout(evict,30000);
        }
      }catch{} // Fall through to ordinary cleanup on older host builds.
    }
    if(!parked)scene?.destroy();
    scene=null;
    if(!pending && win.__codexPrismQuota===received)delete win.__codexPrismQuota;
    if(canvasPalette){
      de.style.removeProperty('--codex-prism-clay-home');
      canvasPalette=null;
    }
  }
  function fallback(){
    failed=true;
    stopScene();
    rescan();
  }
  let placement, greeting, hoverAt=0;
  const sizes=new ResizeObserver(rescan);
  let stage, owner, clock, digits, weekday, face, timer, minute, click, analog=false, shape=0, variant, lang;
  const shapes=[];
  function outline(i){
    if(shapes[i])return shapes[i];
    const sides=[7,4,8,12][i];
    const points=Array.from({length:96},(_,j)=>{
      const a=j*Math.PI/48;
      const r=i===1 ? 46-8*Math.cos(4*a)-3*Math.cos(8*a) :
        46+3*Math.cos(sides*a)+.8*Math.cos(2*a);
      return (50+r*Math.cos(a)).toFixed(2)+'% '+(50+r*Math.sin(a)).toFixed(2)+'%';
    });
    return shapes[i]='polygon('+points.join(',')+')';
  }
  function time(){
    clearTimeout(timer);
    minute=null;
    if(!stage || doc.hidden)return;
    const now=new Date(), h=now.getHours(), m=now.getMinutes();
    minute=Math.floor(now.getTime()/60000);
    digits.textContent=[h,m].map(v=>String(v).padStart(2,'0')).join(':');
    greeting.textContent=h<6?text('夜深了','Good evening'):h<12?text('早上好','Good morning'):
      h<18?text('午后好','Good afternoon'):text('晚上好','Good evening');
    weekday.textContent=now.toLocaleDateString(text('zh-CN','en-US'),{weekday:'short'});
    face.style.setProperty('--hour',(h%12*30+m/2)+'deg');
    face.style.setProperty('--minute',m*6+'deg');
    clock.setAttribute('aria-label',digits.textContent+' '+weekday.textContent+' · '+clock.title);
    timer=setTimeout(time,60020-Date.now()%60000);
  }
  function dial(){
    clearTimeout(click);
    analog=!analog;
    clock.toggleAttribute('data-hands',analog);
  }
  function buildFallback(){
    digits=el('strong');weekday=el('span');face=el('i');
    const label=text('单击换形，双击或按空格切换表盘','Click to reshape, double-click or press Space to switch dial');
    clock=button('cp-clay-clock',label,e=>{
      if(e.detail>1)return;
      const change=()=>clock.style.setProperty('--shape',outline(shape=(shape+1)%4));
      if(!e.detail)return change();
      clearTimeout(click);
      click=setTimeout(change,260);
    },digits,weekday,face);
    clock.title=label;
    clock.ondblclick=dial;
    clock.onkeydown=e=>{
      if(e.code==='Space'){e.preventDefault();if(!e.repeat)dial();}
    };
    clock.style.setProperty('--shape',outline(shape));
    clock.toggleAttribute('data-hands',analog);
    greeting=el('span','cp-clay-greeting');
    const art=catalogs.ceramicArt[variant];
    const prop=name=>{
      const image=el('img');
      image.alt='';image.draggable=false;image.src=art[name];
      return el('div','cp-clay-'+name+' cp-clay-prop',image);
    };
    const headline=el('span','cp-clay-title','Make it real');
    headline.style.maskImage='url("'+catalogs.ceramicArt.title+'")';
    const hero=el('div','cp-clay-hero',el('i','cp-clay-podium'),headline,prop('orb'),prop('star'),prop('rings'));
    hero.setAttribute('aria-hidden','true');
    stage.append(clock,greeting,hero,el('i','cp-clay-arch'),prop('braces'),prop('command'));
  }
  function clear(reuse=false){
    if(!canAnimate() || config.borealisLiteOrb || !reuse)cancelMeshWork();
    if(!stage){
      if(parked && (!reuse || !canReuse()))evict();
      return;
    }
    stopScene(reuse);
    clearTimeout(timer);clearTimeout(click);
    sizes.disconnect();
    owner.removeAttribute('data-cp-clay-host');
    placement.removeAttribute('data-cp-clay-input');
    placement.style.removeProperty('--clay-shift');
    stage.remove();
    owner=placement=greeting=stage=clock=digits=weekday=face=minute=null;
  }
  function sync(pane,box){
    const id=de.dataset.codexPrismBorealis, language=text('zh','en');
    if(!id || !config.borealisStage || !pane || !box || doc.hidden ||
       box.closest('[data-floating-chat-surface],[data-question-open]'))return clear();
    if(stage && (stage.parentElement!==pane || placement!==box || (variant!==id && !scene) || lang!==language))clear(true);
    if(parked && !canReuse())evict();
    const rect=pane.getBoundingClientRect(), zoom=pane.currentCSSZoom || 1;
    const width=rect.width/zoom, height=(Math.min(rect.bottom,innerHeight)-rect.top)/zoom;
    if(width<318 || height<288)return clear();
    const entering=!stage;
    if(entering){
      variant=id;lang=language;
      shape=['terracotta','lilac','mint','midnight'].indexOf(id);
      stage=el('div','cp-borealis-stage');
      owner=pane;placement=box;
      owner.setAttribute('data-cp-clay-host',getComputedStyle(owner).position==='static'?'static':'');
      placement.setAttribute('data-cp-clay-input','');
      owner.append(stage);
      sizes.observe(owner);sizes.observe(placement);
    }
    // Cap the shift to the nearest clipping ancestor. Measure the unshifted
    // origin each time so resizing, attachments and multi-line drafts do not
    // progressively move the editor or reset selection.
    const field=placement.getBoundingClientRect();
    const scale=placement.currentCSSZoom || 1;
    let bottom=Math.min(rect.bottom,innerHeight);
    for(let n=placement.parentElement;n && n!==pane;n=n.parentElement){
      if(getComputedStyle(n).overflowY!=='visible' && n.getClientRects().length)bottom=Math.min(bottom,n.getBoundingClientRect().bottom);
    }
    const renderedY=parseFloat(getComputedStyle(placement).translate.split(' ')[1]) || 0;
    const base=field.bottom-renderedY*scale;
    // Energy saver suspends this scene in place so it can still serve the
    // usage panels. Keep native reduced motion and the simple layout intact.
    const animate=['smooth','ultra'].includes(preferredMotion()) && !config.performanceMode && !config.reduceCodexMotion;
    const fieldHeight=field.height/zoom;
    const interactive=animate && config.borealisLive && width>=540 && height>=536 &&
      height-fieldHeight>=380 && (bottom-rect.top)/zoom-fieldHeight>262 && !failed;
    if(interactive)requestArtwork();
    else cancelMeshWork();
    // Commit the native composer at its final position before doing the
    // first synchronous scene setup. A parked renderer can resume immediately.
    const firstPaint=entering && interactive && assets && !parked;
    if(interactive && assets && !scene && !firstPaint){
      scene=resumeScene(stage,box) || openClayScene(stage,box,assets,fallback,refreshClay,readQuota);
      if(!scene)failed=true;
      else {
        win.__codexPrismQuota=received;
        replayQuota();
      }
    }
    if(!interactive && parked)evict();
    if(!interactive && scene){
      stopScene();
      if(variant!==id){clear();return sync(pane,box);}
    }
    if(scene)keepNative(pane,box);
    // Reserve the rail before the lazy artwork arrives. Loading it should
    // not yank the input upwards under a click or an active composition.
    const foot=interactive && !failed?(height>=620 && width>=660?110:76):Math.max(18,Math.min(height*.073,64));
    const target=rect.top+(height-foot)*zoom;
    const shift=Math.round((Math.min(target,bottom-8*zoom)-base)/scale);
    placement.style.setProperty('--clay-shift',shift+'px');
    const room=(base+shift*scale-field.height-rect.top)/zoom;
    if(firstPaint){rescan();return;}
    if(scene){
      clearTimeout(timer);minute=null;
      scene.layout(room,height,fieldHeight,field);
      // The live scene has its own home swatches. Match the window inset to
      // its actual backdrop only on palette changes, never on animation ticks.
      const key=palette();
      if(canvasPalette!==key || !de.style.getPropertyValue('--codex-prism-clay-home')){
        const frame=stage.querySelector('.cp-clay-frame')?.contentWindow;
        const base=frame?.__agPrismBorealisModules?.homeHelpers?.resolveStudio?.(clayPresets[id],mode())?.baseBg;
        if(base){
          styleVar('clay-home',base);
          canvasPalette=key;
        }
      }
      return;
    }
    // The live frame owns its own title, clock and props. Only decode the
    // static art if we actually need to display it.
    if(!clock)buildFallback();
    const d=Math.round(Math.min(74,Math.max(46,width*.073),Math.max(40,room*.21)));
    const pad=Math.round(Math.min(30,Math.max(12,width*.027)));
    // Only the clock takes pointer input. Yield even that corner to native actions.
    const blocked=room<180 || Array.from(pane.querySelectorAll('button,a[href],[role="button"],input,select')).some(node=>{
      if(node===clock || box.contains(node))return false;
      const r=node.getBoundingClientRect();
      return r.width && r.top<rect.top+(pad+d)*zoom && r.bottom>rect.top+pad*zoom &&
        r.left<rect.left+(pad+d+132)*zoom && r.right>rect.left+pad*zoom;
    });
    stage.toggleAttribute('data-no-clock',blocked);
    stage.toggleAttribute('data-tight',room<265 || width<520);
    stage.toggleAttribute('data-minimal',room<110);
    stage.toggleAttribute('data-edges',Math.min(field.left-rect.left,rect.right-field.right)/zoom>
      Math.min(width*.142,148));
    const span=Math.round(Math.min(width,room*1.95,1250));
    stage.style.setProperty('--span',Math.max(0,span)+'px');
    stage.style.setProperty('--center',Math.round(room*.52+(blocked?0:Math.min(20,d*.32)))+'px');
    stage.style.setProperty('--d',d+'px');
    stage.style.setProperty('--pad',pad+'px');
    if(minute!==Math.floor(Date.now()/60000))time();
    setAttr(stage,'data-live',moving() && !lightweight() && !config.reduceCodexMotion?'1':null);
  }
  // Reuse the host's passive pointer listener. Decorations never receive
  // clicks, even when an app popover overlaps the stage.
  function hover(ev){
    if(scene || !stage?.hasAttribute('data-live') || ev.buttons || ev.timeStamp-hoverAt<42)return;
    hoverAt=ev.timeStamp;
    const within=owner.contains(ev.target) && !placement.contains(ev.target);
    for(const n of stage.querySelectorAll('.cp-clay-prop')){
      const r=within && n.getBoundingClientRect();
      n.toggleAttribute('data-near',!!r && r.width>0 && ev.clientX>=r.left && ev.clientX<=r.right &&
        ev.clientY>=r.top && ev.clientY<=r.bottom);
    }
  }
  function resetAccount(){
    forgetQuota();
    evict();
    scene?.resetAccount();
  }
  return {sync,clear,prepare,hover,receiveQuota,forgetQuota,resetAccount,useNativeOnly,update:(data,at)=>scene?.update(data,at),removed:nodes=>!!stage && [...nodes].includes(stage)};
}
