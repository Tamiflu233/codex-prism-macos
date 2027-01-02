/* Studio 723 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 719 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 716 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 715 · GPL-3.0-only · Adapted 2027-01-01 from TsunamiFisher/codex-borealis src/ui/living.js and living.css. */
// Native voice, dictation and send can occupy the same slot, even the same
// button. Prefer explicit roles, then a narrow localized name fallback.
function clayActionKind(b){
  if(!b || b.closest('[hidden],[aria-hidden=true],[inert],[data-dictation-recording-controls]') ||
      b.matches('[data-dictation-button],[aria-haspopup]'))return '';
  const name=(b.getAttribute('aria-label')||b.title||'').trim();
  if(/dictat|microphone|听写|聽寫|录音|錄音|麦克风|麥克風/i.test(name))return '';
  if(b.matches('[data-stop-response]:not([data-stop-response=false])'))return 'stop';
  if(/^(?:stop|end|interrupt|exit|停止|结束|結束|退出|中断|中斷)/i.test(name))return '';
  if(b.matches('[data-composer-voice-start=false]'))return '';
  if(b.hasAttribute('data-composer-voice-start') ||
      /^(?:(?:start|open|use|enter) )?voice(?: (?:mode|chat|conversation))?$/i.test(name) ||
      /^(?:开始|开启|打开|进入|開始|開啟|打開|進入|使用)?[语語]音(?:模式|聊天|对话|通话|對話|通話)?$/.test(name)){
    return b.matches(':disabled,[aria-disabled=true],[aria-pressed=true]')?'':'voice';
  }
  return b.matches('[type=submit],[data-testid*="send"]') || /^(?:send\b|发送|發送)/i.test(name)?'send':'';
}

