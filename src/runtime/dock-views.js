/* Studio 732 · modified 2027-01-03 · GPL-3.0-only */
/* Studio 727 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 725 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 724 · modified 2027-01-02 · GPL-3.0-only */
/* macOS port · modified 2026-12-17 · GPL-3.0-only */
/* Codex Prism Dock · GPL-3.0-only · 2026-12-14
 * Only trusted paths go into SVG. Filenames and labels are always text nodes. */
const paths = {
  memory:'M2 8l10-5 10 5-10 5L2 8Zm0 4 10 5 10-5M2 16l10 5 10-5',
  studio:'M4 4h16v16H4zM4 10h16M10 10v10M7 7h.01M10 7h.01',
  appearance:'M12 3a9 9 0 1 0 0 18c1.7 0 2.1-1.4 1.3-2.6-1.1-1.7.1-3.5 2.2-3.5H18a3 3 0 0 0 3-3C21 7 17 3 12 3ZM7.4 11h.1m2.4-3.8h.1m4.2.1h.1m2.8 3.2h.1',
  wallpaper:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 16l5-5 5 5 3-3 5 5M14.5 8a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0Z',
  motion:'M2 13h4l3.5-9 5 16 3.5-10 2 3h2',
  mascot:'M4 13V4l5 3h6l5-3v9c0 4-3 7-8 7s-8-3-8-7Zm5-1v1m6-1v1m-4 3h2',
  system:'m9 4 1-2h4l1 2 2 1 2.4-.1 2 3.6L20 11v2l1.4 2.5-2 3.6L17 19l-2 1-1 2h-4l-1-2-2-1-2.4.1-2-3.6L4 13v-2L2.6 8.5l2-3.6L7 5l2-1Zm-.5 8a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0Z',
  close:'M6 6l12 12m0-12L6 18', pin:'M8 3h8l-1 7 3 3v2H6v-2l3-3-1-7Zm4 12v6', check:'m5 12 4.2 4.2L19 6.5',
  add:'M12 4v16M4 12h16', heart:'M20 5c-2.5-2.5-6.2-1.6-8 1-1.8-2.6-5.5-3.5-8-1-5.4 5.4 1 10 8 16 7-6 13.4-10.6 8-16Z',
  star:'m12 2.5 3 6.1 6.8 1-4.9 4.7 1.2 6.7-6.1-3.2L5.9 21l1.2-6.7-4.9-4.7 6.8-1Z',
  copy:'M9 9h12v12H9zM15 6V3H3v12h3',
  upload:'M5 15v4q0 1 1 1h12q1 0 1-1v-4M12 16V4m-5 5 5-5 5 5',
  undo:'M4 10h10a6 6 0 0 1 0 12M9 5 4 10l5 5', play:'M7 4v16l13-8Z', arrow:'m9 6 6 6-6 6',
  moon:'M20 14A8 8 0 0 1 10 4a8.5 8.5 0 1 0 10 10Z',
  sun:'M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M19 5l-1.4 1.4M6.4 17.6 5 19',
  eye:'M2 12q10-15 20 0-10 15-20 0ZM9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z',
  hide:'m3 3 18 18M6 7q-2 2-4 5 6 9 13 6m3-2q2-1 4-4-5-8-12-7M9 10q-2 6 5 5',
  reload:'M4 11a8 8 0 1 1 2 7M4 4v7h7', keyboard:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2Zm3 4h.1m3 0h.1m3 0h.1m3 0h.1M7 12h.1m3 0h.1m3 0h.1m3 0h.1M9 15h6',
};
function el(tag, cls, ...content) {
  const node = doc.createElement(tag);
  if (cls) node.className = cls;
  for (const item of content) if (item != null && item !== false) node.append(item);
  return node;
}
function icon(name, size = 18) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = doc.createElementNS(ns,'svg');
  const attr = (item,obj) => Object.entries(obj).forEach(([k,v])=>item.setAttribute(k,v));
  attr(svg,{ width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',
    'stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true });
  const path = doc.createElementNS(ns,'path');
  attr(path,{ d: paths[name] });
  svg.append(path);
  return svg;
}
const mark = () => el('span','prism-logo',el('i'),el('i'),el('i'));
function button(cls,label,run,...content) {
  const node = el('button',cls,...(content.length ? content : [label]));
  node.type = 'button';
  node.setAttribute('aria-label',label);
  node.dataset.focus = label;
  node.onclick = run;
  return node;
}
function action(name,label,run) {
  const node = button('icon-button',label,run,icon(name,16));
  node.title = label;
  return node;
}
const pressed = (b,on) => { setAttr(b,'aria-pressed',!!on);return b; };
const note = label => el('p','hint',label);
const line = (label,control) => el('div','setting',el('span','setting-label',label),control);
const card = (...items) => el('section','dock-group',...items);
const heading = (label,end) => el('div','section-head',el('h3','',label),end);
function toggle(label,on,run,help='') {
  const b = button('switch',label,()=>run(!on),el('span'));
  b.setAttribute('role','switch');
  if(help){b.title=help;b.setAttribute('aria-description',help);}
  setAttr(b,'aria-checked',!!on);
  return b;
}
function energyControl() {
  const title=text('能效模式','Energy saver');
  const hint=text('暂停动态壁纸、实时 3D、玻璃折射和装饰动画，关闭后沿用原设置。',
    'Pause animated wallpapers, live 3D, refraction and decorative motion. Turn off to resume your settings.');
  const sw=toggle(title,config.energySaver,v=>patchConfig({energySaver:v}),hint);
  sw.dataset.setting=sw.dataset.focus='energySaver';
  const row=line(el('span','studio-energy',icon('leaf',16),title),sw);
  return el('div','studio-energy-control',row,note(systemSaver()?
    text('macOS 低电量精简也在生效。可在「工坊」中关闭。','Mac Low Power Mode is active for this launch. Manage it in Studio.'):hint));
}
function prismSwitch(label) {
  return toggle(label,config.enabled,v=>patchConfig({enabled:v}),
    text('总开关。关闭后恢复 Codex 原界面，保留你的 Prism 设置。','Turn off Prism to restore the native interface and keep your preferences.'));
}
function segments(label,pairs,current,pick,cls='') {
  const bar = el('div','segments '+cls);
  bar.setAttribute('role','group');
  bar.setAttribute('aria-label',label);
  for (const [value,title] of pairs) {
    const b = pressed(button('segment',title,()=>pick(value)),current === value);
    b.dataset.focus=label+'/'+value;
    bar.append(b);
  }
  return bar;
}
function slider(title,key,max,group='',unit='%') {
  const value = group ? config[group][key] : config[key];
  const control = el('input','slider');
  const output = el('output','metric');
  Object.assign(control,{type:'range', min:'0',max:String(max),value});
  control.setAttribute('aria-label',title);
  control.dataset.focus=key;
  const update = () => {
    control.style.setProperty('--amount', (+control.value / max * 100)+'%');
    output.textContent = control.value + unit;
  };
  update();
  const change = save => {
    update();
    const patch = { [key]: +control.value };
    patchConfig(group ? { [group]:patch } : patch,save);
  };
  control.oninput = () => change(false);
  control.onchange = () => change(true);
  return el('label','range-row',el('span','',title),control,output);
}
const tabInfo = () => [
  ['appearance',text('外观','Look')],['wallpaper',text('壁纸','Gallery')],
  ['motion',text('动效','Motion')],['mascot',text('伙伴','Pets')],['studio',text('工坊','Studio')],['system',text('系统','System')],
];
function nativeExportCard(ui) {
  const label=text('原生主题导出','Native theme export');
  const group=card(heading(label,toggle(label,config.nativeExport,v=>patchConfig({nativeExport:v}),
    text('显示主题复制工具，方便把当前配色和字体导入 Codex。','Show the tool for copying the current colors and fonts into Codex.'))));
  if (!config.nativeExport) return group;
  const dark=mode()==='dark';
  const variant=dark?text('深色','Dark'):text('浅色','Light');
  const sample=el('span','cp-export-palette',el('i'),el('i'),el('i'),variant);
  const manual=el('textarea','cp-export-code');
  manual.readOnly=manual.hidden=true;
  manual.setAttribute('aria-label',text('主题导入码','Theme import code'));
  manual.spellcheck=false;
  const title=text('复制原生主题','Copy native theme');
  const copy=button('chip primary',title,async()=>{
    let host;
    if (palette()==='host') {
      const style=getComputedStyle(de);
      const ctx=doc.createElement('canvas').getContext('2d');
      const hex=key=>{
        const raw=style.getPropertyValue('--codex-base-'+key).trim();
        if (!ctx || !CSS.supports('color',raw)) return null;
        ctx.fillStyle=raw;
        return ctx.fillStyle;
      };
      host=[mode(),hex('surface'),hex('ink'),hex('accent')];
    }
    const art=studioLook()?.[mode()];
    if(art)host=[mode(),art[0],art[3],art[4]];
    const code=nativeTheme({skin:art?'host':palette(),accent:config.accent,tint:colors.colors?.[1],host,
      uiFont:config.uiFont,codeFont:config.codeFont});
    if (!code) {ui.toast(text('请选择一套 Prism 配色后重试','Choose a Prism palette first'));return;}
    try {
      await navigator.clipboard.writeText(code);
      manual.hidden=true;
      ui.toast(text('已复制。请到设置 → 外观 → ','Copied. Import under Settings → Appearance → ')+variant);
    } catch {
      manual.value=code;
      manual.hidden=false;
      manual.focus(); manual.select();
      ui.toast(text('按 ⌘C 复制已选中的主题码','Press ⌘C to copy the selected theme'));
    }
  },icon('copy',15),title);
  group.append(el('div','cp-export-line',sample,copy),
    note(text('在设置 → 外观中导入对应主题。仅包含配色和字体，关闭 Prism 后也能用。','Import into the matching theme in Settings → Appearance. Colors and fonts work without Prism.')),manual);
  return group;
}
function sidebarWallpaperControl() {
  const label=text('沉浸式侧边栏','Immersive sidebar');
  const hint=text('让壁纸延伸到左侧会话列表，柔化背景以便阅读。','Extend the wallpaper behind the conversation list with a soft tint for readability.');
  const control=toggle(label,config.immersiveSidebar,v=>patchConfig({immersiveSidebar:v}),hint);
  control.dataset.setting=control.dataset.focus='immersiveSidebar';
  return line(label,control);
}
function appearanceView(ui) {
  const usageToggle=(key,label,help)=>line(label,toggle(label,config[key],on=>patchConfig({[key]:on}),help));
  const themes = el('div','theme-grid');
  const auto = ['auto','system'].includes(config.themeMode);
  const native = palette() === 'host';
  for (const [key,variant,name] of [
    ['obsidian','dark',text('黑曜','Obsidian')],['warm','dark',text('暖炭','Charcoal')],
    ['crystal','light',text('冷晶','Crystal')],['alabaster','light',text('暖白','Alabaster')],
  ]) {
    const selected = palette() === key;
    const image = el('div','model',el('div','model-side',el('i'),el('i'),el('i')),el('div','model-chat',el('b'),el('i'),el('i'),el('div','model-input',el('span'))));
    const label = el('span','model-name',icon(variant==='dark'?'moon':'sun',14),name,selected && el('span','checked',icon('check',13)));
    const b = button('theme-card',name,() => {
      // Only an explicit classic-card click restores the native light field.
      // Keep the saved scene, library and optics for manual reactivation.
      patchConfig({enabled:true,themeMode:auto && mode()===variant ? config.themeMode : variant,
        [variant==='dark'?'darkPalette':'lightPreset']:key,
        ...(config.wallpaper.enabled && {wallpaper:{enabled:false}})});
    }, image,label);
    if(config.wallpaper.enabled)b.title=text('切换到经典背景，保留壁纸选择','Restore the classic background and keep the wallpaper selection');
    b.dataset.themeKey = key;
    themes.append(pressed(b,selected));
  }
  const tone = el('div','swatches');
  for (const [key,label] of [['follow',text('随主题','Theme')],['cobalt',text('钴蓝','Cobalt')],['iris',text('鸢尾','Iris')],['amber',text('琥珀','Amber')],['mono',text('银灰','Silver')]]) {
    const b = pressed(button('dot',label,()=>patchConfig({accent:key}),config.accent===key ? icon('check',14) : el('i')),config.accent===key);
    b.title=label; b.dataset.tone=key;
    tone.append(b);
  }
  const autoLabel=text('壁纸智能取色','Wallpaper colors');
  const glassLabel=text('液态玻璃','Liquid glass');
  const autoOn=config.autoTint && config.accent==='follow';
  const tintStrip=el('div','tint-strip',...Array.from({length:4},()=>el('i')));
  tintStrip.setAttribute('aria-hidden','true');
  const nativeLabel=text('原生配色','Native colors');
  const dotLabel=text('Dot 背景适配','Dot background');
  const titleLabel=text('沉浸式标题栏','Immersive title bar');
  const surfaces=card(
    line(dotLabel,toggle(dotLabel,config.dotBackground,v=>patchConfig({dotBackground:v}),
      text('让 Dot 的背景和输入框跟随主题与壁纸。','Use the theme and wallpaper in Dot.'))),
    sidebarWallpaperControl(),
    line(titleLabel,toggle(titleLabel,config.immersiveTitle,v=>patchConfig({immersiveTitle:v}),
      text('把当前壁纸铺到窗口标题栏，保留拖动和窗口按钮。','Extend the wallpaper behind the window title and controls.'))),
    config.immersiveTitle && segments(text('标题栏样式','Title style'),[
      ['clear',text('通透','Clear')],['mist',text('磨砂','Frosted')],['veil',text('沉浸','Focus')]],
      config.titleStyle,v=>patchConfig({titleStyle:v}),'wide bar-styles'),
    !config.wallpaper.enabled && (config.immersiveTitle || config.immersiveSidebar)
      ? note(text('在「壁纸」里选用一张背景，就能看到沉浸效果。','Choose a wallpaper in Gallery to see the immersive effect.'))
      : config.immersiveTitle && note(config.titleStyle==='veil' ? text('壁纸延伸至顶端，标题栏按钮在悬停或聚焦时提亮。','Wallpaper fills the title bar. Hover or focus to brighten its controls.')
      : config.titleStyle==='mist' ? text('标题栏下的壁纸柔化，节能时仅保留半透明底色。','Softens the top row. Lightweight mode keeps only the tint.')
      : text('壁纸直接延伸至窗口顶端。','Extends wallpaper to the window edge.')));
  const bubble=text('气泡材质','Message style'), corner=text('圆角','Corners'), glow=text('环境光','Ambient light');
  return [
    studioGallery(ui,themes),
    ...isBorealis()?[]:[surfaces,
    card(heading(text('新聊天','New chat')),
      usageToggle('homeActivity',text('活动热力图','Activity heatmap'),text('在新聊天输入框上方显示每日 Token。仅在打开新聊天或点刷新时通过本机 Codex CLI 读取账户汇总，不读取对话。','Show daily tokens above the new chat composer. Uses the local Codex CLI for account totals when opening or refreshing. No chat history.'))),
    ],
    card(heading(text('对话用量','Conversation usage')),
      segments(text('统计布局','Stats layout'),[['auto',text('自动','Auto')],['compact',text('精简','Compact')],['off',text('关闭','Off')]],
        config.statsLayout,statsLayout=>patchConfig({statsLayout}),'wide'),
      note(text('自动模式按可用宽度精简，放不下或单行输入时隐藏。精简模式只显示一项，优先显示上下文。','Auto fits the available width. Stats hide when space runs out or the editor is single-line. Compact shows one metric, preferring context.')),
      usageToggle('contextVial',text('上下文试管','Context tube'),text('悬停在百分比、输出速度或上限上查看详情。仅显示客户端提供的上限和额度。','Hover the percentage, speed or limit to see details. Limits appear when reported by the app.')),
      usageToggle('contextCapsule',text('上下文胶囊','Context capsule'),text('显示这次对话已使用的上下文比例。','Show how much of the context window this chat has used.')),
      usageToggle('hideNativeRing',text('隐藏原生上下文圆环','Hide native context ring'),text('只隐藏 Codex 自带的圆环。关闭试管时，仍可从上下文胶囊查看原生提示。','Hide the Codex ring. With the tube off, the capsule keeps the native tooltip.')),
      usageToggle('cacheHitRate',text('缓存命中率','Cache hit rate'),text('显示输入 token 中命中缓存的比例，可选会话累计或本次请求。','Show the share of input tokens served from cache for the session or the latest request.')),
      config.cacheHitRate && segments(text('缓存统计范围','Cache scope'),[
        ['session',text('会话累计','Session')],['request',text('本次请求','Latest request')]],
        config.cacheScope,cacheScope=>patchConfig({cacheScope}),'wide'),
      config.cacheHitRate && note(text('悬停查看两项数据，点击「缓存」切换统计范围。',
        'Hover for both rates and token counts. Click Cache to switch scope.')),
      usageToggle('outputTps',text('输出速度 · TPS','Output speed · TPS'),text('显示两次用量更新之间平均每秒输出的 token 数，包含等待时间。','Show average output tokens per second between reports, including waits.')),
      config.outputTps && note(text('TPS 是两次用量更新之间每秒输出的 token 数，包含等待时间。新一轮先沿用上次读数，无法确认会话时显示 —。',
        'TPS counts output tokens per second between usage reports, including waits. The previous reading stays until a new one is available for the same chat.'))),
    ...isBorealis()?[]:[card(line(el('span','tint-label',autoLabel,tintStrip),
          toggle(autoLabel,autoOn,on=>patchConfig(on?{accent:'follow',autoTint:true}:{autoTint:false}),
            text('从壁纸提取强调色。手动选择强调色会关闭自动取色。','Pick an accent from the wallpaper. Choosing an accent manually overrides it.'))),
      autoOn && !config.wallpaper.enabled && note(text('打开壁纸后，强调色会随画面变化。','Enable a wallpaper to sample its colors.')),
      line(text('强调色','Accent'),tone),
      line(glassLabel,toggle(glassLabel,config.liquidGlass,on=>patchConfig({liquidGlass:on}),
        text('给输入框添加玻璃折射和跟随鼠标的高光。','Add refraction and a moving highlight to the input box.'))),
      config.liquidGlass && slider(text('折射强度','Refraction'),'glassStrength',100),
      line(bubble,segments(bubble,[['prism',text('棱镜','Prism')],['aura',text('柔雾','Mist')],['classic',text('经典','Classic')]],config.bubbleStyle,v=>patchConfig({bubbleStyle:v}))),
      line(corner,segments(corner,[['sharp',text('利落','Crisp')],['balanced',text('均衡','Balanced')],['soft',text('圆润','Soft')]],config.cornerStyle,v=>patchConfig({cornerStyle:v})))),
    card(line(glow,toggle(glow,config.ambientGlow,v=>patchConfig({ambientGlow:v}),
      text('显示输入框附近的柔和光晕。字符波纹可单独设置。','Show a soft glow near the input box. Character ripples have a separate setting.'))),slider(text('光效强度','Intensity'),'intensity',100),
      line(text('字符波纹','Character ripples'),segments(text('字符波纹','Character ripples'),[['off',text('关闭','Off')],['home',text('新对话','New chat')],['all',text('全部','All')]],config.ripple,v=>patchConfig({ripple:v}))),
      note(lowPower() ? text('能效模式或低电量精简已暂停字符波纹。','Energy saver or Mac Low Power Mode has paused character ripples.') : config.performanceMode ? text('要显示字符波纹，请先关闭「动效 → Prism 轻量模式」。','Turn off Lightweight Prism in Motion to show character ripples.') :
        !config.intensity ? text('光效强度为 0，调高后才能看到字符波纹。','Raise intensity above zero to see character ripples.') :
        !moving() ? text('当前只显示静态字符。启用「顺滑」或「灵动」并允许系统动画后，字符才会动。','For moving characters, select Smooth or Ultra and allow system animations.') :
        text('背景字符会跟随鼠标变化。选「全部」也会在已有对话中显示。','Show characters that react to the pointer. New chat shows them before the first message. All also shows them in existing chats.'))),
    nativeExportCard(ui),
    line(nativeLabel,toggle(nativeLabel,native,on=>patchConfig(on ? {themeMode:'auto',darkPalette:'host',lightPreset:'host'} : {darkPalette:'obsidian',lightPreset:'crystal'}),
      text('使用 Codex 自带的深浅配色，保留 Prism 的其他效果。','Use the built-in Codex palette and keep other Prism effects.')))],
  ];
}
function wallpaperView(ui) {
  const wp = config.wallpaper;
  const blurKey=wp.scene?'sceneBlur':'blur';
  const update = obj => patchConfig({wallpaper:obj});
  const active = wp.scene || wp.file;
  const names = [
    text('极光湾','Aurora'),text('晚霞','Afterglow'),text('月海','Moonrise'),
    text('雾岚','Haze'),text('暖沙','Dunes'),text('碧湖','Lagoon'),
    ...catalogs.looks.map(look=>text(...look.name)),
    text('云瀑','Cloudfall'),text('灯影','Lantern Lake'),text('观星台','Observatory'),
  ];
  const items = [
    {key:catalogs.spectrum.file,name:text('极光流光','Prism Spectrum'),media:catalogs.spectrum,featured:true},
    ...catalogs.scenes.map((key,i)=>({key,name:names[i],scene:true})),
    ...wp.library.map(m=>({key:m.file,name:m.name,media:m})),
  ];
  const filters = [['all',text('精选','Scenes')],['local',text('本地','Local')],['favorites',text('收藏','Saved')],['recent',text('最近','Recent')]];
  const tabs = segments(text('图库','Gallery'),filters,ui.filter,v=>{ui.filter=v;ui.refresh();},'wide');
  const list = ui.filter==='all' ? items.filter(x=>x.scene || x.featured) : ui.filter==='local' ? items.filter(x=>x.media && !x.featured)
    : wp[ui.filter].map(key=>items.find(x=>x.key===key)).filter(Boolean);
  const tiles = el('div','scene-grid');
  for (const {key,scene,name,media,featured} of list) {
    const selected = key === active && wp.enabled;
    const fav = wp.favorites.includes(key);
    const thumb = featured ? catalogs.videoPreview : scene ? sceneImage(key)
      : thumbs[key] || (!media.mime.startsWith('video/') && paper.getPreviewUrl(key));
    const tile = el('div',featured ? 'scene-tile featured-video' : 'scene-tile');
    const apply = () => {
      const recent = [key,...wp.recent.filter(x=>x!==key)].slice(0,12);
      if (featured && selected && !paper.getPreviewUrl(key)) {
        if (!ui.busy && sendHost({type:'requestSync'})) ui.loading();
        return;
      }
      if (media && !paper.getPreviewUrl(key)) ui.loading();
      patchConfig({enabled:true,...(config.accent==='follow'?{autoTint:true}:{}),wallpaper:{enabled:true,scene:scene?key:'',recent,
        ...(media && {...media,kind:media.mime.startsWith('video/')?'video':'image'})}});
    };
    const preview = thumb ? el('img','') : icon(media?.mime.startsWith('video/')?'play':'wallpaper',22);
    if (thumb) {preview.src=thumb; preview.alt='';}
    const pick = pressed(button('preview',name,apply,preview,
      el('span','scene-name',name),selected && el('span','checked',icon('check',13))),selected);
    if(scene)sceneTone(pick,key);
    if (featured) {
      pick.append(el('span','scene-video-label',icon('play',12),text('视频','Video'),' · 0:12'));
      pick.title=name+' · 1080p60';
      pick.setAttribute('aria-description',text('演示同款视频壁纸，12 秒循环','Video wallpaper from the demo, 12-second loop'));
    } else pick.title=name;
    const like = pressed(action('heart',(fav?text('取消收藏 ','Unsave '):text('收藏 ','Save '))+name,
      ()=> update({favorites:fav?wp.favorites.filter(f=>f!==key):[key,...wp.favorites]})),fav);
    tile.append(pick,like);
    if (media && !featured && ui.filter==='local') tile.append(action('close',text('移除 ','Remove ')+name,()=>
      ui.ask(text('从图库移除这张壁纸？','Remove from library?'),text('移除','Remove'),()=>sendHost({type:'wallpaperClear',file:key}))));
    tiles.append(tile);
  }
  const title = text('壁纸','Wallpaper');
  const power = toggle(title,wp.enabled,v=>update({enabled:v}),
    text('显示所选图片或视频。关闭后仍会保留选择。','Show the selected wallpaper. Turning it off keeps your selection.'));
  power.disabled = !active;
  const uploadLabel = text('导入图片或视频','Import image or video');
  const upload = button('upload',uploadLabel,ui.pick,icon('upload',16),uploadLabel);
  upload.disabled = ui.busy;
  const empty = ui.filter==='local' ? text('可导入 25 MB 内的图片或 50 MB 内的视频。','Images up to 25 MB or videos up to 50 MB.') :
    ui.filter==='favorites' ? text('点击缩略图上的心形即可收藏。','Select a heart to save a wallpaper.') : text('用过的壁纸会出现在这里。','Recently used wallpapers appear here.');
  const fit=text('填充方式','Fit'),pos=text('对齐','Align'),pause=text('失焦时暂停视频','Pause video on blur');
  return [
    el('section','themes',heading(text('壁纸画廊','Wallpapers'),power),
      !isBorealis() && sidebarWallpaperControl(),
      wp.enabled ? note(text('当前壁纸 · ','Current wallpaper · ')+(items.find(x=>x.key===active)?.name || wp.name)) :
        !isBorealis() && config.immersiveSidebar && note(text('选用壁纸后，左侧会话列表会显示同一张背景。','Choose a wallpaper to extend it behind the conversation list.')),
      tabs,list.length?tiles:note(empty),upload),
    card(line(text('背景光影','Background motion'),toggle(text('背景光影','Background motion'),config.classicFlow,
      value=>patchConfig({classicFlow:value}),text('让主题极光叠加在壁纸上。','Animate the theme aurora over the wallpaper.'))),
      config.classicFlow && (!config.ambientGlow || !config.intensity || !moving() || lightweight() || config.reduceCodexMotion) &&
      note(text('极光已暂停，请检查环境光、强度和动效设置。','Aurora paused. Check ambient light, intensity and motion settings.'))),
    card(heading(text('光学调节','Optics'),wp[blurKey]>0 && button('chip',text('清晰原图','Clear image'),()=>{
      const blur=wp[blurKey];
      update({[blurKey]:0});
      ui.toast(text('已关闭景深模糊','Blur off'),text('撤销','Undo'),()=>update({[blurKey]:blur}));
    },text('清晰原图','Clear image'))),
      ...[['dim',text('底色遮罩','Tint'),90],[blurKey,text('景深模糊','Blur'),24],['panelAlpha',text('面板浓度','Panels'),100],['bubbleAlpha',text('气泡浓度','Bubbles'),100],['convOverlay',text('对话蒙版','Chat mask'),85]].map(([key,label,max])=>slider(label,key,max,'wallpaper',key===blurKey?'px':'%'))),
    card(line(fit,segments(fit,[['cover',text('铺满','Cover')],['contain',text('完整','Contain')]],wp.fit,v=>update({fit:v}))),
      segments(pos,[['left','←'],['top','↑'],['center',text('居中','Center')],['bottom','↓'],['right','→']],wp.position,v=>update({position:v}),'wide'),
      line(pause,toggle(pause,wp.pauseOnBlur,v=>update({pauseOnBlur:v}),
        text('切换到其他窗口时暂停视频壁纸。只影响视频，不影响字符波纹。','Pause video wallpaper when switching windows. Character ripples are controlled separately.'))),
      config.blurSaver && !wp.pauseOnBlur && note(text('若想切换窗口后继续播放，还需关闭「动效」里的「切换窗口时暂停动效」。','To keep playing, also turn off Pause effects on blur in Motion.'))),
  ];
}
// Typing snow · modified 2027-01-02 · GPL-3.0-only
function typingSnowControl() {
  const title=text('打字落雪','Typing snow');
  const hint=typingSnowAllowed() ?
    text('输入文字时，雪花会飘落在输入框上沿。无需开启桌宠或冬装。','Snow falls along the composer edge as you type. No pets or winter outfits required.') :
    text('落雪暂停中。请选择顺滑或灵动，并检查能效、轻量模式和减少动态效果。','Snow paused. Choose Smooth or Ultra and check power saving, lightweight and reduced motion settings.');
  const row=line(title,toggle(title,config.mascot.snow,v=>patchConfig({mascot:{snow:v}}),hint));
  return el('div','',row,config.mascot.snow && note(hint));
}
function motionView(ui) {
  function option(key,label,hint) {
    const control=toggle(label,config[key],v=>patchConfig({[key]:v}),hint);
    control.dataset.setting=key;
    return el('div','cp-motion-option',el('div','',el('strong','',label),note(hint)),control);
  }
  const previews=el('div','tricks task-previews');
  for(const [kind,name] of [['editing',text('写代码','Coding')],['running',text('运行命令','Command')],['testing',text('测试','Tests')],['approval',text('待确认','Approval')]]) {
    const b=button('chip',name,()=>{
      if(!effects.preview(kind))ui.toast(text('打开对话后即可预览','Open a conversation to preview'));
    },icon('play',12),name);
    b.dataset.activity=kind;
    b.disabled=!config.enabled || !(config.taskIsland || (moving() && (config.taskFlow || (!isBorealis() && config.petWorkbench && config.mascot.enabled))));
    previews.append(b);
  }
  const light=text('Prism 轻量模式','Lightweight Prism'), reduce=text('简化 Codex 动效','Reduce Codex motion');
  const caretTitle=text('平滑光标','Smooth caret'),liga=text('代码连字','Code ligatures');
  function font(key,label,sample) {
    const preview = el('p','font-sample',sample);
    if (config[key]!=='default') preview.style.fontFamily=config[key];
    else if (key==='codeFont') preview.style.fontFamily='var(--font-mono)';
    const input = el('input','font-input');
    input.placeholder=text('输入本机字体名称','Local font name');
    input.value=config[key]==='default'?'':config[key];
    input.dataset.focus=key;
    input.setAttribute('aria-label',label);
    input.maxLength=80;
    input.onkeydown = e => { if (e.key==='Enter') input.blur(); };
    input.onchange = () => patchConfig({[key]:input.value.replace(/[\u0000-\u001f\u007f;"'<>\\]/g,'').trim()||'default'});
    const choices = key==='codeFont' ? ['Menlo','Monaco','SF Mono'] : ['PingFang SC','Helvetica Neue','Hiragino Sans'];
    return card(heading(label),preview,input,el('div','wrap',...['default',...choices].map(val=>pressed(
      button('chip',val==='default'?text('默认','Default'):val,()=>patchConfig({[key]:val})),config[key]===val))));
  }
  return [
    card(energyControl(),heading(text('动效强度','Motion')),
      segments('motion',[['off',text('关闭','Off')],['reduced',text('轻微','Minimal')],['smooth',text('顺滑','Smooth')],['ultra',text('灵动','Ultra')]],config.motionLevel,v=>patchConfig({motionLevel:v}),'wide'),
      note(text('顺滑和灵动可显示推理滑块星光与上下文试管气泡。省电或减少动态效果时保持静态。','Smooth and Ultra add slider stars and context bubbles. Power saving and reduced motion keep them still.')),
      line(caretTitle,toggle(caretTitle,config.smoothCaret,v=>patchConfig({smoothCaret:v}),
        text('打字时光标会平滑移动。需要选择顺滑或灵动。','Animate the caret as you type. Requires Smooth or Ultra.'))),
      !moving() && note(text('轻微、关闭或系统减少动态效果时，使用原生光标。','Minimal, Off and reduced motion use the native caret.')),
      typingSnowControl()),
    card(heading(text('任务反馈','Task feedback'),icon('motion',16)),
      option('taskFlow',text('任务流光','Task glow'),
        text('任务开始或完成时，输入框边缘会闪过一道光。','A light runs around the input box when a task starts or finishes.')),
      option('taskIsland',text('顶部任务进度','Task progress at the top'),
        text('当前会话开始工作时显示步骤和计时，结束后自动收起。','Show the step and timer while this chat is working. Hide them after it finishes.')),
      !isBorealis() && option('petWorkbench',text('桌宠工作台','Pet workbench'),
        text('写代码、测试或等待确认时，桌宠会换上对应的道具。','Pets use different props for coding, testing and approval requests.')),
      !isBorealis() && !config.mascot.enabled && note(text('在「伙伴」中打开桌宠即可看到工作台。','Enable a companion in Pets to see its desk.')),
      config.taskIsland && note(text('只收到运行信号时显示「处理中」。客户端报告编辑、测试或审批时，顶部会跟着变化。','Working appears until the client reports a step such as editing, testing or approval.')),
      previews,note(text('点上方按钮预览，不执行命令或发送消息。','Preview a step above. No commands or messages are sent.'))),
    card(heading(text('渲染性能','Rendering'),icon('system',16)),
      option('adaptiveFps',text('自适应帧率','Adaptive frame rate'),
        text('卡顿时降低光效帧率。滚动或快速划过左栏时，桌宠会短暂停住。','Slow down lighting effects under load. Pets briefly hold still during scrolls and fast sidebar sweeps.')),
      option('highRefresh',text('高刷新率适配','High refresh rate'),
        text('让边光和玻璃高光更紧跟鼠标。视频壁纸仍按自身帧率播放。','Make edge and glass highlights follow the pointer more closely. Video frame rate is unchanged.')),
      option('longChat',text('长对话优化','Long conversations'),
        text('对话达到 24 轮后，只给屏幕附近和最新一轮的消息绘制气泡特效。','From 24 turns on, draw bubble effects only near the screen and on the latest turn.')),
      option('deepSleep',text('最小化时深度休眠','Free effects when hidden'),
        text('窗口隐藏或最小化后，暂停视频并释放光效和桌宠占用的显存。返回时自动恢复。','Pause video and free graphics memory for lighting and pets while hidden or minimized. Restore them when visible.'))),
    ...(isBorealis()?[]:[card(heading(text('智能节能','Smart power saving'),icon('motion',16)),
      option('onDemand',text('空闲时暂停装饰','Pause idle effects'),
        text('约 5 秒后暂停交互光晕和闲置桌宠。背景光影与新聊天字符波纹可单独关闭。','Pause interactive glow and idle pets after 5 seconds. Background motion and new chat ripples have separate controls.')),
      option('smartVideo',text('阅读时降低视频帧率','Lower video FPS when idle'),
        text('静置时极光流光降至 30 帧，导入视频也会尝试降帧。播放速度不变。','When idle, Spectrum drops from 60 to 30 fps. Prism also tries to limit high-FPS imports. Playback speed stays the same.')),
      option('freezeOnScroll',text('滚动时暂停视频','Pause video while scrolling'),
        text('滚动正文或左栏时定格，停稳后续播。开启自适应帧率时，快速划过左栏也会定格。','Hold the video while scrolling a chat or the sidebar. With adaptive frame rate on, fast sidebar sweeps also pause it.')),
      option('blurSaver',text('切换窗口时暂停动效','Pause effects on blur'),
        text('要让后台视频继续播放，请同时关闭此项和「壁纸 → 失焦时暂停视频」。','Pause video and lighting when switching windows. To keep video playing, also turn off Pause video on blur in Gallery.')),
      option('inputPriority',text('打字时暂停视频','Pause video while typing'),
        text('打字或选词结束约 0.3 秒后续播。新对话的字符波纹保持动态。','Pause video and defer glass updates during typing and IME composition. Video resumes after about 0.3 s. New chat ripples keep moving.'))),
    ]),
    card(heading(text('性能','Performance')),
      ...(isBorealis()?[
        line(light,toggle(light,config.performanceMode,v=>patchConfig({performanceMode:v}))),
        line(reduce,toggle(reduce,config.reduceCodexMotion,v=>patchConfig({reduceCodexMotion:v}))),
        note(text('轻量模式或减少动态效果会暂停首页浮动，保留时钟。','Lightweight or reduced motion pauses the floating objects but keeps the clock.'))
      ]:[
      line(light,toggle(light,config.performanceMode,v=>patchConfig({performanceMode:v}),
        text('保留壁纸、光标和桌宠，关闭字符波纹、动态边光和玻璃折射。','Keep wallpaper, the caret and pets. Turn off character ripples, moving edges and refraction.'))),
      note(text('关闭字符波纹、动态边光和玻璃折射。保留壁纸、静态光晕、光标和桌宠。','Turn off character ripples, moving edges and refraction. Keep wallpaper, a static glow, the caret and pets.')),
      line(reduce,toggle(reduce,config.reduceCodexMotion,v=>patchConfig({reduceCodexMotion:v}),
        text('缩短 Codex 界面过渡，保留进度提示和 Prism 特效。','Shorten Codex transitions and keep progress indicators and Prism effects.'))),
      note(text('减少左栏、对话和菜单的过渡动画。保留进度提示和 Prism 字符波纹。','Reduce sidebar, chat and menu transitions. Keep progress indicators and Prism ripples.')),
      ])),
    font('uiFont',text('界面字体','Interface font'),text('光线穿过棱镜 Aa 0123','Light through glass Aa 0123')),
    font('codeFont',text('代码字体','Code font'),'const hue = x => x * 360'),
    line(liga,toggle(liga,config.codeLigatures,v=>patchConfig({codeLigatures:v}),
      text('支持连字的字体会把 !=、=> 等符号组合显示，复制的代码不变。','Supported fonts join symbols such as != and =>. Copied code stays the same.'))),
  ];
}

function bondPanel() {
  const snapshot = mascot.bond();
  const level = bondCore.resolveBondLevel(snapshot.pets[petLineup(config.mascot)[0]].xp);
  const names = text('轻触,抚摸,甜甜圈,咖啡,唤醒,叠叠乐,抛接,彩虹猫,标点,敬礼,小剧场,交接,复制代码,水波,完成任务,导入壁纸,碰面,迷你蟹',
    'Poke,Pet,Donut,Coffee,Wake,Stack,Toss,Rainbow,Typing,Salute,Theater,Switch,Copy code,Ripple,Complete,Import,Meet,Minis').split(',');
  const progress = el('div','bond-meter',el('i'));
  progress.firstChild.style.width = level.progress*100+'%';
  const entries = el('div','bond-grid', ...bondCore.CODEX_CATALOG.map((e,i)=>{
    const count = snapshot.codex[e.id]?.n || 0;
    const entry = el('span',count?'found':'',names[i]);
    entry.title = count ? names[i]+' × '+count : text('尚未发现','Undiscovered');
    return entry;
  }));
  return el('div','bond',heading(text('互动图鉴','Discoveries'),el('span','metric',Object.keys(snapshot.codex).length+' / '+names.length)),
    el('div','setting','Lv. '+level.lv,el('small','',level.xp+' XP')),progress,entries);
}
function mascotView(ui) {
  const pet = config.mascot, update = obj => patchConfig({mascot:obj});
  const title = text('像素伙伴','Pixel companions');
  const names={cat:text('紫猫','Cat'),clawd:'Clawd',dragon:text('小龙','Dragon'),whale:text('蓝鲸','Whale')};
  const members=petLineup(pet), all=Object.keys(names);
  const custom=text('自由编队','Custom team');
  const winter=text('全员冬装','Winter wardrobe');
  const roster=el('div','roster pet-gallery');
  const outfitRow=el('div','outfit-picks');
  const pick=(kind)=>{
    const lineup=members.includes(kind)?members.filter(k=>k!==kind):[...members,kind];
    if(!lineup.length)return ui.toast(text('至少保留一只伙伴','Keep at least one companion'));
    update({lineup});
  };
  for(const [kind,label] of Object.entries(names)){
    const canvas=el('canvas','portrait');
    canvas.width=104;canvas.height=80;
    canvas.setAttribute('aria-hidden','true');
    const wears=pet.winterPets.includes(kind);
    mascotRig.mascotArt.drawMainActor(canvas.getContext('2d'),kind,'idle',0,5,7,4,{winter:pet.winter && wears,reduced:true});
    const index=members.indexOf(kind);
    const active=pet.customTeam ? index>=0 : pet.species===kind;
    const choose=()=>pet.customTeam?pick(kind):patchConfig({enabled:true,mascot:{species:kind,enabled:true}});
    const badge=el('span','pet-index',pet.customTeam && index>=0 ? String(index+1) : icon('check',11));
    badge.setAttribute('aria-hidden','true');
    const tile=pressed(button('portrait-button',label,choose,active && badge,canvas,label),active);
    tile.dataset.species=kind;
    roster.append(tile);
    if(pet.winter){
      const dress=pressed(button('chip',label+text('冬装',' outfit'),()=>{
        const winterPets=wears?pet.winterPets.filter(k=>k!==kind):[...pet.winterPets,kind];
        update({winterPets,winter:!!winterPets.length});
      },wears && icon('check',12),label),wears);
      outfitRow.append(dress);
    }
  }
  function orderRow(){
    const row=el('div','team-slots');
    let dragged=-1;
    const move=(from,to)=>{
      if(from<0 || to<0 || from>=members.length || to>=members.length || from===to)return;
      const lineup=[...members];
      lineup.splice(to,0,...lineup.splice(from,1));
      update({lineup});
    };
    members.forEach((kind,i)=>{
      const btn=button('team-slot',text('设为领队 · ','Lead with ')+names[kind],()=>move(i,0),
        el('span','team-dot'),names[kind]);
      btn.dataset.species=kind;
      btn.title=i?text('移到首位','Move to front'):text('领队 · 负责任务反馈','Leader · Handles tasks');
      btn.draggable=members.length>1;
      btn.onkeydown=e=>{
        if(e.key==='ArrowLeft' || e.key==='ArrowRight'){
          e.preventDefault();
          move(i,i+(e.key==='ArrowLeft'?-1:1));
        }
      };
      btn.ondragstart=e=>{dragged=i;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('application/x-codex-prism-pet',kind);e.stopPropagation();};
      btn.ondragover=e=>{
        if(dragged<0)return;
        e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move';
        btn.classList.add('drop');
      };
      btn.ondragleave=()=>btn.classList.remove('drop');
      btn.ondragend=()=>{dragged=-1;row.querySelectorAll('.drop').forEach(n=>n.classList.remove('drop'));};
      btn.ondrop=e=>{
        if(dragged<0)return;
        e.preventDefault();e.stopPropagation();btn.classList.remove('drop');
        move(dragged,i);dragged=-1;
      };
      row.append(btn);
    });
    return row;
  }
  const modeTitle=text('出场阵容','Group'),sizeTitle=text('尺寸','Size'),tiny=text('迷你蟹','Mini crabs');
  const sleep=text('空闲时打盹','Nap when idle');
  const team=card(line(custom,toggle(custom,pet.customTeam,v=>update({customTeam:v,
      lineup:pet.lineup.length?pet.lineup:members}),
        text('自己挑选 1 到 4 只桌宠和出场顺序。关闭后使用预设阵容。','Choose and order one to four pets. Turn off to use a preset group.'))),
    pet.customTeam ? heading(text('出场顺序','Team order'),el('span','metric',members.length+' / 4')) :
      line(modeTitle,segments(modeTitle,[['solo',text('单只','Solo')],['pair',text('双宠','Pair')],['quad',text('全员','All')]],pet.group,v=>update({group:v}))),
    pet.customTeam && orderRow(),
    pet.customTeam && note(text('点头像增减成员，拖动名字排序。点名字设为领队。','Tap a portrait to add or remove. Drag names or use arrow keys to sort. Click a name to lead.')));
  const wardrobe=card(
    line(winter,toggle(winter,pet.winter,v=>update({winter:v,winterPets:pet.winterPets.length?pet.winterPets:all}),
      text('为选中的桌宠穿上冬装。打字落雪可单独开启。','Dress selected pets for winter. Typing snow is independent.'))),
    pet.winter && outfitRow,
    typingSnowControl());
  wardrobe.classList.toggle('winter-wardrobe',pet.winter);
  const taskLabel=text('任务联动','Task reactions');
  const taskButtons=el('div','tricks task-previews');
  for(const [phase,label] of [['working',text('敲键盘','Typing')],['done',text('庆祝','Cheer')],['error',text('抱头','Oops')]]) {
    const preview=button('chip',label,()=>{
      if (!mascot.previewTask(phase)) ui.toast(text('请先打开带输入框的对话','Open a conversation to preview'));
    },icon('play',12),label);
    preview.dataset.previewTask=phase;
    preview.disabled=!config.enabled || !pet.enabled || !moving() || !pet.taskReactions;
    taskButtons.append(preview);
  }
  const actions = el('div','tricks');
  for (const [k,l] of [['poke',text('摸摸','Pet')],['feedDonut',text('甜甜圈','Donut')],['feedCoffee',text('咖啡','Coffee')],
      ['stack',text('叠叠乐','Stack')],['toss',text('抛高高','Toss')],['theater',text('小剧场','Duet')],
      ['slash',text('做计划','Plan')],['switch',text('换班','Switch')],['doze',text('打个盹','Nap')]]) {
    const play=button('chip',l,()=>{
      if(!mascot.play(k)) ui.toast(text('请先打开带输入框的对话','Open a conversation to play'));
    },icon('play',12),l);
    play.disabled=!config.enabled || !pet.enabled || !moving() || (members.length<2 && ['stack','theater','switch'].includes(k));
    actions.append(play);
  }
  const habitats=text('昼夜自动,台灯,灯笼,蜡烛,篝火,水晶,星光瓶,仙人掌,沙漏,咖啡,书堆,黑胶',
    'Auto,Lamp,Lantern,Candle,Campfire,Crystal,Star jar,Cactus,Sandglass,Coffee,Books,Vinyl').split(',');
  return [
    el('section','themes',heading(title,toggle(title,pet.enabled,v=>update({enabled:v}),
      text('在输入框上方显示选中的像素桌宠。','Show your selected pixel companions above the input box.'))),roster),
    team,wardrobe,
    card(line(sizeTitle,segments(sizeTitle,[['sm',text('小巧','Small')],['md',text('标准','Regular')]],pet.size,v=>update({size:v}))),
      line(tiny,toggle(tiny,pet.minis,v=>update({minis:v}),
        text('在主力桌宠旁显示小螃蟹。','Add small crabs beside the main companions.'))),
      line(sleep,toggle(sleep,pet.sleepOnIdle,v=>update({sleepOnIdle:v}),
        text('长时间没有操作时，桌宠会摆出睡觉的姿势。','Let pets take a nap after a long period of inactivity.')))),
    card(heading(taskLabel,toggle(taskLabel,pet.taskReactions,v=>update({taskReactions:v}),
      text('让桌宠在发送、完成、出错和停止时做出动作。','Let pets react to sending, completion, errors and stops.'))),
      taskButtons,note(text('点击预览动作。手动停止时，伙伴会点头收工。','Preview a reaction. Stopping a reply gets a nod.'))),
    card(heading(text('互动','Play')),actions,
      note(!moving()?text('顺滑或灵动模式下可以互动。','Select Smooth or Ultra to play.'):text('拖动伙伴可以换位置，长按可以抚摸。','Drag a companion to move it. Hold to pet it.'))),
    card(heading(text('桌面摆件','Desk ornaments')),
      el('div','tricks',...catalogs.habitats.map((key,i)=>pressed(button('chip',habitats[i],()=>update({habitat:key})),pet.habitat===key)))),
    card(bondPanel()),
  ];
}
function supportCard(ui) {
  const repo = 'https://github.com/YZLSHAKE/codex-prism-mac';
  const star = el('a','chip project-star',icon('star',15),'GitHub Star');
  Object.assign(star, { href:repo, target:'_blank', rel:'noopener noreferrer', title:repo });
  star.dataset.focus='project-star';
  const copy = action('copy',text('复制仓库链接','Copy repository link'),async()=>{
    try {
      await navigator.clipboard.writeText(repo);
      ui.toast(text('已复制仓库链接','Repository link copied'));
    } catch {
      address.hidden=false;
    }
  });
  const address = el('code','source',repo);
  address.hidden=true;
  const actions = el('div','project-actions',star);
  const group = card(heading(text('支持 Mac 版开发','Support the Mac port'),copy),
    note(text('赞助将用于支持 YZLSHAKE 维护 Mac 版。所有功能免费，赞助自愿。',
      'Tips support YZLSHAKE’s work on the Mac port. All features are free.')),actions,address);
  const codes = catalogs.macSupport || {};
  const methods = [['wechat',text('微信赞赏','WeChat')],['alipay',text('支付宝','Alipay')]]
    .filter(([id])=>codes[id]);
  if (!methods.length) return group;

  const qr = el('img');
  qr.draggable=false;
  const hint = note('');
  hint.setAttribute('role','status');
  const panel = el('div','support-panel');
  panel.id='prism-support';
  panel.hidden=true;
  const picker = segments(text('赞助方式','Payment method'),methods,methods[0][0],selectMethod,'wide');
  function selectMethod(id) {
    methods.forEach(([key],i)=>pressed(picker.children[i],id===key));
    const wechat = id==='wechat';
    qr.alt=wechat ? text('微信赞赏码','WeChat reward code') : text('支付宝收款码','Alipay payment code');
    hint.textContent=wechat ? text('请用微信扫码，感谢支持！','Scan with WeChat. Thank you!') :
      text('请用支付宝扫码，感谢支持！','Scan with Alipay. Thank you!');
    qr.dataset.method=id;
    qr.src=codes[id];
  }
  panel.append(picker,el('div','support-paper',el('div','support-code',qr)),hint);
  const label=text('赞助','Sponsor');
  const sponsor=button('chip project-sponsor',label,()=>{
    panel.hidden=!panel.hidden;
    setAttr(sponsor,'aria-expanded',!panel.hidden);
    if (panel.hidden) qr.removeAttribute('src');
    else {
      selectMethod(methods[0][0]);
      group.scrollIntoView({block:'nearest',container:'nearest'});
    }
  },icon('heart',15),label);
  setAttr(sponsor,'aria-controls',panel.id);
  setAttr(sponsor,'aria-expanded',false);
  actions.append(sponsor);
  group.append(panel);
  return group;
}
function updateCard(ui) {
  const {phase,current,previous,available,bytes,published,base}=ui.update;
  const busy=['checking','fetching','applying'].includes(phase);
  const size=Math.ceil(bytes/1024)+' KB';
  const messages={
    idle:['手动检查 GitHub 正式版，确认后更新界面。','Manually check stable releases on GitHub. Confirm before updating.'],
    checking:['正在检查 GitHub 正式版…','Checking GitHub for releases…'],
    current:published && published!==current ?
      ['本机界面版本高于 GitHub 正式版 v'+published+'，已保留本机版本。','Your local UI is newer than the GitHub release v'+published+'. No changes made.'] :
      ['暂时没有更新的正式版。','No newer release is available.'],
    available:['发现 v'+available+' · '+size+'，安装前将验证发布签名。','v'+available+' available · '+size+'. The signature will be verified.'],
    fetching:['正在下载并验证签名…','Downloading and verifying the signature…'],
    applying:['正在切换并检查所有窗口…','Switching and checking all windows…'],
    installed:['已更新所有窗口，设置和图库已保留。','All windows updated. Settings and gallery preserved.'],
    rolledBack:['已恢复上一版界面。','Previous interface restored.'],
    unpublished:['暂未找到正式发布的版本。','No published release found.'],
    incompatible:['这个版本需要完整安装包。请查看项目发布说明。','This release needs a full install. See the project releases.'],
    network:['无法连接 GitHub 更新接口，请检查网络后重试。','Cannot reach the GitHub API. Check your connection and try again.'],
    timeout:['连接 GitHub 超时，原版本已保留。请稍后重新检查。','GitHub timed out. Your version is unchanged. Check again later.'],
    denied:['GitHub 拒绝访问，请检查网络或稍后重试。','GitHub denied access. Check your connection or try again later.'],
    rate:['GitHub 暂时限制了请求，请稍后重试。','GitHub request limit reached. Try again later.'],
    download:['GitHub 下载失败，当前版本已保留。请重新检查更新。','GitHub download failed. Your version is unchanged. Check again to retry.'],
    rejected:['更新包未通过校验，已拒绝安装。','Update verification failed. Nothing was installed.'],
    expired:['版本信息已过期，请重新检查。','The offer expired. Check again.'],
    interrupted:['更新中断，已保留原版本。请等所有对话窗口加载完毕再试。','Update interrupted. Wait for all chat windows to load and try again. Your version is unchanged.'],
    recovery:['已启用恢复保护，请检查本地安装。','Recovery mode. Check the local installation.'],
    offline:['守护进程未响应，请检查 Prism 是否运行。','No response from the Prism service.'],
  };
  const detail=note(text(...(messages[phase]||messages.idle)));
  if(base && base!==current)detail.append(' ',text('后台仍为 v'+base+'，热更新只替换界面。','Service v'+base+' is unchanged by UI updates.'));
  detail.setAttribute('role','status');
  const check=button('chip',text('检查更新','Check for updates'),ev=>ui.requestUpdate(ev,'check'),icon('reload',14),text('检查更新','Check for updates'));
  check.disabled=busy;
  const actions=el('div','wrap update-actions',check);
  function confirm(action,version,title,question){
    const b=button('chip'+(action==='install'?' primary':''),title,ev=>{
      if(ev.isTrusted) ui.ask(question,title,event=>ui.requestUpdate(event,action,version,current));
    });
    actions.append(b);
  }
  if(phase==='available')confirm('install',available,text('更新到 v','Install v')+available,
    text('从 GitHub 下载并在所有窗口运行 v'+available+' 的界面代码？保留当前设置，可回退一次。','Download v'+available+' from GitHub and run its UI code in all windows? Settings stay in place. One rollback is available.'));
  if(previous && !busy)confirm('rollback',previous,text('回退到 v','Restore v')+previous,
    text('离线恢复到 v'+previous+'？当前更新将被移除。','Restore v'+previous+' offline? The current update will be removed.'));
  const badge=el('span','update-version',el('i'),'v'+current);
  const group=card(heading(text('上游界面热更新','Upstream UI updates'),badge),detail,actions);
  group.classList.add('update-card');
  group.dataset.phase=phase;
  return group;
}
function shortcutCard(ui) {
  const state=ui.update.iconRepair;
  const title=text('开始菜单图标','Start menu icon');
  const group=card();
  group.classList.add('shortcut-card');
  if (!state) {
    // The signed UI also runs on 0.2.x and early 0.3.x. No host command there.
    const url='https://github.com/XiGuaOhh/codex-prism/releases/download/v0.3.3/Repair-Prism-Icon.cmd';
    const address=el('code','source',url);
    address.hidden=true;
    const copy=action('copy',text('复制下载链接','Copy download link'),async event=>{
      if (!event.isTrusted) return;
      try {
        await navigator.clipboard.writeText(url);
        ui.toast(text('已复制修复工具链接','Tool link copied'));
      } catch { address.hidden=false; }
    });
    const link=el('a','chip project-star',icon('undo',15),text('下载修复工具','Download repair tool'));
    Object.assign(link,{href:url,target:'_blank',rel:'noopener noreferrer'});
    group.append(heading(title,copy),note(text(
      '图标变成白纸？旧版后台需下载并双击 Repair-Prism-Icon.cmd，运行一次即可，无需重装。',
      'Blank icon? With this older service, download and double-click Repair-Prism-Icon.cmd once. No reinstall needed.')),
      el('div','project-actions',link),address);
    return group;
  }
  const messages={
    ready:['图标变成白纸时，将 Codex 图标单独保存在本机。保留快捷方式名称和自定义图标。',
      'Fix a blank icon with a local copy of the Codex icon. Keeps the shortcut name and custom icons.'],
    busy:['正在检查 Codex (Prism) 快捷方式…','Checking the Codex (Prism) shortcut…'],
    repaired:['图标已修复。重新打开开始菜单即可查看。','Icon repaired. Reopen Start to see the change.'],
    current:['已使用独立图标，无需再次修复。','The shortcut already uses a local icon.'],
    custom:['已保留你的自定义图标。','Your custom icon was preserved.'],
    missing:['未找到 Codex (Prism) 快捷方式或启动文件。','Codex (Prism) shortcut or launcher not found.'],
    foreign:['无法确认快捷方式属于 Prism，已跳过。','Could not verify the Prism shortcut. Skipped.'],
    unavailable:['未找到可用的图标，请检查商店版 Codex 是否已安装。','No usable icon found. Check your Store installation.'],
    failed:['修复失败，请检查文件权限或稍后重试。','Repair failed. Check file permissions or try again later.'],
  };
  const busy=state==='busy';
  const label=busy?text('修复中…','Repairing…'):text('修复图标','Repair icon');
  const fix=button('chip',label,ui.repairIcon,icon(busy?'reload':'undo',14),label);
  fix.disabled=busy;
  const detail=note(text(...(messages[state]||messages.failed)));
  detail.setAttribute('role','status');
  group.dataset.state=state;
  group.append(heading(title,fix),detail);
  return group;
}
// Studio 708 · one local snapshot, structure only. Never inspect content,
// labels, selected model, account identifiers, URLs or application state.
function compatibilityCard() {
  const results=el('div','compat-results');
  results.setAttribute('role','status');
  results.hidden=true;
  const check=button('chip',text('检查当前窗口','Check this window'),()=>{
    const found=text('已识别','Detected'),absent=text('未显示','Not shown');
    const off=text('已关闭','Off'),unknown=text('未知','Unknown');
    function visible(selector,enabled=true) {
      if(!enabled)return off;
      try {
        const nodes=doc.querySelectorAll(selector);
        // Bound visibility checks for cached pages. Missing or collapsed
        // controls are normal, especially on new chats and narrow screens.
        for(let i=0;i<Math.min(8,nodes.length);i++){
          const n=nodes[i];
          if(n.closest('[hidden],[data-app-shell-active-page="false"]'))continue;
          if(n.checkVisibility({visibilityProperty:true,opacityProperty:true}) &&
             n.offsetWidth && n.offsetHeight)return found;
        }
        return nodes.length>8?unknown:absent;
      }catch{return unknown;}
    }
    const composer='#root '+composerSel;
    const stats=config.enabled && config.statsLayout!=='off' &&
      (config.contextCapsule || config.cacheHitRate || config.outputTps);
    const styles=!config.enabled ? off : styleEl?.isConnected && styleEl.sheet && !styleEl.sheet.disabled ? found : unknown;
    const rows=[
      [text('Prism 样式','Prism styles'),styles],
      [text('主页面','Main view'),visible('#root :is([data-app-shell-main-surface],[data-app-shell-main-pane])')],
      [text('标题栏','Title bar'),visible('#root '+titlebarSel)],
      [text('侧栏','Sidebar'),visible('#root [data-app-shell-left-panel-appearance],#root [data-app-shell-workspace-row] > aside:has([data-sidebar-navigation-root])')],
      [text('输入框','Composer'),visible(composer)],
      [text('输入工具栏','Toolbar'),visible(composer+' [data-composer-body]')],
      [text('新聊天布局','New chat layout'),visible('#root [data-cp-home-placement] '+composerSel,config.enabled)],
      [text('互动首页','Borealis home'),visible('#root .cp-borealis-stage',config.enabled && isBorealis() && config.borealisStage)],
      [text('实时 3D','Live 3D'),visible('#root .cp-borealis-stage .cp-clay-frame',config.enabled && isBorealis() && config.borealisStage && config.borealisLive)],
      [text('统计条','Usage strip'),visible(composer+' .cp-usage',stats)],
      [text('模型入口','Model picker'),visible(composer+' :is([data-selected-reasoning-effort],[data-composer-navigation-target="reasoning"])')],
      [text('阅读区域','Conversation'),visible('#root :is([data-app-action-timeline-scroll],.thread-scroll-container)')],
      [text('壁纸','Wallpaper'),visible('#codex-prism-wallpaper-layer .cp-wp-media',config.enabled && !isBorealis() && config.wallpaper.enabled)],
      [text('伙伴','Pets'),visible('#codex-prism-mascot-host .cp-rig-mascot-actor',config.enabled && !isBorealis() && config.mascot.enabled)]
    ];
    results.replaceChildren(...rows.map(([label,state])=>line(label,el('span',state===found?'metric':'hint',state))));
    // Keep the diagnostic useful if a future app build changes the home
    // structure again. Only report a fixed vocabulary of native elements.
    const input=Array.from(doc.querySelectorAll(composer)).find(n=>!inactiveSurface(n) && n.offsetWidth && n.offsetHeight);
    if(input && !input.closest('[data-cp-home-placement]')){
      const page=input.closest('[data-app-shell-active-page="true"]') || input.closest(chatHomePage);
      const form=input.closest('form');
      const facts=[
        studioDotComposer(input) && 'Dot',
        input.closest(chatHomeExclude) && text('弹层','Overlay'),
        form && text('表单','Form'),
        form?.matches('[data-composer-placement="home"]') && text('首页定位','Home placement'),
        form?.matches('[data-composer-placement="thread"]') && text('会话定位','Thread placement'),
        input.closest('[data-home-feed-composer]') && text('首页输入区','Home feed'),
        input.closest('[data-merged-composer-mode="work"]') && text('合并工作模式','Merged work mode'),
        input.closest('[data-merged-composer-mode="chat"]') && text('合并聊天模式','Merged chat mode'),
        input.closest('[inert]') && text('临时停用','Inert'),
        form && hasHomeProjects(form) && text('项目控件','Project controls'),
        input.closest('[data-thread-scroll-footer]') && text('底栏','Footer'),
        input.closest(chatHomeShell) && text('首页容器','Home container'),
        (input.matches(chatHomeCompact) || input.querySelector(chatHomeCompact)) && text('单行','Single line'),
        page?.querySelector(chatHomeHeading) && text('标题','Heading'),
        page?.querySelector(chatHomeTurn) && text('消息容器','Turn container')
      ].filter(Boolean);
      if(facts.length)results.prepend(note(text('当前结构　','Layout  ')+facts.join(' · ')));
    }
    results.hidden=false;
  });
  check.setAttribute('data-cp-check-window','');
  return card(heading(text('界面兼容性','Interface compatibility')),
    note(text('仅在本机识别当前可见的界面元素。折叠或空白页可能显示「未显示」。结果不代表功能已验证。',
      'Local snapshot of visible controls only. Collapsed panels or empty pages may show “Not shown”. This does not test functionality.')),
    el('div','wrap update-actions',check),results);
}
function systemView(ui) {
  const title=text('启用 Codex Prism','Enable Codex Prism');
  const lang=text('界面语言','Language');
  return [
    card(line(title,prismSwitch(title)),
      line(lang,segments(lang,[['auto',text('自动','Auto')],['zh-CN','中文'],['en','EN']],config.language,v=>patchConfig({language:v}))),
      line(text('面板宽度','Dock width'),button('chip',config.dockWidth+' px',()=>patchConfig({dockWidth:424}),config.dockWidth+' px',icon('reload',13)))),
    compatibilityCard(),
    card(heading(text('Studio 整包升级','Studio upgrades'),'732'),
      note(text('下载新版管理器，保存工作并按 ⌘Q 退出客户端，再安装并从 Prism 启动。设置和壁纸会保留。','Download the new manager, save your work and quit with ⌘Q. Install and reopen Prism. Settings and wallpapers are preserved.')),
      Object.assign(el('a','source',text('Studio 发布页','Studio releases')),{href:'https://github.com/Tamiflu233/codex-prism-macos/releases/latest',target:'_blank',rel:'noopener noreferrer'}),
      note(text('下方仅检查原 Mac 项目，无法升级 Studio 或修复启动器。','The upstream check below cannot upgrade Studio or replace the launcher.'))),
    updateCard(ui),
    card(heading('Prism · macOS', 'Studio 732 · '+UI_VERSION),note(text('退出应用后从原图标启动，即可使用原版。','Quit and reopen from the original app icon to run without Prism.'))),
    supportCard(ui),
    card(heading(text('显示页签','Visible tabs')),...tabInfo().slice(0,-1).map(([id,label])=>line(label,toggle(label,!config.hiddenTabs.includes(id),v=>ui.hide(id,!v),text('在面板右侧显示这个页签。隐藏后可在这里恢复。','Show this tab on the right. You can restore hidden tabs here.')))),
      note(text('右键点击右侧页签也可以隐藏。','Right-click a tab to hide it.'))),
    card(heading(text('快捷键','Keyboard'),icon('keyboard')),
      line(text('开关面板','Toggle dock'),el('kbd','','⌥ ⇧ P')),
      line(text('切换页签','Switch tab'),el('kbd','','1 – 6')),line(text('收起面板','Close'),el('kbd','','Esc'))),
    card(heading('Codex Prism',el('span','metric','GPL-3.0')),
      Object.assign(el('a','source',text('上游项目 · XiGuaOhh / Codex Prism','Upstream · XiGuaOhh / Codex Prism')),
        {href:'https://github.com/XiGuaOhh/codex-prism',target:'_blank',rel:'noopener noreferrer'}),
      note(text('非官方移植，原作来自 RMvdesi / Obsidian Prism。','Unofficial port of Obsidian Prism by RMvdesi.')),
      Object.assign(el('a','source','github.com/RMvdesi/obsidian-prism'),{href:'https://github.com/RMvdesi/obsidian-prism',target:'_blank',rel:'noopener noreferrer'}),
      Object.assign(el('a','source','Borealis · TsunamiFisher / Codex Borealis'),{href:'https://github.com/TsunamiFisher/codex-borealis',target:'_blank',rel:'noopener noreferrer'}),
      note(text('基于 YZLSHAKE 的 Mac 移植。Studio 732 为独立本地构建。','Based on the Mac port by YZLSHAKE. Studio 732 is an independent local build.')),
      note('0DNANCY · AG Pulse · LLYSH-HANNARI · yiheng8023 · chimney'),
      el('code','source',VERSION)),
    button('upload',text('重置界面设置','Reset appearance'),()=>ui.ask(text('恢复初始设置？保留壁纸图库、收藏和搭配。','Restore defaults and keep the gallery and saved looks?'),text('重置','Reset'),preferences.reset)),
  ];
}
