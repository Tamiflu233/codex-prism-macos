/* Studio 716 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 715 · modified 2027-01-01 · GPL-3.0-only */
/* Mac Studio 703 · 2026-12-21 · GPL-3.0-only
 * Original implementation for the macOS composer. Interaction inspired by
 * YunMoQing/Codex-Iris-Prism and RMvdesi/obsidian-prism. Counters only. */
function studioModelName(model) {
  if(!model)return '';
  const label=model.querySelector('[data-model-selection-label]');
  let node=label;
  if(!node){
    node=model.cloneNode(true);
    node.querySelectorAll('svg,[aria-hidden="true"],[data-reasoning-effort],.sr-only').forEach(n=>n.remove());
  }
  return node.textContent.trim().replace(/\s+/g,' ').slice(0,80);
}
// Accept only Codex counters from the window or filtered CLI reply. Other products may use
// identical timings and percentages. Do not derive the period from the slot.
function studioQuota(params) {
  const raw=params?.rateLimitsByLimitId?.codex ?? params?.rateLimits;
  if(!raw || (raw.limitId ? raw.limitId!=='codex' : raw.limitName && !/^codex$/i.test(raw.limitName)))return null;
  const result={};
  for(const item of [raw.primary,raw.secondary]){
    const used=item?.usedPercent, minutes=item?.windowDurationMins, reset=item?.resetsAt;
    if(!Number.isFinite(used) || used<0 || used>100 || !Number.isSafeInteger(minutes))continue;
    const key=Math.abs(minutes-300)<=1?'hours':Math.abs(minutes-10080)<=1?'week':null;
    if(!key || (reset!=null && (!Number.isSafeInteger(reset) || reset*1000<=Date.now())))continue;
    result[key]={left:100-used,expires:reset?reset*1000:Infinity};
  }
  return result;
}
function studioUsagePanel(format) {
  const panel=el('div','cp-window-card');
  panel.id='codex-prism-window-details';
  panel.setAttribute('role','tooltip');
  const liquid=el('i','cp-liquid',el('i','cp-sparks'),el('i','cp-bubbles'));
  const tube=el('div','cp-tube',liquid,el('i','cp-grades'));
  const glass=el('div','cp-sample',el('span','','CTX'),tube);
  glass.setAttribute('aria-hidden','true');
  const heading=el('strong','',text('上下文窗口','Context window'));
  const status=el('div','cp-consumed');
  const track=()=>el('div','cp-meter-track',el('i'));
  const line=track(),modelName=el('div','cp-window-model'),tokens=el('div','cp-window-tokens');
  const body=el('div','cp-window-main',heading,status,line,modelName,tokens);
  const tiles=el('div','cp-window-tiles');
  const metric=(cls,label)=>{
    const n=el('strong');
    tiles.append(el('div',cls,el('span','',label),n));
    return n;
  };
  const speed=config.outputTps && metric('cp-window-speed',text('估算输出速度','Est. output'));
  const cache=config.cacheHitRate && metric('cp-window-cache','');
  if(speed || cache)body.append(tiles);
  const footer=el('div','cp-window-quotas');
  const quotas={};
  for(const [key,label] of [['hours',text('5 小时剩余','5h left')],['week',text('本周剩余','Weekly left')]]){
    const progress=track(), value=el('strong'),row=el('div','cp-window-quota',el('span','',label),progress,value);
    footer.append(row);quotas[key]={progress,value,row};
  }
  panel.append(el('div','cp-window-top',glass,body),footer);
  const set=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
  const count=n=>n.toLocaleString('en-US');
  function update({percent,usage,model,rate,hit,limits,band}){
    setAttr(panel,'data-cp-band',band);
    setAttr(panel,'data-empty',percent==null?'':null);
    // Below this point even one bubble can obscure the meniscus on short cards.
    setAttr(liquid,'data-cp-caution',percent>=85?'':null);
    setAttr(liquid,'data-cp-flow',percent>=18?'':null);
    const level=(percent??0)+'%';
    if(panel.style.getPropertyValue('--cp-fill')!==level)panel.style.setProperty('--cp-fill',level);
    set(status,percent==null ? text('等待上下文读数','Waiting for context usage') :
      text(format(percent)+' 已用 · '+format(100-percent)+' 剩余',format(percent)+' used · '+format(100-percent)+' left'));
    set(modelName,studioModelName(model));
    set(tokens,usage ? count(usage.used)+' / '+count(usage.capacity)+' tokens' : '');
    if(speed)set(speed,rate==null?'—':'≈'+rate+' tok/s');
    if(cache){
      set(cache,format(hit));
      set(cache.previousElementSibling,config.cacheScope==='request'?text('本次缓存命中','Request cache'):text('会话缓存命中','Session cache'));
    }
    let shown=0;
    for(const [key,{progress,value,row}] of Object.entries(quotas)){
      const item=limits?.[key];
      row.hidden=!item || item.expires<=Date.now();
      if(!row.hidden){
        shown++;
        set(value,format(item.left));
        progress.firstChild.style.width=item.left+'%';
      }
    }
    footer.hidden=!shown;
  }
  return {panel,update};
}
