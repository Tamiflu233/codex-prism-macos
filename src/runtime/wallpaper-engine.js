/* Studio 728 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 727 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 726 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 720 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 714 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 712 · Modified 2027-01-01 · GPL-3.0-only */
/* Studio 711 · modified 2027-01-01 · GPL-3.0-only */
/* Modified 2026-12-21 · Codex Prism Mac Studio 700 · GPL-3.0-only */
/* Codex Prism — Static Image & Live Video Wallpaper Runtime Module
 * Licensed under GPL-3.0-only
 */
// Adapted for built-in scenes and a multi-image library, 2026-12-14.
  'use strict';

  const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif']);
  const ALLOWED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm']);
  const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
  const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

  // Inspect container metadata only, once per import when saving power.
  // Skip PNG ancillary chunks and GIF palette/data blocks without decoding
  // another image or allocating a second copy of the entire file.
  async function animatedWallpaper(blob,mime) {
    const read=offset=>blob.slice(offset,offset+65536).arrayBuffer().then(b=>new DataView(b));
    let view=await read(0),base=0;
    if(mime==='image/webp')return view.getUint32(12)===0x56503858 && !!(view.getUint8(20)&2); // VP8X
    if(mime==='image/avif'){
      const end=Math.min(view.byteLength,view.getUint32(0));
      for(let i=8;i+4<=end;i+=4)if(view.getUint32(i)===0x61766973)return true; // avis
      return false;
    }
    if(mime==='image/png'){
      for(let p=8;p+8<=blob.size;){
        if(p+8>base+view.byteLength){base=p;view=await read(base);}
        const type=view.getUint32(p-base+4);
        if(type===0x6163544c)return true;  // acTL precedes the first IDAT
        if(type===0x49444154)return false;
        p+=12+view.getUint32(p-base);
      }
    }
    if(mime==='image/gif'){
      const palette=flags=>flags&128 ? 6<<(flags&7) : 0;
      let p=13+palette(view.getUint8(10)),blocks=false,seen=false;
      while(p<blob.size){
        if(p+10>base+view.byteLength && base+view.byteLength<blob.size){base=p;view=await read(base);}
        const tag=view.getUint8(p-base);
        if(blocks){blocks=tag!==0;p+=tag+1;continue;}
        if(tag===0x21)p+=2; // extension
        else if(tag===0x2c){
          if(seen)return true;
          seen=true;
          p+=11+palette(view.getUint8(p-base+9)); // descriptor, local palette and LZW code size
        }else break;
        blocks=true;
      }
    }
    return false;
  }

  function mountWallpaperEngine({ doc = document, win = window } = {}) {
    let layer = null;
    let mediaEl = null;
    let dimEl = null;
    let objectUrl = null;
    let imageFile=null, still=null, freeze=null;
    let spectrumTracks = null, reading = false;
    let stream = null, capped = null;
    let currentKind = 'none';
    let currentFile = '';
    let pauseOnBlur = true, scrolling = false, typing = false;
    let activeEnabled = false;
    let destroyed = false;
    let plate=null,resizeTimer=0;

    const cleanup = [];
    const listen = (t, type, fn, opts) => {
      t.addEventListener(type, fn, opts);
      cleanup.push(() => t.removeEventListener(type, fn, opts));
    };

    function unfreezeImage(){
      freeze=null;
      if(!still)return;
      mediaEl.style.removeProperty('display');
      still.remove();
      still.width=still.height=0;
      still=null;
    }

    function syncImagePlayback(){
      if(!imageFile || !lowPower() || mediaEl?.src!==objectUrl)return unfreezeImage();
      if(freeze || still)return;
      const image=mediaEl,job=freeze={};
      const {blob,mime}=imageFile;
      imageFile.animated??=animatedWallpaper(blob,mime);
      imageFile.animated.then(async animated=>{
        if(!animated || job!==freeze)return;
        await image.decode();
        if(job!==freeze || image!==mediaEl || image.src!==objectUrl || !lowPower())return;
        const w=image.naturalWidth,h=image.naturalHeight;
        if(!w || !h)return;
        // Keep the original IMG and blob URL for instant resume and tint
        // sampling. display:none removes the animated image from painting.
        const canvas=doc.createElement('canvas');
        const scale=Math.min(1,4096/Math.max(w,h),Math.sqrt(4000000/(w*h)));
        canvas.width=Math.max(1,Math.round(w*scale));
        canvas.height=Math.max(1,Math.round(h*scale));
        canvas.className='cp-wp-media cp-still-frame';
        canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
        image.after(canvas);
        image.style.display='none';
        still=canvas;
      }).catch(()=>{}); // A decode or allocation failure leaves the original visible.
    }

    function syncReading() {
      const low = reading && config.smartVideo && !doc.hidden && !mediaEl?.paused;
      stream?.rate(low);
      if (!low || stream || mediaEl?.tagName !== 'VIDEO') {
        capped?.dispose(); capped=null;
      } else capped ||= capImportedVideo(mediaEl);
    }

    function syncVideoPlayback() {
      if (mediaEl?.tagName !== 'VIDEO') return;
      const busy = (typing && config.inputPriority) || (scrolling && config.freezeOnScroll);
      const away = (pauseOnBlur || config.blurSaver) && (doc.hidden || !doc.hasFocus());
      if (!activeEnabled || lowPower() || busy || away || (config.deepSleep && doc.hidden)) {
        try { mediaEl.pause(); } catch {}
      } else {
        if (!mediaEl.paused) return syncReading();
        try { Promise.resolve(mediaEl.play()).catch(() => {}); } catch {}
      }
      syncReading();
    }

    listen(doc, 'visibilitychange', syncVideoPlayback);
    listen(win, 'blur', syncVideoPlayback);
    listen(win, 'focus', syncVideoPlayback);

    // Only the selected landscape needs Retina pixels. Show the cached
    // gallery image immediately, then encode one full plate off the hot path.
    function plateWidth(){
      if(lightweight())return 1920;
      const pixels=Math.max(win.innerWidth,win.innerHeight*16/9)*win.devicePixelRatio;
      return Math.min(3840,Math.max(1920,Math.ceil(pixels/640)*640));
    }
    function releasePlate(){
      clearTimeout(resizeTimer);
      if(plate?.idle)win.cancelIdleCallback(plate.idle);
      if(plate?.url)URL.revokeObjectURL(plate.url);
      plate=null;
    }
    function showPlate(id,width){
      const image=mediaEl;
      if(plate?.id===id && plate.width>=width)return;
      const old=plate;
      if(old?.idle)win.cancelIdleCallback(old.idle);
      const job=plate={id,width,url:old?.url,limited:lightweight()};
      if(old?.id!==id)image.src=sceneImage(id,width===1920);
      if(width===1920)return;
      // If the encoder is out of memory, retain the previous full plate or
      // make one 1080p fallback. Never loop on a failing high-res request.
      const fallback=()=>{
        if(plate!==job)return;
        job.width=1920;
        if(old && image.naturalWidth>=1920){
          job.width=image.naturalWidth;
          return;
        }
        image.src=sceneImage(id,true);
        colors.apply(image);
      };
      const swap=async blob=>{
        if(plate!==job)return;
        if(!blob)return fallback();
        const url=URL.createObjectURL(blob);
        try{
          const decoded=new Image();
          decoded.src=url;
          await decoded.decode();
          if(plate!==job)return;
          image.src=url;
          if(job.url)URL.revokeObjectURL(job.url);
          job.url=url;
          colors.apply(image);
        }catch{
          fallback();
        }finally{
          if(job.url!==url)URL.revokeObjectURL(url);
        }
      };
      const render=()=>{
        job.idle=0;
        if(plate!==job)return;
        let canvas;
        try{
          canvas=drawLandscape(id,width,true);
          canvas.toBlob(swap,'image/jpeg',.97);
        }catch{
          fallback();
        }finally{
          if(canvas)canvas.width=canvas.height=0;
        }
      };
      if(win.requestIdleCallback)job.idle=win.requestIdleCallback(render,{timeout:450});
      else render();
    }
    listen(win,'resize',()=>{
      if(!plate)return;
      clearTimeout(resizeTimer);
      resizeTimer=setTimeout(()=>{
        if(plate && plateWidth()>plate.width)showPlate(plate.id,plateWidth());
      },250);
    });

    function ensureLayer() {
      if (destroyed) return null;
      if (layer) {
        if(!layer.isConnected)(doc.body || doc.documentElement).prepend(layer);
        return layer;
      }
      layer = doc.getElementById('codex-prism-wallpaper-layer');
      if (!layer) {
        layer = doc.createElement('div');
        layer.id = 'codex-prism-wallpaper-layer';
        layer.setAttribute('aria-hidden', 'true');
        dimEl = doc.createElement('div');
        dimEl.className = 'cp-wp-dim';
        layer.appendChild(dimEl);
        (doc.body || doc.documentElement).prepend(layer);
      } else {
        dimEl = layer.querySelector('.cp-wp-dim');
      }
      return layer;
    }

    // A separate macOS tab or title row can sit above a clipped workspace.
    // Extend the same media to the window edge, retaining its column. No
    // second decoder, mirrored canvas, or move out of the active pane.
    let outerBar;
    function clearHeader(){
      outerBar?.removeAttribute('data-cp-wallpaper-header');
      outerBar=null;
      layer?.removeAttribute('data-through-title');
    }
    function fitHeader(local){
      if(!config.immersiveTitle || !local || !local.matches('[data-app-shell-main-surface],[data-app-shell-main-pane]')){
        if(outerBar)clearHeader();
        return;
      }
      const r=local.getBoundingClientRect();
      if(r.top<=0 || r.top>128 || !r.width || !r.height){
        if(outerBar)clearHeader();
        return;
      }
      const frame=local.closest('[data-app-shell-frame]');
      const bar=frame && [...frame.querySelectorAll(
        '[data-app-shell-titlebar-strip],[data-app-shell-titlebar],[data-window-titlebar],[data-app-shell-tab-row],[data-app-shell-application-menu-bar] > .h-toolbar-sm'
      )].find(n=>{
        if(local.contains(n) || n.contains(local) || inactiveSurface(n) ||
           n.closest('[role=dialog],[data-app-shell-left-panel-appearance],[data-sidebar-navigation-root]'))return false;
        const rect=n.getBoundingClientRect();
        return rect.bottom>0 && rect.top<r.top && rect.height>0 && rect.right>r.left && rect.left<r.right;
      });
      if(bar!==outerBar){
        clearHeader();
        if(!bar)return;
        outerBar=bar;
        bar.setAttribute('data-cp-wallpaper-header',win.getComputedStyle(bar).position==='static'?'static':'');
      }
      if(!bar)return;
      for(const [edge,gap] of [['left',r.left],['right',win.innerWidth-r.right],['bottom',win.innerHeight-r.bottom]]){
        const name='--cp-paper-'+edge,value=gap+'px';
        if(layer.style.getPropertyValue(name)!==value)layer.style.setProperty(name,value);
      }
      setAttr(layer,'data-through-title','');
    }


    // The navigation and workspace are siblings. While sharing the backdrop,
    // use their common frame so resizing/collapsing the navigation never
    // re-crops the media or requires a second video or a per-frame copy.
    const shellSelector='[data-app-shell-frame]';
    function place(pane){
      if(!activeEnabled || !layer)return;
      // Sending may briefly leave a visible shell without a composer. Moving
      // the wallpaper to body then puts it behind Electron's opaque backing.
      // Keep the same decoder and let the next real editor take precedence.
      if(!pane){
        const previous=layer.parentElement;
        const painted=node=>node?.isConnected && !inactiveSurface(node) &&
          node.getClientRects().length && getComputedStyle(node).visibility!=='hidden';
        if(config.immersiveSidebar && layer.hasAttribute('data-through-sidebar') && painted(previous))return;
        if(layer.hasAttribute('data-in-pane') && painted(previous))pane=previous;
        else pane=Array.from(doc.querySelectorAll('#root [data-app-shell-main-surface]')).find(painted);
      }
      const modern=pane && (pane.closest('[data-app-shell-workspace-row]') ||
        doc.documentElement.matches('[data-codex-window-type="electron"]'));
      const local=modern && (pane.matches('[data-app-shell-main-surface],[data-app-shell-main-pane]') ?
        pane : pane.closest('.messaging-root,.messaging-embedded'));
      const shell=config.immersiveSidebar && pane?.closest(shellSelector);
      const target=shell || local || doc.body || doc.documentElement;
      if(!target)return;
      fitHeader(shell ? null : local);
      layer.toggleAttribute('data-through-sidebar',!!shell);
      layer.toggleAttribute('data-in-pane',!shell && !!local);
      if(layer.parentNode===target && layer.isConnected)return;
      if(target.moveBefore && layer.isConnected)target.moveBefore(layer,target.firstChild);
      else {
        target.prepend(layer);
        syncVideoPlayback();
      }
    }

    function stopStream() {
      capped?.dispose(); capped=null;
      stream?.dispose();
      stream = null;
    }

    function removeLayer() {
      clearHeader();
      releasePlate();
      unfreezeImage();
      stopStream();
      if (mediaEl) {
        try { if (typeof mediaEl.pause === 'function') mediaEl.pause(); } catch {}
        mediaEl.remove();
        mediaEl = null;
      }
      if (layer) {
        layer.remove();
        layer = null;
      }
      dimEl = null;
    }

    function revokeUrl() {
      unfreezeImage();
      imageFile=null;
      stopStream();
      spectrumTracks = null;
      if (objectUrl) {
        try { URL.revokeObjectURL(objectUrl); } catch {}
        objectUrl = null;
      }
    }

    function apply(cfg) {
      if (destroyed) return;
      const wp = cfg?.wallpaper || {};
      pauseOnBlur = wp.pauseOnBlur !== false;
      const rootEl = doc.documentElement;

      rootEl.style.setProperty('--codex-prism-dim', String((Number(wp.dim ?? 28)) / 100));
      const blur = Number(wp.scene ? wp.sceneBlur ?? 0 : wp.blur ?? 3);
      rootEl.style.setProperty('--codex-prism-blur', `${blur}px`);
      rootEl.style.setProperty('--codex-prism-panel-alpha', String((Number(wp.panelAlpha ?? 56)) / 100));
      rootEl.style.setProperty('--codex-prism-bubble-alpha', String((Number(wp.bubbleAlpha ?? 54)) / 100));
      rootEl.style.setProperty('--codex-prism-conv-overlay', String((Number(wp.convOverlay ?? 18)) / 100));
      rootEl.style.setProperty('--codex-prism-fit', wp.fit === 'contain' ? 'contain' : 'cover');
      rootEl.style.setProperty('--codex-prism-pos', wp.position || 'center');

      const useScene = Boolean(wp.scene);
      const ready = currentFile === wp.file && objectUrl && currentKind !== 'none';
      const spectrum = !useScene && wp.file === catalogs.spectrum.file;
      const showPoster = spectrum && !ready && catalogs.videoPreview;
      activeEnabled = Boolean(cfg.enabled && !isBorealis(cfg) && wp.enabled && (useScene || ready || showPoster));
      rootEl.setAttribute('data-codex-prism-wallpaper', activeEnabled ? '1' : '0');

      if (!activeEnabled) {
        removeLayer();
        return;
      }

      const hostLayer = ensureLayer();
      if (!hostLayer) return;
      hostLayer.toggleAttribute('data-sharp', blur === 0);
      if(hostLayer.dataset.scene!==(wp.scene || ''))sceneTone(hostLayer,wp.scene);
      const wantTag = !useScene && ready && currentKind === 'video' ? 'VIDEO' : 'IMG';
      if (!mediaEl || mediaEl.tagName !== wantTag) {
        stopStream();
        mediaEl?.pause?.();
        mediaEl?.remove();
        mediaEl = doc.createElement(wantTag === 'VIDEO' ? 'video' : 'img');
        mediaEl.className = 'cp-wp-media';
        mediaEl.alt = '';
        mediaEl.addEventListener('error',event=>{
          if(!destroyed && event.target===mediaEl && activeEnabled && mediaEl.error?.code!==1)
            dock?.mediaError('decode');
        });
        if (wantTag === 'VIDEO') {
          mediaEl.muted = true;
          mediaEl.loop = true;
          // Playback is controlled by syncVideoPlayback, including while the window is hidden.
          mediaEl.preload = 'auto';
          mediaEl.playsInline = true;
        }
      }
      if(mediaEl.parentElement!==hostLayer)hostLayer.insertBefore(mediaEl,dimEl);
      const key = wp.scene || wp.file;
      const brokenScene=useScene && mediaEl.complete && !mediaEl.naturalWidth;
      if(plate && (plate.id!==wp.scene || brokenScene))releasePlate();
      const mediaSrc = showPoster || objectUrl;
      if (mediaEl.dataset.source !== key || brokenScene || (!useScene && mediaEl.src !== (stream?.url || mediaSrc))) {
        stopStream();
        mediaEl.dataset.source = key;
        if (wantTag === 'VIDEO') {
          if (spectrum && catalogs.videoPreview) mediaEl.poster = catalogs.videoPreview;
          else mediaEl.removeAttribute('poster');
        }
        if (wantTag === 'VIDEO' && spectrumTracks) {
          stream = spectrumStream(mediaEl, spectrumTracks, () => {
            stopStream();
            mediaEl.src = objectUrl;
            applyAll(false);
          });
        }
        if(useScene)showPlate(wp.scene,plateWidth());
        else mediaEl.src = stream?.url || mediaSrc;
      }else if(plate && plate.limited!==lightweight()){
        plate.limited=lightweight();
        if(!plate.limited)showPlate(plate.id,plateWidth());
      }
      syncImagePlayback();
      syncVideoPlayback();
    }

    function setMediaBlob(blob, mime, cfg, index, low) {
      if (destroyed) return;
      revokeUrl();
      currentFile = cfg.wallpaper.file;
      if (!blob) {
        currentKind = 'none';
        apply(cfg);
        return;
      }
      const normMime = String(mime || blob.type || '').toLowerCase();
      if (ALLOWED_VIDEO_TYPES.has(normMime)) currentKind = 'video';
      else if (ALLOWED_IMAGE_TYPES.has(normMime)) {
        currentKind = 'image';
        if(normMime!=='image/jpeg')imageFile={blob,mime:normMime};
      }
      else {
        currentKind = 'none';
        apply(cfg);
        return;
      }
      if (currentFile === catalogs.spectrum.file && index?.[0]) {
        spectrumTracks = [{data:blob, cuts:index[0]}, low && {data:low, cuts:index[1]}];
      }
      objectUrl = URL.createObjectURL(blob);
      apply(cfg);
    }

    function getPreviewUrl(file) {
      return file && file === currentFile ? objectUrl : null;
    }

    function getKind() {
      return currentKind;
    }

    async function validateMediaFile(file) {
      if (!file) throw new Error('No file selected.');
      const mime = String(file.type || '').toLowerCase();
      const isVideo = ALLOWED_VIDEO_TYPES.has(mime);
      const isImage = ALLOWED_IMAGE_TYPES.has(mime);
      if (!isVideo && !isImage) {
        throw new Error('Supported formats: PNG, JPG, WebP, GIF, AVIF, MP4, WebM.');
      }
      const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
      if (file.size <= 0 || file.size > maxBytes) {
        throw new Error(`File size must be under ${Math.round(maxBytes / (1024 * 1024))} MB.`);
      }
      const url = URL.createObjectURL(file);
      const source = doc.createElement(isImage ? 'img' : 'video');
      function waitForVideo(event, start) {
        let timer;
        return new Promise((resolve, reject) => {
          timer = setTimeout(() => reject(new Error('Video timed out')), 10000);
          source[event] = resolve;
          source.onerror = () => reject(new Error('Video decode failed.'));
          start();
        }).finally(() => {
          clearTimeout(timer);
          source[event] = source.onerror = null;
        });
      }
      try {
        if (isImage) {
          source.src = url;
          await source.decode();
          if (!source.naturalWidth || source.naturalWidth * source.naturalHeight > 60_000_000) {
            throw new Error('Image exceeds 60 MP.');
          }
        } else {
          source.muted = true;
          source.preload = 'auto';
          await waitForVideo('onloadeddata', () => { source.src = url; });
        }
        const cv = doc.createElement('canvas');
        cv.width = 192;
        cv.height = 108;
        const width = source.naturalWidth || source.videoWidth;
        const height = source.naturalHeight || source.videoHeight;
        const scale = Math.max(cv.width / width, cv.height / height);
        const ctx = cv.getContext('2d');
        const draw = () => ctx.drawImage(source, (192-width*scale)/2, (108-height*scale)/2, width*scale, height*scale);
        draw();
        // Chromium may report loadeddata before drawImage can see a decoded frame.
        // Retry a blank or black opening at the midpoint, without starting playback.
        if (isVideo && source.seekable.length && Number.isFinite(source.duration) && source.duration > 0 &&
            !ctx.getImageData(0, 0, cv.width, cv.height).data.some((v, i) => i % 4 !== 3 && v > 12)) {
          await waitForVideo('onseeked', () => { source.currentTime = source.duration / 2; });
          ctx.clearRect(0, 0, cv.width, cv.height);
          draw();
        }
        const thumb = cv.toDataURL('image/jpeg', .65).split(',')[1];
        return { mime, kind: isVideo ? 'video' : 'image', thumb };
      } finally {
        source.removeAttribute('src');
        URL.revokeObjectURL(url);
      }
    }

    function arrayBufferToBase64(buf) {
      const bytes = new Uint8Array(buf);
      const chunk = 0x8000;
      const parts = [];
      for (let i = 0; i < bytes.length; i += chunk) {
        parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + chunk)));
      }
      return btoa(parts.join(''));
    }

    async function uploadMediaFile(file, sendHost) {
      const { mime, kind, thumb } = await validateMediaFile(file);
      const ab = await file.arrayBuffer();
      const b64 = arrayBufferToBase64(ab);
      const chunkSize = 200_000;
      const totalChunks = Math.ceil(b64.length / chunkSize);
      const uploadId = `wp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      if (!sendHost({
        type: 'wallpaperStart',
        thumb,
        id: uploadId,
        name: String(file.name || `wallpaper.${kind === 'video' ? 'mp4' : 'png'}`).slice(0, 128),
        mime,
        totalChunks,
      })) throw new Error('offline');
      for (let i = 0; i < totalChunks; i++) {
        sendHost({
          type: 'wallpaperChunk',
          id: uploadId,
          index: i,
          data: b64.slice(i * chunkSize, (i + 1) * chunkSize),
        });
      }
      sendHost({ type: 'wallpaperCommit', id: uploadId });
      return { mime, kind };
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      for (const fn of cleanup.splice(0)) {
        try { fn(); } catch {}
      }
      removeLayer();
      sceneCache.clear();
      revokeUrl();
      const rootEl = doc.documentElement;
      rootEl.removeAttribute('data-codex-prism-wallpaper');
      for (const prop of Array.from(rootEl.style)) {
        if (prop.startsWith('--codex-prism-')) rootEl.style.removeProperty(prop);
      }
    }

    return {
      apply,place,
      setMediaBlob,
      reading(value) { reading=value; syncReading(); },
      typing(value) { typing = value; if (!disposed) syncVideoPlayback(); },
      scrolling(value) { scrolling = value; if (!disposed && config.freezeOnScroll) syncVideoPlayback(); },
      get media(){return activeEnabled ? mediaEl : null;},
      getPreviewUrl,
      getKind,
      uploadMediaFile,
      destroy,
    };
  }
