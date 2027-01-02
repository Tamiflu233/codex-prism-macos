/* Studio 714 · modified 2027-01-01 · GPL-3.0-only */
/* Codex Prism for macOS · GPL-3.0-only · New adaptation 2026-12-21
 * Five-step ink and reactive light inspired by RMvdesi/obsidian-prism
 * stream-choreography.js and conv-aura.js. Observe the active turn only.
 * Static ranges preserve their offsets when React assigns Text.nodeValue. */
function mountStudioInk(held, resting) {
  const registry=win.CSS?.highlights;
  const supported=!!registry && typeof win.Highlight==='function' && typeof win.StaticRange==='function';
  const names=Array.from({length:5},(_,i)=>'cp-mac-ink-'+i);
  const prose='[data-live-response-surface],[data-response-update-host],'+
    '[data-markdown-text-style="assistant-message"],[data-conversation-role="assistant"]';
  const omit='[data-cp-distant],[data-user-message-bubble],[data-conversation-role="user"],'+
    '[data-composer-surface-variant],[data-activity-text-slot],[data-tool-kind],'+
    '[contenteditable],pre,code,kbd,button,a,svg,math,script,style,[role="button"],[role="dialog"]';
  let glow, scope, observing=false, observer, buckets, timer=0;
  const items=[];
  const allowsMotion=()=>moving() && !lightweight() && !config.reduceCodexMotion;

  function cleanup() {
    clearTimeout(timer);
    timer=0;
    items.length=0;
    if(!buckets)return;
    buckets.forEach((group,i)=>{
      if(registry.get(names[i])===group)registry.delete(names[i]);
    });
    buckets=null;
  }
  // One clock for the entire tail. No animation frames or polling while idle.
  function advance() {
    timer=0;
    if(!scope?.isConnected || doc.hidden || disposed || held())return cleanup();
    const now=performance.now();
    let keep=0;
    for(const item of items) {
      const {range,stage}=item;
      const next=Math.floor((now-item.since)/55);
      if(!range.startContainer.isConnected || range.endOffset>range.endContainer.length || next>=names.length) {
        buckets[stage].delete(range);
        continue;
      }
      if(next>stage){
        buckets[stage].delete(range);
        buckets[next].add(range);
        item.stage=next;
      }
      items[keep++]=item;
    }
    items.length=keep;
    if(!keep)return cleanup();
    timer=setTimeout(advance,55);
  }
  function tint(node, start, now) {
    const parent=node.parentElement;
    if(!parent || !node.isConnected || start>=node.length || node.length-start>512 ||
       !parent.closest(prose) || parent.closest(omit) || inactiveSurface(parent))return;
    if(!buckets) {
      // Never take ownership of another extension's registered highlights.
      if(names.some(key=>registry.has(key)))return;
      buckets=names.map(key=>{
        const group=new win.Highlight();
        group.priority=-1;
        registry.set(key,group);
        return group;
      });
    }
    if(items.length>=48) {
      const oldest=items.shift();
      buckets[oldest.stage].delete(oldest.range);
    }
    const range=new win.StaticRange({startContainer:node,startOffset:start,endContainer:node,endOffset:node.length});
    buckets[0].add(range);
    items.push({range,stage:0,since:now});
    if(!timer)timer=setTimeout(advance,55);
  }
  function onText(records) {
    if(!scope?.isConnected || disposed || doc.hidden || held() || inactiveSurface(scope))return;
    // A restored history page is not a stream. Bound all mutation work and
    // skip wholesale replacements instead of walking long Markdown subtrees.
    if(records.length>80)return;
    const visited=new Set();
    const now=performance.now();
    let remaining=36;
    for(const record of records) {
      if(!remaining)break;
      if(record.type==='characterData'){
        const node=record.target;
        if(visited.has(node))continue;
        visited.add(node);
        const prior=record.oldValue;
        if(prior.length<node.length && prior.length<=8192 && node.data.startsWith(prior))
          tint(node,prior.length,now);
        remaining--;
        continue;
      }
      if(record.addedNodes.length>24 || record.removedNodes.length>0)continue;
      for(const node of record.addedNodes) {
        if(!remaining)break;
        remaining--;
        if(node.nodeType===3){
          if(!visited.has(node))tint(node,0,now);
          visited.add(node);
        } else if(node.nodeType===1 && node.matches('p,li,span,strong,em,b,i,h1,h2,h3,[data-markdown-text-style]')){
          // Count elements as well as text so a newly mounted syntax tree
          // cannot turn one token into an unbounded traversal.
          const walk=doc.createTreeWalker(node,NodeFilter.SHOW_ALL);
          let leaf;
          while(remaining && (leaf=walk.nextNode())) {
            remaining--;
            if(leaf.nodeType!==3)continue;
            if(!visited.has(leaf))tint(leaf,0,now);
            visited.add(leaf);
          }
        }
      }
    }
  }
  function stop() {
    observer?.disconnect();
    observing=false;
    cleanup();
  }
  function budget() {
    if(!scope && !glow)return;
    const active=!disposed && !doc.hidden && doc.hasFocus() && !held() && allowsMotion();
    if(glow)setAttr(glow,'data-motion',active && !resting()?'live':'still');
    if(!active || !scope?.isConnected){
      if(observing)stop();
    } else if(!observing) {
      observer??=new MutationObserver(onText);
      observer.observe(scope,{subtree:true,childList:true,characterData:true,characterDataOldValue:true});
      observing=true;
    }
  }
  function sync(pane,task,home) {
    const visible=pane && !home && config.enabled && !isBorealis();
    const next=visible && config.inkFlow && task.busy && supported && allowsMotion() && task.turn || null;
    if(next!==scope){stop();scope=next;}
    const lit=visible && config.ambientAurora && config.intensity>0;
    if(glow && (!lit || glow.parentNode!==pane)){
      glow.remove();glow=null;
    }
    if(lit){
      if(!glow){
        glow=doc.createElement('div');
        glow.className='cp-studio-aurora';
        glow.setAttribute('aria-hidden','true');
        pane.prepend(glow);
      }
      setAttr(glow,'data-phase',task.activity==='approval' && task.busy?'approval':task.phase);
    }
    budget();
  }
  function destroy(){
    stop();
    scope=observer=null;
    glow?.remove();
    glow=null;
  }
  return {sync,budget,destroy,active:()=>observing};
}
