/* Mac Studio 707 · 2026-12-31 · GPL-3.0-only */
/* Codex Prism Mac · GPL-3.0-only · New port, 2026-12-21
 * Inspired by the 48-line fold and searchable outline in Obsidian Prism
 * (C) 2026 RMvdesi, host-workbench-enhancer.js. Codex-specific implementation.
 * Keep native source, copy actions, selection and turn nodes in the host tree. */
function mountStudioReading() {
  paths.studioOutline='M4 6h2m4 0h10M4 12h2m4 0h10M4 18h2m4 0h10';
  const root=doc.getElementById('root');
  const timeline='[data-app-action-timeline-scroll],.thread-scroll-container';
  const prompt='[data-user-message-bubble],[data-chatgpt-conversation-turn] [data-markdown-user-message]';
  const block='[data-code-block]';
  const skip='[contenteditable="true"],[data-composer-surface-variant],[data-conversation-print],'+prompt+
    ',[data-code-block-pending]:not([data-code-block-pending="false"]),[data-turn-status="running"],'+
    '[data-talvt-turn-state="in_progress"],[data-live-response-surface]:not([data-live-response-surface="false"])';
  const records=new Map(), dirty=new Set();
  let signature, frame=0, refreshNav=false, owner=null, nav=null, opener=null, pop=null;
  const changes=new MutationObserver(mutations);
  const resize=new ResizeObserver(position);
  const foldLabel=(lines,closed)=>closed?text('展开 '+lines+' 行代码','Expand '+lines+' lines of code'):
    text('折叠 '+lines+' 行代码','Fold '+lines+' lines of code');
  function setFold({source,btn,lines},closed) {
    setAttr(source,'data-cp-folded',closed?'1':null);
    const label=foldLabel(lines,closed);
    btn.title=label;
    setAttr(btn,'aria-label',label);
    setAttr(btn,'aria-expanded',!closed);
    // The visible caption is generated in CSS so native text copy stays clean.
    setAttr(btn,'data-caption',text(lines+' 行',lines+' lines'));
  }
  function clearBlock(card) {
    const record=records.get(card);
    if (!record) return;
    record.btn.remove();
    record.source.removeAttribute('data-cp-folded');
    record.header?.removeAttribute('data-cp-code-header');
    records.delete(card);
  }
  function syncBlock(card) {
    if (!card.isConnected || !card.closest(timeline+', [data-turn-transcript], [data-chatgpt-assistant-response]') ||
        card.closest(skip) || card.dataset.sourceVisible==='false') return clearBlock(card);
    const source=card.querySelector('[data-code-block-source]') || card.querySelector('pre');
    if (!source || source.hidden || source.inert || source.closest(block)!==card) return clearBlock(card);
    const s=source.textContent;
    let lines=0;
    for(let n=0; n<s.length; n++) if(s.charCodeAt(n)===10)lines++;
    if (s.length && !s.endsWith('\n'))lines++;
    if (lines<48) return clearBlock(card);
    const controls=card.querySelector('div[data-code-block-controls][role="presentation"],div[data-code-block-controls]:has(button)');
    const prev=records.get(card);
    if (prev?.btn.isConnected && prev.source===source && prev.btn.parentElement===(controls||card)) {
      if(prev.lines!==lines) {prev.lines=lines;setFold(prev,false);}
      return;
    }
    clearBlock(card);
    const btn=el('button','cp-code-fold');
    btn.type='button';
    btn.setAttribute('data-thread-find-skip','');
    let header=controls;
    while(header && header.parentElement!==card) header=header.parentElement;
    if (header?.contains(source)) header=null;
    const record={btn,lines,source,header};
    records.set(card,record);
    setFold(record,false);
    btn.onclick=event=>{
      event.stopPropagation();
      const collapse=btn.getAttribute('aria-expanded')==='true';
      const scroller=card.closest(timeline);
      const before=btn.getBoundingClientRect().top;
      setFold(record,collapse);
      // A sticky toolbar can be several screens below its natural position.
      if (scroller && collapse) {
        const delta=btn.getBoundingClientRect().top-before;
        if (delta < -1) scroller.scrollBy({top:delta,behavior:'instant'});
      }
    };
    if (controls) {
      controls.append(btn);
      if(header)setAttr(header,'data-cp-code-header','1');
    } else {
      btn.classList.add('cp-code-fold-alone');
      card.prepend(btn);
    }
  }

  function close(restore=false) {
    if(!pop)return;
    pop.remove();pop=null;
    setAttr(opener,'aria-expanded',false);
    if(restore)opener.focus({preventScroll:true});
  }
  function outside(e) {if(pop && !nav.contains(e.target))close();}
  function position() {
    if(!owner || !nav)return;
    const r=owner.getBoundingClientRect();
    const composer=owner.querySelector('[data-thread-scroll-footer]');
    const footerTop=composer?.getBoundingClientRect().top;
    const right=Math.min(innerWidth,r.right), top=Math.max(r.top,54);
    const bottom=Math.min(innerHeight,r.bottom,footerTop>r.top?footerTop:Infinity);
    nav.hidden=right-Math.max(0,r.left)<240 || bottom-top<145 || inactiveSurface(owner);
    if(nav.hidden){close();return;}
    setAttr(nav,'data-compact',r.width<860?'1':null);
    const y=Math.round(top+(bottom-top)*.38);
    nav.style.right=Math.round(innerWidth-right+8)+'px';
    nav.style.top=y+'px';
    nav.style.setProperty('--cp-outline-width',Math.min(316,right-Math.max(0,r.left)-20)+'px');
    nav.style.setProperty('--cp-outline-height',Math.min(420,bottom-top-16)+'px');
    nav.style.setProperty('--cp-outline-top',Math.max(top+8-y,Math.min(-100,bottom-y-428))+'px');
  }
  function open() {
    if(pop)return close(true);
    // Only read the mounted prompts on explicit request, discard on close.
    const entries=[];
    const edge=owner.getBoundingClientRect().top+70;
    let cursor=0;
    for(const node of owner.querySelectorAll(prompt)) {
      if(inactiveSurface(node) || node.closest('[inert],[data-composer-surface-variant]') || !node.getClientRects().length)continue;
      if(node.parentElement?.closest(prompt))continue;
      const body=node.querySelector('[data-markdown-user-message]')||node;
      const label=body.textContent.replace(/\s+/g,' ').trim() || text('附件','Attachment');
      if(node.getBoundingClientRect().top<=edge)cursor=entries.length;
      entries.push({node,label,index:entries.length});
    }
    if(!entries.length)return;
    const search=el('input','cp-outline-search');
    search.type='search';search.autocomplete='off';search.spellcheck=false;
    search.placeholder=text('筛选已加载的提问','Filter loaded prompts');
    search.setAttribute('aria-label',search.placeholder);
    const list=el('div','cp-outline-list');
    const prev=button('cp-outline-step',text('上一个匹配项','Previous match'),()=>step(-1),icon('arrow',16));
    const next=button('cp-outline-step',text('下一个匹配项','Next match'),()=>step(1),icon('arrow',16));
    const done=button('cp-outline-step',text('关闭目录','Close outline'),()=>close(true),icon('close',15));
    for(const b of [prev,next,done])b.title=b.getAttribute('aria-label');
    const count=el('span','cp-outline-count');
    count.setAttribute('role','status');
    const title=text('对话目录','Conversation outline');
    pop=el('section','cp-outline-panel',el('div','cp-outline-head',el('strong','',title),count,prev,next,done),search,list);
    pop.setAttribute('role','dialog');pop.setAttribute('aria-label',title);
    nav.append(pop);
    setAttr(opener,'aria-expanded',true);
    let hits,rows;
    function highlight() {
      const at=hits.findIndex(item=>item.index===cursor);
      prev.disabled=at<=0;next.disabled=at<0 || at>=hits.length-1;
      count.textContent=(at+1)+' / '+hits.length;
      for(const [i,row] of rows.entries())setAttr(row,'aria-current',i===at?'true':null);
      const current=rows[at];
      if(current)list.scrollTop=current.offsetTop-(list.clientHeight-current.offsetHeight)/2;
    }
    function jump(item,finish) {
      if(!item?.node.isConnected || !owner.contains(item.node) || inactiveSurface(item.node))return close();
      cursor=item.index;
      item.node.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
      if(finish)close(true);else highlight();
    }
    function step(delta) {
      const at=hits.findIndex(item=>item.index===cursor);
      if(hits[at+delta])jump(hits[at+delta],false);
    }
    function filter() {
      const q=search.value.trim().toLocaleLowerCase();
      hits=entries.filter(e=>!q || e.label.toLocaleLowerCase().includes(q));
      if(hits.length && !hits.some(e=>e.index===cursor))cursor=hits[0].index;
      rows=hits.map(item=>{
        const brief=item.label.slice(0,140);
        const row=button('cp-outline-row',brief,()=>jump(item,true),el('span','',String(item.index+1)),el('b','',brief));
        row.removeAttribute('data-focus');
        return row;
      });
      list.replaceChildren(...rows);
      if(!hits.length)list.append(el('p','',text('没有匹配的提问','No matching prompts')));
      highlight();
    }
    search.oninput=filter;
    pop.onkeydown=e=>{
      if(e.isComposing || e.keyCode===229)return;
      if(e.key==='Escape')close(true);
      else if(e.target===search && e.key==='Enter') {
        if(hits.length)jump(hits.find(item=>item.index===cursor),true);
      }
      else if(e.target===search && (e.key==='ArrowDown'||e.key==='ArrowUp'))step(e.key==='ArrowDown'?1:-1);
      else return;
      e.preventDefault();e.stopPropagation();
    };
    filter();
    search.focus({preventScroll:true});
  }
  function clearNav() {
    close();resize.disconnect();
    nav?.remove();owner=nav=opener=null;
    doc.removeEventListener('pointerdown',outside,true);
    win.removeEventListener('resize',position);
  }
  function syncNav() {
    close();
    const active=n=>!inactiveSurface(n) && n.querySelector(prompt) && n.getClientRects().length;
    let target=[...root.querySelectorAll(timeline)].find(active);
    if(!target) {
      const content=[...root.querySelectorAll('[data-thread-user-message-navigation-content]')].find(active);
      for(let n=content?.parentElement;n && n!==root;n=n.parentElement) {
        if(['auto','scroll'].includes(getComputedStyle(n).overflowY)){target=n;break;}
      }
    }
    if(target===owner)return position();
    clearNav();
    if(!target)return;
    owner=target;
    opener=button('cp-outline-open',text('对话目录','Conversation outline'),open,icon('studioOutline',16));
    opener.title=opener.getAttribute('aria-label');
    opener.setAttribute('aria-expanded','false');
    opener.setAttribute('aria-haspopup','dialog');
    nav=el('div','cp-outline',opener);
    doc.body.append(nav);
    doc.addEventListener('pointerdown',outside,true);
    win.addEventListener('resize',position);
    resize.observe(owner);
    const footer=owner.querySelector('[data-thread-scroll-footer]');
    if(footer)resize.observe(footer);
    position();
  }
  function flush() {
    frame=0;
    if(disposed)return;
    for(const card of records.keys())if(!card.isConnected)clearBlock(card);
    for(const card of dirty)syncBlock(card);
    dirty.clear();
    if(refreshNav)syncNav();
    refreshNav=false;
  }
  function mutations(events) {
    let removed=false;
    for(const event of events) {
      const node=event.target;
      if(node.closest?.('.cp-code-fold,[contenteditable="true"]'))continue;
      const attr=event.attributeName;
      if(config.turnNavigator && (attr==='data-app-shell-active-page'||attr==='data-turn-id'||attr==='data-content-search-turn-key'||attr==='data-chatgpt-conversation-turn-id' ||
          (attr==='hidden' && node.matches(timeline+',[data-app-shell-active-page]'))))refreshNav=true;
      // Switching pages changes the navigator, never the number of lines in
      // cached code. Source edits and completion events still update folds.
      if(attr && (!config.codeFolding || attr==='data-app-shell-active-page'))continue;
      const card=config.codeFolding && node.closest?.(block);
      if(card) {
        // Syntax highlighters and streaming messages may emit hundreds of
        // child changes per frame. Revisit on completion, not on every token.
        if(records.has(card) || !card.closest(skip))dirty.add(card);
        continue;
      }
      if(attr && attr!=='hidden')for(const c of node.querySelectorAll(block))dirty.add(c);
      for(const item of [...event.addedNodes,...event.removedNodes]) {
        if(item.nodeType!==1 || item.classList.contains('cp-code-fold'))continue;
        if(config.turnNavigator && !refreshNav && (item.matches(prompt+','+timeline) || (item.childElementCount && item.querySelector(prompt))))refreshNav=true;
        if(!config.codeFolding)continue;
        if(!item.isConnected) {
          if(records.size && (item.matches(block)||(item.childElementCount && item.querySelector(block))))removed=true;
        } else if(item.matches(block))dirty.add(item);
        else if(item.childElementCount)for(const c of item.querySelectorAll(block))dirty.add(c);
      }
    }
    if(!frame && (refreshNav || dirty.size || removed))frame=requestAnimationFrame(flush);
  }
  function destroy() {
    changes.disconnect();cancelAnimationFrame(frame);frame=0;signature=null;
    dirty.clear();refreshNav=false;
    for(const card of records.keys())clearBlock(card);
    clearNav();
    de.removeAttribute('data-cp-soft-diff');de.removeAttribute('data-cp-wrap-code');
  }
  function apply() {
    if(!config.enabled)return destroy();
    setAttr(de,'data-cp-soft-diff',config.softDiff?'1':null);
    setAttr(de,'data-cp-wrap-code',config.wrapCode?'1':null);
    const next=[config.codeFolding,config.turnNavigator,config.language,de.lang].join('/');
    if(signature===next)return;
    changes.disconnect();cancelAnimationFrame(frame);frame=0;dirty.clear();refreshNav=false;
    signature=next;
    if(config.codeFolding) {
      for(const card of root.querySelectorAll(block)) {
        syncBlock(card);
        const record=records.get(card);
        if(record)setFold(record,record.source.hasAttribute('data-cp-folded'));
      }
    } else for(const card of records.keys())clearBlock(card);
    clearNav();
    if(config.turnNavigator)syncNav();
    if(config.turnNavigator || config.codeFolding)changes.observe(root,{subtree:true,childList:true,attributes:true,
      attributeFilter:['data-app-shell-active-page','data-turn-id','data-content-search-turn-key','data-live-response-surface',
        'data-talvt-turn-state','data-turn-status','data-code-block-pending','data-source-visible','data-chatgpt-conversation-turn-id','hidden']});
  }
  return {apply,destroy};
}
