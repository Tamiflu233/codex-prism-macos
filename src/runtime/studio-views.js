/* Studio 711 · modified 2027-01-01 · GPL-3.0-only */
/* Independent Mac adaptation · 2026-12-21 · GPL-3.0-only
 * Local paired gallery inspired by RMvdesi / Obsidian Prism. No DLC, remote
 * images or account requests. Restore points hold display properties only. */
const lookByPalette=new Map(catalogs.looks.flatMap(x=>[[x.id+'-dark',x],[x.id+'-light',x]]));
function studioLook(settings=config){
  return lookByPalette.get(currentPalette(settings));
}
function studioSnapshot(){
  return Object.fromEntries(catalogs.presetKeys.map(key=>[key,config[key]]));
}
function studioApply(ui,patch){
  const before=Object.fromEntries(Object.keys(patch).map(key=>[key,config[key]]));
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
  const choices=segments(style,Object.entries(options),config.themeMode,themeMode=>{
    // Recheck both sources at click time. An inactive source can have changed
    // since this view was rendered. Avoid saving an already-selected option.
    if(follows(themeMode) && mode()===displayMode({themeMode}) &&
        displayMode({themeMode:'auto'})===displayMode({themeMode:'system'})){
      ui.toast(text('应用和系统明暗相同，切换跟随方式不会变色。',
        'The app and system match, so switching between them keeps the same colors.'));
    }
    if(themeMode!==config.themeMode)patchConfig({themeMode});
  },'wide studio-choice');
  const hints=[text('跟随 ChatGPT 或 Codex 的外观','Use the appearance of ChatGPT or Codex'),
    text('跟随 macOS 的外观','Use the appearance of macOS')];
  hints.forEach((hint,i)=>{
    const button=choices.children[i];
    button.title=hint;
    button.setAttribute('aria-description',hint);
  });
  const headingText=text('主题画廊','Theme gallery');
  const source=follows(config.themeMode)?options[config.themeMode]:text('固定','Fixed');
  const label=el('span','studio-variant',icon(mode()==='dark'?'moon':'sun',13),source+' · '+options[mode()]);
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
      studioApply(ui,{darkPalette:look.id+'-dark',lightPreset:look.id+'-light',accent:'follow',autoTint:false});
    },cover,el('span','studio-tag',title,dots));
    b.dataset.look=look.id;
    b.title=text('应用深浅两套配色和主题强调色，不换壁纸','Apply both palettes and the theme accent. Keep the wallpaper.');
    gallery.append(pressed(b,selected));
  }
  const section=el('section','themes',heading(headingText,label),choices,gallery);
  if(!current)section.append(note(text('选择一组配色会同步强调色。壁纸可以单独开启。','Each pair sets its own accent. Matching wallpaper is optional.')));
  if(current) {
    const name=text(...current.name);
    const active=config.wallpaper.enabled && config.wallpaper.scene===current.id;
    const use=text('配套壁纸','Matching wallpaper');
    const toggleScene=toggle(use,active,on=>{
      const w=config.wallpaper;
      const recent=[current.id,...w.recent.filter(x=>x!==current.id)].slice(0,12);
      const prior={enabled:w.enabled,scene:w.scene,recent:w.recent};
      patchConfig({wallpaper:on?{enabled:true,scene:current.id,recent}:{enabled:false}});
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
    config.wallpaper.enabled && !config.wallpaper.scene ? text('导入的图片和视频保留原貌。','Imported images and videos keep their original look.') :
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
    ['leaf',text('省电','Eco'),{motionLevel:'reduced',performanceMode:true,liquidGlass:false,inkFlow:false,
      ambientGlow:false,ambientAurora:false,adaptiveFps:true,highRefresh:false,deepSleep:true,smartVideo:true,
      inputPriority:true,onDemand:true,blurSaver:true,freezeOnScroll:true}]
  ];
  const quick=el('div','studio-kits');
  for(const [key,title,patch] of kits){
    const b=button('studio-kit',title,()=>studioApply(ui,patch),icon(key,18),title);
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
    el('section','themes',heading(text('快速调整','Quick settings'),el('span','metric','MAC · 711')),quick,
      note(text('每个按钮只调整相关设置，应用后可撤销。','Adjust only related settings, with undo.'))),
    card(heading(text('对话与代码','Conversation & code')),
      opt('turnNavigator','对话目录','Turn outline','从对话右侧搜索已加载的提问，回车跳转。','Search loaded prompts at the right edge. Press Return to jump.'),
      opt('codeFolding','长代码折叠','Fold long code','完整输出 48 行及以上的代码后显示折叠按钮。','Show a fold control on completed blocks of 48 lines or more.'),
      opt('wrapCode','代码自动换行','Wrap code','让长代码行在对话中折行，复制内容保持不变。','Wrap long lines in chat without changing copied code.'),
      opt('softDiff','柔和差异高亮','Soft diffs','降低原生代码变更区域的红绿色块亮度。','Use softer addition and deletion colors in supported diffs.'),
      sample,line(size,sizes),
      segments(leading,[['native',text('原生行距','Native')],['compact',text('紧凑','Compact')],['relaxed',text('舒展','Relaxed')]],
        config.readingLeading,readingLeading=>patchConfig({readingLeading}),'wide')),
    card(heading(text('光影','Light & motion')),
      opt('inkFlow','流式文字渐显','Streaming ink','新回复逐段渐显，跳过链接和代码。','Fade in new response text, excluding links and code.'),
      opt('ambientAurora','对话极光','Conversation aurora','根据任务状态改变对话边缘的柔光，强度跟随外观页。','Tint the edges by task state. Use the intensity slider in Look.'),
      note(!moving() || lightweight() || config.reduceCodexMotion?
        text('当前动效限制下，文字直接显示，极光静止。','Motion is limited. Text appears immediately and lighting stays still.'):
        text('输入、滚动或窗口失焦时，动效会暂停。','Motion pauses while typing, scrolling or away.'))),
    card(heading(text('Mac 能耗','Mac power')),
      opt('macSaver','低电量启动时精简','Eco on low power','启动器检测到 macOS 低电量模式时，本次运行减少动效、暂停视频壁纸并停用玻璃折射。','Reduce motion, pause video and disable refraction for launches in macOS Low Power Mode.'),
      note(lowPower() ? text('本次启动已精简。关闭开关可立即恢复原设置。','Low-power session. Switch off to restore your settings now.') :
        text('只在从 Mac 启动器打开时检查一次，不会覆盖你的动效偏好。','Checked once at launch from the Mac app. Your animation preferences stay intact.'))),
    memory
  ];
}
Object.assign(paths,{
  book:'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
  spark:'M10 3c0 6-2 9-8 9 6 0 8 3 8 9 0-6 2-9 8-9-6 0-8-3-8-9ZM19 2v6m-3-3h6',
  leaf:'M4 20 15 9M6 18C0 5 14 7 20 3c0 13-4 19-14 15Z'
});
