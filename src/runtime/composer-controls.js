/* Studio 723 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 722 · modified 2027-01-02 · GPL-3.0-only */
/* Mac Studio 706 · 2026-12-30 · GPL-3.0-only */
/* Codex Prism · GPL-3.0-only · 2026-12-14 · Modified 2026-12-22
 * Mac Studio 703 · Context vial and cache scope inspired by RMvdesi/obsidian-prism.
 * Keep native editing, removal, slider and model actions. Observe only the
 * visible composer and the tooltip that its context gauge actually describes. */
const menuTrigger='[aria-haspopup="menu"],[aria-haspopup="listbox"],[data-selected-reasoning-effort],[data-composer-navigation-target="reasoning"]';
const menuSurface='[data-radix-popper-content-wrapper],[role="menu"],[role="listbox"],[role="tooltip"],[data-model-picker-view]';
const menuTarget=menuTrigger+','+menuSurface+',[data-model-picker-view-toggle],[data-cp-context]';
const editorLayout='[data-composer-input-layout],.ProseMirror,[contenteditable="true"],textarea';
const contextGauge=':is([data-context-usage],[aria-label^="上下文用量"],[aria-label^="上下文窗口"],[aria-label^="Context usage" i],[aria-label^="Context window" i]):not(.cp-usage *)';
const composerRing='span[aria-label]:has(svg circle[stroke-dasharray])';
// Only consume usage counters already delivered to this window. Do not read
// transcripts or request session history. Only explicit preference changes
// leave the window. No requests. Only a visible quota may schedule a one-shot expiry.
function mountUsageCapsule(schedule) {
  let box, bar, fields, listener=false, flags='', sample=null, renderMeter=null;
  let view=null, displayed=null, relayed=null;
  let scope, vial, capacityField, summary;
  let limits=null;
  const showWindow=()=>config.contextCapsule && config.contextVial;
  const enabled=()=>config.statsLayout!=='off' && (config.cacheHitRate || config.outputTps || config.contextCapsule);
  // Keep numeric readings in this window only. A UUID on the active page
  // can identify a detached chat even when it has no selected sidebar row.
  const history=new Map();
  function remember(thread,reading){
    history.delete(thread);
    history.set(thread,reading);
    if(history.size>256)history.delete(history.keys().next().value);
  }
  const keepCache=(fresh,prior)=>fresh?.rate!=null?fresh:(prior??fresh??null);
  const size=new ResizeObserver(schedule);
  const observedSlots=new Set();
  let lastFit='';
  function observeSlots(nodes){
    for(const n of observedSlots)if(!nodes.has(n)){size.unobserve(n);observedSlots.delete(n);}
    for(const n of nodes)if(!observedSlots.has(n)){size.observe(n);observedSlots.add(n);}
  }
  const identity=new MutationObserver(invalidate);
  const currentPage=()=>taskPage(box,box?.closest('main') || box?.parentElement);
  function invalidate(){
    view=null;
    if(listener)schedule();
  }
  function checkView(){
    if(view && (view.node?.isConnected===false || view.row?.isConnected===false))invalidate();
  }
  function reset(){
    closeDetails();
    identity.disconnect();
    sample=view=displayed=summary=limits=null;
    if(capacityField)capacityField.parentElement.hidden=true;
    if(vial){
      vial.removeAttribute('data-level');
      vial.style.removeProperty('--cp-level');
    }
    fields?.cache?.parentNode?.removeAttribute('aria-label');
    for(const field of Object.values(fields||{})){
      if(field.textContent!=='—')field.textContent='—';
    }
  }
  // Read the latest visible key once for the whole capsule, never per field
  // or tooltip. A synchronous host report can precede observer delivery.
  function locate(){
    identity.disconnect();
    const page=currentPage();
    if(!page || inactiveSurface(box))return view=null;
    const nodes=page.querySelectorAll(taskKeyNode);
    let node=null;
    for(let i=nodes.length-1;i>=0;i--){
      if(!inactiveSurface(nodes[i])){node=nodes[i];break;}
    }
    const row=selectedTaskRow(box);
    if(row)identity.observe(row,{attributes:true,attributeFilter:['data-app-action-sidebar-thread-id',
      'data-app-action-sidebar-thread-selected','data-app-action-sidebar-thread-host-id']});
    const key=taskKey(node)||'';
    return view={page,node,key,row,thread:rowThread(row),uuid:taskUUID(key)};
  }
  function accepts(v,thread,turn){
    if(!v)return false;
    if(!v.key)return v.thread===thread;
    return v.key===turn && (v.uuid || !v.thread || v.thread===thread);
  }
  function retained(v){
    if(!v?.uuid)return null;
    const matches=entry=>entry && (entry.turn===v.key || entry.nextTurn===v.key);
    if(v.thread){
      const entry=history.get(v.thread);
      return matches(entry)?entry:null;
    }
    let found=null;
    for(const entry of history.values()){
      if(!matches(entry))continue;
      if(found)return null; // Ambiguous across hosts.
      found=entry;
    }
    return found;
  }
  function reading(){
    if(!listener || (!sample && !history.size))return displayed=null;
    const v=view||locate();
    if(sample && (sample.page!==v?.page || sample.node!==v?.node ||
        !accepts(v,sample.thread,sample.turn)))sample=null;
    const next=sample || retained(v);
    if(displayed && displayed.thread!==next?.thread)closeDetails();
    return displayed=next;
  }
  function cacheData(counts){
    if(!config.cacheHitRate)return null;
    const input=counts?.inputTokens, cached=counts?.cachedInputTokens;
    if(!Number.isSafeInteger(input) || !Number.isSafeInteger(cached) || cached<0 || cached>input)return null;
    return {input,cached,rate:input>0?cached/input*100:null};
  }
  const format=v=>v==null?'—':Math.round(v*10)/10+'%';
  let details=null;
  function closeDetails(){
    if(!details)return;
    details.trigger.removeAttribute('aria-describedby');
    details.panel.remove();
    if(details.timeout)clearTimeout(details.timeout);
    if(details.leaveTimer)clearTimeout(details.leaveTimer);
    box?.removeEventListener('beforeinput',closeDetails,true);
    box?.removeEventListener('compositionstart',closeDetails,true);
    details=null;
    win.removeEventListener('keydown',dismiss,true);
    win.removeEventListener('resize',positionDetails);
    win.removeEventListener('blur',closeDetails);
    win.removeEventListener('pointerdown',outsideDetails,true);
    box?.removeEventListener('scroll',closeDetails);
  }
  function outsideDetails(ev){
    if(details && !bar?.contains(ev.target) && !details.panel.contains(ev.target))closeDetails();
  }
  function dismiss(ev){
    if(ev.key==='Escape' && !ev.isComposing){
      ev.preventDefault();ev.stopPropagation();closeDetails();
    }
  }
  function positionDetails(){
    if(!details)return;
    const {trigger,panel}=details;
    const r=trigger.getBoundingClientRect();
    if(!r.width || !r.height)return closeDetails();
    const bounds=box.getBoundingClientRect();

    // Leave the draft and all native controls clear. Prefer a scrollable
    // card above the whole composer to covering a long draft with the tube.
    const outer=Math.max(bounds.top,innerHeight-bounds.bottom)>=185;
    const top=outer?bounds.top:r.top;
    const bottom=outer?bounds.bottom:r.bottom;
    const above=top>=innerHeight-bottom;
    const room=Math.max(1,Math.floor((above?top:innerHeight-bottom)-16));
    const z=panel.currentCSSZoom || 1;
    panel.style.maxHeight=room/z+'px';
    panel.style.maxWidth=Math.max(1,innerWidth-16)/z+'px';
    const w=panel.offsetWidth*z,h=panel.offsetHeight*z;
    const start=bounds.width>=w?Math.max(8,Math.min(innerWidth-w-8,bounds.left)):8;
    const end=bounds.width>=w?Math.min(innerWidth-8,bounds.right):innerWidth-8;
    const align=details.update?bar.getBoundingClientRect():r;
    panel.dataset.side=above?'top':'bottom';
    panel.style.left=Math.max(start,Math.min(align.left+(align.width-w)/2,end-w))/z+'px';
    panel.style.top=Math.max(8,Math.min(above?top-h-8:bottom+8,innerHeight-h-8))/z+'px';
  }
  function updateDetails(){
    if(!details)return;
    if(details.update){
      // A focus event may arrive one frame before fresh account readings.
      // Render a genuinely empty card instead of keeping old values.
      // Resolve the account from the active host only. Never guess a remote host.
      const row=view?.row||selectedTaskRow(box);
      const host=displayed?.host || row?.dataset.appActionSidebarThreadHostId ||
        row?.dataset.appActionSidebarThreadId?.split(':')[0];
      const active=host && limits?.host===host?limits.values:null;
      details.update({band:'normal',...summary,limits:active});
      if(details.timeout)clearTimeout(details.timeout);
      const now=Date.now();
      const expires=Math.min(...Object.values(active||{}).map(x=>x.expires).filter(t=>t>now));
      // Only an open card needs a wake-up at an actual limit reset.
      if(expires-now<2147483647)details.timeout=setTimeout(updateDetails,expires-now+10);
      positionDetails();return;
    }
    for(const [scope,row] of Object.entries(details.rows)){
      const data=displayed?.[scope];
      const value=format(data?.rate);
      const tokens=data ? data.cached.toLocaleString('en-US')+' / '+data.input.toLocaleString('en-US') : '— / —';
      if(row.value.textContent!==value)row.value.textContent=value;
      if(row.tokens.textContent!==tokens)row.tokens.textContent=tokens;
      row.fill.style.width=(data?.rate??0)+'%';
      setAttr(row.item,'data-current',config.cacheScope===scope?'true':null);
    }
    positionDetails();
  }
  function bindDetails(trigger,windowCard=false,keyboard=true){
    if(!windowCard){
      trigger.tabIndex=0;
      trigger.setAttribute('role','button');
      const switchScope=ev=>{
        if(!ev.isTrusted || disposed || !trigger.isConnected || !config.enabled ||
           ev.isComposing || ev.metaKey || ev.ctrlKey || ev.altKey || ev.shiftKey)return;
        if(ev.type==='keydown' && ev.key!=='Enter' && ev.key!==' ')return;
        ev.preventDefault();
        ev.stopPropagation();
        if(!ev.repeat)patchConfig({cacheScope:config.cacheScope==='request'?'session':'request'});
      };
      trigger.onclick=trigger.onkeydown=switchScope;
    }else if(keyboard){
      trigger.tabIndex=0;
      trigger.setAttribute('role','group');
    }
    const leave=ev=>{
      if(details?.trigger!==trigger || trigger.matches(':focus-visible'))return;
      const next=ev.relatedTarget;
      if(next instanceof Node && (details.panel.contains(next) || trigger.contains(next)))return;
      // The pointer crosses a gap above the input. A transparent bridge here
      // would prevent selecting text underneath the popup.
      if(ev.currentTarget===details.panel || !next)return closeDetails();
      clearTimeout(details.leaveTimer);
      details.leaveTimer=setTimeout(closeDetails,210);
    };
    function cachePanel(){
      const panel=el('div','cp-cache-details',el('div','cp-cache-heading',
        el('strong','',text('缓存命中率','Cache hit rate')),
        el('span','',text('已缓存 / 总输入 · token','Cached / input · tokens'))));
      panel.id='codex-prism-cache-details';
      panel.setAttribute('role','tooltip');
      const rows={};
      for(const [scope,label] of [['session',text('会话累计','Session')],['request',text('本次请求','Latest request')]]){
        const value=el('strong'), tokens=el('span','cp-cache-tokens'), fill=el('i');
        const item=el('div','cp-cache-line',el('span','',label),value,tokens,el('span','cp-cache-track',fill));
        rows[scope]={item,value,tokens,fill};
        panel.append(item);
      }
      panel.append(el('div','cp-cache-hint',text('点击缓存切换统计范围','Click Cache to switch scope')));
      return {panel,rows};
    }
    function show(){
      if(disposed || doc.hidden || !trigger.isConnected || !config.enabled)return;
      if(details?.trigger===trigger){clearTimeout(details.leaveTimer);return;}
      closeDetails();
      const content=windowCard?studioUsagePanel(format):cachePanel();
      const {panel}=content;
      details={trigger,...content};
      doc.body.append(panel);
      trigger.setAttribute('aria-describedby',panel.id);
      panel.onpointerleave=leave;
      panel.onpointerenter=()=>{if(details)clearTimeout(details.leaveTimer);};
      box.addEventListener('beforeinput',closeDetails,true);
      box.addEventListener('compositionstart',closeDetails,true);
      win.addEventListener('keydown',dismiss,true);
      win.addEventListener('resize',positionDetails);
      win.addEventListener('blur',closeDetails);
      win.addEventListener('pointerdown',outsideDetails,true);
      box.addEventListener('scroll',closeDetails,{passive:true});
      updateDetails();
    }
    trigger.onpointerenter=trigger.onfocus=show;
    trigger.onpointerleave=leave;
    trigger.onblur=()=>{if(details?.trigger===trigger)closeDetails();};
  }
  function onUsage(event){
    const msg=event.data;
    if(msg?.type!=='mcp-notification' || event.source!==win || event.origin!==win.location.origin ||
       disposed || !config.enabled || !box?.isConnected)return;
    if(msg.method==='account/updated'){
      history.clear();reset();schedule();return;
    }
    if(doc.hidden)return;
    const host=msg.hostId??'local';
    if(typeof host!=='string' || !host || host.length>256)return;
    if(msg.method==='account/rateLimits/updated'){
      if(!showWindow())return;
      const values=studioQuota(msg.params);
      if(values){
        limits={host,values};
        if(details?.update)updateDetails();
      }
      return;
    }
    if(msg.method!=='thread/tokenUsage/updated' && msg.method!=='turn/started')return;
    const {threadId:id,turnId,turn,tokenUsage}=msg.params||{};
    const key=turnId || turn?.id;
    if(![id,key].every(s=>typeof s==='string' && /^[\w-]{1,100}$/.test(s)))return;
    const thread=taskThread(msg.hostId,id);
    const saved=history.get(thread);
    if(msg.method==='turn/started'){
      // A start can precede React committing the new turn. Do not move the
      // timing baseline, or show another thread's readings, on this hint.
      if(saved && taskUUID(key)){
        saved.nextTurn=key;
        if(!view || view.key===key)invalidate();
      }
      return;
    }
    const before=view, v=locate();
    if(!accepts(v,thread,key)){
      if(before?.node!==v?.node || before?.key!==v?.key || before?.thread!==v?.thread)schedule();
      return;
    }
    // The host supplies an inclusive cumulative total. Never add snapshots
    // or average percentages across requests of different sizes.
    const session=cacheData(tokenUsage?.total), request=cacheData(tokenUsage?.last);
    const total=tokenUsage?.total?.outputTokens;
    const count=v=>Number.isSafeInteger(v) && v>=0;
    // The native context ring may be turned off; derive the same percentage
    // from the latest request's token usage and the reported context window.
    let context=null;
    const capacity=tokenUsage?.modelContextWindow;
    const last=tokenUsage?.last;
    const used=count(last?.totalTokens) ? last.totalTokens :
      count(last?.inputTokens) && count(last?.outputTokens) ? last.inputTokens+last.outputTokens : null;
    if(config.contextCapsule && count(capacity) && capacity>0 && count(used))context=Math.min(100,used/capacity*100);
    let at=performance.now();
    const prev=sample?.turn===key && sample.thread===thread && sample.page===v.page && sample.node===v.node ? sample : null;
    let speed=null;
    if(config.outputTps && count(total) && count(prev?.total)){
      const elapsed=at-prev.at;
      // A cache-only update must not restart the output timer.
      if(total===prev.total){at=prev.at;if(v.uuid)speed=prev.speed;}
      // Bursts during reconnect are not meaningful timing samples.
      if(total>prev.total && elapsed>=250)speed=(total-prev.total)*1000/elapsed;
    }
    // Only an exact, visible UUID permits borrowing earlier readings.
    // An ambiguous row/short ID can supply fresh counters but no history.
    const prior=v.uuid?saved:null;
    const exact=v.uuid && context!=null?{used:Math.min(used,capacity),capacity}:null;
    const data={thread,host,turn:key,usage:exact,session:keepCache(session,prior?.session),
      request:keepCache(request,prior?.request),speed:speed??prior?.speed??null,
      context:v.uuid ? context??prior?.context??null : null};
    if(v.uuid || (!taskUUID(saved?.turn) && (session?.rate!=null || request?.rate!=null || speed!=null))){
      remember(thread,data);
    }
    sample={...data,page:v.page,node:v.node,total:config.outputTps?total:null,at};
    schedule();
  }
  function unmount(){
    endRelay();
    closeDetails();
    size.disconnect();observedSlots.clear();lastFit='';
    bar?.remove();
    bar=fields=renderMeter=vial=capacityField=summary=null;
  }
  function visibility(){
    if(doc.hidden)reset();
    else invalidate();
  }
  function release(){
    if(listener)win.removeEventListener('message',onUsage);
    doc.removeEventListener('visibilitychange',visibility);
    listener=false;
    if(disposed || !config.enabled || !enabled())history.clear();
    reset();unmount();box=null;flags='';
  }
  function apply(next){
    // React may keep the same editor (and a multiline draft) across routes.
    // Include placement so a thread meter can't survive a return to ChatGPT.
    const chatHome=!!next?.closest('[data-cp-home-placement="chatgpt"]');
    const options=[chatHome,config.hideNativeRing,config.contextCapsule,config.cacheHitRate,config.outputTps,
      config.statsLayout,config.contextVial,config.language,de.lang].join('/');
    const scopeChanged=scope!==config.cacheScope;
    scope=config.cacheScope;
    if(box===next && flags===options){
      // Keep the keyboard focus and the comparison open across scope changes.
      if(scopeChanged && listener)schedule();
      if(view && view.page!==currentPage())invalidate();
      else checkView();
      return;
    }
    if(box!==next)release();
    else unmount();
    box=next;flags=options;
    if(!box)return;
    const needed=enabled();
    if(!needed)history.clear();
    if(!showWindow())limits=null;
    if(!config.outputTps && sample){sample.total=null;sample.speed=null;}
    if(!config.cacheHitRate && sample)sample.session=sample.request=null;
    if(needed!==listener){
      listener=needed;
      if(needed){
        win.addEventListener('message',onUsage);
        doc.addEventListener('visibilitychange',visibility);
      }else{
        win.removeEventListener('message',onUsage);
        doc.removeEventListener('visibilitychange',visibility);
        reset();
      }
    }
    schedule();
  }
  function relay(el,type){
    const r=el.getBoundingClientRect();
    el.dispatchEvent(new PointerEvent(type,{bubbles:type!=='pointerleave',cancelable:true,pointerType:'mouse',
      clientX:r.x+r.width/2,clientY:r.y+r.height/2}));
  }
  function endRelay(){
    if(!relayed)return;
    const el=relayed;
    relayed=null;
    relay(el,'pointerout');relay(el,'pointerleave');
  }
  function build(metric){
    fields={};
    bar=el('span','cp-usage');
    bar.dataset.cpMetric=metric;
    // Do not move the measured toolbar while sizing a newly created bar.
    bar.dataset.cpStats='inline';
    bar.setAttribute('role','group');
    bar.setAttribute('aria-label',text('对话用量','Conversation usage'));
    const add=(name,label,hint,suffix=false)=>{
      const value=el('b','', '—');
      const caption=el('span','',label);
      const part=el('span','cp-usage-'+name,...(suffix?[value,caption]:[caption,value]));
      if(name==='cache' || name==='speed')part.prepend(icon(name==='cache'?'memory':'motion',14));
      if(name==='cache')bindDetails(part);
      else if(showWindow())bindDetails(part,true,name==='context' || !!metric);
      else part.title=hint;
      fields[name]=value;
      bar.append(part);
      return part;
    };
    if(config.cacheHitRate && (!metric || metric==='cache'))add('cache',text('缓存','Cache'));
    if(config.outputTps && (!metric || metric==='speed'))add('speed','tok/s',text(
      '最近两次用量回报之间的平均输出速度，含等待时间','Output tokens per second between the latest two reports, including waits'),true);
    if(config.contextCapsule && (!metric || metric==='context')){
      if(showWindow() && !metric){
        capacityField=el('strong');
        const part=el('span','cp-usage-limit',el('span','',text('上限','Limit')),capacityField);
        part.hidden=true;
        bindDetails(part,true,false);
        bar.append(part);
      }
      const chip=add('context',text('上下文','Context'),text('当前上下文用量','Current context usage'));
      if(config.contextVial){
        vial=el('i','cp-vial');
        vial.setAttribute('aria-hidden','true');
        chip.prepend(vial);
      }else{
        // Only use the native fallback when the Studio panel is turned off.
        chip.addEventListener('pointerenter',()=>{
          if(!renderMeter?.isConnected)return;
          chip.removeAttribute('title');
          relayed=renderMeter;
          relay(renderMeter,'pointerover');relay(renderMeter,'pointermove');
        });
        chip.addEventListener('pointerleave',endRelay);
      }
    }
    box.append(bar);
    size.observe(bar);
  }
  function render(meter,model,percent,band){
    if(!box || !enabled())return;
    // The entire editor row belongs to the draft, even before typing. Keep
    // listening for usage while the bar and its hover targets are absent.
    if(box.closest('[data-cp-home-placement="chatgpt"]') ||
        box.dataset.composerLayout==='single-line' ||
        box.querySelector('[data-composer-input-layout="single-line"],[data-composer-layout="single-line"]')){
      unmount();return;
    }
    if(!meter && ((!model && !displayed) || !studioThreadComposer(box))){
      unmount();return;
    }
    const toolbar=box.querySelector('[data-composer-body]');
    const candidates=[meter,model].filter(Boolean).map(n=>[n,n.getBoundingClientRect()])
      .filter(([,r])=>r.width>0 && r.height>0).sort((a,b)=>a[1].left-b[1].left);
    const target=candidates[0]?.[0] || toolbar;
    const tr=toolbar?.getBoundingClientRect();
    const slot=candidates[0]?.[1] || (tr && {left:tr.right,top:tr.top,height:tr.height,width:tr.width});
    const y=slot && slot.top+slot.height/2;
    const zoom=box.currentCSSZoom || 1;
    // Also handle clients without layout markers. Prefer the visible scroll
    // frame over the full height of a scrolled document.
    if(slot?.width && slot.height){
      const editor=box.querySelector(editorLayout)?.getBoundingClientRect();
      if(editor?.width && editor.height && editor.bottom>y-12*zoom && editor.top<y+12*zoom){
        unmount();return;
      }
    }
    const cache=displayed?.[config.cacheScope]?.rate, rate=displayed?.speed;
    // Compact mode always occupies one slot. Prefer a real reading to a
    // placeholder, never substitute an unselected metric or scope.
    const preferred=
      config.contextCapsule && percent!=null?'context':
      config.cacheHitRate && cache!=null?'cache':
      config.outputTps && rate!=null?'speed':
      config.contextCapsule?'context':config.cacheHitRate?'cache':'speed';
    const metric=config.statsLayout==='compact'?preferred:'';
    if(!bar?.isConnected || bar.dataset.cpMetric!==metric){unmount();build(metric);}
    if(renderMeter!==meter)endRelay();
    renderMeter=meter||null;
    const put=(field,value)=>{
      if(field && field.textContent!==value)field.textContent=value;
    };
    put(fields.context,format(percent));
    if(vial){
      const level=percent==null?null:format(percent);
      if(vial.getAttribute('data-level')!==level){
        setAttr(vial,'data-level',level);
        if(level)vial.style.setProperty('--cp-level',level);
        else vial.style.removeProperty('--cp-level');
      }
    }
    put(fields.cache,format(cache));
    if(fields.cache){
      const request=config.cacheScope==='request';
      const caption=request?text('本次请求','Latest request'):text('会话累计','Session');
      const change=request?text('切换到会话累计','Switch to session'):text('切换到本次请求','Switch to latest request');
      setAttr(fields.cache.parentNode,'aria-label',text('缓存命中率','Cache hit rate')+' · '+caption+' '+format(cache)+' · '+change);
    }
    const speed=rate==null?null:rate<0.1?'<0.1':rate.toFixed(rate<100?1:0);
    put(fields.speed,speed??'—');
    if(fields.speed)setAttr(fields.speed.parentNode,'data-estimate',speed!=null && rate>=.1?'':null);
    // A native ring may report an integer. Only pair it with counts that
    // round to the same reading. Never reverse-engineer tokens from a percent.
    const exact=displayed?.usage;
    const agrees=exact && percent!=null && Math.abs(exact.used*100/exact.capacity-percent)<=.500001;
    const usage=agrees?exact:null;
    if(capacityField){
      const cap=usage?.capacity;
      setAttr(capacityField.parentNode,'hidden',cap?null:'');
      put(capacityField,!cap?'':cap<1000?String(cap):cap<1000000?Math.round(cap/100)/10+'k':Math.round(cap/100000)/10+'M');
    }
    summary={percent,usage,model,band,rate:speed,hit:cache};
    if(fields.context)setAttr(fields.context.parentNode,'aria-label',text('上下文窗口 ','Context window ')+format(percent));
    setAttr(bar,'data-cp-band',band);
    // Measure the actual toolbar gap, including model and approval controls.
    // Never insert a second row or move native controls to fit a reading.
    const rect=box.getBoundingClientRect();
    const slots=new Set([target,meter,model,toolbar].filter(Boolean));
    let inline=false;
    if(slot?.width && slot.height && getComputedStyle(box).position!=='static'){
      let edge=rect.left+8*zoom, end=Math.min(rect.right,slot.left)-8*zoom;
      const leftGroup=box.querySelector('[data-composer-leading-controls]');
      if(leftGroup)slots.add(leftGroup);
      // Other progress rings can precede the context control without being buttons.
      for(const item of box.querySelectorAll('button,[role="button"],[data-composer-leading-controls],'+editorLayout+',[data-composer-trailing-controls] '+composerRing)){
        if(bar.contains(item) || item===target)continue;
        const r=item.getBoundingClientRect();
        if(!item.matches(editorLayout))slots.add(item);
        if(!r.width || !r.height || r.left>=slot.left || r.bottom<=y-12*zoom || r.top>=y+12*zoom)continue;
        // Ignore a flex spacer spanning the free gap, not the actual buttons inside it.
        if(item===leftGroup && item.querySelector('button,[role="button"]') && r.right>=end)continue;
        if(item.closest('[data-composer-trailing-controls]'))end=Math.min(end,r.left-6*zoom);
        else edge=Math.max(edge,r.right+6*zoom);
      }
      const space=end-edge;
      // Keep the fitted size stable across ResizeObserver feedback. No measuring
      // clones or window-width cutoffs: names, locale and token lengths vary.
      // Tabular numerals share a width. New values with the same number of
      // digits do not require cycling through every density on each update.
      const shape=[capacityField?.textContent,format(percent),format(cache),speed].join('/').replace(/\d/g,'0');
      const fitKey=[space,zoom,preferred,shape,bar.dataset.cpMetric].join('/');
      const fits=()=>bar.getBoundingClientRect().width<=space-.5 && bar.scrollWidth<=bar.clientWidth+1;
      if(space>=36*zoom && y>=rect.top+12*zoom && y<=rect.bottom-12*zoom){
        if(lastFit===fitKey && bar.dataset.cpStats==='hidden')inline=false;
        else if(lastFit===fitKey && bar.dataset.cpStats==='inline' && fits())inline=true;
        else{
          setAttr(bar,'data-cp-stats','inline');
          setAttr(bar,'data-cp-priority',preferred);
          // Pair drops speed, so skip that step if it is the only live value.
          const densities=metric?[null,'one']:preferred==='speed'?[null,'snug','tight','one']:[null,'snug','tight','pair','one'];
          for(const density of densities){
            setAttr(bar,'data-cp-fit',density);
            if(fits()){inline=true;break;}
          }
        }
        lastFit=fitKey;
        if(inline){
          bar.style.left=((end-rect.left)/zoom-box.clientLeft+box.scrollLeft)+'px';
          bar.style.top=((y-rect.top)/zoom-box.clientTop+box.scrollTop)+'px';
        }
      }else lastFit='';
    }else lastFit='';
    observeSlots(slots);
    if(!inline){setAttr(bar,'data-cp-stats','hidden');closeDetails();return;}
    updateDetails();
  }
  return {apply,render,release,reading,invalidate,checkView};
}

