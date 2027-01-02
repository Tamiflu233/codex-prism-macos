/* Studio 731 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 729 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 728 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 727 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 726 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 725 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 724 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 723 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 722 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 721 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 720 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 719 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 718 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 717 · modified 2027-01-01 · GPL-3.0-only */
/* Independent Mac adaptation · 2026-12-21 · GPL-3.0-only
 * Local paired gallery inspired by RMvdesi / Obsidian Prism. No DLC, remote
 * images or account requests. Restore points hold display properties only. */
const lookByPalette=new Map([...catalogs.looks,...catalogs.borealis].flatMap(x=>[[x.id+'-dark',x],[x.id+'-light',x]]));
function studioLook(settings=config){
  return lookByPalette.get(currentPalette(settings));
}
function studioSnapshot(){
  return Object.fromEntries(catalogs.presetKeys.map(key=>[key,config[key]]));
}
function studioApply(ui,patch){
  const before=Object.fromEntries(Object.keys(patch).map(key=>[key,config[key]]));
  // Undo only the scene choice. Leave the user's media library and optics intact.
  if(patch.wallpaper)before.wallpaper=Object.fromEntries(Object.keys(patch.wallpaper).map(k=>[k,config.wallpaper[k]]));
  patchConfig(patch);
  ui.toast(text('已应用','Applied'),text('撤销','Undo'),()=>patchConfig(before));
}
function studioGallery(ui,classic) {
  const current=studioLook();
  const gallery=el('div','studio-looks');
  const style=text('明暗模式','Appearance mode');
  const options={
    auto:text('跟随应用','Follow app'),system:text('跟随系统','Follow system'),
    light:text('浅色','Light'),dark:text('深色','Dark')
  };
  const follows=value=>value==='auto' || value==='system';
  const ceramic=isBorealis();
  const selectedMode=appearanceMode(config);
  const choices=segments(style,Object.entries(options),selectedMode,themeMode=>{
    // Recheck both sources at click time. An inactive source can have changed
    // since this view was rendered. Avoid saving an already-selected option.
    if(follows(themeMode) && mode()===displayMode({themeMode}) &&
        displayMode({themeMode:'auto'})===displayMode({themeMode:'system'})){
      ui.toast(text('应用和系统明暗相同，切换跟随方式不会变色。',
        'The app and system match, so switching between them keeps the same colors.'));
    }
    if(themeMode!==selectedMode)patchConfig(ceramic?{borealisMode:themeMode}:{themeMode});
  },'wide studio-choice');
  const hints=[text('跟随 ChatGPT 或 Codex 的外观','Use the appearance of ChatGPT or Codex'),
    text('跟随 macOS 的外观','Use the appearance of macOS')];
  hints.forEach((hint,i)=>{
    const button=choices.children[i];
    button.title=hint;
    button.setAttribute('aria-description',hint);
  });
  const headingText=text('主题画廊','Theme gallery');
  const source=follows(selectedMode)?options[selectedMode]:text('固定','Fixed');
  const label=el('span','studio-variant',icon(mode()==='dark'?'moon':'sun',13),source+' · '+options[mode()]);
  const family=segments(text('主题模式','Theme family'),[
    ['prism',text('棱镜','Prism')],['borealis','Borealis']
  ],config.themeFamily,themeFamily=>{
    if(themeFamily!==config.themeFamily)patchConfig({themeFamily});
  },'wide studio-family');
  const section=el('section','themes',energyControl(),
    heading(text('主题模式','Theme family'),button('chip',text('检查当前窗口','Check this window'),ui.checkWindow)),family,
    heading(ceramic?'Borealis':headingText,label),choices);
  if(ceramic){
    const pack=el('div','studio-borealis');
    for(const look of catalogs.borealis){
      const title=text(...look.name), key=look.id.slice(9);
      const img=el('img');
      img.alt='';img.src=catalogs.ceramicArt[key].orb;
      const b=button('studio-ceramic','Borealis · '+title,()=>studioApply(ui,{borealisPalette:key}),
        img,el('span','',title),current===look && icon('check',12));
      const [base,,card,ink,tone,second]=look[mode()];
      b.dataset.ceramic=look.id;
      b.style.cssText='--clay:'+base+';--glaze:'+card+';--ink:'+ink+';--pigment:'+tone+';--wash:'+second;
      pack.append(pressed(b,current===look));
    }
    const title=text('Borealis 首页','Borealis home');
    const cli=text('首页内置 CLI','Built-in CLI');
    const dotLabel=text('Dot 背景适配','Dot background');
    const activity=text('首页额度与用量','Home quota and usage');
    const thread=text('会话标题与时钟','Conversation heading and clock');
    const live=text('实时 3D','Live 3D'),fps=text('帧率上限','Frame limit');
    const sound=text('陶瓷交互音效','Ceramic sounds'),lite=text('纯色流体球','Lightweight fluid orb');
    section.append(pack,line(title,toggle(title,config.borealisStage,v=>patchConfig({borealisStage:v}))),
      line(thread,toggle(thread,config.borealisThread,v=>patchConfig({borealisThread:v}))),
      line(dotLabel,toggle(dotLabel,config.dotBackground,v=>patchConfig({dotBackground:v}),
        text('让 Dot 的消息气泡、背景和输入框跟随主题。','Match Dot bubbles, background and input to your theme.'))),
      config.borealisStage && line(live,toggle(live,config.borealisLive,v=>patchConfig({borealisLive:v}))),
      config.borealisStage && config.borealisLive && line(activity,toggle(activity,config.homeActivity,v=>patchConfig({homeActivity:v}))),
      config.borealisStage && config.borealisLive && config.homeActivity && line(cli,segments(cli,[
        ['off',text('关闭','Off')],['overview',text('仅总览','Overview')],['all',text('总览与额度','Both')]],
        config.borealisCli,v=>patchConfig({borealisCli:v}))),
      config.borealisStage && config.borealisLive && line(fps,segments(fps,[['30','30 FPS'],['60','60 FPS']],
        String(config.borealisFps),v=>patchConfig({borealisFps:Number(v)}))),
      config.borealisStage && config.borealisLive && line(lite,toggle(lite,config.borealisLiteOrb,v=>patchConfig({borealisLiteOrb:v}))),
      config.borealisStage && config.borealisLive && line(sound,toggle(sound,config.borealisSound,v=>patchConfig({borealisSound:v}))),
      note(text('实时模式可拖动球和陶瓷摆件，双击标题翻牌，底栏切换配色和球体皮肤。轻量模式或减少动态效果时使用静态素材。',
        'Drag the orb and sculptures, double-click the title and switch palettes and orb skins below. Lightweight or reduced motion uses still artwork.')),
      config.borealisStage && config.borealisLive && config.homeActivity && note(config.borealisCli==='off' ?
        text('只显示本窗口收到的额度。首页不启动 CLI，可从面板打开官方用量页。',
          'Only quota updates received in this window are shown. No CLI is started from Home.') :
        config.borealisCli==='overview' ?
        text('额度只用本窗口收到的更新。点开用量总览时，才通过内置 CLI 读取历史用量。',
          'Quota comes from this window. Only opening the overview requests history through the built-in CLI.') :
        text('优先显示客户端额度。展开时缺少近期数据或点刷新才调用内置 CLI，不在后台轮询。CLI 账号可能不同。',
          'The bundled CLI checks missing or stale quota on open, or on refresh. No polling. Accounts may differ.')),
      note(text('单击时钟换形，双击切换表盘。切回棱镜即可恢复原配色、壁纸、桌宠和热力图。',
        'Click the clock to reshape it or double-click to switch dials. Return to Prism to restore your colors, wallpaper, pets and calendar.')));
    return section;
  }
  // Pair art only on explicit selection, never on startup or a light/dark change.
  const pairedWallpaper=scene=>({enabled:true,scene,
    recent:[scene,...config.wallpaper.recent.filter(key=>key!==scene)].slice(0,12)});
  for(const look of catalogs.looks) {
    const selected=look===current;
    const title=text(...look.name);
    const image=el('img');
    image.alt='';image.src=sceneImage(look.id);
    const dots=el('span','studio-dots');
    for (const i of [2,4,5]){
      const dot=el('i');
      dot.style.backgroundColor=look[mode()][i];
      dots.append(dot);
    }
    const cover=el('div','studio-cover',image,selected && el('span','checked',icon('check',13)));
    sceneTone(cover,look.id);
    const b=button('studio-look',title,()=>{
      studioApply(ui,{darkPalette:look.id+'-dark',lightPreset:look.id+'-light',accent:'follow',autoTint:false,
        wallpaper:pairedWallpaper(look.id)});
    },cover,el('span','studio-tag',title,dots));
    b.dataset.look=look.id;
    b.title=text('应用深浅配色、主题强调色和配套壁纸','Apply both palettes, the theme accent and matching wallpaper.');
    gallery.append(pressed(b,selected));
  }
  section.append(gallery);
  if(!current)section.append(note(text('选择主题会应用配套壁纸，之后可单独关闭或更换。','Selecting a theme applies its wallpaper. You can change it or turn it off separately.')));
  if(current) {
    const name=text(...current.name);
    const active=config.wallpaper.enabled && config.wallpaper.scene===current.id;
    const use=text('配套壁纸','Matching wallpaper');
    const toggleScene=toggle(use,active,on=>{
      const w=config.wallpaper;
      const prior={enabled:w.enabled,scene:w.scene,recent:w.recent};
      patchConfig({wallpaper:on?pairedWallpaper(current.id):{enabled:false}});
      ui.toast(on?text('已应用配套壁纸','Matching wallpaper applied'):text('壁纸已关闭','Wallpaper off'),
        text('撤销','Undo'),()=>patchConfig({wallpaper:prior}));
    },text('单独应用同名壁纸，不会删除图库中的文件。','Apply the matching artwork separately. Your library is unchanged.'));
    section.append(line(name+' · '+use,toggleScene));
  }
  const fold=el('details','studio-classic',el('summary','',text('经典配色','Classic palettes')),classic);
  fold.open=!current;
  const flow=text('背景光影','Background motion');
  const hint=!config.ambientGlow || !config.intensity ? text('请开启环境光并调高光效强度。','Enable ambient light and raise its intensity.') :
    !moving() || lightweight() || config.reduceCodexMotion ? text('当前动效或节能设置会暂停流光。','Motion or power settings currently pause the lights.') :
    config.wallpaper.enabled ? text('极光与壁纸可同时显示。关闭光影可单独欣赏壁纸。','Aurora stays on over wallpaper. Turn motion off for the original scene.') :
    text('主题点阵与内置壁纸光影在输入、滚动时暂停。','Theme dots and scene lights pause while typing or scrolling.');
  section.append(line(flow,toggle(flow,config.classicFlow,v=>patchConfig({classicFlow:v}),hint)));
  if(config.classicFlow)section.append(note(hint));
  section.append(fold);
  return section;
}
function studioView(ui) {
  const opt=(k,zh,en,hint,help)=>{
    const label=text(zh,en);
    const control=toggle(label,!!config[k],v=>patchConfig({[k]:v}),text(hint,help));
    control.dataset.setting=k;
    return line(label,control);
  };
  const kits=[
    ['book',text('深度阅读','Reading'),{readingSize:16,readingLeading:'relaxed',turnNavigator:true,
      codeFolding:true,wrapCode:true,softDiff:true,inkFlow:false,ambientAurora:false,statsLayout:'compact'}],
    ['spark',text('流光','Radiance'),{motionLevel:'smooth',performanceMode:false,ambientGlow:true,
      liquidGlass:true,intensity:72,inkFlow:true,ambientAurora:true,statsLayout:'auto',contextVial:true,reduceCodexMotion:false}],
    ['leaf',text('能效模式','Energy saver'),{energySaver:!config.energySaver}]
  ];
  const quick=el('div','studio-kits');
  for(const [key,title,patch] of kits){
    const b=button('studio-kit',title,()=>studioApply(ui,patch),icon(key,18),title);
    if(key==='leaf'){
      pressed(b,config.energySaver);
      b.dataset.focus='energySaver';
    }
    b.dataset.kit=key;
    quick.append(b);
  }
  const memory=card(heading(text('我的搭配','Saved looks')));
  const snap=studioSnapshot();
  const saved=config.presets || [null,null,null];
  saved.forEach((slot,index)=>{
    const id=String(index+1).padStart(2,'0');
    const name=slot && studioLook(slot);
    const title=slot?(name?text(...name.name):text('经典','Classic')):text('空位','Empty');
    const saveLabel=slot?text('覆盖','Replace'):text('保存','Save');
    const save=()=>{
      const presets=saved.slice();
      presets[index]=studioSnapshot();
      patchConfig({presets});
      ui.toast(text('已保存至 ','Saved to ')+id);
    };
    const row=line(el('span','studio-slot',el('b','',id),title),el('span','wrap',
      slot && button('chip',text('载入 ','Load ')+id,()=>studioApply(ui,slot),text('载入','Load')),
      button('chip',saveLabel+' '+id,()=>slot?ui.ask(text('覆盖搭配 ','Replace slot ')+id+'?',saveLabel,save):save(),saveLabel)));
    if(slot && catalogs.presetKeys.every(k=>slot[k]===snap[k]))row.firstChild.append(icon('check',14));
    if(slot){
      const clear=action('close',text('清空搭配 ','Clear slot ')+id,()=>{
        const presets=saved.slice();presets[index]=null;
        studioApply(ui,{presets});
      });
      row.lastChild.append(clear);
    }
    memory.append(row);
  });
  memory.append(note(text('保存配色、动效和阅读设置。壁纸、伙伴、字体和对话内容不会写入搭配。','Stores colors, effects and reading preferences. Excludes wallpaper, pets, fonts and conversation content.')));
  const leading=text('行距','Line spacing');
  const size=text('正文字号','Text size');
  const reset=text('默认','Default');
  const sizes=el('div','studio-sizes',
    button('chip',reset,()=>patchConfig({readingSize:0})),
    button('chip',text('减小字号','Smaller text'),()=>patchConfig({readingSize:Math.max(14,(config.readingSize||16)-1)}),'−'),
    el('output','metric',config.readingSize?config.readingSize+'px':text('原生','Auto')),
    button('chip',text('增大字号','Larger text'),()=>patchConfig({readingSize:Math.min(20,(config.readingSize||16)+1)}),'+'));
  sizes.children[1].disabled=config.readingSize===14;sizes.lastChild.disabled=config.readingSize===20;
  const sample=el('div','studio-type',text('山月照松林，清泉映星河。','Moonlight through the pine trees.'));
  sample.style.fontSize=(config.readingSize||15)+'px';
  sample.style.lineHeight=({compact:1.45,relaxed:1.9})[config.readingLeading]||1.65;
  return [
    el('section','themes',heading(text('快速调整','Quick settings'),el('span','metric','MAC · 731')),quick,
      note(text('每个按钮只调整相关设置，应用后可撤销。','Adjust only related settings, with undo.'))),
    card(heading(text('对话与代码','Conversation & code')),
      opt('turnNavigator','对话目录','Turn outline','从对话右侧搜索已加载的提问，回车跳转。','Search loaded prompts at the right edge. Press Return to jump.'),
      opt('codeFolding','长代码折叠','Fold long code','完整输出 48 行及以上的代码后显示折叠按钮。','Show a fold control on completed blocks of 48 lines or more.'),
      opt('wrapCode','代码自动换行','Wrap code','让长代码行在对话中折行，复制内容保持不变。','Wrap long lines in chat without changing copied code.'),
      opt('softDiff','柔和差异高亮','Soft diffs','降低原生代码变更区域的红绿色块亮度。','Use softer addition and deletion colors in supported diffs.'),
      sample,line(size,sizes),
      segments(leading,[['native',text('原生行距','Native')],['compact',text('紧凑','Compact')],['relaxed',text('舒展','Relaxed')]],
        config.readingLeading,readingLeading=>patchConfig({readingLeading}),'wide')),
    ...(isBorealis()?[]:[card(heading(text('光影','Light & motion')),
      opt('inkFlow','流式文字渐显','Streaming ink','新回复逐段渐显，跳过链接和代码。','Fade in new response text, excluding links and code.'),
      opt('ambientAurora','任务边缘光','Task edge light','根据任务状态改变对话边缘的柔光，强度跟随外观页。','Tint the edges by task state. Use the intensity slider in Look.'),
      note(!moving() || lightweight() || config.reduceCodexMotion?
        text('当前动效限制下，文字直接显示，边缘光静止。','Motion is limited. Text appears immediately and lighting stays still.'):
        text('输入、滚动或窗口失焦时，动效会暂停。','Motion pauses while typing, scrolling or away.'))),
    ]),
    card(heading(text('Mac 能耗','Mac power')),
      opt('macSaver','低电量启动时精简','Eco on low power','启动器检测到 macOS 低电量模式时，本次运行减少动效、暂停视频壁纸并停用玻璃折射。','Reduce motion, pause video and disable refraction for launches in macOS Low Power Mode.'),
      note(systemSaver() ? text('本次启动已精简。手动能效模式与此开关分别生效。','Low-power session. The manual energy saver works independently.') :
        text('只在从 Mac 启动器打开时检查一次，不会覆盖你的动效偏好。','Checked once at launch from the Mac app. Your animation preferences stay intact.'))),
    memory
  ];
}
Object.assign(paths,{
  book:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
  spark:'M10 3c0 6-2 9-8 9 6 0 8 3 8 9 0-6 2-9 8-9-6 0-8-3-8-9ZM19 2v6m-3-3h6',
  leaf:'M4 20 15 9M6 18C0 5 14 7 20 3c0 13-4 19-14 15Z'
});
