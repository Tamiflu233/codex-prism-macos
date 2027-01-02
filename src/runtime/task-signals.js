/* Studio 727 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 716 · modified 2027-01-01 · GPL-3.0-only */
/* Mac Studio 706 · 2026-12-30 · GPL-3.0-only */
/* Codex Prism · GPL-3.0-only · modified for macOS 2026-12-17
 * Observe controls and state attributes in the active conversation only.
 * A disappearing Stop button alone is not evidence of a successful reply. */
const stopControl = ':is([data-stop-response]:not([data-stop-response="false"]),'+
  'button:is([aria-label^="Stop streaming" i],[aria-label^="Stop task" i],[aria-label^="停止回复"],[aria-label^="停止输出"],'+
  '[aria-label^="停止回答"],[aria-label^="停止运行"],[aria-label="停止"],[aria-label^="停止生成"],[aria-label^="停止响应"],'+
  '[aria-label^="停止任务"],[aria-label^="中断"],[aria-label="Stop" i],[aria-label^="Stop generating" i],'+
  '[aria-label^="Stop response" i],[aria-label^="Interrupt" i])):not([data-dictation-button],[data-dictation-recording-controls] button,[data-composer-voice-start])';
const taskError = '[data-turn-error]:not([data-turn-error="false"]),[data-response-error]:not([data-response-error="false"]),[data-turn-status="error"],[data-turn-status="failed"],[role="alert"]:is([data-variant="error"],[data-type="error"])';
const taskStop = '[data-turn-status="cancelled"],[data-turn-status="canceled"],[data-turn-status="interrupted"],[data-turn-status="stopped"]';
const taskDone = '[data-final-response="true"],[data-turn-status="completed"]';
// macOS 26.1212 exposes native turn state even when no localized stop control is present.
const nativeTurn='[data-talvt-turn-state]';
const taskApproval='[data-codex-approval-surface="true"],[data-approval-pending="true"],[data-approval-request]:not([data-approval-request="false"]),'+
  '[data-approval-prompt]:not([data-approval-prompt="false"]),[data-turn-status="waiting_for_approval"],[data-talvt-turn-state="waiting_for_approval"]';
function taskPage(box,pane){
  return box?.closest('[data-app-shell-active-page="true"]') || pane;
}
const taskRow='[data-app-action-sidebar-thread-selected="true"][data-app-action-sidebar-thread-id]';
const taskKeyNode='[data-content-search-turn-key],[data-turn-transcript][data-turn-id]';
const taskKey=node=>node?.dataset.contentSearchTurnKey || node?.dataset.turnId;
const taskUUID=id=>/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(id);
function taskThread(host,id){
  if(!id)return '';
  const prefix=(host||'local')+':';
  return id.startsWith(prefix)?id:prefix+id;
}
function selectedTaskRow(box){
  return (box.closest('[data-app-shell-frame]')||doc).querySelector(taskRow);
}
const rowThread=row=>taskThread(row?.dataset.appActionSidebarThreadHostId,row?.dataset.appActionSidebarThreadId);
const needsTaskDetails=()=>config.taskIsland || (isBorealis() && config.borealisThread) || (config.petWorkbench && config.mascot.enabled && moving());
const taskTurn='[data-turn-transcript],[data-chatgpt-conversation-turn]';
const taskState=nativeTurn+',[data-turn-status]';
const taskSummary='[data-turn-summary-slot],[data-turn-disclosure-button]';
const taskCaption='[data-activity-text-slot],'+taskSummary;
const taskDetails=[taskCaption,'[data-tool-kind]','[data-test-status]','[data-changed-file-count]','[data-changed-file]'].join(',');
const taskSignals=[taskState,taskError,taskStop,taskDone,taskApproval].join(',');
const taskMarkers=[taskTurn,stopControl,taskSignals].join(',');
const taskContent='[data-markdown-text-style],[data-user-message-bubble],[data-markdown-user-message],[data-conversation-role="user"],[data-code-block],pre,code,[contenteditable="true"]';