function mountComposerControls(onPicker) {
  const usageBar=mountUsageCapsule(schedule);
  let expanded=false, held=false, pending=false;
  let box, meter, tip, strip, frame=0, railDirty=false;
  const traySel='[data-composer-attachments]';
  const tileSel='[class~="group/composer-attachment"],[data-composer-attachment],.composer-attachment-surface';
  const controls='[data-composer-trailing-controls],[data-composer-leading-controls],[data-composer-body] button,'+menuTrigger+','+contextGauge;
  const removeSel=':is(button,[role="button"]):is([aria-label*="移除"],[aria-label*="删除"],[aria-label*="刪除"],[aria-label*="Remove" i],[aria-label*="Delete" i],[title^="移除"],[title^="删除"],[title^="Remove" i],[data-attachment-remove],[data-testid*="remove-attachment"])';
  const marked=new Set();
  const resize=new ResizeObserver(()=>{railDirty=true;schedule();});
  const changes=new MutationObserver(events=>{
    for(const ev of events) {
      if(ev.attributeName==='data-composer-layout' || ev.attributeName==='data-composer-input-layout'){
        schedule();continue;
      }
      if (ev.target.closest?.('.ProseMirror,.cp-rig-mascot-actor,.cp-usage')) continue;
      const nodes=[...ev.addedNodes,...ev.removedNodes];
      const affects=selector=>ev.target.closest?.(selector) ||
        nodes.some(n=>n.nodeType===1 && (n.matches(selector)||n.querySelector(selector)));
      if (affects(traySel)) {railDirty=true;schedule();}
      else if(ev.target===meter || affects(controls+','+editorLayout)) schedule();
    }
  });
  function schedule(){
    if(held){pending=true;return;}
    if(box && !frame && !disposed) frame=requestAnimationFrame(update);
  }
  function scrollHold(value){
    held=value;
    if(held && frame){
      cancelAnimationFrame(frame);frame=0;pending=true;
    }else if(!held && pending){
      pending=false;schedule();
    }
  }
  function unmarkTip(){
    tip?.removeAttribute('data-cp-context-panel');
    tip?.style.removeProperty('--cp-usage');
    tip=null;
  }
  function activeControl(node){
    // Prism's own hide-ring option preserves geometry and must not lose the reading.
    const masked=node===meter && node.dataset.cpContextSource==='prism';
    return !inactiveSurface(node) && node.checkVisibility({visibilityProperty:!masked,opacityProperty:true});
  }
  function contextControl(model){
    for(const node of box.querySelectorAll(contextGauge)){
      if(!node.closest(editorLayout+','+traySel) && activeControl(node))return node;
    }
    // Older builds sometimes supply only a percentage. An unrelated download
    // or quota ring must never be recolored, hidden or receive tooltip events.
    const group=model?.parentElement;
    if(!group)return null;
    const rings=[...group.querySelectorAll(composerRing)].filter(activeControl);
    if(rings.length!==1)return null;
    const label=rings[0].getAttribute('aria-label');
    return /^\s*\d{1,3}(?:[.,]\d+)?\s*[%％]\s*$/.test(label) ? rings[0] : null;
  }
  function gauge() {
    const model=[...box.querySelectorAll('[data-selected-reasoning-effort],[data-composer-navigation-target="reasoning"]')].find(activeControl);
    const trigger=contextControl(model);
    if (meter!==trigger) {
      meter?.removeAttribute('data-cp-context');
      meter?.removeAttribute('data-cp-context-source');
      meter=trigger;
    }
    const label=meter?.getAttribute('aria-label') || '';
    const percentage=label.match(/(\d{1,3}(?:[.,]\d+)?)\s*[%％]/);
    let usage=percentage ? Math.min(100,Number(percentage[1].replace(',','.'))) : null;
    const data=usageBar.reading();
    if(usage==null && config.contextCapsule)usage=data?.context??null;
    const band=usage>=92?'high':usage>=80?'near':'normal';
    if (meter) {
      setAttr(meter,'data-cp-context',band);
      setAttr(meter,'data-cp-context-source',config.hideNativeRing?'prism':null);
    }
    usageBar.render(meter,model,usage,band);
    const current=usage==null || !meter ? null : (meter.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean)
      .map(id=>doc.getElementById(id)).find(n=>n?.matches('[role="tooltip"]:not([hidden])')) || null;
    // Read expansion from the current box so dismissed or replaced triggers
    // (including keyboard-opened permissions) cannot leave the optics on hold.
    // Descriptions may persist after hover. Only expanded menus warrant
    // a sustained hold. Tooltip changes get the short transition budget.
    const open=!!box.querySelector(':is('+menuTrigger+')[aria-expanded="true"]');
    if (open!==expanded || tip!==current) {expanded=open;onPicker(open);}
    if (tip!==current) { unmarkTip(); tip=current; }
    if (!tip) return;
    setAttr(tip,'data-cp-context-panel',band);
    tip.style.setProperty('--cp-usage',usage+'%');
  }

  function mark(el,attr){
    marked.add(el);
    setAttr(el,'data-cp-'+attr,'');
  }
  function clearRail(){
    for(const el of marked) {
      for(const key of ['rail','tile','thumb','remove','remove-wrap']) el.removeAttribute('data-cp-'+key);
      el.style.removeProperty('--cp-thumb-size');
    }
    marked.clear();
  }
  function reveal(tile){
    if(!strip || !tile || strip.scrollWidth<=strip.clientWidth) return;
    const outer=strip.getBoundingClientRect(), inner=tile.getBoundingClientRect();
    const shift=inner.right>outer.right-9 ? inner.right-outer.right+10 :
      inner.left<outer.left+9 ? inner.left-outer.left-10 : 0;
    if (Math.abs(shift)>1) strip.scrollBy({left:shift,behavior:'instant'});
  }
  function rail() {
    const tray=box.querySelector(traySel);
    const nodes=tray?[...tray.querySelectorAll(tileSel)]:[];
    const markers=nodes.filter(n=>!n.parentElement?.closest(tileSel) && n.getClientRects().length);
    if (!markers.length && tray) {
      for(const img of tray.querySelectorAll('img,video')) {
        const card=img.parentElement;
        if(img.offsetWidth>=60 && card && card!==tray &&
          !card.hasAttribute('data-composer-attachments-scroll-container') &&
          card.querySelectorAll('img,video').length===1) markers.push(card);
      }
    }
    // A preview and its remove button can be siblings. Use a separate
    // containing block per card, never the row shared by multiple previews.
    const tiles=[...new Set(markers.map(n=>{
      for(let outer=n.parentElement;outer && outer!==tray && !outer.hasAttribute('data-composer-attachments-scroll-container');outer=outer.parentElement){
        if (n.querySelector(removeSel) || markers.some(m=>m!==n && outer.contains(m))) break;
        if (outer.querySelector(removeSel) && outer.offsetWidth<=n.offsetWidth+18) return outer;
      }
      return n;
    }))];
    const tail=tiles.at(-1);
    // A removal or a responsive resize can change the last visible card
    // without adding a new attachment. Preserve the user's scroll position.
    const added=tail && !marked.has(tail);
    // Width measurements must start from the host's own boxes after removal.
    clearRail();
    if(!tail) {
      if(strip) resize.unobserve(strip);
      strip=null;
      return;
    }
    let row=tail.parentElement;
    while (row!==tray && !tiles.every(el=>row.contains(el))) row=row.parentElement;
    let viewport=tray.querySelector('[data-composer-attachments-scroll-container]');
    for(let el=row;el && el!==tray;el=el.parentElement) {
      if (/^(auto|scroll)$/.test(getComputedStyle(el).overflowX)) {viewport=el;break;}
    }
    viewport ||= row;
    if(strip!==viewport) {
      if(strip) resize.unobserve(strip);
      strip=viewport;
      resize.observe(strip);
    }
    const rowStyle=getComputedStyle(row);
    const gap=parseFloat(rowStyle.columnGap)||8;
    const inset=Math.max(12,parseFloat(rowStyle.paddingInlineStart)||0,parseFloat(rowStyle.paddingInlineEnd)||0);
    const count=Math.min(6,tiles.length);
    const space=Math.min(strip.clientWidth||box.clientWidth,tray.clientWidth||box.clientWidth,box.clientWidth);
    const dim=Math.max(76,Math.floor((space-2*inset-gap*(count-1)-4)/count));
    const records=tiles.map(tile=>{
      const rect=tile.getBoundingClientRect();
      const square=rect.width>=60 && rect.width<190 && Math.abs(rect.width-rect.height)<16;
      const staticTile=getComputedStyle(tile).position==='static';
      const targets=[];
      // Only shrink square media, never a rectangular file name, chip or control.
      if (square && rect.width>dim) {
        for(let el=tile;el && el!==row;el=el.parentElement) {
          const r=el.getBoundingClientRect();
          if(Math.abs(r.width-rect.width)<6 && Math.abs(r.height-rect.height)<6) targets.push(el);
        }
      }
      const remove=tile.querySelector(removeSel) ||
        [...tile.querySelectorAll('button[aria-label],[role="button"][aria-label]')].find(n=>{
          const r=n.getBoundingClientRect();
          return r.width>0 && r.width<=32 && r.height<=32 && getComputedStyle(n).position==='absolute';
        });
      const wrapper=remove?.parentElement;
      const absolute=wrapper && wrapper!==tile && getComputedStyle(wrapper).position==='absolute' &&
        wrapper.offsetWidth<=40 && wrapper.offsetHeight<=40;
      return {tile,targets,remove,staticTile,cover:absolute?wrapper:null};
    });
    mark(strip,'rail');
    for(const {tile,targets,remove,cover,staticTile} of records) {
      mark(tile,'tile');
      if (staticTile) setAttr(tile,'data-cp-tile','relative');
      for(const node of targets) {
        mark(node,'thumb');
        node.style.setProperty('--cp-thumb-size',dim+'px');
      }
      if(remove) mark(remove,'remove');
      if(cover) mark(cover,'remove-wrap');
    }
    if (added) reveal(tail);
  }
  function update(){
    frame=0;
    if (!box?.isConnected || disposed) return;
    gauge();
    if (railDirty) {railDirty=false;rail();}
  }
  function focus(ev) {
    const tile=ev.target.closest?.('[data-cp-tile]');
    if(tile && strip?.contains(tile)) reveal(tile);
  }
  function release(){
    cancelAnimationFrame(frame);frame=0;
    usageBar.release();
    changes.disconnect();resize.disconnect();
    box?.removeEventListener('focusin',focus);
    meter?.removeAttribute('data-cp-context');
    meter?.removeAttribute('data-cp-context-source');
    clearRail();unmarkTip();
    box=meter=strip=null;expanded=false;
  }
  function apply(next) {
    if (box===next) {if(box)usageBar.apply(box);return;}
    release();
    if(!next) return;
    box=next;
    usageBar.apply(box);
    railDirty=true;
    changes.observe(box,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-describedby','aria-label','aria-expanded','aria-hidden','hidden','data-context-usage','data-visible-attachments','data-composer-layout','data-composer-input-layout']});
    resize.observe(box);
    box.addEventListener('focusin',focus);
    update();
  }
  return {apply,scrollHold,destroy:release,turnChanged:usageBar.invalidate,checkView:usageBar.checkView};
}
