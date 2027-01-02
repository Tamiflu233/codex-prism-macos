/* Studio 718 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 717 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 716 · modified 2027-01-01 · GPL-3.0-only */
/* macOS · 2026-12-31 · independent window appearance checks · GPL-3.0-only */
/* Mac Studio 704 · Modified 2026-12-22 · GPL-3.0-only */
/* Modified 2026-12-21 · Codex Prism Mac Studio 700 · GPL-3.0-only */
/* Codex Prism · daemon adapted for macOS private pipe, 2026-12-17 · GPL-3.0-only */
import crypto from 'node:crypto';
import timers from 'node:timers/promises';
import {HOST_BINDING_NAME} from '../cdp/pipe.mjs';
import {isEligibleCodexTarget} from '../cdp/target-filter.mjs';
import {appendLog,clearWallpaper,readConfig,readPreviews,saveWallpaperBuffer,updateConfigPatch,writeConfig} from '../config/store.mjs';
import {borealisBundle} from '../runtime/borealis-assets.mjs';
import {compileRuntimeBundle,UI_INSTANCE,UPDATE_ACCESS} from '../runtime/bundle-compiler.mjs';
import {createUpdater} from '../updates/service.mjs';
import {
  ALLOWED_IMAGE_MIMES,
  ALLOWED_VIDEO_MIMES,
  MAX_IMAGE_BYTES,
  MAX_VIDEO_BYTES,
  createDefaultConfig,
} from '../config/schema.mjs';
import { activeMediaKey, selectWallpaperFile, transferWallpaper } from './wallpaper-media.mjs';
const CHUNK_CHARS = 200_000;
// Use one read per poll. Excluded windows can share the main page URL.
export const WINDOW_STATUS = `(() => {
  if (location.protocol!=='app:' || location.host!=='-' ||
      !['/index.html','/detached-window.html'].includes(location.pathname) ||
      new URLSearchParams(location.search).get('initialRoute')?.startsWith('/avatar-overlay') ||
      ['extension','avatar','pet'].includes(document.documentElement?.dataset.codexWindowType)) return 'skip';
  if(document.readyState==='loading' || !document.getElementById('root'))return 'pending';
  return typeof window[${JSON.stringify(HOST_BINDING_NAME)}]==='function' &&
    window.__codexPrismInstance===${JSON.stringify(UI_INSTANCE)} &&
    typeof window.__codexPrismUpdateState==='function' &&
    typeof window.__codexPrismApplyHostState==='function' &&
    document.getElementById('codex-prism-dock-host') && window.__codexPrismVersion || '';
})()`;
export async function watch(pipe, homeDir, onReady, signal, dailyUsage, readLimits) {
  const stopReports=entry=>{entry?.activity?.abort();entry?.quota?.abort();};
  let failures = 0, lastPoll = Date.now();
  function resetSessions() {
    for (const entry of sessions.values()) {stopReports(entry);entry.session.close();}
    sessions.clear();
  }
  const defaults = createDefaultConfig();
  const sessions = new Map(), uploads = new WeakMap();
  function showUpdate(entry,state,restore=false) {
    return entry.session.evaluate('window.__codexPrismUpdateState?.('+JSON.stringify(state)+','+restore+')').catch(()=>{});
  }
  const updater=createUpdater({homeDir,notify(state,restore) {
    for(const entry of sessions.values()) if(entry.ready && !entry.session.closed) {
      showUpdate(entry,state,entry===restore && !!entry.reopen);
    }
  }});
  let reported = false;
  function computeConfigRev(cfg) {
    return crypto.createHash('sha256').update(JSON.stringify(cfg)).digest('hex').slice(0, 12);
  }
  const currentMediaKey = cfg => activeMediaKey(cfg, homeDir);
  // Serialize the chunk stream per window. Initial sync, a gallery click and a
  // poll can otherwise interleave chunks in the same renderer buffer.
  function pushStateToSession(entry, cfg, forceMedia = false) {
    const queued = entry.sync;
    const send = () => {
      if (entry.session.closed) return;
      return deliver(entry, queued ? readConfig(homeDir) : cfg, forceMedia);
    };
    const pending = (queued || Promise.resolve()).then(send);
    const clear = () => { if (entry.sync === pending) entry.sync = null; };
    pending.then(clear, clear);
    entry.sync = pending;
    return pending;
  }
  async function deliver(entry, cfg, forceMedia) {
    const { session } = entry;
    const rev = computeConfigRev(cfg);
    const mKey = currentMediaKey(cfg);
    const needMedia = forceMedia || entry.pushedMediaKey !== mKey;
    if (needMedia && mKey) await transferWallpaper(session, cfg, homeDir);
    const libraryKey = cfg.wallpaper.library.map(x => x.file).join('|');
    const payloadCfg = { ...cfg, _revision: rev };
    if (forceMedia || entry.libraryKey !== libraryKey) payloadCfg._thumbs = readPreviews(cfg.wallpaper, homeDir);
    const applied=await session.evaluate(
      `window.__codexPrismApplyHostState && window.__codexPrismApplyHostState(${JSON.stringify(payloadCfg)}, ${JSON.stringify(needMedia)})`,
      { awaitPromise: true, timeoutMs: 15000 }
    );
    if(applied!==true)throw Error('Renderer did not accept Prism state');
    entry.libraryKey = libraryKey;
    entry.pushedRevision = rev;
    entry.pushedMediaKey = mKey;
  }
  async function broadcastState(cfg, { forceMedia = false, skipEntry = null } = {}) {
    // Keep each renderer's media queue ordered, without waiting on other windows.
    await Promise.all(Array.from(sessions.values(),async entry=>{
      if (entry === skipEntry || entry.session.closed || !entry.ready) return;
      try {
        await pushStateToSession(entry, cfg, forceMedia);
      } catch (err) {
        appendLog(`Broadcast sync warning: ${err?.message || err}`, homeDir);
      }
    }));
  }
  // Trusted local request, fixed operation. Reply only to the originating
  // main window. Daily counts never enter settings, logs or other windows.
  async function showReport(entry,id,quota=false) {
    const channel=quota?'quota':'activity';
    const last=quota?'lastQuota':'lastActivity';
    const read=quota?readLimits:dailyUsage;
    const callback=quota?'__codexPrismQuota':'__codexPrismActivity';
    const permitted=()=>{
      if(signal?.aborted || entry.session.closed || !entry.ready || !entry.main) return false;
      const cfg=readConfig(homeDir);
      if(!cfg.enabled || !cfg.homeActivity)return false;
      if(cfg.themeFamily!=='borealis')return !quota;
      return cfg.borealisStage && cfg.borealisLive &&
        (cfg.borealisCli==='all' || (!quota && cfg.borealisCli==='overview'));
    };
    if(!permitted())return;
    const request=new AbortController();
    entry[channel]?.abort();
    entry[channel]=request;
    const cancel=()=>request.abort();
    signal?.addEventListener('abort',cancel,{once:true});
    try {
      let data=null;
      if (read) {
        // A fast return home should wait for the cooldown, not show a false error.
        const wait=1500-(Date.now()-entry[last]);
        if(wait>0)await timers.setTimeout(Math.min(1500,wait),undefined,{signal:request.signal});
        if(request.signal.aborted || !permitted())return;
        entry[last]=Date.now();
        try { data=await read(request.signal); } catch {}
      }
      if(request.signal.aborted || !permitted() || request!==entry[channel])return;
      await entry.session.evaluate('window.'+callback+'?.('+id+','+JSON.stringify(data??null)+')');
    } finally {
      if(entry[channel]===request)entry[channel]=null;
      signal?.removeEventListener('abort',cancel);
    }
  }
  function handleBindingPayload(entry, rawPayload) {
    let msg;
    try {
      msg = JSON.parse(rawPayload);
    } catch {
      return;
    }
    const type = msg?.type;
    if(type==='borealisStage'){
      if((!entry.ready && !entry.activating) || entry.session.closed || signal?.aborted ||
          msg.access!==UPDATE_ACCESS || Object.keys(msg).length!==2 || entry.loadingStage)return;
      entry.loadingStage=true;
      Promise.resolve().then(()=>entry.session.evaluate(borealisBundle()))
        .catch(()=>appendLog('Borealis unavailable, using preview',homeDir))
        .finally(()=>{entry.loadingStage=false;});
      return;
    }
    if (type==='studioActivity' || type==='studioQuota') {
      if (!entry.main || signal?.aborted || entry.session.closed ||
          msg.access!==UPDATE_ACCESS || Object.keys(msg).length!==3 ||
          !Number.isSafeInteger(msg.id) || msg.id<1)return;
      // Boot can paint the home screen before the first config sync finishes.
      const quota=type==='studioQuota';
      if (entry.ready) showReport(entry,msg.id,quota).catch(()=>{});
      else if(entry.activating)entry[quota?'queuedQuota':'queuedActivity']=msg.id;
      return;
    }
    if (!entry.ready || entry.session.closed || signal?.aborted) return;
    if (type === 'uiUpdate') {
      if (msg.access === UPDATE_ACCESS && Object.keys(msg).every(k=>['type','action','access','version','current'].includes(k))) {
        updater.command(entry,msg).catch(()=>appendLog('Update command failed',homeDir));
      }
      return;
    }
    if (type === 'requestSync') {
      showUpdate(entry,updater.state());
      const cfg = readConfig(homeDir);
      pushStateToSession(entry, cfg, true).catch((err) => {
        appendLog(`Initial sync warning: ${err?.message || err}`, homeDir);
      });
      return;
    }
    if (type === 'patchConfig') {
      const patch = msg.patch;
      if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return;
      if (Object.keys(patch).some(key => !Object.hasOwn(defaults,key))) return;
      for (const key of ['wallpaper','mascot']) {
        if (key in patch && (!patch[key] || typeof patch[key] !== 'object' || Array.isArray(patch[key]))) return;
      }
      if (patch.wallpaper) {
        const { wallpaper } = readConfig(homeDir);
        selectWallpaperFile(wallpaper, patch.wallpaper);
      }
      const nextCfg = updateConfigPatch(patch, homeDir);
      const mediaChange = currentMediaKey(nextCfg) !== entry.pushedMediaKey;
      if (!mediaChange && !entry.sync) entry.pushedRevision = computeConfigRev(nextCfg);
      broadcastState(nextCfg, { skipEntry: mediaChange || entry.sync ? null : entry }).catch(() => {});
      return;
    }
    if (type === 'resetConfig') {
      const cur = readConfig(homeDir);
      const def = createDefaultConfig();
      // Preserve imported wallpaper reference unless user removes it explicitly
      def.presets = cur.presets;
      def.wallpaper = { ...def.wallpaper, file: cur.wallpaper.file, name: cur.wallpaper.name, mime: cur.wallpaper.mime, kind: cur.wallpaper.kind, library: cur.wallpaper.library, favorites: cur.wallpaper.favorites, recent: cur.wallpaper.recent, enabled: false };
      const nextCfg = writeConfig(def, homeDir);
      broadcastState(nextCfg, { forceMedia: false }).catch(() => {});
      return;
    }
    if (type === 'wallpaperClear') {
      if (typeof msg.file !== 'string' || !msg.file) return;
      const nextCfg = clearWallpaper(homeDir, msg.file);
      // Deleting an unrelated import only changes the gallery, not the playing video.
      broadcastState(nextCfg).catch(() => {});
      return;
    }
    if (type === 'wallpaperStart') {
      const id = typeof msg.id === 'string' ? msg.id : '';
      const mime = typeof msg.mime === 'string' ? msg.mime.toLowerCase() : '';
      const totalChunks = msg.totalChunks;
      const maxBytes = ALLOWED_VIDEO_MIMES.includes(mime) ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
      if (!id || id.length > 100 || !Number.isInteger(totalChunks) || (!ALLOWED_IMAGE_MIMES.includes(mime) && !ALLOWED_VIDEO_MIMES.includes(mime)) || totalChunks < 1 || totalChunks > Math.ceil(maxBytes / 150000)) {
        return;
      }
      uploads.set(entry, {
        id, thumb: typeof msg.thumb === 'string' && msg.thumb.length <= 24000 ? msg.thumb : '',
        name: String(msg.name || 'wallpaper').slice(0, 128),
        mime,
        totalChunks,
        chunks: new Array(totalChunks),
        received: 0,
      });
      return;
    }
    if (type === 'wallpaperChunk') {
      const up = uploads.get(entry);
      if (up?.id !== msg.id || msg.data?.length > CHUNK_CHARS) return;
      const idx = msg.index;
      if (!up || !Number.isInteger(idx) || idx < 0 || idx >= up.totalChunks || typeof msg.data !== 'string') return;
      if (up.chunks[idx] !== undefined || !msg.data.length || /[^A-Za-z0-9+/=]/.test(msg.data)) return;
      up.received += 1;
      up.chunks[idx] = msg.data;
      return;
    }
    if (type === 'wallpaperCommit') {
      const id = typeof msg.id === 'string' ? msg.id : '';
      const up = uploads.get(entry);
      if (up?.id !== id) return;
      uploads.delete(entry);
      if (!up || up.received !== up.totalChunks) return;
      try {
        const buf = Buffer.from(up.chunks.join(''), 'base64');
        const maxBytes = ALLOWED_VIDEO_MIMES.includes(up.mime) ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
        if (buf.byteLength === 0 || buf.byteLength > maxBytes) return;
        const saved = saveWallpaperBuffer({ buffer: buf, name: up.name, mime: up.mime, thumb: up.thumb }, homeDir);
        broadcastState(saved.config, { forceMedia: true }).catch(() => {});
      } catch (err) {
        const reason = err?.message === 'library-full' ? 'full' : 'failed';
        entry.session.evaluate(`window.__codexPrismMediaError?.("${reason}")`).catch(() => {});
        appendLog(`Wallpaper save error: ${err?.message || err}`, homeDir);
      }
    }
  }

  async function activate(entry,ui) {
    entry.ready = false;
    await entry.sync;
    if (signal?.aborted || entry.session.closed) throw Error('窗口已关闭');
    const cfg = readConfig(homeDir);
    const bundle = compileRuntimeBundle(cfg,ui);
    const {session} = entry;
    await session.bind();
    stopReports(entry);
    entry.activating=true;
    entry.queuedActivity=entry.queuedQuota=null;
    await session.evaluate(bundle.script);
    if (await session.evaluate(WINDOW_STATUS) !== bundle.version) throw Error('Prism 面板初始化失败');
    await pushStateToSession(entry,cfg,true);
    if (signal?.aborted || session.closed) throw Error('窗口已关闭');
    entry.version = bundle.version;
    entry.ready = true;
    entry.activating=false;
    if(entry.queuedActivity)showReport(entry,entry.queuedActivity).catch(()=>{});
    if(entry.queuedQuota)showReport(entry,entry.queuedQuota,true).catch(()=>{});
    entry.queuedActivity=entry.queuedQuota=null;
    await showUpdate(entry,updater.state());
  }

  while (!pipe.closed && !signal?.aborted) {
    const now = Date.now();
    if (now - lastPoll > 60000) {
      resetSessions();
      failures = 0;
    }
    lastPoll = now;
    try {
      const pages = (await pipe.targets()).filter(isEligibleCodexTarget);
      // Deduplicate target IDs before starting work. Keep the update barrier
      // and deterministic window order for install/rollback.
      const targets=[...new Map(pages.map(page=>[page.targetId,page])).values()];
      let complete = true;
      if (failures) appendLog('Window discovery recovered',homeDir);
      failures = 0;
      for (const [id,entry] of sessions) {
        if (entry.session.closed || !pages.some(p=>p.targetId === id)) {
          stopReports(entry);
          entry.session.close();
          sessions.delete(id);
        }
      }
      const ready=await Promise.all(targets.map(async ({targetId,url})=>{
        if (pipe.closed || signal?.aborted) return;
        let entry = sessions.get(targetId);
        try {
          if (!entry) {
            entry = {ready:false,main:new URL(url).pathname==='/index.html'};
            entry.session = await pipe.attach(targetId, payload => {
              try { handleBindingPayload(entry,payload); }
              catch { appendLog('Settings sync failed',homeDir); }
            });
            await entry.session.prepare();
            sessions.set(targetId,entry);
          }
          entry.main=new URL(url).pathname==='/index.html';
          const session = entry.session;
          const live = await session.evaluate(WINDOW_STATUS);
          if (live === 'skip' || live === 'pending') {
            if (live === 'pending') complete=false;
            entry.ready=false;
            return;
          }
          const cfg = readConfig(homeDir);
          if (!entry.ready || live !== entry.version || live !== compileRuntimeBundle(cfg,updater.ui).version) {
            await activate(entry,updater.ui);
            if (!reported && !signal?.aborted && !session.closed) { reported=true; onReady(); }
          } else if (entry.pushedRevision !== computeConfigRev(cfg) || entry.pushedMediaKey !== currentMediaKey(cfg)) {
            await pushStateToSession(entry,cfg);
          }
          return entry;
        } catch (err) {
          complete = false;
          const retired = entry?.session?.closed;
          stopReports(entry);
          entry?.session?.close();
          sessions.delete(targetId);
          if (!pipe.closed && !retired) appendLog('Mount: '+err.message,homeDir);
        }
      }));
      if (updater.pending) {
        const entries = complete && !signal?.aborted ? ready.filter(Boolean) : [];
        for (const item of entries) {
          item.reopen = await item.session.evaluate(`(() => {const h=document.getElementById('codex-prism-dock-host');return h?.dataset.dockOpen==='1' && h.shadowRoot?.querySelector('#prism-panel')?.dataset.activeTab==='system';})()`).catch(()=>false);
        }
        await updater.apply(entries,activate);
      }
    } catch (err) {
      if (updater.pending) await updater.apply([],activate);
      failures++;
      if (failures === 3) resetSessions();
      if (!pipe.closed && (failures <= 3 || failures % 10 === 0)) appendLog('Poll: '+err.message,homeDir);
    }
    if (pipe.closed || signal?.aborted) break;
    const pause = failures ? Math.min(30000, 1000 * 2 ** Math.min(5, failures-1)) : reported ? 2500 : 500;
    await timers.setTimeout(pause,undefined,{signal}).catch(error=>{if (!signal?.aborted) throw error;});
  }
  resetSessions();
}
