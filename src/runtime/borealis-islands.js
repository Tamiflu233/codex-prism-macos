/* Studio 725 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 721 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 718 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 717 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 716 · modified 2027-01-01 · GPL-3.0-only */
// Adapted 2027-01-01 from TsunamiFisher/codex-borealis src/ui/{islands.js,usage.mjs} · GPL-3.0-only. Only calendar totals and Codex quota windows.
// GPL-3.0-only. Kept self-contained so the UI bundle and Node tests use the same function.
function buildUsageWindow(stats, period, nowMs = Date.now()) {
  const slots = ['晨间', '午后', '傍晚', '夜间'];
  const today = new Date(nowMs);
  today.setHours(12, 0, 0, 0);
  const weekday = (today.getDay() + 6) % 7;
  // 26 calendar columns: 25 completed Monday–Sunday weeks and the current week.
  const count = period === '26w' ? 176 + weekday : period === '7d' ? 7 : 30;
  const pad = n => String(n).padStart(2, '0');
  const clean = n => Number.isFinite(n) && n >= 0 ? n : 0;
  const byDate = new Map((stats.daily || []).map(b => [b.date, clean(b.tokens)]));
  const days = [];
  let winTok = 0, winSes = 0, activeDays = 0, peak = null, maxSlotSes = 0;
  for (let ago = count - 1; ago >= 0; ago--) {
    const dt = new Date(today);
    dt.setDate(today.getDate() - ago);
    const iso = dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
    const label = (dt.getMonth() + 1) + '月' + dt.getDate() + '日';
    const tokens = byDate.get(iso) || 0;
    const sessions = clean(stats.sessionsByDate?.[iso]);
    const counts = slots.map((_, i) => clean(stats.slotsByDate?.[iso]?.[i]));
    const day = { reported:byDate.has(iso), iso, label, tokens, sessions, counts };
    days.push(day);
    winTok += tokens;
    winSes += sessions;
    if (tokens || sessions) activeDays++;
    if (tokens && (!peak || tokens >= peak.tokens)) peak = day;
    maxSlotSes = Math.max(maxSlotSes, ...counts);
  }
  const [cols, rows, waveStepMs] = period === '7d' ? [7, 1, 22] : period === '26w' ? [26, 7, 7] : [10, 3, 14];
  const cells = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const index = period === '7d' ? col : period === '26w' ? col * 7 + row : row * cols + col;
      const day = days[index];
      const slot = -1;
      const suffix = slot >= 0 ? slots[row] : period === '26w' ? '周' + '一二三四五六日'[row] : '';
      const lbl = day ? day.label + (suffix ? ' · ' + suffix : '') : '未来日期';
      cells.push({ col, row, day, lbl, slot });
    }
  }
  return { cells, cols, rows, waveStepMs, slots, winTok, winSes, activeDays, peak, maxSlotSes,
    hasDaily: byDate.size > 0 || stats.tokens === 0 };
}

function statsCaption(stats, quota, time) {
  const source = quota ? stats?.quotaSync : stats?.usageSync;
  const at = source ? source.at : stats?.at;
  if (quota) {
    if(stats.cli!=='all' && !stats.windows.length)return '等待客户端更新';
    if(stats.quotaState==='loading')return '正在读取';
    if(stats.quotaState==='empty')return at && stats.windows.length?'上次读数 · '+time(at):'暂无可用读数';
    if(stats.quotaState==='expired')return '读数已过期';
    if(['failed','timeout','offline'].includes(stats.quotaState))return at && stats.windows.length?'刷新失败 · '+time(at):'读取失败';
    if(!at)return '按需读取';
    return (source.source==='window'?'客户端 · ':'本机 CLI · ')+time(at);
  }
  if(stats.cli==='off')return '仅客户端';
  if (!at) return '等待同步';
  return ((source ? source.stale : stats.stale) ? '缓存 · ' : '更新 · ') + time(at);
}