function visibleTaskSignal(n) {
  if(inactiveSurface(n) || n.closest('[inert],'+taskContent))return false;
  // Empty state markers have no size. display:contents wrappers have no box.
  return !n.checkVisibility || n.checkVisibility({visibilityProperty:true}) || getComputedStyle(n).display==='contents';
}
function latestTaskTurn(scope,cached){
  if(cached?.isConnected && scope.contains(cached) && visibleTaskSignal(cached))return cached;
  let nodes=scope.querySelectorAll(taskTurn);
  if(!nodes.length)nodes=scope.querySelectorAll(taskState);
  for(let i=nodes.length-1;i>=0;i--)if(visibleTaskSignal(nodes[i]))return nodes[i];
}

// A turn can be split between an outer state/key, a summary and the actual
// transcript. Never read a neighbouring turn or search the entire timeline for
// a tool or pending approval. Preserve the transcript as the ink/mascot target.
function taskNodes(turn,scope,details) {
  if(!turn)return [];
  const selector=details?taskSignals+','+taskDetails:taskSignals;
  const nodes=[];
  let root=turn;
  const outer=taskState+',[data-content-search-turn-key],[data-turn-id]';
  for(let wrapper=turn.parentElement?.closest(outer);wrapper && wrapper!==scope && scope.contains(wrapper);wrapper=wrapper.parentElement?.closest(outer)){
    if(wrapper.querySelector(composerSel) || wrapper.querySelectorAll(taskTurn).length>1)break;
    root=wrapper;
  }
  function collect(el){
    if(el.matches(selector) && visibleTaskSignal(el))nodes.push(el);
    for(const n of el.querySelectorAll(selector))if(visibleTaskSignal(n))nodes.push(n);
  }
  const adjacent=el=>el?.matches(taskCaption+','+taskApproval) && !el.matches(taskTurn) &&
    (!taskKey(el) || taskKey(el)===taskKey(root));
  const prev=root.previousElementSibling;
  if(adjacent(prev) && (taskKey(prev) || root.parentElement.querySelector(taskTurn)===turn))collect(prev);
  collect(root);
  for(let next=root.nextElementSibling;adjacent(next);next=next.nextElementSibling)collect(next);
  return nodes;
}

// Only native, short status labels. Ignore body, code, commands and drafts.
function taskActivity(label){
  if(/^(?:等待(?:批准|审批|授权|确认)|请求(?:批准|审批|授权)|Waiting for (?:approval|permission|confirmation)|Awaiting approval)/i.test(label))return 'approval';
  if(/^(?:正在(?:运行|执行)?测试|运行测试|测试中|Running tests?\b|Testing\b)/i.test(label))return 'testing';
  if(/^(?:正在(?:编辑|修改|写入|应用补丁)|(?:编辑|修改|写入)文件|编辑中|Editing\b|Writing\b|Applying (?:patch|changes))/i.test(label))return 'editing';
  if(/^(?:正在(?:运行|执行)|运行命令|执行命令|Running\b|Executing\b)/i.test(label))return 'running';
  return '';
}
function readTaskDetails(nodes,waiting,watchActivity){
  const last=selector=>nodes.findLast(n=>n.matches(selector));
  const summary=last(taskSummary);
  const control=summary?.querySelector('button');
  const label=n=>(n?.getAttribute('aria-label') || n?.getAttribute('title') || '').slice(0,100).trim();
  const heading=control && visibleTaskSignal(control)?control:summary;
  const description=label(heading) || label(summary) ||
    (heading?.childElementCount===0?heading.textContent.slice(0,100).trim():'');
  const count=description.match(/(?:已(?:更改|编辑|修改)\s*|(?:changed|edited)\s+)(\d{1,5})\s*(?:个文件|files?\b)/i) ||
    description.match(/(\d{1,5})\s*(?:个文件已(?:更改|修改)|files? (?:changed|modified)\b)/i);
  const status=last('[data-test-status]')?.dataset.testStatus;
  const test=['failed','passed','running'].includes(status)?status:'';
  const raw=last('[data-changed-file-count]')?.dataset.changedFileCount ?? count?.[1];
  const files=/^\d{1,5}$/.test(raw)?Number(raw):new Set(nodes.map(n=>n.dataset.changedFile).filter(Boolean)).size;
  const slot=last('[data-activity-text-slot]');
  watchActivity(slot || heading);
  const caption=label(slot) || (slot && !slot.querySelector(taskContent)?slot.textContent.trim().slice(0,60):'');
  const kind=last('[data-tool-kind]')?.dataset.toolKind.toLowerCase();
  let activity=taskActivity(caption) || taskActivity(description);
  if(waiting || activity==='approval')activity='approval';
  else if(test==='running' || ['test','tests','run_tests'].includes(kind))activity='testing';
  else if(['edit','write','edit_file','write_file','apply_patch'].includes(kind))activity='editing';
  // A generic command can carry a more precise live label (e.g. Running tests).
  else if(!activity && ['shell','command','exec_command','shell_command','run_command'].includes(kind))activity='running';
  else if(!activity)activity='working';
  return {activity,files,test};
}

