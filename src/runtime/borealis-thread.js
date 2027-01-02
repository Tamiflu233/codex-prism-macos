/* Studio 732 · modified 2027-01-03 · GPL-3.0-only */
/* Studio 724 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 722 · modified 2027-01-02 · GPL-3.0-only */
// Studio 720 · modified 2027-01-02 · GPL-3.0-only
// Keep the selected face across thread changes in this window only.
let clayThreadAnalog=false;

// Studio 716 · 2027-01-01 · GPL-3.0-only
// This header is a sibling in the native flow, never an overlay on a turn.
function mountClayThread(){
  const timeline='[data-app-action-timeline-scroll],.thread-scroll-container';
  const turn='[data-turn-transcript],[data-content-search-turn-key],[data-chatgpt-conversation-turn]';
  const virtual='[data-virtualized],[data-virtuoso-scroller],[data-virtualizer]';
  function svg(tag,cls,attrs={}){
    const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);
    n.setAttribute('class',cls);
    for(const [name,value] of Object.entries(attrs))n.setAttribute(name,value);
    return n;
  }
  // Two compact, rounded numeral rows without loading a webfont. The
  // semantic time and accessible button name remain plain local time.
  const numerals=[
    'M5 2Q2 2 2 7V9Q2 14 5 14T8 9V7Q8 2 5 2Z',
    'M2 4.5L5.8 2V14',
    'M2 5C2.6 .45 9 .9 8 5.5C7.7 7.2 6 9 1.9 14H8.2',
    'M2 4C3.4 1 8 1.4 8 4.8Q8 7 5.1 7.8C9.6 8 9 14 5 14Q2.8 14 1.8 12',
    'M6.8 14V2L1.4 10H8.5',
    'M8 2H2.7L2.3 7.4C6 5.6 8.3 7.8 8.2 10.5C8 14.1 4.2 15.3 1.8 12.1',
    'M7 2Q1.8 8 1.8 10.5C1.8 15.2 8.3 15.2 8.3 10.5C8.3 6.1 2.2 6.1 1.8 10.5',
    'M1.6 2H8.4L3.5 14',
    'M5 7.8C1.1 7.8 1.1 2 5 2S8.9 7.8 5 7.8C.6 7.8 .6 14 5 14S9.4 7.8 5 7.8',
    'M3 14Q8.2 8 8.2 5.5C8.2 .8 1.7 .8 1.7 5.5C1.7 9.9 7.8 9.9 8.2 5.5'
  ];
  function numberRow(){
    const row=svg('svg','cp-clock-row',{viewBox:'0 0 21 16',focusable:'false'});
    row.append(svg('desc',''),svg('path',''),svg('path','',{transform:'translate(11 0)'}));
    return row;
  }
  function paintNumber(row,value){
    if(row.firstChild.textContent===value)return;
    row.firstChild.textContent=value;
    row.children[1].setAttribute('d',numerals[value[0]]);
    row.children[2].setAttribute('d',numerals[value[1]]);
  }
  const hour=numberRow(),minute=numberRow();
  const digital=el('span','cp-clock-digital',hour,minute);
  const dial=svg('svg','cp-clock-dial',{viewBox:'0 0 100 100',focusable:'false'});
  const rotor=svg('g','cp-clock-rotor');
  const shortHand=svg('line','cp-clock-hour',{x1:50,y1:50,x2:50,y2:22});
  const longHand=svg('line','cp-clock-minute',{x1:50,y1:50,x2:50,y2:12});
  const counter=svg('circle','cp-clock-counter',{cx:50,cy:94,r:5.7});
  rotor.append(shortHand,longHand,counter);
  dial.append(rotor);
  const body=el('span','cp-clock-body',digital,dial);
  const face=el('span','cp-clock-face',body);
  const control=el('button','cp-clock-switch',face);
  control.type='button';
  const clock=el('time','cp-clay-thread-clock',control);
  face.setAttribute('aria-hidden','true');
  const motionAllowed=()=>moving() && !lightweight() && !config.reduceCodexMotion;
  let beforeClick=clayThreadAnalog,burst,cleanup,pending;
  function modeLabel(){
    control.setAttribute('aria-pressed',String(clayThreadAnalog));
    control.setAttribute('aria-label',clock.dateTime+' · '+text('指针时钟','Analog clock'));
    control.setAttribute('aria-description',text('单击切换数字和指针，双击播放旋转星光',
      'Click to switch between digits and hands. Double-click for a starburst.'));
  }
  function stopBurst(){
    clearTimeout(cleanup);
    burst?.remove();
    burst=null;
    control.removeAttribute('data-spin');
  }
  function celebrate(){
    if(!motionAllowed() || doc.hidden || !clock.isConnected)return;
    burst=el('span','cp-clock-burst');
    for(let i=0;i<4;i++)burst.append(el('i'));
    face.append(burst);
    control.setAttribute('data-spin','');
    // Remove temporary nodes even if the browser cancels the animation.
    cleanup=setTimeout(stopBurst,550);
  }
  function toggle(){
    clayThreadAnalog=!clayThreadAnalog;
    modeLabel();
  }
  control.addEventListener('click',e=>{
    e.stopPropagation();
    clearTimeout(pending);
    if(e.detail && e.detail%2===0)return;
    stopBurst();
    beforeClick=clayThreadAnalog;
    // The press animation gives immediate feedback. Allow a second click
    // before exposing a different face. Keyboard activation needs no delay.
    if(e.detail===0)toggle();
    else pending=setTimeout(toggle,220);
  });
  control.addEventListener('dblclick',e=>{
    e.preventDefault();
    e.stopPropagation();
    clearTimeout(pending);
    // Respect macOS double-click speeds longer than the preview delay.
    clayThreadAnalog=beforeClick;
    modeLabel();
    stopBurst();
    celebrate();
  });
  let visible=false;
  function budget(){
    const active=motionAllowed() && visible && !doc.hidden && doc.hasFocus();
    clock.toggleAttribute('data-moving',active);
    if(!active)stopBurst();
  }
  const viewport=new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting;
    budget();
  });
  win.addEventListener('blur',budget);
  win.addEventListener('focus',budget);
  const date=el('div','cp-clay-thread-date'),title=el('div','cp-clay-thread-title');
  const info=el('span','cp-clay-thread-info'),status=el('span','cp-clay-thread-status');
  const badges=el('div','cp-clay-thread-badges',info,status);
  const head=el('div','cp-clay-thread',clock,el('div','cp-clay-thread-label',date,title,badges));
  head.setAttribute('data-thread-find-skip','');
  title.dir='auto';
  const write=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  const pad=n=>String(n).padStart(2,'0');
  let timer,box,page,first,state;
  function tick(){
    clearTimeout(timer);
    timer=0;
    if(doc.hidden || !head.isConnected)return;
    const now=new Date(),hh=pad(now.getHours()),mm=pad(now.getMinutes());
    paintNumber(hour,hh);paintNumber(minute,mm);
    clock.dateTime=hh+':'+mm;
    const rotate=(node,degrees)=>node.setAttribute('transform','rotate('+degrees+' 50 50)');
    rotate(shortHand,now.getHours()%12*30+now.getMinutes()*.5);
    rotate(longHand,now.getMinutes()*6);
    rotate(counter,now.getMinutes()*6);
    modeLabel();
    write(date,text((now.getMonth()+1)+'月'+now.getDate()+'日 周'+'日一二三四五六'[now.getDay()],
      now.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})));
    timer=setTimeout(tick,60010-now.getTime()%60000);
  }
  function resume(){budget();tick();}
  doc.addEventListener('visibilitychange',resume);

  // Inspect only the active title and small labels. Never serialize a transcript,
  // inspect draft text, or infer a clean workspace from a missing counter.
  const labels=new MutationObserver(refresh);
  const selected='[data-app-action-sidebar-thread-selected="true"]';
  const titleSelector='[data-thread-title],[data-app-action-thread-title]';
  const barTitles=titleSelector+',[data-chat-title-menu]';
  const rowTitle='[data-app-action-sidebar-thread-title]';
  const titleAttrs=['data-thread-title','data-app-action-thread-title','data-app-action-sidebar-thread-title','title'];
  const short=value=>value?.trim().slice(0,96).replace(/\s+/g,' ');
  // Some hosts put a name in this attribute. React also emits it as a
  // presence flag. Only filter flags in metadata, never the user's text.
  function nameAttribute(value){
    const name=short(value);
    return /^(true|false)$/i.test(name) ? '' : name;
  }
  function activeLabel(scope,selector){
    const usable=n=>!inactiveSurface(n) && !n.closest(turn+',[contenteditable="true"],[role="dialog"]');
    const node=scope.querySelector(selector);
    if(!node || usable(node))return node;
    return Array.from(scope.querySelectorAll(selector)).find(usable);
  }
  function headingText(node){
    if(!node || node.contains(head) || inactiveSurface(node))return '';
    const label=node.querySelector('bdi,[dir="auto"],.truncate') || node;
    return nameAttribute(node.dataset.threadTitle) || nameAttribute(node.dataset.appActionThreadTitle) ||
      short(label.textContent) || short(node.title);
  }
  let row,heading;
  // Reuse the host observer for selection and node replacement. Text and
  // attribute edits on an existing label are handled by labels directly.
  function checkTitles(changes){
    if(!head.isConnected)return;
    if(row?.isConnected===false || heading?.isConnected===false)return refresh();
    for(const change of changes){
      if(change.attributeName==='data-app-action-sidebar-thread-selected')return refresh();
      if((row && heading) || !change.addedNodes.length ||
        (change.addedNodes.length===1 && change.addedNodes[0].nodeType!==1))continue;
      const marker=!row && change.target.closest?.(sidebarSurface) ? selected :
        !heading && change.target.closest?.('[data-app-shell-titlebar]') ? barTitles : '';
      if(!marker)continue;
      for(const n of change.addedNodes)
        if(n.nodeType===1 && (n.matches(marker) || n.querySelector(marker)))return refresh();
    }
  }
  function watch(node,attrs){
    if(node)labels.observe(node,{attributes:true,attributeFilter:attrs,childList:true,subtree:true,characterData:true});
    return node;
  }
  function refresh(){
    labels.disconnect();
    if(!head.isConnected || !box?.isConnected || !first?.isConnected || inactiveSurface(box))return;
    const shell=box.closest('[data-app-shell-frame]') || doc;
    row=activeLabel(shell,selected);
    heading=activeLabel(page,titleSelector) ||
      activeLabel(shell,'[data-app-shell-titlebar] :is('+barTitles+')');
    const prompt=first.querySelector('[data-user-message-bubble],[data-markdown-user-message]');
    if(heading && !heading.contains(head))watch(heading,titleAttrs);
    watch(row,titleAttrs);
    const metadata=row?.querySelector(rowTitle);
    const label=row?.querySelector('[data-thread-title],.thread-title');
    const known=nameAttribute(page.dataset.threadTitle) ||
      nameAttribute(row?.dataset.appActionSidebarThreadTitle) || nameAttribute(metadata?.dataset.appActionSidebarThreadTitle) ||
      headingText(heading) || headingText(label) || headingText(metadata) || short(row?.title) ||
      (!label && !metadata && headingText(row?.querySelector('button:only-child:not([aria-haspopup])'))) ||
      (!row?.childElementCount && short(row?.textContent));
    if(!known)watch(prompt,['hidden']);
    write(title,known || short(prompt?.textContent) || text('当前对话','Conversation'));

    const workspace=page.matches('[data-workspace-diff-count]') ? page : page.querySelector('[data-workspace-diff-count]');
    const changed=workspace?.dataset.workspaceDiffCount;
    labels.observe(page,{attributes:true,attributeFilter:['data-thread-title','data-workspace-diff-count']});
    if(workspace && workspace!==page)labels.observe(workspace,{attributes:true,attributeFilter:['data-workspace-diff-count']});
    let detail='';
    if(/^\d{1,6}$/.test(changed)){
      detail=+changed===0 ? text('工作区净空','Clean workspace') :
        text(changed+' 个文件更改',changed+' changed '+(+changed===1?'file':'files'));
    }else if(state.files>0){
      detail=text('本轮修改 '+state.files+' 个文件',state.files+' edited this turn');
    }
    info.toggleAttribute('data-diff',!!detail);
    if(!detail){
      const model=watch(box.querySelector('[data-selected-reasoning-effort],[data-composer-navigation-target="reasoning"],[data-model-selection-label]'),['aria-label']);
      detail=studioModelName(model);
    }
    write(info,detail); info.hidden=!detail;
    const phase=state.busy ? state.activity==='approval'?'approval':'working' : state.phase;
    write(status,({approval:text('等待批准','Awaiting approval'),working:text('Codex 工作中','Codex working'),
      done:text('已完成','Completed'),error:text('任务出错','Task error'),stopped:text('已停止','Stopped')})[phase] ||
      text('Codex 待命','Codex idle'));
    status.toggleAttribute('data-working',state.busy);
  }
  function clear(){
    clearTimeout(pending);
    stopBurst();
    viewport.disconnect();
    visible=false;
    clearTimeout(timer);
    timer=0;
    labels.disconnect();
    head.remove();
    first=box=page=state=row=heading=null;
  }
  function sync(editor,pane,task){
    if(!editor || !pane || !config.enabled || !isBorealis() || !config.borealisThread ||
       !studioThreadComposer(editor) ||
       studioDotComposer(editor) || inactiveSurface(editor))return clear();
    const active=taskPage(editor,pane);
    const scroller=editor.closest(timeline) || Array.from(active.querySelectorAll(timeline)).find(n=>!inactiveSurface(n)) || active;
    const start=scroller.querySelector(turn);
    if(!start || inactiveSurface(start) || start.closest('[data-conversation-print],[role="dialog"]') || start.contains(editor))return clear();
    // Keep a virtual list's item indexes and measured row heights intact. Place
    // the header outside its item container, only if its start is mounted.
    const indexed=start.closest('[data-item-index],[data-virtual-index],[data-index]');
    const index=indexed && (indexed.dataset.itemIndex ?? indexed.dataset.virtualIndex ?? indexed.dataset.index);
    if(index!=null && index!=='0')return clear();
    const list=start.closest(virtual) || indexed?.parentElement;
    const anchor=list && scroller.contains(list) ? list : start;
    if(anchor===scroller || !anchor.parentElement || anchor.closest('table,ol,ul,[role="listbox"]'))return clear();
    if(head.nextElementSibling!==anchor){
      const style=getComputedStyle(anchor);
      if(style.position==='absolute' || style.position==='fixed' || style.display==='none')return clear();
      anchor.before(head);
    }
    const changed=box!==editor || page!==active || first!==start;
    box=editor;page=active;first=start;state=task;
    if(changed){
      clearTimeout(pending);
      stopBurst();
      viewport.observe(clock);
    }
    budget();
    if(changed || !timer)tick();
    refresh();
  }
  // A reused page may drop its first turn but retain our in-flow clock.
  // Release the row before the home detector measures the welcome grid.
  function releaseOrphan(){
    if(first && (!first.isConnected || inactiveSurface(first)))clear();
  }
  return {sync,releaseOrphan,checkTitles,destroy(){
    doc.removeEventListener('visibilitychange',resume);
    win.removeEventListener('blur',budget);
    win.removeEventListener('focus',budget);
    clear();
  }};
}
