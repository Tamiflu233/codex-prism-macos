/* Mac Studio 710 · 2027-01-01 · GPL-3.0-only */
/* Mac Studio 708 · 2026-12-31 · GPL-3.0-only */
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
  let editor, toolbar, blocked=false;
  // Observe only the current home candidate's ancestor chain. No global
  // class observer and no sidebar or transcript scans during typing.
  const routeChanges=new MutationObserver(()=>{
    const next=studioDotComposer(editor);
    if(!editor || next===blocked)return;
    blocked=next;
    if(blocked){markToolbar(null);unmount();}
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
  let painted=null, stamp, view='overview', offset=0;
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
  function markToolbar(next) {
    if(toolbar===next)return;
    toolbar?.removeAttribute('data-cp-home-placement');
    toolbar=next;
    toolbar?.setAttribute('data-cp-home-placement','');
  }
  function clear() {
    markToolbar(null);
    track(null);
    unmount();
  }
  const placementSize=new ResizeObserver(rescan);
  const petRow=new MutationObserver(rescan);
  let fitKey='', previous, body, contents;
  const scrollport=()=>panel.hasAttribute('data-short')?contents:body;
  function changePage(next){
    offset=next;
    metricsView();
    scrollport().scrollTop=0;
  }
  // Limit only the panel. Native title, picker, editor and send controls
  // stay in their original flow, including in clipped split views.
  function fit(box,target,pane){
    const scale=panel.currentCSSZoom || 1;
    const field=box.getBoundingClientRect(), row=target.getBoundingClientRect();
    const w=Math.floor(field.width/scale);
    const h=Math.max(field.height,row.height);
    // Only a clipping ancestor or the window constrains the available
    // space. A content-sized parent would otherwise shrink on every scan.
    let limit=innerHeight, scroll=0;
    const top=Math.max(0,pane.getBoundingClientRect().top);
    for(let n=panel.parentElement;n;n=n.parentElement){
      if(getComputedStyle(n).overflowY!=='visible'){
        limit=Math.min(limit,n.getBoundingClientRect().bottom);
        scroll+=n.scrollTop*(n.currentCSSZoom||1);
      }
      if(n===pane)break;
    }
    const wide=w>=675 && !!target.querySelector('[data-composer-utility-rail] :is([data-composer-navigation-target],[data-composer-utility-bar-scroll-area])');
    const key=[w,h,innerHeight,innerWidth,scale,top,limit,wide,previous?.offsetHeight,
      config.mascot.enabled,panel.hasAttribute('data-pet-row'),folded].join('/');
    if(key===fitKey)return;
    fitKey=key;
    panel.style.setProperty('--home-w',w+'px');
    panel.toggleAttribute('data-pets',config.mascot.enabled);
    panel.toggleAttribute('data-wide-rail',wide);
    const space=(limit-top)/scale;
    const min=folded?46:132;
    function size(height){
      const short=height<225;
      panel.style.setProperty('--home-h',height+'px');
      panel.toggleAttribute('data-dense',height<310);
      panel.toggleAttribute('data-short',short);
      body.tabIndex=short?-1:0;
      contents.tabIndex=short?0:-1;
      panel.hidden=height<min;
    }
    let height=Math.min(350,Math.floor(space*.46));
    if(space-h/scale<min+60)height=0;
    size(height);
    // Measure after reserving a bounded slot, before the first paint. A
    // centered stack may return only half a reduction at its bottom. Allow
    // one correction for nested stacks and never loop on ResizeObserver.
    for(let pass=0;pass<2 && !panel.hidden;pass++){
      const actual=Math.round(panel.getBoundingClientRect().height/scale);
      const end=Math.max(box.getBoundingClientRect().bottom,target.getBoundingClientRect().bottom);
      const excess=(end+scroll-limit)/scale+16;
      if(excess<=0){
        if(!folded && actual<height)size(actual);
        break;
      }
      const stack=getComputedStyle(panel.parentElement);
      const centered=stack.display.includes('flex') && stack.justifyContent.includes('center');
      height=Math.floor(actual-excess*(centered || pass?2:1));
      size(height);
    }
  }
  function unmount() {
    placementSize.disconnect();petRow.disconnect();fitKey='';previous=null;
    cancel();
    panel?.remove();
    anchor=panel=body=contents=series=detail=period=stamp=null;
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
      tile.onpointerenter=()=>showDay(cell);
      tile.onfocus=()=>{
        showDay(cell);
        // Keep arrow-key navigation within the card, including at either end.
        const body=scrollport();
        const rect=tile.getBoundingClientRect(), port=body.getBoundingClientRect();
        const z=body.currentCSSZoom || 1;
        if(rect.top<port.top+3*z)body.scrollTop+=(rect.top-port.top)/z-3;
        else if(rect.bottom>port.bottom-3*z)body.scrollTop+=(rect.bottom-port.bottom)/z+3;
      };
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
  // Only the six visible cards change when switching views. The calendar,
  // its keyboard focus, and the usage request stay independent of the tabs.
  function metricsView(){
    const values=panel.querySelector('.cp-totals');
    const account=latest?.summary;
    const info=panel.querySelector('.cp-home-info');
    const show=series.reported || status==='loading'?view:'account';
    panel.dataset.view=show;
    for(const b of panel.querySelectorAll('[data-view-key]')){
      b.setAttribute('aria-pressed',String(b.dataset.viewKey===show));
      b.disabled=!series.reported;
    }
    const paging=panel.querySelector('.cp-home-paging');
    paging.hidden=show!=='daily';
    let metrics;
    if(show==='daily' && series.reported){
      // End-aligned, newest first. Skip the null week padding in O(1).
      const start=series.cells.findIndex(Boolean);
      const count=Math.min(span-offset,6);
      const end=start+span-offset;
      metrics=series.cells.slice(end-count,end).reverse().map(day=>[day.date.slice(5).replace('-','/'),day.tokens]);
      info.textContent=text('每日 Token','Daily tokens')+' · '+(offset+1)+'–'+(offset+count)+' / '+span;
      paging.firstChild.disabled=offset+count>=span;
      paging.lastChild.disabled=offset===0;
    }else if(show==='account'){
      metrics=[
        [text('账户累计 Token','Lifetime tokens'),account?.lifetimeTokens],
        [text('单日峰值','Peak day'),account?.peakDailyTokens],
        [text('当前连续天数','Current streak'),account?.currentStreakDays],
        [text('最长连续天数','Best streak'),account?.longestStreakDays]
      ];
      info.textContent=text('CLI 账户 · 全部时间','CLI account · All time');
    }else{
      metrics=[
        [text('区间 Token','Period tokens'),series.total],
        [text('今日 Token','Today'),series.today],
        [text('单日峰值','Peak day'),series.peak],
        [text('活跃天数','Active days'),series.active],
        [text('日均 Token','Daily average'),!series.reported || series.total===null?null:Math.round(series.total/series.reported)],
        [text('已报告天数','Reported days'),series.reported]
      ];
      info.textContent=text('日均按已报告天数计算','Average over reported days');
    }
    values.hidden=status==='error' || (!series.reported && status!=='loading' && !metrics.some(([,n])=>Number.isSafeInteger(n)));
    values.replaceChildren(...metrics.map(([label,n])=>{
      const v=el('strong','',compact(n));
      if(Number.isSafeInteger(n))v.title=number.format(n);
      else v.title=text('未报告','Not reported');
      return el('div','',el('span','',label),v);
    }));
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
    const mini=panel.querySelector('.cp-mini');
    const note=panel.querySelector('.cp-home-note');
    const stale=state==='refreshing' || state==='stale';
    const time=stale?new Date(receivedAt).toTimeString().slice(0,5):'';
    stamp.textContent=stale ? (state==='refreshing'?text('更新中','Updating'):text('刷新失败','Failed'))+' · '+time :
      text('活动热力图','Activity');
    metricsView();
    const message=state==='loading'?text('正在读取每日用量…','Loading daily usage…'):
      state==='error'?text('暂时无法读取用量。请检查 Codex CLI 登录后刷新。','Usage unavailable. Check the Codex CLI sign-in and refresh.'):
      state==='empty'?text('这段时间没有每日用量数据','No daily usage reported for this period'):'';
    note.textContent=message;
    note.hidden=!message;
    mini.textContent=message || text('今日 ','Today ')+compact(series.today)+'  ·  '+text('活跃 ','Active ')+series.active+text(' 天',' days');
    // Reserve the final grid height during the first read. Otherwise the
    // focused editor would move underneath a pointer as the result arrives.
    const waiting=state==='loading';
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
      const b=button('',label,()=>{if(span!==ranges[i]){span=ranges[i];offset=0;render();scrollport().scrollTop=0;}});
      b.dataset.span=ranges[i];period.append(b);
    }
    const reload=button('cp-home-action',text('刷新用量','Refresh usage'),load,icon('reload',15));
    reload.dataset.refresh='';reload.title=text('刷新本机 Codex CLI 账户用量','Refresh local Codex CLI account usage');
    const fold=button('cp-home-action','',()=>{folded=!folded;setFold();rescan();},icon('arrow',13));
    fold.dataset.fold='';
    const tabs=el('div','cp-home-tabs');
    for(const [key,label] of [['overview',text('总览','Overview')],['daily',text('每日明细','Daily')],['account',text('账户','Account')]]){
      const b=button('',label,()=>{
        if(view!==key){view=key;changePage(0);}
      });
      b.dataset.viewKey=key;tabs.append(b);
    }
    const paging=el('div','cp-home-paging',
      button('',text('更早的日期','Earlier dates'),()=>changePage(offset+6),'‹'),
      button('',text('更新的日期','Later dates'),()=>changePage(Math.max(0,offset-6)),'›'));
    const top=el('div','cp-home-head',tabs,heading,el('span','cp-mini'),reload,fold);
    const line=el('div','cp-home-tools',period,el('span','cp-home-info'),paging);
    detail=el('span','cp-day-detail');
    const legend=el('div','cp-key',text('少','Less'),...[0,1,2,3,4,5].map(n=>{
      const dot=el('i');dot.dataset.level=n;return dot;
    }),text('多','More'));
    grid??=el('div','cp-home-grid');
    const note=el('div','cp-home-note');
    note.setAttribute('role','status');
    body=el('div','cp-home-body',el('div','cp-totals'),grid,note);
    contents=el('div','cp-home-content',line,body);
    for(const port of [body,contents])port.setAttribute('aria-label',text('用量统计与日期','Usage and calendar'));
    panel=el('section','',top,contents,el('div','cp-home-foot',detail,legend));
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
    const place=config.enabled && pane && placement(box);
    if(!place){
      if(editor || panel || toolbar || latest && (!config.enabled || !config.homeActivity))clear();
      return;
    }
    track(box);
    markToolbar(studioDotComposer(box)?null:place);
    if(!toolbar || !config.homeActivity){
      if(panel || latest && !config.homeActivity)unmount();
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
      target.before(panel);anchor=target;fitKey='';
      petRow.disconnect();
      petRow.observe(panel,{attributes:true,attributeFilter:['data-pet-row']});
    }
    if(!fitKey || previous!==panel.previousElementSibling){
      placementSize.disconnect();fitKey='';
      placementSize.observe(target,{box:'border-box'});
      previous=panel.previousElementSibling;
      if(previous && !previous.matches('.cp-atmosphere'))placementSize.observe(previous,{box:'border-box'});
    }
    if(refresh && !pending && (!latest || status!=='ready' || Date.now()-receivedAt>=freshMs))load();
    else if(!panel.dataset.state)render();
    fit(box,target,pane);
  }
  listen(win,'message',e=>{
    if(e.source!==win || e.origin!==win.location.origin || e.data?.type!=='mcp-notification' ||
       e.data.method!=='account/updated')return;
    view='overview';offset=0;latest=null;receivedAt=0;clear();
    if(!doc.hidden && config.homeActivity)rescan();
  });
  return {sync,clear,canRefit:box=>box===editor && panel?.isConnected && eligible(),
    wasRemoved:nodes=>!!panel && [...nodes].includes(panel)};
}