function mountTaskSignals(rescan) {
  let owner, page, tracking, key, run, cancelled, stoppedTurn, settle, expiry;
  let phase='idle',details={},slot;
  const activityObserver=new MutationObserver(rescan);
  function watchActivity(next) {
    if(slot===next)return;
    activityObserver.disconnect();slot=next;
    if(slot)activityObserver.observe(slot,{subtree:true,characterData:true});
  }
  function reset() {
    clearTimeout(settle);clearTimeout(expiry);settle=0;
    tracking=key=run=null;watchActivity(null);
    cancelled=false;phase='idle';details={};
  }
  function finish(result) {
    const final=details;
    reset();
    phase=result;details=final;
    expiry=setTimeout(()=>{reset();rescan();},result==='stopped'?1050:2450);
  }
  listen(doc,'click',ev=>{
    if(phase==='working' && owner?.contains(ev.target) && ev.target.closest?.(stopControl)){
      cancelled=true;rescan();
    }
  },{capture:true});
  function read(composer,pane,cachedLast) {
    const scope=taskPage(composer,pane);
    if(page!==scope || !composer){reset();stoppedTurn=null;}
    page=scope;owner=composer?.closest('[data-composer-placement]') || composer;
    if(!owner || !pane)return {busy:false,phase:'idle'};
    const last=latestTaskTurn(scope,cachedLast);
    const id=taskKey(last?.closest(taskKeyNode));
    if(tracking && last && (tracking!==last && (!key || key!==id) || key && id && id!==key))reset();
    if(tracking && key && key===id)tracking=last;
    const wantDetails=needsTaskDetails();
    const nodes=taskNodes(last,scope,wantDetails);
    const has=selector=>nodes.some(n=>n.matches(selector));
    const native=nodes.findLast(n=>n.matches(nativeTurn))?.dataset.talvtTurnState;
    const result=has(taskStop) || ['cancelled','canceled','stopped','interrupted'].includes(native)?'stopped':
      has(taskError) || native==='failed' || native==='error'?'error':has(taskDone)?'done':'';
    const running=has('[data-turn-status="running"],[data-turn-status="in_progress"]') ||
      native==='in_progress' || native==='running';
    const waiting=[...owner.querySelectorAll(taskApproval)].some(visibleTaskSignal) || (!result && has(taskApproval));
    const stop=[...owner.querySelectorAll(stopControl)].some(b=>b.offsetWidth && visibleTaskSignal(b));
    const active=phase==='working';
    if(stoppedTurn!==last || !running || stop)stoppedTurn=null;
    // A new Stop control can precede the new turn. Don't attach the old
    // turn's final reply, summary or test results to the new task.
    if(cancelled && !stop){
      // The host can leave the native 'in_progress' marker behind after Stop.
      if(running)stoppedTurn=last;
      finish('stopped');
    }
    else if(active && tracking===last && result && !stop){
      if(wantDetails)details=readTaskDetails(nodes,false,watchActivity);
      finish(result);
    }else if(!stoppedTurn && (stop || waiting || (running && !result))){
      if(!active){reset();run={};}
      clearTimeout(settle);settle=0;
      phase='working';
      if(last && !result){tracking=last;key=id;}
      if(wantDetails)details=readTaskDetails(last && tracking===last?nodes:[],waiting,watchActivity);
      else watchActivity(null);
    }else if(active && !settle){
      // Keep a single working interval across React commits. A missing Stop
      // control or a native "complete" alone cannot prove a final reply.
      settle=setTimeout(()=>{reset();rescan();},1100);
    }
    // An explicit end of streaming also ends text animation while the final
    // response marker can still arrive in a later commit.
    const busy=phase==='working' && !(settle && native==='complete');
    return {busy,phase,...details,turn:tracking,lastPromptTurn:last,run};
  }
  return {read,destroy(){reset();owner=page=stoppedTurn=null;}};
}
