/* Mac Studio 707 · 2026-12-31 · GPL-3.0-only */
/* Mac Studio 706 · 2026-12-30 · GPL-3.0-only */
/* Mac Studio 705 · 2026-12-22 · GPL-3.0-only
 * New-chat activity. Insert beside the native composer, never inside its editor.
 * The only data crossing the bridge are calendar-day labels and counts. */
// A Dot conversation may share /index.html with the main surface, even
// retaining its previous 'home' attribute for a frame during navigation.
function studioDotComposer(box) {
  return !!box?.closest('.messaging-root,.messaging-embedded,.conversation-footer,.composer-wrap,[data-codex-window-type="dot" i]');
}
function mountStudioHome(rescan) {
  let editor, blocked=false;
  // Observe only the current home candidate's ancestor chain. No global
  // class observer and no sidebar or transcript scans during typing.
  const routeChanges=new MutationObserver(()=>{
    const next=studioDotComposer(editor);
    if(!editor || next===blocked)return;
    blocked=next;
    if(blocked)unmount();
    rescan();
  });
  function track(box) {
    if(editor===box)return;
    routeChanges.disconnect();
    editor=box;
    blocked=studioDotComposer(box);
    for(let node=box;node && node!==de;node=node.parentElement)
      routeChanges.observe(node,{attributes:true,attributeFilter:['class','data-codex-window-type']});
  }
  function placement(box) {
    const place=box?.closest('[data-composer-placement]');
    if(!place || location.pathname!=='/index.html')return null;
    const kind=place.dataset.composerPlacement;
    if(['home','new','new-chat'].includes(kind))return place;
    // Some home variants have an empty placement but a dedicated utility bar.
    return kind==='' && place.querySelector('[data-responsive-home-utility-bar]') ? place : null;
  }
  const eligible=()=>editor?.isConnected && !inactiveSurface(editor) && placement(editor) &&
    !studioDotComposer(editor) && !editor.closest('[data-thread-find-composer],[data-thread-scroll-footer]');
  let panel, anchor, latest=null, receivedAt=0, series, grid, detail, period, status;
  let folded=false, span=182, language='', pending=0, deadline, sequence=Date.now();
  // One window, one calendar. Only a successful same-day snapshot can
  // bridge a refresh. Never store account data on disk or in another tab.
  const freshMs=120000, previewMs=900000;
  let painted=null, stamp;
  function reusable(){
    if(!latest)return false;
    const age=Date.now()-receivedAt;
    return age>=0 && age<previewMs && new Date().toDateString()===new Date(receivedAt).toDateString();
  }
  const ranges=[182,30,7];
  const number=new Intl.NumberFormat('en-US');
  function compact(n) {
    if(!Number.isSafeInteger(n) || n<0)return '—';
    const suffix=['','k','M','B','T','Q'];
    let exp=0;
    while(n>=1000 && exp<suffix.length-1){n/=1000;exp++;}
    return +n.toFixed(!exp || n>=100?0:1)+suffix[exp];
  }
  function cancel(){
    clearTimeout(deadline);
    deadline=0;
    pending=0;
  }
  function clear() {
    track(null);
    unmount();
  }
  const placementSize=new ResizeObserver(rescan);
  function unmount() {
    placementSize.disconnect();
    cancel();
    panel?.remove();
    anchor=panel=series=detail=period=stamp=null;
    // Detach only the grid. Never retain a host page, editor or placement.
    grid?.remove();
    if(disposed || !config.enabled || !config.homeActivity || !reusable()){
      latest=grid=painted=null;receivedAt=0;
    }
  }
  function showDay(cell) {
    if(!detail || !series)return;
    const value=cell?.tokens;
    detail.textContent=cell ? cell.date+'  ·  '+(value==null?text('未报告','Not reported'):number.format(value)+' tokens') :
      series.reported?series.start.slice(5).replace('-','/')+' – '+series.end.slice(5).replace('-','/')+
        (series.reported<span?'  ·  '+text('已报告 ','Reported ')+series.reported+'/'+span:'') :
      text('本机 Codex CLI 账户','Local Codex CLI account');
  }
  function days() {
    if(!series.reported){
      painted=null;
      grid.replaceChildren();
      return;
    }
    const full=span===182;
    const entries=full?series.cells:series.cells.filter(Boolean);
    function update(tile,cell){
      tile.dataset.level=cell.tokens==null?'unknown':String(cell.level);
      tile.setAttribute('aria-label',cell.date+' '+(cell.tokens==null?text('未报告','Not reported'):number.format(cell.tokens)+' tokens'));
    }
    if(painted && painted.span===span && painted.end===series.end && painted.language===language){
      // The dates line up. Keep keyboard focus and the original handler
      // objects, patching only changed counts and peak-dependent levels.
      entries.forEach((cell,i)=>{
        const prev=painted.entries[i];
        if(!cell || (cell.tokens===prev.tokens && cell.level===prev.level))return;
        Object.assign(prev,cell);
        update(painted.field.children[i],prev);
      });
      return;
    }
    grid.replaceChildren();
    grid.style.setProperty('--cols',full?entries.length/7:entries.length);
    const days=text('一二三四五六日','MTWTFSS');
    const strip=el('div','cp-week');
    if(full)for(let i=0;i<7;i++)strip.append(el('span','',i%2===0?days[i]:''));
    const field=el('div','cp-days');
    const tiles=[];
    for(const cell of entries) {
      if(!cell){field.append(el('i','cp-space'));continue;}
      const tile=el('span','cp-day');
      tile.dataset.date=cell.date;
      tile.setAttribute('role','img');
      update(tile,cell);
      if(cell.date===series.end)tile.setAttribute('aria-current','date');
      if(span===7){
        const day=new Date(cell.date+'T00:00:00Z').getUTCDay();
        tile.textContent=days[(day+6)%7];
      }
      tile.tabIndex=cell.date===series.end?0:-1;
      const index=tiles.length;
      tiles.push(tile);
      tile.onpointerenter=tile.onfocus=()=>showDay(cell);
      tile.onpointerdown=()=>showDay(cell);
      tile.onkeydown=e=>{
        const jump=full?7:1;
        const delta={ArrowUp:-1,ArrowDown:1,ArrowLeft:-jump,ArrowRight:jump,Home:-index,End:tiles.length-1-index}[e.key];
        if(delta==null || e.metaKey || e.ctrlKey || e.altKey)return;
        e.preventDefault(); e.stopPropagation();
        const next=tiles[Math.max(0,Math.min(tiles.length-1,index+delta))];
        tile.tabIndex=-1;next.tabIndex=0;next.focus({preventScroll:true});
      };
      field.append(tile);
    }
    field.onpointerleave=()=>{if(!field.contains(doc.activeElement))showDay(null);};
    field.onfocusout=()=>showDay(null);
    if(full)grid.append(strip);
    grid.append(field);
    painted={span,end:series.end,language,entries,field};
  }
  function render() {
    if(!panel)return;
    series=latest?studioDays(latest,span):{reported:0};
    const state=status==='ready' && !series.reported?'empty':status;
    panel.dataset.state=state;
    panel.dataset.period=String(span);
    panel.setAttribute('aria-busy',String(!!pending));
    for(const b of period.children)b.setAttribute('aria-pressed',String(Number(b.dataset.span)===span));
    panel.querySelector('[data-refresh]').disabled=!!pending;
    const values=panel.querySelector('.cp-totals');
    const mini=panel.querySelector('.cp-mini');
    const note=panel.querySelector('.cp-home-note');
    const summary=latest?.summary;
    const stale=state==='refreshing' || state==='stale';
    const time=stale?new Date(receivedAt).toTimeString().slice(0,5):'';
    stamp.textContent=stale ? (state==='refreshing'?text('更新中','Updating'):text('刷新失败','Failed'))+' · '+time :
      text('活动热力图','Activity');
    const metrics=[
      [text('区间 Token','Period tokens'),series.total],
      [text('活跃天数','Active days'),series.active],
      [text('今日 Token','Today'),series.today],
      [text('最长连续','Best streak'),summary?.longestStreakDays]
    ];
    if(!series.reported){
      metrics[0]=[text('账户累计','Lifetime'),summary?.lifetimeTokens];
      metrics[1]=[text('单日峰值','Peak day'),summary?.peakDailyTokens];
      metrics[2]=[text('当前连续','Current streak'),summary?.currentStreakDays];
    }
    values.replaceChildren(...metrics.map(([label,n])=>{
      const v=el('strong','',compact(n));
      if(Number.isSafeInteger(n))v.title=number.format(n);
      return el('div','',el('span','',label),v);
    }));
    const message=state==='loading'?text('正在读取每日用量…','Loading daily usage…'):
      state==='error'?text('暂时无法读取用量。请检查 Codex CLI 登录后刷新。','Usage unavailable. Check the Codex CLI sign-in and refresh.'):
      state==='empty'?text('这段时间没有每日用量数据','No daily usage reported for this period'):'';
    note.textContent=message;
    note.hidden=!message;
    mini.textContent=message || text('今日 ','Today ')+compact(series.today)+'  ·  '+text('活跃 ','Active ')+series.active+text(' 天',' days');
    // Reserve the final grid height during the first read. Otherwise the
    // focused editor would move underneath a pointer as the result arrives.
    const waiting=state==='loading';
    values.hidden=state==='error'||(state==='empty'&&!metrics.some(([,v])=>Number.isSafeInteger(v)));
    grid.hidden=!series.reported && !waiting;
    panel.querySelector('.cp-home-foot').hidden=!series.reported && !waiting;
    days();
    const focus=doc.activeElement;
    showDay(painted && grid.contains(focus) ? painted.entries.find(c=>c?.date===focus.dataset.date) : null);
  }
  win.__codexPrismActivity=(id,data)=>{
    if(!pending || id!==pending || disposed)return;
    if(!panel?.isConnected || !eligible()){unmount();return;}
    cancel();
    if(data && typeof data==='object'){
      latest=data;receivedAt=Date.now();status='ready';
    }else if(reusable()){
      status='stale';
    }else{
      latest=null;receivedAt=0;status='error';
    }
    render();
  };
  function load() {
    if(pending || !panel?.isConnected || doc.hidden || disposed)return;
    const id=pending=++sequence;
    if(reusable())status='refreshing';
    else{status='loading';latest=null;receivedAt=0;}
    render();
    queueMicrotask(()=>{
      if(id!==pending || disposed)return;
      if(!eligible()){unmount();return;}
      const fail=()=>win.__codexPrismActivity?.(id,null);
      deadline=setTimeout(fail,15500);
      try{ if(!sendHost({type:'studioActivity',access:updateAccess,id}))fail(); }
      catch{fail();}
    });
  }
  function setFold() {
    const fold=panel.querySelector('[data-fold]');
    const label=folded?text('展开热力图','Expand activity'):text('收起热力图','Collapse activity');
    fold.title=label;
    fold.setAttribute('aria-label',label);
    fold.setAttribute('aria-expanded',String(!folded));
    panel.toggleAttribute('data-folded',folded);
  }
  function build() {
    const title=text('活动热力图','Activity');
    stamp=el('span','',title);
    stamp.setAttribute('role','status');
    const heading=el('strong','cp-activity-title',icon('motion',17),stamp);
    period=el('div','cp-home-period');
    for(const [i,label] of [text('26 周','26w'),text('30 天','30d'),text('7 天','7d')].entries()){
      const b=button('',label,()=>{if(span!==ranges[i]){span=ranges[i];render();}});
      b.dataset.span=ranges[i];period.append(b);
    }
    const reload=button('cp-home-action',text('刷新用量','Refresh usage'),load,icon('reload',15));
    reload.dataset.refresh='';reload.title=text('刷新本机 Codex CLI 账户用量','Refresh local Codex CLI account usage');
    const fold=button('cp-home-action','',()=>{folded=!folded;setFold();},icon('arrow',13));
    fold.dataset.fold='';
    const top=el('div','cp-home-head',heading,el('span','cp-mini'),period,reload,fold);
    detail=el('span','cp-day-detail');
    const legend=el('div','cp-key',text('少','Less'),...[0,1,2,3,4,5].map(n=>{
      const dot=el('i');dot.dataset.level=n;return dot;
    }),text('多','More'));
    grid??=el('div','cp-home-grid');
    const note=el('div','cp-home-note');
    note.setAttribute('role','status');
    panel=el('section','',top,el('div','cp-home-body',el('div','cp-totals'),grid,note,
      el('div','cp-home-foot',detail,legend)));
    panel.id='codex-prism-activity';
    panel.setAttribute('aria-label',title);
    panel.dir='ltr';
    setFold();
  }
  // Prefer a normal-flow sibling before the placement wrapper. A row layout
  // would shrink the editor, so walk out to its nearest vertical stack.
  function slot(box,pane,place) {
    // The pet stage is a sibling of the input. Never add the calendar as
    // another sibling there, as that would separate the stage and the input.
    if(place===pane || place===box || !pane.contains(place))return null;
    let item=place;
    for(let i=0;i<8 && item && item!==pane;i++,item=item.parentElement){
      const parent=item.parentElement;
      if(!parent || !pane.contains(parent))break;
      const style=getComputedStyle(parent);
      if((style.display==='block'||style.display==='flow-root'||(style.display.includes('flex') && style.flexDirection==='column')) &&
          !['absolute','fixed'].includes(getComputedStyle(item).position))return item;
    }
    // A positioned home container can still have its own ordinary block flow.
    if(place && place!==box && place!==pane && place.firstElementChild){
      const css=getComputedStyle(place);
      if(place!==box.parentElement && (css.display==='block'||css.flexDirection==='column'))
        return [...place.children].find(n=>n!==panel && n.contains(box));
    }
    return null;
  }
  function sync(box,pane) {
    const place=config.enabled && config.homeActivity && pane && placement(box);
    if(!place){
      if(editor || panel || latest && (!config.enabled || !config.homeActivity))clear();
      return;
    }
    track(box);
    if(studioDotComposer(box)){
      if(panel)unmount();
      return;
    }
    if(doc.hidden)return;
    const target=slot(box,pane,place);
    if(!target){if(panel)unmount();return;}
    const lang=text('zh','en');
    const refresh=!panel || anchor!==target;
    if(refresh && !pending && !reusable()){
      latest=painted=null;receivedAt=0;
      grid?.replaceChildren();
    }
    if(!panel || language!==lang) {
      panel?.remove(); language=lang; build();
    }
    if(!panel.isConnected || anchor!==target || panel.nextElementSibling!==target){
      placementSize.disconnect();
      target.before(panel);anchor=target;
      placementSize.observe(target,{box:'border-box'});
    }
    const {width,height}=box.getBoundingClientRect();
    // Use the viewport, not the height of a content-sized parent. Toggling
    // a compact layout must not feed back into its own size decision.
    // The attachment tray and project picker can be siblings of the box.
    // Measure their common wrapper, never the calendar or its parent.
    const scale=panel.currentCSSZoom || 1;
    const space=(innerHeight-Math.max(height,target.getBoundingClientRect().height))/scale
      -(config.mascot.enabled?36:0);
    const w=Math.floor(width/scale);
    if(panel.style.getPropertyValue('--home-w')!==w+'px')panel.style.setProperty('--home-w',w+'px');
    panel.toggleAttribute('data-short',space<490);
    panel.toggleAttribute('data-tiny',space<280);
    panel.toggleAttribute('hidden',space<(w<400?254:224));
    panel.toggleAttribute('data-pets',config.mascot.enabled);
    if(refresh && !pending && (!latest || status!=='ready' || Date.now()-receivedAt>=freshMs))load();
    else if(!panel.dataset.state)render();
  }
  listen(win,'message',e=>{
    if(e.source!==win || e.origin!==win.location.origin || e.data?.type!=='mcp-notification' ||
       e.data.method!=='account/updated')return;
    latest=null;receivedAt=0;clear();
    if(!doc.hidden && config.homeActivity)rescan();
  });
  return {sync,clear,wasRemoved:nodes=>!!panel && [...nodes].includes(panel)};
}
