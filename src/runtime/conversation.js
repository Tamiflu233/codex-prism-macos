/* Studio 732 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 730 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 729 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 727 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 725 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 724 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 723 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 722 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 721 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 720 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 716 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 714 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 712 · Modified 2027-01-01 · GPL-3.0-only */
/* Studio 711 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 710 · 2027-01-01 · GPL-3.0-only */
/* Studio 709 · 2026-12-31 · GPL-3.0-only */
/* Studio 707 · modified 2026-12-31 · GPL-3.0-only */
/* Mac Studio 704 · Modified 2026-12-22 · GPL-3.0-only */
/* Codex Prism · GPL-3.0-only · modified for macOS 2026-12-21
 * Share task state and idle scheduling with the optional Studio ink and aurora.
 * Bind the upstream horizon, ripple field and pointer optics to visible Codex
 * surfaces. Never replace transcript nodes or animate historical turns. */
// Optical curves from RMvdesi/obsidian-prism conv-aura.js @ 19c1e03,
// GPL-3.0-only. Studio 712 adapts the vivid dark and day curves to local
// task state. Use the same horizon shader on the home and thread panes.
function conversationAura(now,dark,running,finishAt){
  const wave=.65*Math.sin(now*.00084)+.35*Math.sin(now*.00051+1.3);
  const strength=(dark ? .7 : .52)*(1+(dark ? .048 : .056)*wave);
  const reach=(dark ? .265 : .16)+.008*wave;
  const prism=dark ? .92 : .26;
  if(running || (finishAt && now-finishAt<1400)){
    // Ease back to idle from the actual working curve. A short turn can
    // already be complete by the time input priority releases the canvas.
    const k=running?1:Math.pow(1-Math.max(0,now-finishAt)/1400,2.1);
    const work=(dark ? .82 : .64)+(dark ? .035 : .045)*Math.sin(now*.0021);
    return {strength:strength+(work-strength)*k,reach:(reach+((dark ? .298 : .22)-reach)*k)/.32,
      prism:prism+((dark ? .98 : .7)-prism)*k,surge:.025*(1+Math.sin(now*.0016))*k,speed:.72+.73*k};
  }
  return {strength,reach:reach/.32,prism,surge:0,speed:.72};
}
function mountConversation() {
  let pane, composer, rim, layer, sky, glyphs, waves, gridKey;
  let streaming = false, home = false;
  let rescanId = 0, frameId = 0, last = 0, wakeUntil = 0, finishAt = 0;
  let pointer = null, lastPointer = 0, skyKey = '', pendingSkySize;
  let driftTimer=0, driftFrame=0, lastGlyph=0, scrollingList=false;
  let holdUntil = 0, idleTimer = 0, scrolled = false, inChat = false, pickerOpen = false;
  const settle=createScrollSettle(()=>{endScroll();resume();});
  let pendingScan = false, rimDirty = true, needsPaint = false, sleeping = false;
  let away = false, typing = false, composing = false, typeTimer = 0;
  const paused = () => scrolled || pickerOpen || !!idleTimer || away || typing;
  function focusBudget() {
    // Local control ornaments stop even if the general blur saver is off.
    // Reuse the existing visibility/focus listeners, including initial setup.
    const inactive = config.enabled && (doc.hidden || !doc.hasFocus());
    setAttr(de,'data-codex-prism-fx-paused',inactive?'1':null);
    const next = config.blurSaver && inactive;
    if (next === away) return;
    away = next;
    setAttr(de,'data-codex-prism-win-blur',away?'1':null);
    if (away) {
      cancelAnimationFrame(frameId); frameId=wakeUntil=0;
      rim?.cancelPendingRaf();
    } else if (!sleeping) resume();
    syncDrift();
  }
  const host = doc.getElementById('root');
  let resting=false;
  const activity=mountStudioHome(scheduleScan);
  let clayMotion,clayThread;
  const studioInk=mountStudioInk(paused,()=>resting && !streaming);
  const readingClock=mountReadingClock(reading=>{
    paper.reading(reading);
    resting=reading && config.onDemand;
    studioInk.budget();
    mascot.rest(resting);
    if (resting && !streaming) {
      rim?.cancelPendingRaf();
      if (last) {cancelAnimationFrame(frameId); frameId=wakeUntil=0;}
    }
  },()=>scrolled);
  const pacer=createFramePacer();
  const glass = mountLiquidGlass(pacer,()=>typing || scrolled);
  const feedback=mountTaskFeedback();
  const historyWindow=mountHistoryWindow(()=>{
    if(!rim || sleeping || disposed)return;
    rimDirty=true;
    if(!paused())syncRim();
  });
  const controls = mountComposerControls(open => { pickerOpen = open; hold(180); });
  const tasks = mountTaskSignals(scheduleScan);
  const liveBlock = '[data-live-response-surface] :is(p,li,pre,h1,h2,h3), [data-response-update-host]';
  const nativeEditor='.ProseMirror,[contenteditable="true"],textarea';
  const watchFor = composerSel + ', ' + titlebarSel + ', [data-user-message-bubble], [data-app-shell-main-surface], [data-live-response-surface], ' + taskMarkers + ',' + taskKeyNode;
  const watchWithDetails = watchFor + ',' + taskDetails;
  const removedWithDetails = taskMarkers + ',' + taskDetails;
  const active = new Set();
  const resize = new ResizeObserver(entries=>{
    if (composer && entries.some(entry=>entry.target===composer)) glass.resize();
    scheduleScan();
  });
  const observed = new Set();
  function animate(el, frames, opts) {
    if (!moving() || config.reduceCodexMotion || paused() || !el?.animate) return;
    const anim = el.animate(frames, opts);
    active.add(anim);
    anim.onfinish = anim.oncancel = () => active.delete(anim);
  }
  function releaseRim() {
    rim?.teardown();
    rim = null;
    if (composer) {
      composer.removeAttribute('data-codex-prism-prism-box');
      for (const key of ['--ag-px','--ag-py']) composer.style.removeProperty(key);
    }
  }
  function syncRim() {
    if (!composer || isBorealis() || !moving() || lightweight() || !config.intensity) {rimDirty=false;return releaseRim();}
    if (rim && !rimDirty) return;
    if (paused()) {rimDirty=true;return;}
    rimDirty=false;
    if (!rim) {
      setAttr(composer, 'data-codex-prism-prism-box', 1);
      rim = rimCore.createPrismRimCanvasController({
        isDestroyed: () => disposed, isDarkTheme: () => mode() === 'dark',
        motionReduced: () => !moving(), isSuspended:paused, getMinFrameGapMs:pacer.gap, getBubbles:historyWindow.bubbles,
        getActiveBox:()=>historyWindow.last()?composer:null,
        getAmbientIntensity: () => config.intensity / 100, getAccentTone: spectrum, getStudioStops:()=>studioGlow,
        canMountRealCanvas: el => el === composer || el.hasAttribute('data-user-message-bubble'),
        setAttrIfChanged: setAttr, runGuardedMut: fn => fn(), onComposerRimUpdate: mascot.light,
      });
    }
    rim.rescanNow();
  }
  // The home field keeps a slow clock of its own. Typing and sidebar
  // traversal may cancel the full scene without cancelling the next glyph.
  function canDrift(){
    return home && glyphs && glyphs.mode!=='none' && !disposed && !sleeping && !doc.hidden &&
      !away && !scrollingList && !lightweight() && moving();
  }
  // A single low-frequency wakeup for the independent glyph and light
  // budgets. Canvas2D uses the CSS fallback instead of CPU pixel loops.
  const contrast=win.matchMedia('(forced-colors:active), (prefers-contrast:more), (prefers-contrast:less)');
  listen(contrast,'change',refresh);
  function canFlow(){
    return sky?.mode==='webgl2' && layer?.dataset.cpFlow==='live' && !paused() &&
      !disposed && !sleeping && !doc.hidden && doc.hasFocus() && !contrast.matches;
  }
  function stopDrift(){
    clearTimeout(driftTimer);
    cancelAnimationFrame(driftFrame);
    driftTimer=driftFrame=0;
  }
  function syncDrift(){
    const flow=canFlow();
    if(!canDrift() && !flow)return stopDrift();
    if(driftTimer || driftFrame)return;
    const glyphGap=glyphs?.mode==='2d'?200:resting?160:100;
    const delay=flow ? (resting && !streaming ? 110 : motion()==='ultra' ? 40 : 56) : glyphGap;
    driftTimer=setTimeout(()=>{
      driftTimer=0;
      if(!canDrift() && !canFlow())return;
      if(frameId)return syncDrift();
      driftFrame=requestAnimationFrame(now=>{
        driftFrame=0;
        // Do not restart a full horizon pass between rapid sidebar
        // sweeps. The smaller character field keeps its own cadence.
        if(!frameId && canFlow() && now-last>=delay-1 && (!overNav || now-navAt>1000))
          paintSky(now,false);
        if(!frameId && canDrift() && now-lastGlyph>=glyphGap-1 && glyphs.needsDraw(now,false))paintGlyphs(now,false);
        syncDrift();
      });
    },delay);
  }
  // A quick trip through a thread should not compile another glyph shader.
  // Retain at most one detached canvas. No drawing or pointer state survives.
  let spare,spareTimer;
  function dropField(){
    clearTimeout(spareTimer);
    spare?.renderer.dispose();
    spare=null;
  }
  function suspendField(){
    const canvas=layer?.querySelector('.cp-runes');
    if(!canvas || !glyphs || !gridKey || glyphs.isContextLost())return;
    dropField();
    canvas.remove();
    glyphs.resetInteraction();
    spare={canvas,renderer:glyphs,key:gridKey};
    spareTimer=setTimeout(dropField,12000);
    glyphs=gridKey=waves=pointer=null;
    lastPointer=lastGlyph=0;
  }
  let fieldFrame=0;
  function cancelFieldStart(){
    if(fieldFrame)cancelAnimationFrame(fieldFrame);
    fieldFrame=0;
  }
  function releaseSky() {
    cancelFieldStart();
    stopDrift();lastGlyph=0;
    cancelAnimationFrame(frameId);
    frameId = 0;
    sky?.dispose();
    glyphs?.dispose();
    layer?.remove();
    sky = glyphs = waves = layer = gridKey = pointer = null;
    pendingSkySize=null;
    skyKey=''; needsPaint=false; wakeUntil=last=0;
  }
  // Keep the scene and the theme light independent. Both pause on input.
  function flowBudget(hold=paused()){
    setAttr(de,'data-codex-prism-scene-paused',hold && config.enabled?'1':null);
    if(!layer)return;
    const enabled=de.hasAttribute('data-codex-prism-classic-flow') && !contrast.matches &&
      (studioLook() || ['warm','obsidian','crystal','alabaster'].includes(palette())) &&
      (!studioDotComposer(composer) || config.dotBackground);
    setAttr(layer,'data-cp-flow',enabled?(hold?'paused':'live'):null);
    syncDrift();
  }
  function syncSky(startField=false) {
    const keepField=config.ripple==='home' && config.enabled && !lightweight() && !isBorealis() &&
      config.intensity>0 && !doc.hidden && !studioDotComposer(composer);
    if(spare && !keepField)dropField();
    const wantsField = !lightweight() && (config.ripple === 'all' || (home && config.ripple === 'home'));
    if (lightweight() && (sky || glyphs)) releaseSky();
    if (!pane || !config.enabled || isBorealis() || config.intensity === 0 || (!config.ambientGlow && !wantsField)) return releaseSky();
    if(layer && layer.parentElement!==pane){
      pane.prepend(layer);
      skyKey='';
    }
    if (!layer) {
      layer = doc.createElement('div');
      layer.className = 'cp-atmosphere';
      layer.setAttribute('aria-hidden','true');
      pane.prepend(layer);
    }
    setAttr(layer,'data-home',+home);
    flowBudget();
    if (lightweight()) return cancelFieldStart();
    // Give the editor and calendar a paint before building a cold glyph atlas.
    // A cached canvas can rejoin immediately. Recheck the route after yielding
    // because the host can reuse the same form for a conversation or Dot.
    const defer=wantsField && home && !startField && !glyphs && !spare && moving() &&
      !doc.hidden && !config.reduceCodexMotion && !!doc.getElementById('codex-prism-activity');
    if(!defer)cancelFieldStart();
    else if(!fieldFrame){
      fieldFrame=requestAnimationFrame(()=>{
        fieldFrame=requestAnimationFrame(()=>{
          fieldFrame=0;
          if(!disposed && !sleeping && !doc.hidden && home && pane?.isConnected &&
              composer?.isConnected && !inactiveSurface(composer) && !studioThreadComposer(composer) &&
              !studioDotComposer(composer))syncSky(true);
        });
      });
    }
    const field=wantsField && !defer;
    const w = pane.clientWidth, h = pane.clientHeight;
    const drift=layer.hasAttribute('data-cp-flow');
    const key=[w,h,devicePixelRatio,home,field,config.ambientGlow,drift].join('/');
    if (!w || !h || skyKey===key) return;
    skyKey=key;
    if (config.ambientGlow && !sky) {
      const cv = doc.createElement('canvas');
      cv.className = 'cp-horizon';
      layer.prepend(cv);
      sky = rippleCore.mountBrandHorizonGlow(cv, { width:0, height:0, conv:!home });
    } else if (!config.ambientGlow && sky) {
      sky.dispose(); sky = null;
      layer.querySelector('.cp-horizon')?.remove();
    }
    // The upstream shader has its own perspective dots. Fall back to
    // composited textures only when WebGL isn't available.
    const native=drift && sky?.mode==='webgl2';
    setAttr(layer,'data-cp-native-aura',native?'1':null);
    const dots=layer.querySelector('.cp-halftone');
    if(drift && !native && !dots)layer.append(el('div','cp-halftone'));
    if(!drift || native)dots?.remove();
    const height=Math.min(h,home?540:340);
    // Writing canvas.width/height erases the last frame synchronously.
    // Coalesce changes and resize only when we can paint the replacement.
    pendingSkySize=sky ? [w,height,Math.min(home?1:.92,devicePixelRatio,Math.sqrt(460800/(w*height)))] : null;
    sky?.invalidate();
    // Obsidian's atlas derives DPR from buffer width / logical grid width.
    // Clip the partial last cells in the parent instead of stretching text.
    const {cellWidth,cellHeight}=rippleCore.RIPPLE;
    const density=Math.min(2,devicePixelRatio,Math.sqrt(5000000/((w+cellWidth)*(h+cellHeight))));
    const gridSize=[w,h,density].join('/');
    if (field && gridKey !== gridSize) {
      const cols = Math.ceil(w / cellWidth), rows = Math.ceil(h / cellHeight);
      let cv=layer.querySelector('.cp-runes');
      if(spare && !glyphs && spare.key===gridSize && !spare.renderer.isContextLost()){
        clearTimeout(spareTimer);
        cv=spare.canvas;
        glyphs=spare.renderer;
        spare=null;
      }else if(spare)dropField();
      cv??=doc.createElement('canvas');
      cv.className = 'cp-runes';
      if (!cv.isConnected) layer.append(cv);
      const width=cols*cellWidth,height=rows*cellHeight;
      cv.style.width=width+'px';cv.style.height=height+'px';
      const px=Math.round(width*density),py=Math.round(height*density);
      if(cv.width!==px)cv.width=px;
      if(cv.height!==py)cv.height=py;
      waves = rippleCore.createWaveField(cols,rows);
      if (glyphs) glyphs.resize(cols,rows,waves,density);
      else glyphs = rippleCore.createGlyphField(cv,cols,rows,waves,{});
      gridKey = gridSize;
    } else if (!field && glyphs) {
      glyphs.dispose();
      lastGlyph=0;
      glyphs = gridKey = waves = pointer = null;
      layer.querySelector('.cp-runes')?.remove();
    }
    glyphs?.invalidate();
    syncDrift();
    wake();
  }

  // Input must not start a WebGL burst. Only defer decorative work. Native
  // events, IME composition, scroll position and the caret stay synchronous.
  function suspendPaint() {
    flowBudget(true);
    if (frameId && (!last || pendingSkySize)) needsPaint=true;
    cancelAnimationFrame(frameId); frameId=0; wakeUntil=0;
    rim?.cancelPendingRaf();
    glass.suspend();
  }
  function hold(ms) {
    holdUntil=Math.max(holdUntil,performance.now()+ms);
    if (idleTimer) return;
    suspendPaint();
    idleTimer=setTimeout(resume,ms);
    studioInk.budget();
  }
  function endScroll(){
    if(!scrolled)return;
    settle.cancel();
    if(inChat)controls.turnChanged();
    scrolled=false;
    scrollingList=false;
    flowBudget();
    syncDrift();
    if(inChat){
      inChat=false;
      composer?.removeAttribute('data-cp-scrolling');
      rim?.invalidateGeometry();
    }
    controls.scrollHold(false);
    mascot.scrollHold(false);
    paper.scrolling(false);
    if(!disposed && !sleeping && !typing)glass.flush();
  }
  function resume() {
    clearTimeout(idleTimer); idleTimer=0;
    if(disposed) return;
    const remaining=holdUntil-performance.now();
    if(remaining>1){idleTimer=setTimeout(resume,remaining);return;}
    studioInk.budget();
    flowBudget();
    if(paused()) return;
    if(pendingScan) scheduleScan();
    else if(rimDirty) syncRim();
    if(needsPaint) wake();
  }
  function beginScroll(chat,hover=false){
    if(!hover && !scrollingList){
      scrollingList=true;
      stopDrift();
    }
    if(!scrolled) {
      scrolled=true;
      studioInk.budget();
      suspendPaint();
      controls.scrollHold(true);
      mascot.scrollHold(config.adaptiveFps);
      paper.scrolling(true);
    }
    if(chat && !inChat){
      inChat=true;
      composer.setAttribute('data-cp-scrolling','');
    }
    settle.extend();
  }
  function scroll(ev) {
    if(!config.enabled || disposed || sleeping || doc.hidden || (lightweight() && !config.freezeOnScroll))return;
    const node=ev.target;
    if(!node?.nodeType || node.closest?.('#codex-prism-activity'))return;
    if(ev.type==='wheel' && (ev.ctrlKey || (!ev.deltaX && !ev.deltaY) ||
        node.closest?.(menuSurface+',[role="dialog"]')))return;
    if(node.closest?.(sidebarSurface))return beginScroll(false);
    if(!composer || !pane || composer.contains(node) ||
       (node!==doc && !pane.contains(node) && !node.contains?.(pane)))return;
    beginScroll(true);
  }
  function wake(duration = 0) {
    if (!layer || doc.hidden || disposed || lightweight()) return;
    if (paused() && !(away && !last)) {needsPaint=true;return;}
    needsPaint=false;
    if (moving() && doc.hasFocus() && (!resting || streaming)) wakeUntil = Math.max(wakeUntil, performance.now() + duration);
    if (!frameId) frameId = requestAnimationFrame(draw);
  }
  function draw(now) {
    frameId = 0;
    if (disposed || !layer || doc.hidden) return;
    const still = !moving() || !doc.hasFocus() || now >= wakeUntil;
    const dt = now - last;
    if (!still && dt < pacer.gap(now,'sky')) return wake();
    paintSky(now,still && !canFlow());
    if (glyphs) paintGlyphs(now,still && !canDrift());
    if (!still) wake();
  }
  function paintSky(now,still){
    last=now;
    if(!sky)return;
    if(pendingSkySize){
      sky.resize(...pendingSkySize);
      pendingSkySize=null;
    }
    const dark=mode()==='dark';
    const optics=home ? {strength:1,reach:.64,prism:dark ? .28 : .42,surge:0,speed:1} :
      conversationAura(now,dark,streaming,still?0:finishAt);
    sky.draw(now,{
      ...optics,dark,still,conv:!home,ambientIntensity:config.intensity/100,spectrum:spectrum(),
      separateDots:sky.mode!=='webgl2' && layer.hasAttribute('data-cp-flow'),
      wpPalette:colors.colors || studioGlow,wpPaletteKey:colors.colors?.join('') || (studioGlow && palette()),
    });
  }
  // Share the sky's palette. Convert only when the selected stops change.
  let inkStops,inkDark,ink,wave;
  function updateInk(stops,dark){
    if(stops===inkStops && dark===inkDark)return;
    inkStops=stops;inkDark=dark;
    ink=dark?[144,154,177]:[97,115,137];
    wave=dark?[198,219,242]:[55,112,196];
    if(!stops)return;
    const shade=(hex,base,mix)=>/^#[0-9a-f]{6}$/i.test(hex)?
      base.map((v,i)=>Math.round(v*(1-mix)+parseInt(hex.slice(1+i*2,3+i*2),16)*mix)):base;
    ink=shade(stops[2],ink,.42);
    wave=shade(stops[1],wave,.84);
  }
  function paintGlyphs(now,still){
    updateInk(colors.colors || studioGlow,mode()==='dark');
    const dark=mode()==='dark',intensity=config.intensity/100;
    const dt=Math.min(.05,Math.max(0,now-lastGlyph)/1000);
    lastGlyph=now;
    waves.advance(still && waves.active() ? .05 : dt,12);
    const strength=still?0:Math.max(0,1-(now-lastPointer)/720);
    glyphs.draw(now, {
      dark, conv:!home, da:1, ink, wave, fontFamily:'Menlo, Consolas, monospace',
      alphaScale:home ? .88 : .38, nebulaLiftScale:home ? 1 : .44,
      auraLiftScale:.8, prismStrength:intensity, ambientIntensity:intensity, spectrum:spectrum(),
      aura: pointer && strength ? { ...pointer, active:true, strength:strength*intensity, radius:198 } : null,
      auraPhase:now*.0006,
    },still);
  }
  let overNav=false, navY=0, navAt=0;
  function onPointer(ev) {
    if (!pane || !config.enabled || sleeping || doc.hidden) return;
    const press = ev.type === 'pointerdown';
    if(isBorealis() && home && !press && !paused())activity.hover(ev);
    if(!press && ev.target.closest?.(sidebarSurface)){
      const now=performance.now(), distance=Math.abs(ev.clientY-navY);
      if(!overNav){
        rim?.onPointerMove(ev);
        glass.resetLight();
        overNav=true;
      }else if(config.adaptiveFps && !ev.buttons && now-navAt<130 && distance>=24){
        beginScroll(false,true);
      }
      if(!navAt || now-navAt>=130 || distance>=24){
        navAt=now;navY=ev.clientY;
      }
      return;
    }
    overNav=false;navAt=0;
    if (!moving() || paused() || lightweight()) return;
    // A portal can sit directly over the editor. Skip backdrop hit testing
    // and painting while traversing its trigger, slider or menu items.
    if (!press) {
      if (ev.target.closest?.(menuTarget)) return;
      rim?.onPointerMove(ev);
      glass.move(ev);
    }
    if (!pane.contains(ev.target) || ev.target.closest('button,input,textarea,[role="button"],[contenteditable="true"],a')) return;
    if (press && home) mascot.notify('ripple', { x: ev.clientX - composer.getBoundingClientRect().left });
    if (!glyphs) return;
    const now = performance.now();
    if (!press && now - lastPointer < 30) return;
    const r = pane.getBoundingClientRect();
    pointer = { x: ev.clientX-r.left,y:ev.clientY-r.top };
    lastPointer = now;
    if (press) waves.disturb(Math.floor(pointer.x/rippleCore.RIPPLE.cellWidth), Math.floor(pointer.y/rippleCore.RIPPLE.cellHeight));
    glyphs.invalidate();
    wake(press ? 2050 : 790);
  }
  function composerDepth(kind){
    if(!composer || composer.dataset.cpClayDepth===kind)return;
    composer.removeAttribute('data-cp-clay-engaged');
    setAttr(composer,'data-cp-clay-depth',kind);
  }
  // Watch just the outer footer, including while docked in a conversation.
  // Reusing a form can change its role without touching any form attributes.
  let chatFooter;
  const footerChanges=new MutationObserver(()=>{
    endScroll();
    scheduleScan();
  });
  function trackFooter(box){
    const next=box?.closest(chatHomeForm)?.closest('[data-thread-scroll-footer]')?.parentElement;
    if(chatFooter===next)return;
    footerChanges.disconnect();
    chatFooter=next;
    if(next)footerChanges.observe(next,{attributes:true,attributeFilter:['class']});
  }
  // During submission the edit host, its surface and the page can arrive
  // in separate commits. Only keep the background and glass in the gap.
  // Tasks, controls and activity still require a real visible editor.
  let gapTimer=0, gapBox;
  function closeGap(){
    clearTimeout(gapTimer);
    gapTimer=0;
    gapBox=null;
  }
  function gapPane(next){
    if(next || !pane || !config.enabled || doc.hidden || isBorealis() || studioDotComposer(composer)){
      if(gapTimer)closeGap();
      return;
    }
    if(!gapTimer){
      if(!composer)return;
      gapBox=composer;
      gapTimer=setTimeout(()=>{closeGap();scheduleScan();},650);
    }
    const usable=node=>node.isConnected && !inactiveSurface(node) && !node.closest('[inert],[role=dialog]') &&
      node.getClientRects().length && getComputedStyle(node).visibility!=='hidden';
    if(usable(pane))return pane;
    return [...host.querySelectorAll('[data-app-shell-main-surface]')].find(usable);
  }
  function scan() {
    rescanId = 0;
    if (disposed || sleeping) return;
    clayThread?.releaseOrphan();
    const candidates = config.enabled ? [...host.querySelectorAll(composerSel)] : [];
    const visible = candidates.filter(el => {
      if (el.closest('[role="dialog"],[inert]') || inactiveSurface(el)) return false;
      const r = el.getBoundingClientRect();
      return r.width > 90 && r.height > 10 && r.top < innerHeight && r.bottom > 0 &&
        el.querySelector(nativeEditor) && (candidates.length===1 || getComputedStyle(el).visibility!=='hidden');
    });
    // After a large resize the old activity height can put the entire
    // composer below the fold. Fit this same home once before discarding
    // it. A genuinely different visible editor always takes precedence.
    if(!visible.length && composer && candidates.includes(composer) && !composer.closest('[inert],[role=dialog]') &&
       composer.querySelector(nativeEditor) && activity.canRefit(composer)){
      activity.sync(composer,pane);
      const r=composer.getBoundingClientRect();
      if(r.width>90 && r.height>10 && r.top<innerHeight && r.bottom>0)visible.push(composer);
    }
    // During Suspense the outgoing placeholder can still be the focused
    // sibling. The real form has already been inserted into the same feed.
    const ready=visible.length>1 ? visible.filter(el=>!el.querySelector(
      'template[data-pending-composer-end],[data-dictation-button="pending"]')) : visible;
    const inputs=ready.length?ready:visible;
    const next = inputs.find(el => el.contains(doc.activeElement)) || inputs.at(-1);
    const retained=gapPane(next);
    const main = retained || next?.closest('[data-app-shell-main-surface]') ||
      next?.closest('main,[data-app-shell-main-pane],.messaging-root,.messaging-embedded') ||
      next?.closest('[data-app-shell-pane-content-viewport]');
    const same = next && composer === next;
    pendingScan=false;
    // A centered input translated for Borealis can be outside the viewport
    // for a frame when the host docks it. Keep watching the same footer
    // through that frame without treating a hidden editor as the active one.
    trackFooter(next || candidates.find(el=>chatFooter?.contains(el) && !inactiveSurface(el)));
    bindChatLanding(studioDotComposer(next)?null:next,main);
    const homeCandidate=!!next && !studioThreadComposer(next);
    const nextHome=homeCandidate && !studioDotComposer(next);
    if(home && !nextHome && glyphs && config.ripple==='home' && !studioDotComposer(next) && !doc.hidden)suspendField();
    // Only the empty horizon can follow a mounted surface.
    const reuse=pane!==main && main && layer &&
      !glyphs && !studioDotComposer(composer) && !studioDotComposer(next);
    if (composer !== next) {
      composerDepth(null);
      endTyping(); endScroll(); releaseRim(); composer = next; rimDirty=true;pickerOpen=false;
      finishAt=wakeUntil=0;overNav=false;
    }
    if (pane !== main) {
      if(reuse){
        if(main.moveBefore && layer.isConnected)main.moveBefore(layer,main.firstChild);
        else main.prepend(layer);
        needsPaint=true;
      }else releaseSky();
      pane = main;
    }
    const targets = new Set([...candidates, ...(pane ? [pane] : [])]);
    for (const el of observed) if (!targets.has(el)) { resize.unobserve(el); observed.delete(el); }
    for (const el of targets) if (!observed.has(el)) { observed.add(el); resize.observe(el); }
    paper.place(pane);
    home = nextHome;
    composerDepth(composer && isBorealis() && !studioDotComposer(composer) &&
      moving() && !lightweight() && !config.reduceCodexMotion ? (home?'home':'thread') : null);
    // Keep observing a reused home slot while Dot temporarily occupies it.
    const dot=studioDotComposer(composer);
    activity.sync(homeCandidate || dot ? composer : null,pane);
    const page=composer?.closest('[data-app-shell-active-page="true"]');
    if(historyWindow.sync(page && pane?.contains(page) ? page : pane)) rimDirty=true;
    const task=tasks.read(composer,pane,historyWindow.last());
    const running=task.busy;
    if(!running && !typing && !home && !dot && pane && composer?.closest('[data-composer-placement="thread"]'))
      activity.prepare(pane);
    const finished = same && streaming && !running;
    const start = same && !streaming && running;
    if (start || finished) readingClock.touch();
    streaming = running;
    feedback.apply(composer,pane,task);
    controls.apply(composer);
    glass.apply(composer || (retained?.contains(gapBox) && !inactiveSurface(gapBox) ? gapBox : null));
    studioInk.sync(pane,task,home);
    if(isBorealis() && config.borealisThread && composer && pane && !home && !studioDotComposer(composer)){
      clayThread??=mountClayThread();
      clayThread.sync(composer,pane,task);
    }else if(clayThread){clayThread.destroy();clayThread=null;}
    if(isBorealis() && config.borealisLive && moving() && !lightweight() && !config.reduceCodexMotion &&
        composer && pane && !studioDotComposer(composer) && (!home || config.borealisStage)){
      clayMotion??=mountClayMotion();
      clayMotion.sync(composer,pane,running,finished && task.phase==='done');
    }else if(clayMotion){clayMotion.destroy();clayMotion=null;}
    syncRim();
    syncSky();
    if(reuse && needsPaint && !lightweight())wake();
    if (start) {
      glyphs?.triggerLiftoffBurst();
      wake(1420);
    } else if (finished && task.phase==='done') {
      finishAt = performance.now();
      wake(1320);
    }
    if (!moving()) for (const anim of active) anim.cancel();
  }
  function scheduleScan() {
    if (sleeping) return;
    if (scrolled && composer?.isConnected) {pendingScan=true;return;}
    if (!rescanId && !disposed) rescanId = requestAnimationFrame(scan);
  }
  const visibilityMarkers=['aria-hidden','hidden','inert'];
  const routeMarkers=['data-composer-placement','data-thread-find-composer','data-thread-scroll-footer','data-chatgpt-composer',
    'data-home-feed-composer','data-home-below-composer','data-merged-composer-mode','data-anchor-first-row','data-headline','data-composer-layout','data-composer-input-layout','data-question-open','data-floating-chat-surface'];
  const observer = new MutationObserver(changes => {
    if (disposed || !config.enabled) return;
    clayThread?.checkTitles(changes);
    const details = needsTaskDetails();
    const added = details ? watchWithDetails : watchFor;
    const removed = details ? removedWithDetails : taskMarkers;
    let count = 0;
    for (const change of changes) {
      // Startup can temporarily suppress a page without resizing it. Keep
      // the candidates watched while hidden, ignoring icon and row churn.
      if(change.type==='attributes' && visibilityMarkers.includes(change.attributeName)){
        for(const candidate of observed)if(candidate!==pane && change.target.contains(candidate)){
          scheduleScan();break;
        }
        const el=change.target;
        if(pane?.contains(el) && !el.closest(sidebarSurface) &&
           (el.matches(removed) || (el.firstElementChild && el.querySelector(removed)))){
          if(config.longChat && (el.matches(taskTurn) || el.querySelector(taskTurn)))historyWindow.dirty();
          scheduleScan();
        }
        continue;
      }
      if(change.attributeName==='contenteditable'){
        if(change.target.closest(composerSel))scheduleScan();
        continue;
      }
      // Replacing a text node cannot add controls or change turn identity.
      // Keep the existing deferred geometry pass while scrolling.
      if (!details && !scrolled && change.type==='childList' &&
          change.addedNodes.length<=1 && change.removedNodes.length<=1 &&
          change.addedNodes[0]?.nodeType!==1 && change.removedNodes[0]?.nodeType!==1) continue;
      if(!details && (change.attributeName==='data-tool-kind' || change.attributeName==='data-test-status' ||
          change.attributeName==='data-changed-file-count'))continue;
      if(change.attributeName==='data-app-action-sidebar-thread-selected'){
        controls.turnChanged();
        continue;
      }
      // A recycled list can remove the selected row without changing its
      // attributes. Check cached references only, never scan the sidebar.
      if(change.removedNodes.length){
        controls.checkView();
        if(change.target===pane && (layer?.isConnected===false ||
            (config.wallpaper.enabled && paper.media?.isConnected===false)))scheduleScan();
      }
      // Virtualized navigation rows never contain a conversation surface.
      if (change.target.closest?.(sidebarSurface) || change.target.closest?.('#codex-prism-activity')) continue;
      if (change.removedNodes.length && activity.wasRemoved(change.removedNodes)) scheduleScan();
      // An editor-only handoff can leave all outer boxes unchanged. Avoid
      // rescanning for text, spans or paragraphs inserted while typing.
      if(change.type==='childList' && (!composer || observed.size>2 || composer.contains(change.target)) &&
         change.target.closest?.(composerSel) && !change.target.closest?.(nativeEditor) &&
         [...change.addedNodes,...change.removedNodes].some(n=>n.nodeType===1 &&
           (n.matches(nativeEditor) || n.firstElementChild && n.querySelector(nativeEditor))))scheduleScan();
      // Greeting and editor can arrive in separate commits with no form
      // replacement. Avoid walking messages, the draft or our own artwork.
      if(change.type==='childList' && composer && pane?.contains(change.target) &&
         (chatLanding || chatFooter?.matches(chatHomeFooter) ||
            !chatFooter && !change.target.closest?.('[data-app-action-timeline-scroll],.thread-scroll-container')) &&
         !composer.contains(change.target) && !change.target.closest?.('.cp-borealis-stage,#codex-prism-mascot-host,'+chatHomeTurn)){
        const interest=chatHomeSignal+','+chatHomeTurn;
        if([...change.addedNodes,...change.removedNodes].some(n=>n.nodeType===1 &&
            (n.matches(interest) || n.firstElementChild && n.querySelector(interest))))scheduleScan();
      }
      // One reconciliation after a burst of recycled turns. Don't walk each
      // newly added subtree for markers that cannot be painted mid-scroll.
      if(scrolled && change.type==='childList' && composer?.isConnected &&
          change.target.closest?.('[data-app-action-timeline-scroll]') &&
          !composer.contains(change.target) && !change.target.closest('[data-thread-scroll-footer]')){
        pendingScan=rimDirty=true;
        if(config.longChat && !change.target.closest('[data-turn-transcript]'))historyWindow.dirty();
        continue;
      }
      if (change.type === 'attributes') {
        if(['data-content-search-turn-key','data-turn-id','data-app-shell-active-page'].includes(change.attributeName))controls.turnChanged();
        // A reused composer can enter home without an active-page change.
        // Don't wait for sidebar inertia before mounting the destination.
        if(change.attributeName==='data-app-shell-active-page' ||
           (routeMarkers.includes(change.attributeName) && !inactiveSurface(change.target))){
          endScroll();
          historyWindow.dirty();
          dock?.schedulePosition();
        }
        if (!['aria-label','title'].includes(change.attributeName) ||
            (streaming && details && change.target.closest(taskCaption)) ||
            ((composer?.closest('[data-composer-placement]') || composer)?.contains(change.target) &&
            (change.target.matches(stopControl) || (streaming && change.target.matches('button'))))) scheduleScan();
        continue;
      }
      if(config.longChat && pane && change.removedNodes.length && !change.target.closest?.('[data-turn-transcript],'+composerSel)) {
        for(const node of change.removedNodes) if(node.nodeType===1 &&
            (node.hasAttribute('data-turn-transcript') || node.querySelector('[data-turn-transcript]'))) {
          historyWindow.dirty();scheduleScan();break;
        }
      }
      if(streaming && ((details && change.target.closest?.(taskCaption)) ||
        (change.removedNodes.length && [...change.removedNodes].some(n=>n.nodeType===1 &&
          (n.matches(removed) || (n.firstElementChild && n.querySelector(removed)))))))scheduleScan();
      if(composer && !composer.isConnected)scheduleScan();
      for (const el of change.addedNodes) {
        if (el.nodeType !== 1 || el.matches('canvas,.cp-smooth-caret,.cp-atmosphere,#codex-prism-mascot-host') || el.closest('#codex-prism-mascot-host')) continue;
        if (el.matches(added) || (el.firstElementChild && el.querySelector(added))) {
          if(el.matches(taskKeyNode) || (!composer?.contains(el) && el.querySelector(taskKeyNode)))controls.turnChanged();
          if (el.matches(titlebarSel) || el.querySelector(titlebarSel)) dock?.schedulePosition();
          if(config.longChat && (el.hasAttribute('data-turn-transcript') || el.querySelector('[data-turn-transcript]')))historyWindow.dirty();
          if(el.matches('[data-user-message-bubble]') || el.querySelector('[data-user-message-bubble]')) rimDirty=true;
          scheduleScan();
        }
        if (moving() && !config.reduceCodexMotion && !paused() && streaming && !studioInk.active() && count < 4 && el.matches(liveBlock) && pane?.contains(el) && !el.closest('[data-app-shell-active-page="false"]')) {
          animate(el,[{opacity:.35,translate:'0 3px'},{opacity:1,translate:'0 0'}],
            { duration:motion()==='ultra'?300:190, delay:count++ * 22, easing:'cubic-bezier(.22,1,.36,1)' });
          wake(480);
        }
      }
    }
  });
  const observe=()=>observer.observe(host, {childList:true,subtree:true,attributes:true,
    attributeFilter:['data-content-search-turn-key','data-turn-id','data-app-action-sidebar-thread-selected','data-app-shell-active-page','aria-label',...visibilityMarkers,'contenteditable',...routeMarkers,'data-stop-response','data-turn-status',
      'data-final-response','data-turn-error','data-response-error','data-tool-kind','data-test-status','data-changed-file-count','data-changed-file',
      'data-activity-text-slot','data-turn-summary-slot','data-turn-disclosure-button','title',
      'data-talvt-turn-state','data-codex-approval-surface','data-approval-pending','data-approval-request','data-approval-prompt']});
  observe();
  listen(doc,'pointermove',onPointer,{passive:true});
  // Native autofocus on a new page should not look like an explicit press.
  listen(doc,'pointerdown', ev => {
    if(composer?.dataset.cpClayDepth==='home' && ev.button===0){
      composer.toggleAttribute('data-cp-clay-engaged',composer.contains(ev.target) &&
        !ev.target.closest?.('button,[role=button],a,[aria-haspopup]'));
    }
    if(scrolled && (ev.target.closest?.(sidebarSurface) || composer?.contains(ev.target))){
      endScroll();resume();
    }
    if(ev.target.closest?.(menuTarget)) { hold(260);return; }
    onPointer(ev);
    const button = ev.target.closest('button');
    if (motion() === 'ultra' && button && composer?.contains(button)) {
      animate(button,[{scale:1},{scale:.93},{scale:1}],{duration:280, easing:'ease-out'});
    }
  }, {passive:true});
  for (const event of ['focusin','focusout']) listen(doc,event,ev => {
    if(event==='focusout' && composer?.contains(ev.target) && !composer.contains(ev.relatedTarget))
      composer.removeAttribute('data-cp-clay-engaged');
    if (event==='focusin' && ev.target.closest?.(menuSurface)) hold(180);
    if (!composer?.contains(ev.target) && ev.target.closest?.(composerSel)) scheduleScan();
  });
  function endTyping() {
    if (!typing) return;
    clearTimeout(typeTimer); typeTimer=0;
    composing=typing=false;
    paper.typing(false);
    if (!disposed && !sleeping && !scrolled) { glass.flush(); resume(); }
  }
  function prioritize(ev) {
    if (!composer?.contains(ev.target)) return;
    if(composer.dataset.cpClayDepth==='home' && ev.target.closest?.(editorSel))
      composer.toggleAttribute('data-cp-clay-engaged',true);
    if (ev.type==='input') hold(180);
    if (!config.inputPriority || !ev.target.closest?.(editorSel)) return;
    if (ev.type==='compositionstart') composing=true;
    if (ev.type==='compositionend') composing=false;
    if (!typing) {
      typing=true;
      paper.typing(true);
      hold(180);
    }
    clearTimeout(typeTimer);
    if (!composing) typeTimer=setTimeout(endTyping,300);
  }
  for (const name of ['beforeinput','input','compositionstart','compositionend'])
    listen(doc,name,prioritize,{capture:true,passive:true});
  listen(doc,'focusout',ev=>{ if (typing && composer?.contains(ev.target)) endTyping(); });
  listen(win,'blur',endTyping);
  for(const type of ['wheel','scroll'])listen(win,type,scroll,{capture:true,passive:true});
  listen(win,'resize',scheduleScan);
  // Moving between monitors can change backing scale without a CSS resize.
  function watchDensity(){
    listen(win.matchMedia('(resolution: '+devicePixelRatio+'dppx)'),'change',()=>{
      watchDensity();
      scheduleScan();
    },{once:true});
  }
  watchDensity();
  listen(win,'blur',()=>{focusBudget();studioInk.budget();syncDrift();});
  listen(win,'focus',()=>{focusBudget();syncDrift();scheduleScan();});
  function release() {
    closeGap();
    cancelAnimationFrame(rescanId);rescanId=0;
    endTyping(); clearTimeout(idleTimer);idleTimer=holdUntil=0;endScroll();
    resize.disconnect();observed.clear();observer.disconnect();
    for(const anim of active)anim.cancel();
    if(sleeping && !disposed)feedback.suspend();else feedback.clear();
    controls.destroy();tasks.destroy();glass.destroy();
    trackFooter(null);
    bindChatLanding(null);
    activity.clear();
    clayMotion?.destroy();clayMotion=null;
    clayThread?.destroy();clayThread=null;
    studioInk.destroy();
    historyWindow.clear();releaseRim();releaseSky();dropField();
    composerDepth(null);
    composer=pane=null;streaming=pickerOpen=pendingScan=false;finishAt=0;
  }
  function refresh() {
    readingClock.apply();
    if (!config.enabled || !config.inputPriority) endTyping();
    focusBudget();
    const hidden=config.enabled && config.deepSleep && doc.hidden;
    if(hidden) {
      if(!sleeping){
        sleeping=true;
        release();mascot.destroy();caret.destroy();
      }
      return;
    }
    if(sleeping){sleeping=false;observe();caret.apply();}
    cancelAnimationFrame(rescanId);pacer.reset();rimDirty=true;skyKey='';scan();
  }
  listen(doc,'visibilitychange',()=>{
    if(doc.hidden){cancelFieldStart();dropField();}
    focusBudget();
    studioInk.budget();
    if(sleeping || config.deepSleep)refresh();
    else if(doc.hidden){stopDrift();cancelAnimationFrame(frameId);frameId=wakeUntil=0;feedback.suspend();}
    else {syncDrift();scheduleScan();}
  });
  return {
    apply:refresh, preview:feedback.preview,
    tintChanged() { rim?.refreshWpSpec(); sky?.invalidate(); glyphs?.invalidate(); wake(280); },
    destroy(){ readingClock.stop(); release(); },
  };
}