// GPL-3.0-only • Live Codex quota & 7d/30d/26w heatmap usage cards for Borealis Home V4 islands.
function installIslands({ w, d, mods, getBox, getStats, getForecast, requestRefresh, requestQuota, label, num, compact, time, on, reduce, rq, cancel, playAudio }) {
  const node = (style, text, tag = 'div') =>{
    const n=d.createElement(tag);
    n.className=style;
    if(text!=null)n.textContent=text;
    return n;
  };
  const text = (style, t) => node(style, t, 'span');
  const bind = (parent, ...children) => { parent.append(...children); return parent; };
  const button = (cls, title, fn) => {
    const b = node(cls, null, 'button');
    b.type = 'button';
    b.setAttribute('aria-label', title);
    b.title = title;
    b.onclick = fn;
    return b;
  };
  const svg = (tag, attrs) => {
    const n = d.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, v] of Object.entries(attrs)) n.setAttribute(key, v);
    return n;
  };

  const PERIODS = [
    ['7d', '近 7 天'],
    ['30d', '近 30 天'],
    ['26w', '近 26 周'],
  ];

  function gauge(tone, value) {
    const root = svg('svg', { viewBox: '0 0 28 28', fill: 'none', 'stroke-width': 3, 'stroke-linecap': 'round', 'aria-hidden': true });
    const circle = { cx: 14, cy: 14, r: 10.5, pathLength: 100 };
    const line = svg('circle', { ...circle, class: 'hv4-ring-fill', 'stroke-dasharray': '100 100', transform: 'rotate(-90 14 14)' });
    line.style.setProperty('--left', String(Math.max(0, Math.min(100, 100 - value))));
    bind(root, svg('circle', { ...circle, class: 'hv4-ring-track' }), line);
    return bind(text('hv4-ring-gauge ' + tone), root);
  }

  function wave(tone, x) {
    const path = 'M0 10 Q 25 0 50 10 T 100 10 T 150 10 T 200 10';
    const ribbon = svg('svg', { viewBox: '0 0 200 20', class: 'hv4-wavy-svg', preserveAspectRatio: 'none', 'aria-hidden': true });
    bind(ribbon, svg('path', { d: path + ' V20 H0 Z', class: 'hv4-wavy-crest' }), svg('path', { d: path, class: 'hv4-wavy-sheen', fill: 'none', 'stroke-width': 1.2 }));
    const fill = bind(text('hv4-wavy-fill'), ribbon);
    fill.style.setProperty('--target', x.left + '%');
    const bar = bind(node('hv4-m3e-wavy-bar ' + tone), fill, bind(text('hv4-wavy-rem'), text('hv4-wavy-stop-dot')));
    bar.setAttribute('role', 'meter');
    bar.setAttribute('aria-label', label(x) + '剩余额度');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    bar.setAttribute('aria-valuenow', x.left);
    return bar;
  }

  let latestController = null;

  mods.createHomeStatsPopoversController = (doc, { hostEl, onStateChange }) => {
    const decks = {};
    const bodies = {};
    const captions = {};
    const badges = {};
    const rolls = { quotas: [], overview: [] };
    let active = null;
    let period = '30d';
    let frame = 0;
    let dead = false;
    const bar = d.querySelector('.ag-br-home-bar');
    const trigger = (k) => bar?.querySelector('[data-panel="' + k + '"]');

    // Shared floating tooltip matching upstream hv4-island-tooltip styling.
    const tipTitle = text('hv4-island-tooltip-title', '');
    const tipSub = text('hv4-island-tooltip-sub', '');
    const tipEl = bind(node('hv4-island-tooltip'), tipTitle, tipSub);
    tipEl.setAttribute('data-visible', 'false');
    hostEl.append(tipEl);

    function showTip(titleText, subText, targetEl) {
      if (dead || !targetEl) return;
      const r = targetEl.getBoundingClientRect();
      if (!r.width && !r.height) return;
      tipTitle.textContent = titleText;
      tipSub.textContent = subText;
      const cx = Math.max(92, Math.min(w.innerWidth - 92, r.left + r.width * 0.5));
      const cy = Math.max(58, r.top - 10);
      tipEl.style.left = cx.toFixed(1) + 'px';
      tipEl.style.top = cy.toFixed(1) + 'px';
      tipEl.setAttribute('data-visible', 'true');
    }
    function hideTip() {
      tipEl.setAttribute('data-visible', 'false');
      if(tipTitle.textContent)tipTitle.textContent=tipSub.textContent='';
    }

    function card(cls, delay = 0) {
      const c = node('hv4-island-card ' + cls);
      c.style.setProperty('--stagger', delay + 'ms');
      return c;
    }

    function deck(k, title, delay) {
      const wrap = node('hv4-island-stack cb-stack is-' + k);
      wrap.dataset.open = 'false';
      wrap.inert = true;
      wrap.id = 'cb-' + k;
      wrap.setAttribute('role', 'dialog');
      wrap.setAttribute('aria-label', title);

      const b = trigger(k);
      b?.setAttribute('aria-controls', wrap.id);
      b?.setAttribute('aria-expanded', 'false');

      const refreshBtn = button('hv4-island-close cb-refresh-btn', '立即刷新数据', () => {
        playAudio('tap');
        refreshBtn.classList.add('is-spinning');
        setTimeout(() => refreshBtn.classList.remove('is-spinning'), 650);
        if(k==='quotas')requestQuota(true);
        else requestRefresh();
      });
      refreshBtn.append(
        bind(
          svg('svg', { viewBox: '0 0 20 20', width: 15, height: 15, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
          svg('path', { d: 'M15.8 10a5.8 5.8 0 1 1-1.7-4.1M15.8 4.4v3.2h-3.2' })
        )
      );

      const closeBtn = button('hv4-island-close', '关闭', () => {
        playAudio('tap');
        close(true);
      });
      closeBtn.append(
        bind(
          svg('svg', { viewBox: '0 0 20 20', width: 16, height: 16 }),
          svg('path', { d: 'M5 5L15 15M15 5L5 15', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round' })
        )
      );

      const badge = svg('svg', { width: 32, height: 32, viewBox: '0 0 32 32', fill: 'none', 'aria-hidden': true });
      const points = Array.from({ length: 100 }, (_, i) => {
        const t = (i * Math.PI) / 50;
        const r = 14.6 + 1.1 * Math.cos(10 * t);
        return [16 + Math.cos(t) * r, 16 + Math.sin(t) * r].join(',');
      });
      bind(
        badge,
        svg('polygon', { points: points.join(' '), fill: 'var(--i-cb)' }),
        svg('path', {
          d: k === 'quotas' ? 'M8.5 19a7.8 7.8 0 1 1 15 0M16 17l4-5M15 20h2' : 'M10 21v-6M16 21V10M22 21v-9',
          stroke: 'var(--i-ci)',
          'stroke-width': 2.1,
          'stroke-linecap': 'round',
        })
      );

      const cap = text('hv4-island-sub-caption', '同步中...');
      captions[k] = cap;
      const headRight = bind(node('hv4-island-head-right'), cap);
      if (k === 'overview') {
        const swWrap = node('hv4-period-switch');
        for (const [pid, plabel] of PERIODS) {
          const pb = button('hv4-period-btn', plabel, () => {
            if (period === pid) return;
            period = pid;
            playAudio('tap');
            hideTip();
            for (const btnEl of swWrap.querySelectorAll('.hv4-period-btn')) {
              btnEl.setAttribute('aria-pressed', String(btnEl.dataset.period === period));
            }
            renderOverview(true);
          });
          pb.dataset.period = pid;
          pb.textContent = plabel;
          pb.setAttribute('aria-pressed', String(pid === period));
          swWrap.append(pb);
        }
        headRight.append(swWrap);
      }
      headRight.append(refreshBtn);
      headRight.append(closeBtn);
      badges[k] = text('cb-plan');
      badges[k].hidden = true;
      const head = bind(
        card('is-header', delay),
        bind(node('hv4-island-head-left'), badge, node('hv4-island-title', title, 'h2'), badges[k]),
        headRight
      );
      const body = node('cb-deck-body');
      bind(wrap, head, body);
      hostEl.append(wrap);
      decks[k] = wrap;
      bodies[k] = body;
      return wrap;
    }

    const q = deck('quotas', 'Codex 剩余额度', 66);
    const o = deck('overview', '用量总览', 88);

    function usageLink(){
      // The user opens the official page. Never fetch it or pass any account data.
      return Object.assign(node('cb-usage-link','查看官方用量 ↗','a'),{
        href:'https://chatgpt.com/codex/settings/usage',target:'_blank',rel:'noopener noreferrer'
      });
    }

    function renderOverview(animateWave = false) {
      if (dead) return;
      const stats = getStats?.() || null;
      hideTip();
      const pLabel = PERIODS.find(([id]) => id === period)?.[1] || '近 30 天';

      bodies.overview.replaceChildren();
      rolls.overview = [];

      if (!Number.isFinite(stats?.tokens) && !stats?.daily?.length && !stats?.sessions) {
        const c = card('is-pool cb-empty');
        c.textContent = stats.cli==='off'?'历史热力图需要在「外观 → Borealis」允许内置 CLI 读取总览。':'暂未获取到 Token 统计，可点击右上角刷新重试。';
        if(stats.cli==='off')c.append(usageLink());
        bodies.overview.append(c);
        return;
      }

      const gSpec = buildUsageWindow(stats, period);
      const { winTok, winSes, activeDays, peak, maxSlotSes, hasDaily } = gSpec;
      const maxTok = peak?.tokens || 0;
      const lifetime = Number.isFinite(stats.tokens);
      const kpiRow = node('hv4-island-grid-3 cb-metrics');
      for (const [i, [name, val, sub, tip]] of [
        ['累计 Token', lifetime ? compact(stats.tokens) : '—', hasDaily ? pLabel + ' ' + compact(winTok) : '暂无每日数据', lifetime ? num(stats.tokens) + ' Token' : ''],
        ['活跃天数', String(activeDays), pLabel, '有用量记录的天数'],
        ['单日峰值', hasDaily ? compact(maxTok) : '—', peak ? peak.label : pLabel, peak ? peak.iso + ' · ' + num(maxTok) + ' Token' : ''],
      ].entries()) {
        const v = text('hv4-kpi-val', val);
        if (tip) v.title = tip;
        kpiRow.append(bind(card('is-kpi', 42 + i * 14), text('hv4-kpi-label', name), v, text('hv4-kpi-delta', sub)));
      }
      bodies.overview.append(kpiRow);

      // Build upstream-faithful pixel heatmap card (7d circadian / 30d pulse / 26w calendar)
      const heatSubText = `${pLabel}活跃 ${activeDays} 天` + (winTok ? ` · ${compact(winTok)} tokens` : '') + (winSes ? ` · ${winSes} 会话` : '');
      const heatSub = text('hv4-subcard-sub', heatSubText);
      const gridWrap = node('cb-heat-wrap');
      const grid = node('hv4-pixel-heat-grid');
      grid.dataset.period = period;
      grid.style.setProperty('--heat-cols', String(gSpec.cols));
      grid.style.setProperty('--heat-rows', String(gSpec.rows));

      const waveAnim = animateWave && !reduce();
      for (const sp of gSpec.cells) {
        const dot = button(waveAnim ? 'hv4-pixel-dot is-wave-in' : 'hv4-pixel-dot', sp.lbl, () => {
          showTip(sp.lbl, dot.dataset.tipSub || '', dot);
        });
        if (waveAnim) dot.style.setProperty('--wave-delay', `${(sp.col + sp.row) * gSpec.waveStepMs}ms`);
        if (sp.day) dot.dataset.date = sp.day.iso;

        let lv = 0;
        let tipSubStr = sp.day?.reported?'0 tokens':'未报告';
        if (!sp.day) {
          dot.setAttribute('data-future', 'true');
          dot.disabled = true;
          tipSubStr = '未来日期';
        } else {
          const { tokens: tok, sessions: ses, counts } = sp.day;
          const slotSes = counts[sp.slot] || 0;

          if (sp.slot >= 0) {
            if (slotSes > 0) {
              lv = maxSlotSes > 1 ? Math.max(1, Math.min(4, Math.ceil((slotSes / maxSlotSes) * 4))) : 2;
              tipSubStr = `${slotSes} 次会话` + (tok ? ` · 当日 ${compact(tok)} tokens` : '');
            } else if (tok > 0) {
              tipSubStr = `该时段 0 次 · 当日 ${compact(tok)} tokens`;
            }
          } else if (tok > 0 && maxTok > 0) {
            const rt = tok / maxTok;
            lv = rt > 0.72 ? 4 : rt > 0.42 ? 3 : rt > 0.16 ? 2 : 1;
            tipSubStr = (ses ? `${ses} 次会话 · ` : '') + `${num(tok)} tokens`;
          } else if (ses > 0) {
            lv = ses >= 6 ? 4 : ses >= 3 ? 3 : ses >= 2 ? 2 : 1;
            tipSubStr = `${ses} 次本地会话`;
          }
        }
        dot.setAttribute('data-lv', String(lv));
        dot.dataset.tipSub = tipSubStr;
        dot.removeAttribute('title');
        dot.setAttribute('aria-label', `${sp.lbl}：${tipSubStr}`);
        dot.onpointerenter = () => showTip(sp.lbl, tipSubStr, dot);
        dot.onpointerleave = hideTip;
        dot.onfocus = () => showTip(sp.lbl, tipSubStr, dot);
        dot.onblur = hideTip;
        grid.append(dot);
      }

      gridWrap.append(grid);
      const legend = bind(
        node('hv4-heat-legend'),
        text('', '少'),
        ...([0, 1, 2, 3, 4].map((lv) => {
          const sq = text('hv4-heat-legend-dot');
          sq.setAttribute('data-lv', String(lv));
          return sq;
        })),
        text('', '多')
      );
      bodies.overview.append(
        bind(
          card('is-heatmap'),
          bind(node('hv4-subcard-head'), text('hv4-subcard-title', `${pLabel}活跃脉搏`), heatSub),
          gridWrap,
          legend
        )
      );
    }

    function renderData() {
      if (dead) return;
      const stats = getStats?.() || null;
      const quota = stats?.windows || [];
      captions.quotas.textContent = statsCaption(stats, true, time);
      const busy=stats?.quotaState==='loading';
      decks.quotas.setAttribute('aria-busy',String(busy));
      const quotaButton=decks.quotas.querySelector('.cb-refresh-btn');
      quotaButton.disabled=busy;
      quotaButton.hidden=stats.cli!=='all';
      decks.overview.querySelector('.cb-refresh-btn').hidden=stats.cli==='off';
      decks.overview.querySelector('.hv4-period-switch').hidden=stats.cli==='off';
      captions.overview.textContent = statsCaption(stats, false, time);
      for (const chip of Object.values(badges)) {
        const plan = stats?.plan || '';
        chip.hidden = !plan;
        chip.textContent = plan;
        chip.dataset.tier = plan.split(' ')[0].toLowerCase();
        chip.title = plan ? 'ChatGPT ' + plan + (stats?.quotaSync?.stale ? '（缓存）' : '') : '';
      }

      // Render quotas deck
      bodies.quotas.replaceChildren();
      rolls.quotas = [];
      if (!quota.length) {
        const c = card('is-pool cb-empty');
        c.setAttribute('role','status');
        c.textContent = stats.cli!=='all'?
          '当前只接收客户端推送。可在「外观 → Borealis → 首页内置 CLI」选择「总览与额度」开启按需查询。':({
          loading:'正在读取内置 CLI 的剩余额度…',
          failed:'内置 CLI 未返回可用读数，可以稍后刷新。',
          timeout:'额度请求超时，可以稍后刷新。',
          offline:'尚未连接到 Prism 启动器，请通过 Prism 重新启动客户端。',
          empty:'当前账号没有可显示的 5 小时或每周额度。',
          expired:'读数已过期，请点右上角刷新。'
        })[stats?.quotaState] || '打开后读取本机 Codex 额度。';
        if(stats?.quotaState!=='loading')c.append(usageLink());
        bodies.quotas.append(c);
      } else {
        const row = node('hv4-island-grid-2 cb-pools');
        for (const [i, x] of quota.entries()) {
          const tone = i ? 'is-sage' : 'is-cobalt';
          const statusWord = x.left >= 50 ? '充裕' : x.left >= 20 ? '适中' : x.left > 0 ? '偏紧' : '已用完';
          const top = bind(
            node('hv4-pool-top'),
            text('hv4-pool-name', label(x) + '额度'),
            bind(text('hv4-pool-status ' + tone), text('hv4-pool-status-dot'), text('', statusWord))
          );
          const value = text('hv4-pool-hero-pct', x.left + '%');
          rolls.quotas.push({ value, n: x.left });
          const reset = x.reset ? time(x.reset) + ' 重置' : '暂无重置时间';
          const resetPill = bind(node('hv4-pool-countdown'), gauge(tone, x.left), text('hv4-pool-reset-short', reset));
          const pool = bind(card('is-pool', i * 35), top, bind(node('hv4-pool-hero-row'), value, resetPill), wave(tone, x));
          const hint = getForecast(x);
          if (hint) {
            const line = node('cb-forecast' + (hint.warning ? ' cb-warning' : ''), hint.label);
            line.title = hint.detail;
            line.setAttribute('aria-description', hint.detail);
            pool.append(line);
          }
          row.append(pool);
        }
        bodies.quotas.append(row);
      }
      const credits = stats?.credits;
      const balance = credits?.unlimited ? '不限量' : credits?.balance != null ? credits.balance
        : credits?.available ? '可用' : null;
      if (balance !== null || stats?.resetCount != null) {
        const strip = card('cb-benefits', 50);
        const add = (name, value) => strip.append(bind(node('cb-benefit'), text('cb-benefit-name', name), text('cb-benefit-value', value)));
        if (balance !== null) add('可用积分', balance);
        if (stats?.resetCount != null) add('可重置额度', num(stats.resetCount) + ' 次');
        bodies.quotas.append(strip);
      }

      // Discard the old account's hidden grid as well as the visible numbers.
      if (active === 'overview' || !getBox() || (!stats?.usageSync && bodies.overview.querySelector('.cb-metrics')))
        renderOverview(false);
    }

    renderData();

    const syncPosition = () => {
      if (dead || !bar) return;
      const gap = Math.max(62, Math.ceil(w.innerHeight - bar.getBoundingClientRect().top) + 10);
      hostEl.style.setProperty('--cb-gap', gap + 'px');
    };
    const size = new ResizeObserver(syncPosition);
    if (bar) size.observe(bar);

    function roll(k) {
      const items = rolls[k];
      if (!items?.length) return;
      let t0;
      function step(t) {
        if (dead || active !== k) return;
        t0 ??= t;
        const v = reduce() ? 1 : Math.min(1, (t - t0) / 490);
        for (const { n, value } of items) value.textContent = (v === 1 ? n : Math.round(n * (1 - (1 - v) ** 3))) + '%';
        if (v < 1) frame = rq(step);
      }
      frame = rq(step);
    }

    function change(k) {
      if (dead || active === k) return;
      if (frame) cancel(frame);
      hideTip();
      const old = active;
      active = k;
      if (old && k) decks[old].dataset.switching = '1';
      if (k) delete decks[k].dataset.switching;
      for (const [id, panel] of Object.entries(decks)) {
        const show = id === k;
        panel.inert = !show;
        panel.dataset.open = String(show);
        trigger(id)?.setAttribute('aria-expanded', String(show));
      }
      // Render the selected range from the latest data when opened.
      if (k) {
        playAudio('tap');
        syncPosition();
        if (k === 'overview') { if(getStats().cli!=='off')requestRefresh(false); renderOverview(true); }
        else if(k==='quotas')requestQuota(false);
        roll(k);
      }
      getBox()?.toggleAttribute('data-cb-open', !!k);
      onStateChange?.(k);
    }

    function close(focus = false) {
      const prior = active;
      change(null);
      if (prior && focus) trigger(prior)?.focus({ preventScroll: true });
    }

    on(document, 'pointerdown', () => { if (active) close(); }, true);
    on(document, 'keydown', (e) => { if (e.key === 'Escape' && active) close(); }, true);
    on(d, 'keydown', (e) => { if (e.key === 'Escape' && active) { e.stopPropagation(); close(true); } }, true);

    latestController = {
      open: (k) => change(k === active ? null : k),
      close,
      getActive: () => active,
      refresh: syncPosition,
      syncPosition,
      renderData,
      contains: (t) => !!(active && decks[active].contains(t)),
      getTopCenterAnchor: () => {
        if (!active) return null;
        const r = decks[active].getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top };
      },
      destroy() {
        dead = true;
        hideTip();
        size.disconnect();
        if (frame) cancel(frame);
        getBox()?.removeAttribute('data-cb-open');
        q.remove();
        o.remove();
        tipEl.remove();
        if (latestController?.destroy) latestController = null;
      },
    };
    return latestController;
  };

  return {
    closePanel(){latestController?.close();},
    updateData() {
      latestController?.renderData?.();
    },
  };
}