// One renderer per active composer. Preserve native buttons, click handling,
// keyboard shortcuts, disabled state and accessibility. Never forward clicks.
function mountClayMotion(){
  const SVG_NS='http://www.w3.org/2000/svg',TAU=2*Math.PI;
  const getPolarity=mode,nowMs=()=>performance.now();
  const fpsIntervalMs=()=>1000/config.borealisFps-1;
  const abort=new AbortController();
  const on=(obj,key,fn)=>obj.addEventListener(key,fn,{signal:abort.signal,passive:true,capture:true});
  let dead=false,inactive=false,timeout,previous,action,paintId=0,drawn=0,phase=0,pressAt=-Infinity;
  let activeTone,colors,base,hover=false,inHome=false;
  const isPaused=()=>dead || (inHome && ambSurf?.ownerDocument?.documentElement?.hasAttribute('data-clay-paused')) || doc.hidden || !doc.hasFocus() || inactive;
  // =========================================================================
  // 1. AMBIENT CONVERSATION STAGE (from upstream borealis-ambient-stage.js)
  // =========================================================================
  const DOT_MIN_DIST = 36, DOT_MAX_PTS = 1800, DOT_PAD = 18, DOT_R_FAR = 360, DOT_PUSH_MAX = 14, DOT_FAR_R = 0.95;
  const DOT_TAU_SCALE = 0.032, DOT_TAU_PUSH = 0.042, DOT_PARALLAX = 0.25;
  const WAVE_W = 1200, WAVE_H = 104, WAVE_PTS = 11, WAVE_DX = WAVE_W / (WAVE_PTS - 1);
  const WAVE_IDLE_MS = 83, WAVE_RUN_MS = 30, WAVE_TAU_UP = 0.18, WAVE_TAU_DN = 0.30;

  function mkDotLut(farRgb, c0, c1, c2, h) {
    const out = new Array(64), mixLv = [0.28, 0.54, 0.78, 1];
    for (let lv = 0; lv < 4; lv += 1) {
      const m = mixLv[lv];
      for (let i = 0; i < 16; i += 1) {
        const t = i / 15, a = t < h ? c0 : c1, b = t < h ? c1 : c2, f = t < h ? t / h : (t - h) / (1 - h);
        const nr = a[0] + (b[0] - a[0]) * f, ng = a[1] + (b[1] - a[1]) * f, nb = a[2] + (b[2] - a[2]) * f;
        out[(lv << 4) | i] = `rgb(${Math.round(farRgb[0] + (nr - farRgb[0]) * m)},${Math.round(farRgb[1] + (ng - farRgb[1]) * m)},${Math.round(farRgb[2] + (nb - farRgb[2]) * m)})`;
      }
    }
    return Object.freeze(out);
  }
  const DOT_FAR_STYLE = Object.freeze({ dark: 'rgba(186,200,224,0.085)', light: 'rgba(60,70,90,0.095)' });
  const smoothstep = (a, b, x) => { const u = (x - a) / (b - a); return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u); };
  function hash2(ix, iy) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) ^ 0x5bf03635;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }
  function vNoise2(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  }
  function buildPoissonField(w, h) {
    const pad = DOT_PAD, minD = DOT_MIN_DIST, minD2 = minD * minD, x0 = -pad, y0 = -pad, sw = w + pad * 2, sh = h + pad * 2, cs = minD / Math.SQRT2;
    const cols = Math.max(1, Math.ceil(sw / cs)), rows = Math.max(1, Math.ceil(sh / cs));
    const grid = new Int32Array(cols * rows).fill(-1), xs = new Float32Array(DOT_MAX_PTS), ys = new Float32Array(DOT_MAX_PTS), active = new Int32Array(DOT_MAX_PTS);
    let seed = 0x9e3779b9 ^ (Math.round(w) << 16) ^ Math.round(h), n = 0, actN = 0;
    const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const addPt = (x, y) => {
      const gx = Math.floor((x - x0) / cs), gy = Math.floor((y - y0) / cs);
      if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) return false;
      xs[n] = x; ys[n] = y; grid[gy * cols + gx] = n; active[actN++] = n; n += 1; return true;
    };
    addPt(w * 0.5, h * 0.5);
    while (actN > 0 && n < DOT_MAX_PTS) {
      const ai = (rnd() * actN) | 0, pi = active[ai], bx = xs[pi], by = ys[pi];
      let ok = false;
      for (let k = 0; k < 14; k += 1) {
        const ang = rnd() * TAU, rad = minD * (1 + rnd()), cx = bx + Math.cos(ang) * rad, cy = by + Math.sin(ang) * rad;
        if (cx < x0 || cy < y0 || cx >= x0 + sw || cy >= y0 + sh) continue;
        const gx = Math.floor((cx - x0) / cs), gy = Math.floor((cy - y0) / cs);
        const r0 = gy > 1 ? gy - 2 : 0, r1 = gy + 2 < rows ? gy + 2 : rows - 1, c0 = gx > 1 ? gx - 2 : 0, c1 = gx + 2 < cols ? gx + 2 : cols - 1;
        let hit = false;
        for (let rr = r0; rr <= r1 && !hit; rr += 1) {
          const ro = rr * cols;
          for (let cc = c0; cc <= c1; cc += 1) {
            const gi = grid[ro + cc];
            if (gi >= 0) { const dx = xs[gi] - cx, dy = ys[gi] - cy; if (dx * dx + dy * dy < minD2) { hit = true; break; } }
          }
        }
        if (!hit) { addPt(cx, cy); ok = true; break; }
      }
      if (!ok) active[ai] = active[--actN];
    }
    const px = xs.subarray(0, n), py = ys.subarray(0, n), pj = new Float32Array(n), pOrg = new Float32Array(n), pc = new Uint8Array(n);
    const ps = new Float32Array(n), pox = new Float32Array(n), poy = new Float32Array(n);
    const nearIdx = new Int32Array(n), nearSy = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      pj[i] = rnd() * 2 - 1;
      pOrg[i] = Math.sin(px[i] * 0.021 + py[i] * 0.017);
      const nv = 0.72 * vNoise2(px[i] / 250, py[i] / 250) + 0.28 * vNoise2(px[i] / 115 + 17.3, py[i] / 115 + 31.7);
      pc[i] = Math.round(smoothstep(0, 0.78, nv * nv) * 15);
    }
    return { n, px, py, pj, pOrg, pc, ps, pox, poy, nearIdx, nearSy };
  }
  const clampY = (y) => (y < 6 ? 6 : y > 98 ? 98 : y);
  function sampleFluidYs(buf, phase, energy, isFront) {
    const baseH = isFront ? 23 + 21 * energy : 38 + 26 * energy;
    const baseY = WAVE_H - baseH;
    const amp = isFront ? 7.2 + 7.2 * energy : 9.8 + 9.8 * energy;
    for (let i = 0; i < WAVE_PTS; i += 1) {
      const u = i / (WAVE_PTS - 1);
      const s = isFront
        ? 0.52 * Math.sin(u * TAU * 0.89 - phase * 0.61 + 3.22) * (0.68 + 0.32 * Math.cos(phase * 0.33 + u * 1.5))
          + 0.26 * Math.cos(u * TAU * 0.67 + phase * 0.41 + 4.52)
          + 0.15 * Math.sin(u * TAU * 1.39 - phase * 0.83 + 1.2)
          + 0.07 * Math.cos(u * TAU * 1.67 + phase * 0.67 + 4.3)
        : 0.52 * Math.sin(u * TAU * 0.78 + phase * 0.53 + 0.55) * (0.68 + 0.32 * Math.cos(phase * 0.29 - u * 1.3))
          + 0.26 * Math.cos(u * TAU * 0.63 - phase * 0.37 + 1.85)
          + 0.15 * Math.sin(u * TAU * 1.43 + phase * 0.79 + 3.1)
          + 0.07 * Math.cos(u * TAU * 1.71 - phase * 0.61 + 0.9);
      buf[i] = clampY(baseY + amp * s);
    }
    return buf;
  }
  function buildFluidPath(ys) {
    let d = `M0,${WAVE_H} L0,${ys[0].toFixed(1)}`;
    const d3 = WAVE_DX / 3;
    for (let i = 0; i < WAVE_PTS - 1; i += 1) {
      const y0 = ys[i > 0 ? i - 1 : 0], y1 = ys[i], y2 = ys[i + 1], y3 = ys[i + 2 < WAVE_PTS ? i + 2 : WAVE_PTS - 1];
      const x1 = i * WAVE_DX, x2 = x1 + WAVE_DX;
      d += ` C${(x1 + d3).toFixed(1)},${clampY(y1 + (y2 - y0) / 6).toFixed(1)} ${(x2 - d3).toFixed(1)},${clampY(y2 - (y3 - y1) / 6).toFixed(1)} ${x2},${y2.toFixed(1)}`;
    }
    return `${d} L${WAVE_W},${WAVE_H} Z`;
  }
  function mkSvgWave(cls, dStr) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', cls);
    svg.setAttribute('viewBox', `0 0 ${WAVE_W} ${WAVE_H}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const p = doc.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', dStr);
    p.setAttribute('fill', 'currentColor');
    svg.appendChild(p);
    return { svg, path: p };
  }

  let ambSurf = null, ambHost = null, ambDots = null, ambCtx = null, waveStage = null, ambBack = null, ambFront = null;
  let ambRunning = false,dotLost=false;
  // Each document owns a separate backing store. Chromium discards a
  // context when its frame dies. Reparenting that canvas can paint an opaque
  // broken-image tile over the entire conversation, including the inspector.
  function lostDots(){
    if(this!==ambDots)return;
    stopAmbDots();
    dotLost=true;
    this.style.visibility='hidden';
    ambCtx=null;
    dotInit=false;
  }
  function restoredDots(){
    if(this!==ambDots)return;
    ambCtx=null;
    dotLost=false;
    dotCw=dotCh=0;
    dotRedraw=true;
    scheduleDots();
  }
  let dotRaf = 0, dotField = null, dotW = 0, dotH = 0, dotDpr = 1, dotCw = 0, dotCh = 0;
  let dotHovering = false, dotTracking = false, dotPresence = 0, dotLastTick = 0, dotInit = false, dotRedraw = false, dotActive = false;
  let dotTx = 0, dotTy = 0, dotRx = 0, dotRy = 0, dotPx = -9999, dotPy = -9999, dotPDirty = false, ambRect = null, ambRectAt = 0;
  let waveRaf = 0, wavePaceTmr = 0, waveEnergy = 0, wavePhase = 0.65, waveLastTick = 0, waveLastDraw = 0;
  const backYs = new Float64Array(WAVE_PTS), frontYs = new Float64Array(WAVE_PTS);

  function renderWave(phase, energy) {
    if (ambBack) ambBack.setAttribute('d', buildFluidPath(sampleFluidYs(backYs, phase, energy, false)));
    if (ambFront) ambFront.setAttribute('d', buildFluidPath(sampleFluidYs(frontYs, phase, energy, true)));
  }
  function stopAmbWave() {
    if (waveRaf) { cancelAnimationFrame(waveRaf); waveRaf = 0; }
    if (wavePaceTmr) { clearTimeout(wavePaceTmr); wavePaceTmr = 0; }
    waveLastTick = 0;
  }
  function stopAmbDots(clear = false) {
    if (dotRaf) { cancelAnimationFrame(dotRaf); dotRaf = 0; }
    dotLastTick = 0; dotActive = false;
    if (clear) {
      dotHovering = false; dotTracking = false; dotPresence = 0; dotInit = false;
      if (dotField) { dotField.ps.fill(0); dotField.pox.fill(0); dotField.poy.fill(0); }
    }
  }
  function canRunAmb() {
    return Boolean(ambHost?.isConnected) && !isPaused();
  }
  function stepWave(ts) {
    waveRaf = 0;
    if (!canRunAmb()) { waveLastTick = 0; return; }
    const now = ts || nowMs();
    const dt = waveLastTick > 0 ? Math.min(0.1, Math.max(0.001, (now - waveLastTick) / 1000)) : 0.016;
    waveLastTick = now;
    const tgt = ambRunning ? 1 : 0;
    const tau = tgt > waveEnergy ? WAVE_TAU_UP : WAVE_TAU_DN;
    waveEnergy += (tgt - waveEnergy) * (1 - Math.exp(-dt / tau));
    if (Math.abs(tgt - waveEnergy) < 0.015) waveEnergy = tgt;
    wavePhase += dt * (0.28 + 1.17 * waveEnergy) * 0.95;
    const busy = waveEnergy > 0 || tgt > 0;
    const minMs = Math.max(fpsIntervalMs(false), busy && !inactive ? WAVE_RUN_MS : 68);
    if (!waveLastDraw || now - waveLastDraw >= minMs) {
      waveLastDraw = now;
      renderWave(wavePhase, waveEnergy);
    }
    if (busy && !inactive) {
      waveRaf = requestAnimationFrame(stepWave);
    } else {
      wavePaceTmr = setTimeout(() => { wavePaceTmr = 0; if (canRunAmb()) waveRaf = requestAnimationFrame(stepWave); }, Math.max(WAVE_IDLE_MS, fpsIntervalMs(false) * 2));
    }
  }
  function syncAmbWave() {
    if (inHome || !canRunAmb()) { stopAmbWave(); return; }
    if (ambRunning && !inactive && wavePaceTmr) { clearTimeout(wavePaceTmr); wavePaceTmr = 0; }
    if (!waveRaf && !wavePaceTmr) { waveLastTick = 0; waveRaf = requestAnimationFrame(stepWave); }
  }
  function ensureDotField(w, h) {
    if (!ambDots || w <= 0 || h <= 0) return false;
    if (!ambCtx) ambCtx = ambDots.getContext?.('2d') || null;
    if (!ambCtx || ambCtx.isContextLost?.()) {
      lostDots.call(ambDots);
      return false;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4600000/(w*h)));
    const cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(h * dpr));
    if (cw !== dotCw || ch !== dotCh) { ambDots.width = cw; ambDots.height = ch; dotCw = cw; dotCh = ch; dotDpr = dpr; }
    if (!dotField || Math.abs(w - dotW) >= 8 || Math.abs(h - dotH) >= 8) {
      dotW = w; dotH = h; dotField = buildPoissonField(w, h);
    }
    return true;
  }
  function stepDots(ts) {
    dotRaf = 0;
    if (!canRunAmb() || !ambDots) { stopAmbDots(false); return; }
    const now = ts || nowMs();
    if (!ambRect || now - ambRectAt > 1000) { ambRect = ambSurf?.getBoundingClientRect?.() || null; ambRectAt = now; }
    if (!ambRect || ambRect.width <= 0 || ambRect.height <= 0) return;
    const zoom=ambSurf.currentCSSZoom || 1;
    if (dotPDirty) { dotTx = (dotPx-ambRect.left)/zoom; dotTy = (dotPy-ambRect.top)/zoom; dotPDirty = false; }
    if(dotLastTick && now-dotLastTick<fpsIntervalMs()){scheduleDots();return;}
    if (!ensureDotField(ambRect.width/zoom, ambRect.height/zoom)) return;
    const dt = dotLastTick > 0 ? Math.min(0.05, Math.max(0.004, (now - dotLastTick) / 1000)) : 0.0167;
    dotLastTick = now;

    const targetP = dotHovering ? 1 : 0;
    if (dotHovering) {
      if (!dotTracking && dotPresence < 0.25) dotPresence = 0.25;
      dotTracking = true;
    }
    const pDiff = targetP - dotPresence;
    if (Math.abs(pDiff) < 0.005) dotPresence = targetP;
    else dotPresence += pDiff * (1 - Math.exp(-dt / (dotHovering ? 0.05 : 0.14)));
    if (dotTracking) { dotRx = dotTx; dotRy = dotTy; }

    const sLerp = 1 - Math.exp(-dt / DOT_TAU_SCALE), pLerp = 1 - Math.exp(-dt / DOT_TAU_PUSH);
    const f = dotField, { n, px, py, pj, pOrg, pc, ps, pox, poy, nearIdx, nearSy } = f;
    const rFar2 = DOT_R_FAR * DOT_R_FAR;
    const hasField = dotTracking && dotPresence > 0.001;
    const isDark = getPolarity() === 'dark';
    const farStyle = isDark ? DOT_FAR_STYLE.dark : DOT_FAR_STYLE.light;
    const farA = isDark ? 0.085 : 0.095, nearA = isDark ? 0.40 : 0.38;
    const lut = activeTone;

    ambCtx.setTransform(dotDpr, 0, 0, dotDpr, 0, 0);
    ambCtx.clearRect(0, 0, dotW, dotH);
    ambCtx.fillStyle = farStyle;
    ambCtx.globalAlpha = 1;
    ambCtx.beginPath();

    let nearN = 0, maxDelta = 0;
    for (let i = 0; i < n; i += 1) {
      const sy = py[i];
      const prevS = ps[i], prevOx = pox[i], prevOy = poy[i];
      let tgtD = 0, tox = 0, toy = 0;
      if (hasField) {
        const dx = px[i] - dotRx, dy = sy - dotRy, d2 = dx * dx + dy * dy;
        if (d2 < rFar2) {
          const dist = Math.sqrt(d2), u = 1 - dist / DOT_R_FAR;
          const baseD = u * u * (3 - 2 * u);
          const dr = dist - 155, ringB = Math.exp(-(dr * dr) / 6272);
          const cSoft = 0.62 + 0.38 * smoothstep(10, 62, dist);
          tgtD = Math.min(1, (baseD * 0.78 + ringB * 0.38) * (0.92 + 0.08 * pOrg[i])) * cSoft * dotPresence;
          if (dist > 1) {
            const push = DOT_PUSH_MAX * (ringB * 0.72 + baseD * 0.28) * cSoft * dotPresence / dist;
            tox = dx * push; toy = dy * push;
          }
        }
      }
      let ns = prevS, nox = prevOx, noy = prevOy;
      if (tgtD > 0 || prevS > 0 || prevOx !== 0 || prevOy !== 0) {
        ns = prevS + (tgtD - prevS) * sLerp;
        nox = prevOx + (tox - prevOx) * pLerp;
        noy = prevOy + (toy - prevOy) * pLerp;
        if (tgtD === 0 && ns < 0.002) ns = 0;
        if (tox === 0 && Math.abs(nox) < 0.04) nox = 0;
        if (toy === 0 && Math.abs(noy) < 0.04) noy = 0;
        ps[i] = ns; pox[i] = nox; poy[i] = noy;
        const dm = Math.max(Math.abs(ns - prevS), Math.abs(nox - prevOx) * 0.02, Math.abs(noy - prevOy) * 0.02);
        if (dm > maxDelta) maxDelta = dm;
      }
      if (ns < 0.04) {
        const fx = px[i] + nox, fy = sy + noy;
        ambCtx.moveTo(fx + DOT_FAR_R, fy);
        ambCtx.arc(fx, fy, DOT_FAR_R, 0, TAU);
      } else {
        nearIdx[nearN] = i; nearSy[nearN] = sy; nearN += 1;
      }
    }
    ambCtx.fill();

    if (nearN > 0) {
      ambCtx.lineCap = 'round';
      for (let k = 0; k < nearN; k += 1) {
        const i = nearIdx[k], d = ps[i];
        const thick = 1.15 + 0.60 * d, half = 1.525 * Math.pow(d, 1.1);
        const fx = px[i] + pox[i], fy = nearSy[k] + poy[i];
        const ang = Math.atan2(fy - dotRy, fx - dotRx) + pj[i] * 0.22;
        const ca = Math.cos(ang) * half, sa = Math.sin(ang) * half;
        const lv = d < 0.25 ? 0 : d < 0.52 ? 1 : d < 0.78 ? 2 : 3;
        ambCtx.globalAlpha = farA + (nearA - farA) * Math.pow(d, 0.92);
        ambCtx.strokeStyle = lut[(lv << 4) | pc[i]];
        ambCtx.lineWidth = thick;
        ambCtx.beginPath();
        ambCtx.moveTo(fx - ca, fy - sa);
        ambCtx.lineTo(fx + ca, fy + sa);
        ambCtx.stroke();
      }
      ambCtx.globalAlpha = 1;
    }

    if(!dotInit)ambDots.style.removeProperty('visibility');
    dotInit = true; dotRedraw = false;
    if (Math.abs(targetP - dotPresence) < 0.005 && maxDelta < 0.0025) {
      if (!dotHovering && dotPresence === 0) dotTracking = false;
      dotLastTick = 0; dotActive = false;
      return;
    }
    dotActive = true;
    dotRaf = requestAnimationFrame(stepDots);
  }
  function scheduleDots() {
    if (dotLost || !canRunAmb()) return;
    if (!dotRaf) dotRaf = requestAnimationFrame(stepDots);
  }
  const onSurfMove = (ev) => {
    if(inactive)wake();
    if (!canRunAmb()) return;
    dotPx = ev.clientX; dotPy = ev.clientY; dotPDirty = true; dotHovering = true;
    scheduleDots();
  };
  const onSurfLeave = () => {
    dotHovering = false;
    if (dotPresence > 0 || dotTracking) scheduleDots();
  };

  function unmountAmbient() {
    stopAmbDots(true);
    stopAmbWave();
    if (ambSurf) {
      ambSurf.removeEventListener('pointermove', onSurfMove);
      ambSurf.removeEventListener('pointerleave', onSurfLeave);
      ambSurf.removeAttribute('data-cb-ambient-surface');
      ambSurf.removeAttribute('data-cp-clay-position');
      ambSurf = null;
    }
    waveStage?.remove();
    ambHost?.remove();
    if(ambDots){
      ambDots.removeEventListener('contextlost',lostDots);
      ambDots.removeEventListener('contextrestored',restoredDots);
      ambDots.width=ambDots.height=0;
    }
    ambHost=ambDots=ambCtx=waveStage=ambBack=ambFront=ambRect=null;
    dotCw=dotCh=0;
    dotPDirty=dotLost=false;
  }

  function attach(surf){
    if(ambSurf===surf && (!surf || ambHost?.isConnected))return;
    unmountAmbient();
    resize.disconnect();
    inHome=!!surf && surf.ownerDocument!==doc;
    if(surf){
      ambSurf = surf;
      ambSurf.setAttribute('data-cb-ambient-surface', '1');
      if(!inHome && getComputedStyle(surf).position==='static')surf.setAttribute('data-cp-clay-position','');
      const page=surf.ownerDocument;
      const layer=inHome?surf.querySelector('.ag-br-home-stage-layer'):surf;
      if(!layer)return;
      ambHost=page.createElement('div');
      ambHost.className='cb-ambient-host';
      ambHost.setAttribute('aria-hidden', 'true');
      ambDots=page.createElement('canvas');
      ambDots.className='cb-ambient-dots-canvas';
      ambDots.style.visibility='hidden';
      ambDots.addEventListener('contextlost',lostDots);
      ambDots.addEventListener('contextrestored',restoredDots);
      ambHost.append(ambDots);
      if(!inHome){
        waveStage=el('div','cb-ambient-wave-stage');
        waveStage.setAttribute('aria-hidden','true');
        const b = mkSvgWave('cb-ambient-wave is-back', buildFluidPath(sampleFluidYs(backYs, wavePhase, 0, false)));
        const f = mkSvgWave('cb-ambient-wave is-front', buildFluidPath(sampleFluidYs(frontYs, wavePhase, 0, true)));
        ambBack = b.path; ambFront = f.path;
        waveStage.append(b.svg, f.svg);
      }
      layer.insertBefore(ambHost,layer.firstChild);
      ambSurf.addEventListener('pointermove', onSurfMove, { passive: true });
      ambSurf.addEventListener('pointerleave', onSurfLeave, { passive: true });
      ambRect = null;
      dotInit = false;

      resize.observe(surf);
    }
  }
  const RAD=1/1.28,RMAX=1/RAD;
  const TARGETS = {
    idle: { ax: 1, sc: 0.94, wb: 0, sp: 0.05, ch: 0.3, inn: 0, rm: 0, sk: 0, ab: 0, sh: 0, dm: 1, strk: 0, pls: 0 },
    voiceIdle: { ax: 1, sc: 0.96, wb: 0, sp: 0.08, ch: 0.32, inn: 0.06, rm: 0.14, sk: 0.1, ab: 0, sh: 0, dm: 1, strk: 0, pls: 0 },
    voiceHover: { ax: 1, sc: 1.03, wb: 0.24, sp: 0.92, ch: 1.15, inn: 0.42, rm: 1.12, sk: 0.38, ab: 0.56, sh: 0.1, dm: 0.25, strk: 0, pls: 0.12 },
    ready: { ax: 1, sc: 1.04, wb: 0.12, sp: 0.62, ch: 1.22, inn: 0.56, rm: 1.42, sk: 0.62, ab: 0.82, sh: 0.08, dm: 0, strk: 0, pls: 0 },
    readyLong: { ax: 1, sc: 1.06, wb: 0.18, sp: 0.88, ch: 1.34, inn: 0.74, rm: 1.72, sk: 0.86, ab: 0.92, sh: 0.12, dm: 0, strk: 0, pls: 0.22 },
    running: { ax: 1, sc: 1, wb: 0.82, sp: 2.15, ch: 1.32, inn: 0.48, rm: 1.24, sk: 0.36, ab: 0.88, sh: 0.26, dm: 0, strk: 0, pls: 1 },
    steer: { ax: 1.38, sc: 1.02, wb: 0.46, sp: 2.35, ch: 1.3, inn: 0.46, rm: 1.22, sk: 0.42, ab: 0.92, sh: 0.34, dm: 0, strk: 1, pls: 0.45 },
    settling: { ax: 1, sc: 0.94, wb: 0, sp: 0.12, ch: 0.42, inn: 0.12, rm: 0.24, sk: 0.28, ab: 0.08, sh: 0, dm: 0.72, strk: 0, pls: 0 },
  };
  const ORB_VS = '#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}';
  const ORB_FS = '#version 300 es\nprecision highp float;precision highp int;\nuniform vec2 uR,uRc;uniform vec3 uL[4],uDL[2];\nuniform float uP,uD,uS,uAX,uW,uC,uSh,uI,uRm,uSp,uAb,uG,uSq,uRR,uRA,uStrk,uPls,uFlsh;\nout vec4 O;\nconst float TAU=6.2831853,RAD=' + RAD.toFixed(4) + ',RMAX=' + RMAX.toFixed(5) + ';\n' +
    'uint hU(uint x){x^=x>>16;x*=0x85EBCA6Bu;x^=x>>13;x*=0xC2B2AE35u;return x^(x>>16);}\n' +
    'float r2(ivec2 p){return float(hU(uint(p.x+4096)*0x9E3779B9u^uint(p.y+4096))>>8)/16777216.;}\n' +
    'float vn(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p),u=f*f*(3.-2.*f);return mix(mix(r2(i),r2(i+ivec2(1,0)),u.x),mix(r2(i+ivec2(0,1)),r2(i+ivec2(1,1)),u.x),u.y);}\n' +
    'float fbm(vec2 p){float s=0.,a=.5;for(int k=0;k<3;k++){s+=a*vn(p);p*=2.03;a*=.5;}return s/.875;}\n' +
    'vec2 ff(vec2 p){float a=TAU*vn(p+11.3)+uP,m=.35+.65*vn(p+27.9);return vec2(cos(a),sin(a))*m;}\n' +
    'vec3 lr(float x){float xx=clamp(x,0.,1.)*3.;return mix(mix(mix(uL[0],uL[1],clamp(xx,0.,1.)),uL[2],clamp(xx-1.,0.,1.)),uL[3],clamp(xx-2.,0.,1.));}\n' +
    'vec3 pl(float t){vec3 b=lr(abs(fract(t)-.5)*2.);float a=TAU*(t*2.+.123);b.yz+=.17*uC*length(b.yz)*vec2(sin(a),cos(a*1.37+1.1));float c=length(b.yz);if(c>.34)b.yz*=.34/c;return b;}\n' +
    'vec3 ol(vec3 c){float l=c.x+.3963378*c.y+.2158038*c.z,m=c.x-.1055613*c.y-.0638542*c.z,s=c.x-.0894842*c.y-1.2914855*c.z;return mat3(4.0767417,-1.2684380,-.0041961,-3.3077116,2.6097574,-.7034186,.2309699,-.3413194,1.7076147)*vec3(l*l*l,m*m*m,s*s*s);}\n' +
    'vec3 ls(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));}\n' +
    'void main(){\n' +
    'vec2 uv=(gl_FragCoord.xy*2.-uR)/min(uR.x,uR.y)/RAD,uvC=uv;\n' +
    'float sq=max(uSq,.2);uv.y/=sq;uv.x*=sqrt(sq);\n' +
    'float hs=max(0.,uAX-1.);vec2 q=vec2(uv.x-clamp(uv.x,-hs,hs),uv.y);float rb=length(q),th=atan(q.y,q.x+1e-6);\n' +
    'float pMod=1.-.044*uPls*(.65*sin(uP*2.4)+.35*sin(uP*3.8+1.2));\n' +
    'float r=rb*(1.-uW*.058*(.55*sin(3.*th+uP)+.35*sin(5.*th-2.*uP)+.2*sin(7.*th+3.*uP))*smoothstep(0.,.48,rb))*pMod*uS;\n' +
    'float rl=length(uRc);if(rl>1e-5)r*=1.-rl*pow(max(0.,dot(normalize(q+1e-5),uRc/rl)),2.2)*smoothstep(.15,.85,rb);\n' +
    'vec2 pd=q/max(rb,1.);vec3 n=vec3(pd,sqrt(max(1.-dot(pd,pd),0.)));\n' +
    'vec2 p0=(pd-n.xy*.25)*.58;\n' +
    'if(uStrk>.001)p0=mix(p0,vec2(p0.x*.42-uP*.36,p0.y*2.15),uStrk*.72);\n' +
    'vec2 p1=p0+.62*ff(p0),p2=p1+.42*ff(p1*1.7+5.2);\n' +
    'float t=mix(.5,fbm(p2+3.7),1.95)+uSh,aw0=clamp(1.-uD,0.,1.),rk=aw0*1.48;\n' +
    'float ink=1.-smoothstep(max(0.,rk-.34),max(.24,rk+.26),rb*.92);\n' +
    'float aw=mix(aw0,aw0*ink,smoothstep(.02,.24,uD)*(1.-smoothstep(.64,.98,uD)));\n' +
    'vec3 dc=mix(uDL[0],uDL[1],clamp(.5+.5*sin(t*TAU*.8+pd.x*1.4-pd.y*1.1),0.,1.)),bl=mix(dc,pl(t),aw),bs;\n' +
    'if(uAb>.001){float d=uAb*.05*r*r;bs=vec3(ol(mix(dc,pl(t-d),aw)).r,ol(bl).g,ol(mix(dc,pl(t+d),aw)).b);}else bs=ol(bl);\n' +
    'bs=max(bs,0.);vec3 L=normalize(vec3(-.6,-1.,.65)),H=normalize(L+vec3(0.,0.,1.)),H2=normalize(vec3(.55,.85,.45));\n' +
    'vec2 op=pd+L.xy*.45;float pWave=uPls*(.5+.5*sin(uP*2.4-rb*2.8));\n' +
    'float sBand=uStrk>.001?uStrk*aw*pow(.5+.5*sin(uv.y*8.5+fbm(vec2(uv.x*1.1-uP*.95,uv.y*2.2))*4.8),3.):0.;\n' +
    'vec3 col=mix(bs,vec3(clamp(dot(n,L),0.,1.)),.05*aw)+(uI+pWave*.24)*aw*exp(-dot(op,op)*2.2)*bs+(pow(1.-n.z,7.)*uRm+(pow(max(dot(n,H),0.),26.)+pow(max(dot(n,H2),0.),14.)*.32)*uSp)*aw+sBand*.32*(.65+.35*bs);\n' +
    'if(uFlsh>.001)col+=uFlsh*(.48*exp(-rb*rb*2.1)+.38*pow(1.-n.z,3.))*vec3(.92,.96,1.);\n' +
    'float w=max(.005,1.5*fwidth(r)),bd=1.-smoothstep(1.-w,1.,r),eg=max(abs(uvC.x),abs(uvC.y))/RMAX;\n' +
    'float aB=clamp(bd+uG*aw*exp(-max(r-1.,0.)*20.)*(1.-smoothstep(.45,1.,eg))*(1.-bd),0.,1.);\n' +
    'vec3 oc=clamp(mix(ls(bs),ls(col),bd),0.,1.);\n' +
    'float rr=length(uvC),rp=0.;if(uRA>.0005){float rd=(rr-uRR)/max(.019,.75*fwidth(rr));rp=clamp(exp(-.5*rd*rd)*(1.-smoothstep(.955,.995,eg))*uRA,0.,1.);}\n' +
    'O=vec4(oc*aB*(1.-rp)+vec3(.38,.68,1.)*rp,aB*(1.-rp)+rp);\n}';

  function hexToOklab(hex) {
    const v = parseInt(String(hex || '#888888').slice(1), 16) || 0;
    const ch = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((c8) => (c8 / 255 <= 0.04045 ? c8 / 255 / 12.92 : Math.pow((c8 / 255 + 0.055) / 1.055, 2.4)));
    const l = Math.cbrt(0.4122214708 * ch[0] + 0.5363325363 * ch[1] + 0.0514459929 * ch[2]);
    const m = Math.cbrt(0.2119034982 * ch[0] + 0.6806995451 * ch[1] + 0.1073969566 * ch[2]);
    const s = Math.cbrt(0.0883024619 * ch[0] + 0.2817188376 * ch[1] + 0.6299787005 * ch[2]);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  function packHexes(list) {
    const arr = new Float32Array(list.length * 3);
    for (let i = 0; i < list.length; i += 1) {
      const lab = hexToOklab(list[i]);
      arr[i * 3] = lab[0]; arr[i * 3 + 1] = lab[1]; arr[i * 3 + 2] = lab[2];
    }
    return arr;
  }

  let sharedGl = null;
  function getSharedGl() {
    if (sharedGl) return sharedGl;
    try {
      const c = doc.createElement('canvas');
      c.width = c.height = 2;
      const gl = c.getContext?.('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'low-power' });
      if (!gl) return null;
      const comp = (type, src) => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src); gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
        return sh;
      };
      const vs = comp(gl.VERTEX_SHADER, ORB_VS), fs = comp(gl.FRAGMENT_SHADER, ORB_FS), prog = gl.createProgram();
      if (!vs || !fs || !prog) return null;
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      gl.deleteShader(vs); gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl.deleteProgram(prog); return null; }
      gl.useProgram(prog); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      if (typeof gl.createVertexArray === 'function') gl.bindVertexArray(gl.createVertexArray());
      const U = {};
      'uR,uP,uL,uDL,uD,uS,uAX,uW,uC,uSh,uI,uRm,uSp,uAb,uG,uSq,uRc,uRR,uRA,uStrk,uPls,uFlsh'.split(',').forEach((k) => { U[k] = gl.getUniformLocation(prog, k); });
      sharedGl = { c, gl, p: prog, U };
      on(c,'webglcontextlost',()=>{
        if(!inHome)glyph?.setAttribute('data-fallback','');
      });
      return sharedGl;
    } catch { return null; }
  }
  function destroySharedGl() {
    if (!sharedGl) return;
    try { sharedGl.gl.deleteProgram?.(sharedGl.p); sharedGl.gl.getExtension?.('WEBGL_lose_context')?.loseContext?.(); } catch {}
    sharedGl = null;
  }
  const CONFETTI_SPECS = [
    [-26, -22, -110, 'var(--cp-tint)', 'star'],
    [25, -24, 120, '#5b9bff', 'diamond'],
    [-16, -32, -75, '#52c48a', 'pill'],
    [14, -30, 95, '#75d7ec', 'dot'],
    [-30, -8, -140, '#a98ef5', 'square'],
    [29, -10, 135, 'var(--cp-tint)', 'petal'],
  ];
  const COPY_RE = /\bcopy\b|复制/i;
  const LIKE_RE = /thumb.?up|thumbs.?up|\blike\b|\bupvote\b|点赞|好评/i;
  const activeBursts = new Set();
  function mkConfettiSvg([dx, dy, rot, tone, sh]) {
    const s = doc.createElementNS(SVG_NS, 'svg');
    s.setAttribute('class', 'ag-br-lv-confetti-bit');
    s.setAttribute('viewBox', '0 0 12 12'); s.setAttribute('width', '8'); s.setAttribute('height', '8');
    s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--dx', `${dx}px`); s.style.setProperty('--dy', `${dy}px`); s.style.setProperty('--rot', `${rot}deg`);
    let n;
    if (sh === 'star') n = doc.createElementNS(SVG_NS, 'path'), n.setAttribute('d', 'M6 .8C6 4.1 7.9 6 11.2 6 7.9 6 6 7.9 6 11.2 6 7.9 4.1 6 .8 6 4.1 6 6 4.1 6 .8Z');
    else if (sh === 'diamond') n = doc.createElementNS(SVG_NS, 'path'), n.setAttribute('d', 'M6 1L10.6 6L6 11L1.4 6Z');
    else if (sh === 'pill') n = doc.createElementNS(SVG_NS, 'rect'), n.setAttribute('x', '1.5'), n.setAttribute('y', '3.5'), n.setAttribute('width', '9'), n.setAttribute('height', '5'), n.setAttribute('rx', '2.5');
    else if (sh === 'square') n = doc.createElementNS(SVG_NS, 'rect'), n.setAttribute('x', '2.2'), n.setAttribute('y', '2.2'), n.setAttribute('width', '7.6'), n.setAttribute('height', '7.6'), n.setAttribute('rx', '2');
    else if (sh === 'petal') n = doc.createElementNS(SVG_NS, 'path'), n.setAttribute('d', 'M6 1.2C8.8 1.2 10.6 3.8 10.6 6 10.6 8.6 8.4 10.8 6 10.8 3.6 10.8 1.4 8.6 1.4 6 1.4 3.8 3.2 1.2 6 1.2Z');
    else n = doc.createElementNS(SVG_NS, 'circle'), n.setAttribute('cx', '6'), n.setAttribute('cy', '6'), n.setAttribute('r', '3.8');
    n.setAttribute('fill', tone);
    s.appendChild(n);
    return s;
  }
  function pulseClass(node, cls, ms) {
    if (!node?.classList) return;
    node.classList.remove(cls);
    requestAnimationFrame(() => { if (!dead && node.isConnected) node.classList.add(cls); });
    setTimeout(() => { try { node.classList.remove(cls); } catch {} }, ms);
  }
  function spawnConfetti(anchor) {
    if (!doc.body) return;
    const r = anchor?.getBoundingClientRect?.();
    const cx = r && r.width ? Math.round(r.left + r.width * 0.5) : Math.round(innerWidth * 0.5);
    const cy = r && r.height ? Math.round(r.top + r.height * 0.5) : Math.round(innerHeight * 0.5);
    const bx = el('div', 'ag-br-celebrate-burst');
    bx.setAttribute('aria-hidden', 'true');
    bx.style.left = `${cx}px`; bx.style.top = `${cy}px`;
    for (const sp of CONFETTI_SPECS) bx.appendChild(mkConfettiSvg(sp));
    doc.body.appendChild(bx);
    activeBursts.add(bx);
    setTimeout(() => { activeBursts.delete(bx); bx.remove(); }, 560);
  }

  const resize=new ResizeObserver(()=>{ambRect=null;dotRedraw=true;scheduleDots();});
  let draft=false;
  function readDraft(box){
    const editor=box?.querySelector('[contenteditable=true],textarea');
    draft=!!editor && (!!(editor.value??editor.textContent).trim() || !!editor.querySelector('[contenteditable=false],img'));
  }
  on(doc,'input',e=>{
    const box=action?.closest(composerSel);
    if(box?.contains(e.target)){readDraft(box);budget();}
  });
  let controls,kind='',glyph,voiceColors,voiceBase,hotUntil=0,rect,aimX=0,aimY=0,leanX=0,leanY=0;
  const voiceState={...TARGETS.voiceIdle};
  const voiceKeys=Object.keys(voiceState);
  function clearAction(){
    if(paintId)cancelAnimationFrame(paintId);
    paintId=drawn=hotUntil=aimX=aimY=leanX=leanY=0;
    pressAt=-Infinity;
    hover=false;
    rect=null;
    Object.assign(voiceState,TARGETS.voiceIdle);
    sharedGl?.c.remove();
    glyph?.remove();
    action?.removeAttribute('data-cp-clay-voice');
    glyph=action=null;
    kind='';
  }
  function selectAction(){
    let next=null,role='';
    for(const b of controls?.querySelectorAll('button')||[]){
      const k=clayActionKind(b);
      if(!k || (role==='voice' && k==='send') || !b.getClientRects().length)continue;
      next=b;role=k;
      if(k==='stop')break;
    }
    const voice=role==='voice',screen=inHome?'home':'thread';
    const useCanvas=!voice || !inHome;
    if(next===action && kind===role && (!voice || (glyph?.parentNode===next && next.dataset.cpClayVoice===screen)) &&
        (!next || !useCanvas || !sharedGl || sharedGl.c.parentNode===next))return false;
    clearAction();
    action=next;kind=role;
    if(!action)return true;
    readDraft(action.closest(composerSel));
    const cv=useCanvas && getSharedGl()?.c;
    if(cv){
      cv.setAttribute('aria-hidden','true');cv.className='cp-clay-action';
      if(cv.width!==72)cv.width=cv.height=72;
      action.prepend(cv);
    }
    if(voice){
      glyph=el('span','cp-clay-voice');
      glyph.setAttribute('aria-hidden','true');
      for(let i=0;i<3;i++)glyph.append(doc.createElement('i'));
      glyph.toggleAttribute('data-fallback',!inHome && (!cv || sharedGl.gl.isContextLost()));
      action.dataset.cpClayVoice=screen;
      action.append(glyph);
    }
    return true;
  }
  // Watch only the trailing controls, never editor text or the conversation.
  const actionObserver=new MutationObserver(()=>{
    if(dead || !controls?.isConnected)return;
    const previousAction=action;
    if(selectAction()){
      if(inHome && previousAction)win.dispatchEvent(new CustomEvent('cp-clay-action-change'));
      budget();
    }
  });
  function syncAction(box){
    const strip=box.querySelector('[data-composer-trailing-controls]');
    if(strip!==controls){
      actionObserver.disconnect();
      controls=strip;
      if(controls)actionObserver.observe(controls,{subtree:true,childList:true,attributes:true,
        attributeFilter:['hidden','disabled','inert','aria-disabled','aria-hidden','aria-label','aria-pressed','aria-haspopup',
          'title','type','data-testid','data-stop-response','data-dictation-button','data-composer-voice-start','data-dictation-recording-controls']});
    }
    selectAction();
  }
  function draw(t){
    paintId=0;
    if(!action?.isConnected || !sharedGl || isPaused() || sharedGl.gl.isContextLost())return;
    if(glyph && (inHome || (!hover && t>=hotUntil) || glyph.hasAttribute('data-fallback')))return;
    const dt=drawn?t-drawn:33;
    if(dt<fpsIntervalMs()){paintId=requestAnimationFrame(draw);return;}
    const {gl,U,c:canvas,p}=sharedGl;
    const ready=draft && !action.disabled && action.getAttribute('aria-disabled')!=='true';
    let c=ambRunning?TARGETS.running:hover?TARGETS.readyLong:ready?TARGETS.ready:TARGETS.idle;
    if(glyph){
      const target=hover?TARGETS.voiceHover:TARGETS.voiceIdle;
      const step=1-Math.exp(-Math.min(80,dt)/105);
      for(const k of voiceKeys)voiceState[k]+=(target[k]-voiceState[k])*step;
      leanX+=(aimX-leanX)*step;leanY+=(aimY-leanY)*step;
      c=voiceState;
    }
    const u1=(k,v)=>gl.uniform1f(U[k],v);
    phase=(phase+Math.min(80,dt)*TAU*c.sp/7200)%TAU;
    drawn=t;
    const age=t-pressAt,ripple=age>=0&&age<360?age/360:0;
    gl.useProgram(p);gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(U.uR,canvas.width,canvas.height);
    gl.uniform3fv(U.uL,glyph?voiceColors:colors);gl.uniform3fv(U.uDL,glyph?voiceBase:base);
    const scale=c.sc+(glyph && hover ? .018*Math.sin(t*.0068) : 0);
    u1('uG',mode()==='dark'?.18:.12);u1('uD',c.dm);u1('uS',1/scale);u1('uP',phase);
    u1('uAX',1);u1('uW',c.wb);u1('uC',c.ch);u1('uSh',c.sh);u1('uI',c.inn);
    u1('uRm',c.rm);u1('uSp',c.sk);u1('uAb',c.ab);u1('uSq',1);
    u1('uStrk',0);u1('uPls',c.pls);u1('uFlsh',0);gl.uniform2f(U.uRc,leanX,leanY);
    u1('uRR',1.02+.42*ripple);u1('uRA',.34*Math.sin(ripple*Math.PI));
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
    if(glyph?hover || t<hotUntil:ambRunning || hover || ready || ripple)paintId=requestAnimationFrame(draw);
  }
  function budget(){
    const paused=isPaused();
    if(glyph){
      glyph.toggleAttribute('data-paused',paused);
      if(paused){
        hover=false;hotUntil=aimX=aimY=leanX=leanY=0;
        Object.assign(voiceState,TARGETS.voiceIdle);
      }
      glyph.toggleAttribute('data-hot',hover);
    }
    if(paused){
      stopAmbDots();stopAmbWave();cancelAnimationFrame(paintId);paintId=0;
      return;
    }
    if(dotRedraw || !dotInit)scheduleDots();
    syncAmbWave();
    if(!paintId && action && sharedGl && (!glyph || (!inHome && (hover || hotUntil>nowMs()))))paintId=requestAnimationFrame(draw);
  }
  let lastActive=0;
  function wake(){
    const now=nowMs();
    if(!inactive && timeout && now-lastActive<500)return;
    lastActive=now;
    clearTimeout(timeout);
    inactive=false;
    timeout=setTimeout(()=>{inactive=true;budget();},18000);
    budget();
  }
  on(win,'focus',()=>{lastActive=-Infinity;wake();});
  on(win,'cp-clay-budget',()=>{lastActive=-Infinity;wake();});
  on(win,'blur',budget);
  on(doc,'visibilitychange',()=>doc.hidden?budget():wake());
  function track(e,next){
    if(next!==hover){
      hover=next;
      if(glyph && !inHome){
        rect=hover?action.getBoundingClientRect():null;
        if(!hover){hotUntil=nowMs()+260;aimX=aimY=0;}
        else if(nowMs()>hotUntil){Object.assign(voiceState,TARGETS.voiceIdle);drawn=0;}
      }
      budget();
    }
    if(hover && rect){
      aimX=.12*Math.max(-1,Math.min(1,2*(e.clientX-rect.left)/rect.width-1));
      aimY=.12*Math.max(-1,Math.min(1,1-2*(e.clientY-rect.top)/rect.height));
    }
  }
  on(doc,'pointerover',e=>{
    if(action?.contains(e.target)){wake();track(e,true);}
  });
  on(doc,'pointerout',e=>{
    if(hover && action?.contains(e.target) && !action.contains(e.relatedTarget))track(e,false);
  });
  on(doc,'pointermove',e=>{
    wake();
    track(e,!!action?.contains(e.target));
  });
  on(doc,'keydown',wake);
  on(doc,'pointerdown',e=>{
    if(action?.contains(e.target)){pressAt=nowMs();budget();}
    wake();
  });
  on(doc,'click',e=>{
    if(isPaused())return;
    const b=e.target.closest?.('button');
    if(!b || !ambSurf?.contains(b))return;
    const label=b.getAttribute('aria-label')||b.title||'';
    if(COPY_RE.test(label))pulseClass(b,'ag-br-lv-copy-check',300);
    if(LIKE_RE.test(label))spawnConfetti(b);
    if(b===action && !glyph && !ambRunning)pulseClass(b.closest(composerSel),'ag-br-lv-comp-press',290);
  });
  function sync(box,pane,running,finished){
    const look=studioLook()[mode()];
    if(previous!==look){
      previous=look;
      const [,,,ink,tone,second]=look;
      const rgb=hex=>hex.slice(1).match(/../g).map(v=>parseInt(v,16));
      activeTone=mkDotLut(rgb(ink),rgb(tone),rgb(second),rgb(tone),.56);
      base=packHexes([tone,second]);colors=packHexes([tone,second,ink,tone]);
      const dark=mode()==='dark';
      voiceColors=packHexes(dark?['#3B8BFF','#FF5495','#FFD22E','#19F0B2']:['#246BFD','#FF3D7F','#FFBD14','#00DC9C']);
      const tint=hexToOklab(tone);
      for(let i=0;i<voiceColors.length;i++)voiceColors[i]=voiceColors[i]*.9+tint[i%3]*.1;
      voiceBase=packHexes([look[2],look[1]]);
      dotRedraw=true;
    }
    const frame=pane.querySelector('iframe.cp-clay-frame');
    const home=frame?.contentDocument?.querySelector('main.agy-home');
    const thread=!box.closest('[data-cp-home-placement]') && box.closest('[data-composer-placement="thread"]');
    attach(home || (thread?pane:null));
    if(waveStage){
      // The transcript scrolls underneath the native footer. Only the dots
      // belong behind the transcript. Follow footer remounts in a reused pane
      // without restarting either animation or observing scroll positions.
      const seat=box.closest('[data-thread-scroll-footer]') || ambHost;
      if(waveStage.parentElement!==seat)seat.append(waveStage);
      waveStage.style.setProperty('--ag-br-wave-col',look[4]);
    }
    syncAction(box);
    if(running!==ambRunning){ambRunning=running;wake();}
    if(finished && !isPaused())spawnConfetti(action||box);
    budget();
  }
  wake();
  return {sync,destroy(){
    dead=true;
    abort.abort();resize.disconnect();clearTimeout(timeout);cancelAnimationFrame(paintId);
    unmountAmbient();
    actionObserver.disconnect();clearAction();destroySharedGl();
    for(const b of activeBursts)b.remove();
  }};
}
