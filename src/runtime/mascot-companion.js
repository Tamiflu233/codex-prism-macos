/* Studio 714 · modified 2027-01-01 · GPL-3.0-only */
/* Mac Studio 709 · 2026-12-31 · GPL-3.0-only */
/* Mac Studio 708 · 2026-12-31 · GPL-3.0-only */
/* Codex Prism · GPL-3.0-only · 2026-12-14
 * The stage is a sibling of the clipped editor, never part of its editable DOM. */
const petKinds = Object.freeze(['cat','clawd','dragon','whale']);
function petLineup(pet) {
  if (pet.customTeam && pet.lineup.length) return pet.lineup;
  if (pet.group==='solo') return [pet.species];
  if (pet.group==='pair') return [pet.species,pet.species==='clawd'?'cat':'clawd'];
  return [pet.species,...petKinds.filter(k=>k!==pet.species)];
}
/* Mac Studio 705 · 2026-12-22 · GPL-3.0-only */
function mountMascotCompanion() {
  // In Dot the host can add a tray or padding before the composer. Follow
  // the box's actual offset in the same containing block, not the tray.
  let dotBox;
  function alignDot(){
    if(!stage || !dotBox || dotBox.parentElement!==anchor)return;
    const offset=dotBox.offsetParent===anchor?dotBox.offsetTop:0;
    const y=offset?offset+'px':'';
    if(stage.style.marginTop!==y)stage.style.marginTop=y;
  }
  const dotSize=new ResizeObserver(alignDot);
  function trackDot(box){
    if(dotBox!==box){
      dotSize.disconnect();
      dotBox=box;
      if(box)dotSize.observe(anchor);
      else if(stage)stage.style.removeProperty('margin-top');
    }
    if(box)alignDot();
  }
  // Observe only the current composer rails and the last turn. Never measure
  // the shifted stage as the baseline, or repeated scans would move it twice.
  let scope,turn,field,prompt,rails=[],avoidFrame=0,dirty=false;
  let leftReserve=8;
  const chipSelector='button,[role="button"],[class*="ComposerUtilityBarStaticLabel-"]';
  const utility='[data-composer-utility-rail]';
  const excluded='[role="menu"],[role="listbox"],[role="dialog"],[role="tooltip"]';
  const chips=new Set();
  function reserve(value){
    if(value===leftReserve)return;
    leftReserve=value;
    rig?.setState({leftReserveWidth:value});
  }
  const obstacles='[data-composer-rail],[data-user-message-bubble],[data-composer-utility-rail],[data-composer-navigation-target]';
  const sizes=new ResizeObserver(queueAvoid);
  const tree=new MutationObserver(records=>{
    for(const m of records){
      if(m.type==='childList' && m.addedNodes.length<=1 && m.removedNodes.length<=1 &&
         m.addedNodes[0]?.nodeType!==1 && m.removedNodes[0]?.nodeType!==1)continue;
      if(m.type==='attributes' || (m.target.closest?.(utility) && [...m.addedNodes,...m.removedNodes].some(n=>
          n.nodeType===1 && (n.matches(chipSelector) || n.querySelector(chipSelector)))) || [...m.addedNodes,...m.removedNodes].some(n=>
          n.nodeType===1 && (n.matches(obstacles) || n.firstElementChild && n.querySelector(obstacles)))){
        dirty=true;queueAvoid();break;
      }
    }
  });
  function stopAvoid(){
    sizes.disconnect();tree.disconnect();cancelAnimationFrame(avoidFrame);avoidFrame=0;
    if(scope?.hasAttribute('data-cp-home-placement'))doc.getElementById('codex-prism-activity')?.removeAttribute('data-pet-row');
    scope=turn=field=prompt=null;rails=[];chips.clear();dirty=false;leftReserve=8;
    if(stage){stage.style.removeProperty('margin-top');stage.removeAttribute('data-cp-no-room');}
  }
  listen(doc,'scroll',e=>{
    if(prompt && (e.target===doc || e.target.contains?.(prompt)))queueAvoid();
  },{capture:true,passive:true});
  function queueAvoid(){
    if(field && !avoidFrame)avoidFrame=requestAnimationFrame(avoid);
  }
  function avoid(){
    avoidFrame=0;
    if(!stage || !field?.isConnected || !scope)return;
    if(dirty){
      dirty=false;sizes.disconnect();
      const railSelector='[data-composer-rail]:not([data-composer-rail-placement="below"])';
      rails=[...scope.querySelectorAll(railSelector)];
      chips.clear();
      if(scope.hasAttribute('data-cp-home-placement')){
        // A responsive rail and its scroll viewport often both span the
        // editor. Only the visible buttons occupy horizontal walking space.
        const extra=[];
        rails=rails.filter(n=>{
          if(n.closest(utility))return false;
          if(!n.querySelector(utility))return true;
          for(const item of n.querySelectorAll('[data-composer-rail-item]')){
            if(!item.closest(utility) && !item.querySelector(utility))extra.push(item);
          }
          return false;
        });
        rails.push(...extra);
        for(const rail of scope.querySelectorAll(utility)){
          for(const control of rail.querySelectorAll(chipSelector)){
            if(!control.closest(excluded))chips.add(control);
          }
        }
        rails.push(...chips);
      }
      prompt=Array.from(turn?.querySelectorAll('[data-user-message-bubble]')||[]).at(-1);
      if(rails.length || prompt)for(const n of new Set([anchor,field,scope,...rails,prompt,turn]))
        if(n)sizes.observe(n,{box:'border-box'});
    }
    const panel=scope.hasAttribute('data-cp-home-placement') && doc.getElementById('codex-prism-activity');
    if(!rails.length && !prompt){
      if(panel)panel.removeAttribute('data-pet-row');
      reserve(8);
      stage.style.removeProperty('margin-top');stage.removeAttribute('data-cp-no-room');return;
    }
    const z=stage.currentCSSZoom || 1;
    const box=field.getBoundingClientRect();
    let top=box.top, reserveLeft=8;
    // Check the bottommost obstacle first, then any prompt immediately above.
    const rects=[...rails,prompt].filter(n=>n?.isConnected && !inactiveSurface(n) &&
      n.checkVisibility({visibilityProperty:true})).map(n=>({node:n,r:n.getBoundingClientRect()}))
      .sort((a,b)=>b.r.bottom-a.r.bottom);
    for(const {node,r} of rects){
      if(chips.has(node) && r.width && r.height && r.top<box.top && box.right-r.right>=294*z){
        // Leave the normal walk cycle on the rim, clear of the last chip.
        reserveLeft=Math.max(reserveLeft,Math.ceil((r.right-box.left)/z)+14);
        continue;
      }
      if(r.width && r.height && r.right>box.left && r.left<box.right &&
         r.top<top && r.bottom>top-56*z)top=r.top-12*z;
    }
    if(panel)panel.toggleAttribute('data-pet-row',top<box.top);
    reserve(top<box.top?8:reserveLeft);
    const offset=Math.floor((top-anchor.getBoundingClientRect().top)/z)-anchor.clientTop+anchor.scrollTop;
    const value=offset?offset+'px':'';
    if(stage.style.marginTop!==value)stage.style.marginTop=value;
    stage.toggleAttribute('data-cp-no-room',top<box.top && top<78*z);
  }
  function trackAvoid(box,last){
    const root=box.closest('[data-cp-home-placement]') || box.closest('[data-codex-composer-root],[data-thread-composer-backdrop],[data-thread-find-composer]') || anchor;
    if(field===box && turn===last && scope===root){
      if(dirty || rails.length || prompt)queueAvoid();
      return;
    }
    stopAvoid();field=box;turn=last;scope=root;dirty=true;
    const options={childList:true,subtree:true,attributeFilter:['data-composer-rail','data-composer-utility-rail','data-composer-rail-placement','data-user-message-bubble']};
    tree.observe(root,options);
    if(turn)tree.observe(turn,options);
    queueAvoid();
  }
  let stage, anchor, rig, sleepOnIdle, habitat, lastType = 0;
  let placementFrame;
  let previewTimer, preview, live='idle', station='';
  const species = { cat: 'k', clawd: 'c', whale: 'w', dragon: 'd' };
  const camps = { cat: 'gemini', clawd: 'claude', whale: 'deepseek', dragon: 'gpt' };
  function release() {
    stopAvoid();
    trackDot(null);
    cancelAnimationFrame(placementFrame);
    clearTimeout(previewTimer);
    preview=null; live='idle';station='';
    rig?.dispose();
    stage?.remove();
    anchor?.removeAttribute('data-cp-stage-parent');
    stage = anchor = rig = habitat = null;
  }
  function avoidDock() {
    if (!stage) return 0;
    let offset=0;
    if(de.dataset.codexPrismOpen && !de.dataset.codexPrismDocked){
      const rect=stage.getBoundingClientRect();
      offset=Math.max(0,Math.ceil(Math.min(rect.width-185,rect.right-(win.innerWidth-config.dockWidth))));
    }
    if(stage.dataset.obstacle!==String(offset))stage.style.setProperty('--cp-prop-inset', (offset + 18) + 'px');
    if (rig && stage.dataset.obstacle !== String(offset)) {
      stage.dataset.obstacle = String(offset);
      rig.setState({ popoverRightWidth:offset ? offset + 36 : 0 });
    }
    return offset ? offset + 36 : 0;
  }
  function react(phase, demo=false) {
    const before=stage.dataset.task;
    stage.dataset.task=phase;
    if (phase==='working' && !demo && before==='idle') notify('send');
    if (phase==='done') notify('task-finish',{preview:demo});
    if (phase==='error') notify('task-error');
    if (phase==='stopped') notify('task-stop');
  }
  function previewTask(phase) {
    if (!rig || !moving() || !config.mascot.taskReactions) return false;
    clearTimeout(previewTimer);
    preview=phase;
    rest(idle);
    rig.setState({streaming:phase==='working',streamTier:3,workbench:''});
    notify('activity');
    react(phase,true);
    previewTimer=setTimeout(()=>{
      preview=null;
      if(!rig) return;
      rig.setState({streaming:!!station || live==='working',workbench:station});
      stage.dataset.task=live;
      rest(idle);
    },2600);
    return true;
  }
  let idle=false, scrolling=false;
  function scrollHold(value){
    scrolling=value;
    if(!value && prompt)queueAvoid();
    if(!rig || stage.hasAttribute('data-cp-scroll-hold')===value)return;
    setAttr(stage,'data-cp-scroll-hold',value?'':null);
    rig.scrollHold(value);
  }
  function rest(value) {
    idle=value;
    if (!stage || !rig) return;
    const hold=idle && !preview && live==='idle' && !station;
    if (stage.hasAttribute('data-cp-resting')===hold) return;
    setAttr(stage,'data-cp-resting',hold?'':null);
    rig.rest(hold);
  }
  function apply(composer, task, activity, demo=false, last=null) {
    const pet = config.mascot;
    const target = composer?.parentElement;
    if (!config.enabled || isBorealis() || !pet.enabled || !target) return release();
    // Preserve the canvas and idle state on cached thread switches.
    // A disconnected stage, drag, preview or Dot transition needs a fresh rig.
    if(anchor!==target && stage?.isConnected && rig && !preview &&
       sleepOnIdle===pet.sleepOnIdle && !stage.matches(':active') &&
       !dotBox && !studioDotComposer(composer) &&
       target.closest('[data-composer-placement="thread"],[data-thread-scroll-footer]') &&
       anchor.closest('[data-composer-placement="thread"],[data-thread-scroll-footer]')){
      stopAvoid();
      anchor.removeAttribute('data-cp-stage-parent');
      anchor=target;
      if(getComputedStyle(anchor).position==='static')anchor.setAttribute('data-cp-stage-parent','');
      if(anchor.moveBefore)anchor.moveBefore(stage,null);
      else anchor.append(stage);
    }
    if (anchor !== target || sleepOnIdle !== pet.sleepOnIdle || !stage?.isConnected) {
      release();
      anchor = target;
      sleepOnIdle = pet.sleepOnIdle;
      stage = doc.createElement('div');
      stage.id = 'codex-prism-mascot-host';
      stage.className = 'cp-dual-stage';
      // Layout reads can commit the left origin before the rig assigns its
      // home transforms. Give the positions one paint before enabling walks.
      stage.setAttribute('data-cp-placing','');
      placementFrame=requestAnimationFrame(()=>{
        placementFrame=requestAnimationFrame(()=>stage.removeAttribute('data-cp-placing'));
      });
      if (getComputedStyle(anchor).position === 'static') anchor.setAttribute('data-cp-stage-parent', '');
      anchor.append(stage);
    }
    const dot=studioDotComposer(composer);
    if(dot && field)stopAvoid();
    trackDot(dot?composer:null);
    if(!dot)trackAvoid(composer,last);
    const nextTask=moving() && pet.taskReactions ? task : 'idle';
    if (live!==nextTask || !moving() || !pet.taskReactions) {
      clearTimeout(previewTimer); preview=null;
    }
    live=nextTask;
    station=config.petWorkbench && moving() && task==='working' ? (activity||'working') : '';
    setAttr(stage,'data-workbench',station||null);
    setAttr(stage,'data-size',pet.size);
    const lineup=petLineup(pet);
    const roster = { minis:pet.minis };
    for(const kind of lineup)roster[species[kind]]=1;
    const snow=pet.snow && moving();
    if(!snow && stage.hasAttribute('data-snow'))stage.querySelectorAll('.cp-flake').forEach(dot=>dot.remove());
    setAttr(stage,'data-snow',snow?'1':null);
    const state = {
      mascot: mascotRig.encodeMascotSpec(roster), camp: camps[lineup[0]],
      lineup:pet.customTeam ? lineup : [],
      winterPets:pet.winterPets,
      reducedMotion: !moving(), winter: pet.winter, rightReserveWidth: 55, popoverRightWidth:avoidDock(),
      leftReserveWidth:leftReserve, sleepOnIdle, streaming: preview ? preview==='working' : !!station || live==='working', streamTier:3, workbench:preview?'':station,
    };
    if (!rig) {
      rig = mascotRig.mountDualMascotStage(stage, state);
      scrollHold(scrolling);
    }
    else rig.setState(state);
    rest(idle);
    if (!preview && stage.dataset.task!==live) react(live,demo);
    const next = [pet.habitat, mode(), spectrum()].join(',');
    if (habitat !== next) {
      rig.setHabitatPreview(pet.habitat);
      habitat = next;
    }
  }
  function notify(event, data) {
    if (moving()) rig?.notify(event, data);
  }
  function type(ev) {
    if (!rig || !moving() || ev.isComposing || !ev.target.matches?.(editorSel) || ev.target.parentElement?.closest(composerSel)?.parentElement !== anchor) return;
    const now = performance.now();
    const mark = ev.data?.slice(-1);
    const punctuation = /^[?？!！]$/.test(mark || '');
    if (now - lastType < (config.inputPriority ? 108 : 54) && !punctuation) return;
    lastType = now;
    rig.onUserType(punctuation ? mark : '');
    if (stage.hasAttribute('data-snow') && stage.childElementCount < 26) {
      const rect = doc.getSelection()?.rangeCount && doc.getSelection().getRangeAt(0).getBoundingClientRect();
      const x = rect?.left ? rect.left - anchor.getBoundingClientRect().left : 30;
      const right=stage.clientWidth-10;
      for (let i = 0; i < 3; i++) {
        const dot = doc.createElement('i');
        dot.className = 'cp-flake';
        dot.style.left = Math.max(10, Math.min(right, x + Math.random()*34-17)) + 'px';
        dot.style.setProperty('--drift', Math.round(Math.random()*32-16) + 'px');
        dot.setAttribute('aria-hidden','true');
        stage.append(dot);
        const anim = dot.animate([
          { translate: '0 -42px', opacity: 0 }, { opacity: 1, offset: .3 },
          { translate: dot.style.getPropertyValue('--drift') + ' 2px', opacity: 0 }
        ], { duration: 460 + Math.random()*450, easing: 'ease-in' });
        anim.oncancel = anim.onfinish = () => dot.remove();
      }
    }
  }
  listen(doc, 'input', type, { capture:true });
  listen(doc, 'compositionend', type, { capture:true });
  listen(doc, 'click', ev => {
    if (ev.target.closest?.('[data-markdown-copy]')) notify('code-copied');
    if (ev.target.closest?.('[data-model-picker-list] [role="menuitemradio"]:not([aria-checked="true"])')) notify('model-shift');
  }, { capture:true });
  return {
    apply, rest, scrollHold, notify, avoidDock, previewTask, destroy: release,
    light: rim => rig?.setRimLight(rim),
    play(kind) {
      if (!rig) return false;
      rig.triggerDemo('wake');
      if (kind === 'switch') rig.triggerDemo('campSwitch');
      else if (kind === 'slash') rig.triggerDemo('slash:plan');
      else rig.triggerDemo(kind);
      return true;
    },
    bond: () => rig?.getBondState() || bondCore.readSnapshot(win),
  };
}
