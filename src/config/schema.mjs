/* Studio 728 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 726 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 720 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 718 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 717 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 716 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 714 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 711 · modified 2027-01-01 · GPL-3.0-only */
/* Studio 707 · modified 2026-12-31 · GPL-3.0-only */
/* Mac Studio 704 · Modified 2026-12-22 · GPL-3.0-only */
/* Modified 2026-12-21 · Codex Prism Mac Studio 700 · GPL-3.0-only */
/**
 * Codex Prism — Single-source Configuration Schema & Sanitization
 * Licensed under GPL-3.0-only (Ported from RMvdesi/obsidian-prism for OpenAI Codex Desktop)
 */

import { BOREALIS, LOOKS, PRESET_KEYS } from './studio.mjs';
import { SPECTRUM } from './spectrum.mjs';

export const LANGUAGES = Object.freeze(['auto', 'zh-CN', 'en']);
export const DARK_PALETTES = Object.freeze(['obsidian', 'warm', 'host',...LOOKS.map(x=>x.id+'-dark')]);
export const LIGHT_PRESETS = Object.freeze(['crystal', 'alabaster', 'host',...LOOKS.map(x=>x.id+'-light')]);
export const MOTION_LEVELS = Object.freeze(['ultra', 'smooth', 'reduced', 'off']);
export const CORNER_STYLES = Object.freeze(['balanced', 'soft', 'sharp']);
export const BUBBLE_STYLES = Object.freeze(['prism', 'aura', 'classic']);
export const WALLPAPER_KINDS = Object.freeze(['none', 'image', 'video']);
export const WALLPAPER_FITS = Object.freeze(['cover', 'contain']);
export const WALLPAPER_POSITIONS = Object.freeze(['center', 'top', 'bottom', 'left', 'right']);
export const MASCOT_SPECIES = Object.freeze(['cat', 'clawd', 'whale', 'dragon']);
export const SCENES = Object.freeze(['aurora', 'ember', 'moon', 'mist', 'dune', 'lagoon',...LOOKS.map(x=>x.id),'cascade','lantern','zenith']);
export const HABITATS = Object.freeze(['auto', 'lamp', 'lantern', 'candle', 'campfire', 'crystal', 'starjar', 'cactus', 'hourglass', 'coffee', 'books', 'vinyl']);
export const MAX_LIBRARY = 16;
export const MASCOT_SIZES = Object.freeze(['sm', 'md']);

export const ALLOWED_IMAGE_MIMES = Object.freeze([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/avif',
]);
export const ALLOWED_VIDEO_MIMES = Object.freeze(['video/mp4', 'video/webm']);

export const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export const FONT_PRESETS = Object.freeze({
  ui: Object.freeze(['default', 'Segoe UI Variable Text', 'Inter', 'PingFang SC', 'Microsoft YaHei UI', 'system-ui']),
  code: Object.freeze(['default', 'Cascadia Code', 'JetBrains Mono', 'Fira Code', 'Consolas', 'monospace']),
});

export function createDefaultConfig() {
  return {
    enabled: true,
    language: 'auto',
    themeFamily: 'prism',
    borealisPalette: 'lilac',
    borealisMode: 'auto',
    themeMode: 'auto',
    darkPalette: 'obsidian',
    accent: 'follow',
    autoTint: true,
    liquidGlass: true,
    glassStrength: 58,
    intensity: 78,
    ripple: 'home',
    dockWidth: 424,
    hiddenTabs: [],
    keepOpen: false,
    lightPreset: 'crystal',
    motionLevel: 'smooth',
    smoothCaret: true,
    energySaver: false,
    macSaver: false,
    performanceMode: false,
    adaptiveFps: true,
    freezeOnScroll: true,
    longChat: true,
    blurSaver: true,
    inputPriority: true,
    onDemand: true,
    smartVideo: true,
    nativeExport: true,
    dotBackground: true,
    contextCapsule: true,
    statsLayout: 'auto',
    borealisStage: true,
    borealisThread: true,
    borealisLive: true,
    borealisCli: 'all',
    borealisSkin: '',
    borealisFps: 30,
    borealisLiteOrb: false,
    borealisSound: false,
    homeActivity: true,
    contextVial: true,
    inkFlow: true,
    ambientAurora: false,
    codeFolding: true,
    softDiff: false,
    wrapCode: false,
    turnNavigator: false,
    readingSize: 0,
    readingLeading: 'native',
    presets: [null,null,null],
    hideNativeRing: false,
    cacheHitRate: true,
    cacheScope: 'session',
    outputTps: true,
    immersiveTitle: true,
    immersiveSidebar: false,
    titleStyle: 'veil',
    deepSleep: true,
    highRefresh: true,
    taskFlow: true,
    taskIsland: true,
    petWorkbench: true,
    reduceCodexMotion: false,
    cornerStyle: 'balanced',
    bubbleStyle: 'prism',
    ambientGlow: true,
    classicFlow: true,
    uiFont: 'default',
    codeFont: 'default',
    codeLigatures: true,
    wallpaper: {
      enabled: false,
      kind: 'none',
      scene: '',
      library: [],
      favorites: [],
      recent: [],
      file: '',
      name: '',
      mime: '',
      dim: 28,
      blur: 3,
      sceneBlur: 0,
      panelAlpha: 56,
      bubbleAlpha: 54,
      convOverlay: 18,
      fit: 'cover',
      position: 'center',
      pauseOnBlur: true,
    },
    mascot: {
      enabled: true,
      species: 'cat',
      size: 'md',
      sleepOnIdle: true,
      taskReactions: true,
      group: 'pair',
      customTeam: false,
      lineup: [],
      minis: false,
      winter: false,
      winterPets: [...MASCOT_SPECIES],
      snow: false,
      habitat: 'auto',
    },
  };
}

function pickEnum(value, allowed, fallback) {
  return typeof value === 'string' && allowed.includes(value) ? value : fallback;
}

function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function sanitizeSafeFileName(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes('/') || trimmed.includes('\\') || trimmed.includes('..') || trimmed.includes('\0')) {
    return '';
  }
  return /^[A-Za-z0-9._-]{1,128}$/.test(trimmed) ? trimmed : '';
}

function sanitizeDisplayName(raw) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 128);
}

function sanitizeFontValue(raw) {
  if (typeof raw !== 'string') return 'default';
  const cleaned = raw.replace(/[\u0000-\u001f\u007f;"'<>\\]/g, '').trim().slice(0, 80);
  return cleaned || 'default';
}

export function normalizeConfig(raw) {
  const def = createDefaultConfig();
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const wpSrc = src.wallpaper && typeof src.wallpaper === 'object' && !Array.isArray(src.wallpaper) ? src.wallpaper : {};
  const msSrc = src.mascot && typeof src.mascot === 'object' && !Array.isArray(src.mascot) ? src.mascot : {};

  // Normalize only a flat allowlist. Slots cannot include other profiles,
  // host messages, file paths, custom CSS or any part of a conversation.
  const presets=def.presets.map((_,index)=>{
    const slot=Array.isArray(src.presets) && src.presets[index];
    if (!slot || typeof slot!=='object' || Array.isArray(slot) || !Object.hasOwn(slot,'themeMode')) return null;
    const select=data=>Object.fromEntries(PRESET_KEYS.map(k=>[k,data[k]]));
    return select(normalizeConfig(select(slot)));
  });
  const media = item => {
    const mime = typeof item?.mime === 'string' ? item.mime.trim().toLowerCase() : '';
    const file = sanitizeSafeFileName(item?.file);
    if (!file || ![...ALLOWED_IMAGE_MIMES, ...ALLOWED_VIDEO_MIMES].includes(mime)) return null;
    return { file, name: sanitizeDisplayName(item.name) || file, mime };
  };
  const active = wpSrc.file === SPECTRUM.file ? SPECTRUM : media(wpSrc);
  const unique = new Map();
  // Only imported files count against MAX_LIBRARY. The built-in video stays in Scenes.
  for (const entry of [active, ...(Array.isArray(wpSrc.library) ? wpSrc.library : [])]) {
    const item = media(entry);
    if (item && !unique.has(item.file)) unique.set(item.file, item);
    if (unique.size === MAX_LIBRARY) break;
  }
  const scene = pickEnum(wpSrc.scene, SCENES, '');
  // Up to 725 the default 3px media blur also softened generated artwork.
  // Carry forward custom scene settings without changing imported media.
  const blur = clampInt(wpSrc.blur, 0, 24, def.wallpaper.blur);
  const sceneBlur = clampInt(wpSrc.sceneBlur, 0, 24,
    scene && blur !== def.wallpaper.blur ? blur : def.wallpaper.sceneBlur);
  const gallery = new Set([...SCENES, SPECTRUM.file, ...unique.keys()]);
  const subset = (keys, allowed) => [...new Set(Array.isArray(keys) ? keys.filter(k => allowed.has(k)) : [])];

  // 713 stored Borealis in the two Prism palette slots. Migrate without
  // taking over an explicitly selected Prism profile or a mixed pair.
  const legacy=BOREALIS.find(x=>src.darkPalette===x.id+'-dark' && src.lightPreset===x.id+'-light');
  const modes=['auto','dark','light','system'];
  const species=pickEnum(msSrc.species, MASCOT_SPECIES, def.mascot.species);
  const allowedPets=new Set(MASCOT_SPECIES);
  const lineup=subset(msSrc.lineup,allowedPets);
  if(msSrc.customTeam===true && !lineup.length)lineup.push(species);
  const winterPets=subset(msSrc.winterPets,allowedPets);
  const useDefaultWardrobe=!Array.isArray(msSrc.winterPets) || (msSrc.winter===true && !winterPets.length);

  return {
    enabled: typeof src.enabled === 'boolean' ? src.enabled : def.enabled,
    language: pickEnum(src.language, LANGUAGES, def.language),
    themeFamily: pickEnum(src.themeFamily,['prism','borealis'],legacy?'borealis':'prism'),
    borealisPalette: pickEnum(src.borealisPalette,BOREALIS.map(x=>x.id.slice(9)),legacy?.id.slice(9) || def.borealisPalette),
    borealisMode: pickEnum(src.borealisMode,modes,legacy?pickEnum(src.themeMode,modes,'auto'):'auto'),
    themeMode: pickEnum(src.themeMode,modes,def.themeMode),
    accent: pickEnum(src.accent, ['follow', 'cobalt', 'iris', 'amber', 'mono'], def.accent),
    autoTint: typeof src.autoTint === 'boolean' ? src.autoTint : def.autoTint,
    liquidGlass: typeof src.liquidGlass === 'boolean' ? src.liquidGlass : def.liquidGlass,
    glassStrength: clampInt(src.glassStrength, 0, 100, def.glassStrength),
    intensity: clampInt(src.intensity, 0, 100, def.intensity),
    ripple: pickEnum(src.ripple, ['off', 'home', 'all'], def.ripple),
    dockWidth: clampInt(src.dockWidth, 380, 560, def.dockWidth),
    hiddenTabs: subset(src.hiddenTabs, new Set(['appearance', 'wallpaper', 'motion', 'mascot','studio'])),
    keepOpen: src.keepOpen === true,
    darkPalette: pickEnum(src.darkPalette, DARK_PALETTES, def.darkPalette),
    lightPreset: pickEnum(src.lightPreset, LIGHT_PRESETS, def.lightPreset),
    motionLevel: pickEnum(src.motionLevel, MOTION_LEVELS, def.motionLevel),
    energySaver: src.energySaver === true,
    macSaver: src.macSaver === true,
    performanceMode: src.performanceMode === true,
    adaptiveFps: src.adaptiveFps !== false,
    freezeOnScroll: typeof src.freezeOnScroll === 'boolean' ? src.freezeOnScroll : def.freezeOnScroll,
    longChat: src.longChat !== false,
    blurSaver: typeof src.blurSaver === 'boolean' ? src.blurSaver : def.blurSaver,
    inputPriority: typeof src.inputPriority === 'boolean' ? src.inputPriority : def.inputPriority,
    onDemand: typeof src.onDemand === 'boolean' ? src.onDemand : def.onDemand,
    smartVideo: typeof src.smartVideo === 'boolean' ? src.smartVideo : def.smartVideo,
    nativeExport: typeof src.nativeExport === 'boolean' ? src.nativeExport : def.nativeExport,
    dotBackground: src.dotBackground !== false,
    contextCapsule: src.contextCapsule !== false,
    statsLayout: pickEnum(src.statsLayout,['auto','compact','off'],def.statsLayout),
    borealisStage: src.borealisStage !== false,
    borealisThread: src.borealisThread !== false,
    borealisLive: src.borealisLive !== false,
    // In this local upgrade the saved 717 default ('usage') follows the
    // new on-open policy. Keep opt-out and future overview-only choices.
    borealisCli: src.borealisCli===undefined || src.borealisCli==='usage' ? def.borealisCli :
      pickEnum(src.borealisCli,['off','overview','all'],'off'),
    borealisSkin: pickEnum(src.borealisSkin,['','classic','aurora','mint_sky','amber_gold'],''),
    borealisFps: src.borealisFps===60?60:30,
    borealisLiteOrb: src.borealisLiteOrb===true,
    borealisSound: src.borealisSound===true,
    homeActivity: src.homeActivity !== false,
    contextVial: src.contextVial !== false,
    inkFlow: src.inkFlow !== false,
    ambientAurora: src.ambientAurora === true,
    codeFolding: src.codeFolding !== false,
    softDiff: src.softDiff === true,
    wrapCode: src.wrapCode === true,
    turnNavigator: src.turnNavigator === true,
    readingSize: Number.isInteger(src.readingSize) && src.readingSize>=14 && src.readingSize<=20 ? src.readingSize : 0,
    readingLeading: pickEnum(src.readingLeading,['native','compact','relaxed'],def.readingLeading),
    presets,
    hideNativeRing: src.hideNativeRing === true,
    cacheHitRate: src.cacheHitRate !== false,
    cacheScope: pickEnum(src.cacheScope,['session','request'],def.cacheScope),
    outputTps: src.outputTps !== false,
    immersiveTitle: src.immersiveTitle !== false,
    immersiveSidebar: src.immersiveSidebar === true,
    titleStyle: pickEnum(src.titleStyle,['clear','mist','veil'],def.titleStyle),
    deepSleep: src.deepSleep !== false,
    highRefresh: src.highRefresh !== false,
    taskFlow: src.taskFlow !== false,
    taskIsland: src.taskIsland !== false,
    petWorkbench: src.petWorkbench !== false,
    reduceCodexMotion: src.reduceCodexMotion === true,
    smoothCaret: typeof src.smoothCaret === 'boolean' ? src.smoothCaret : def.smoothCaret,
    cornerStyle: pickEnum(src.cornerStyle, CORNER_STYLES, def.cornerStyle),
    bubbleStyle: pickEnum(src.bubbleStyle, BUBBLE_STYLES, def.bubbleStyle),
    classicFlow: src.classicFlow !== false,
    ambientGlow: typeof src.ambientGlow === 'boolean' ? src.ambientGlow : def.ambientGlow,
    uiFont: sanitizeFontValue(src.uiFont),
    codeFont: sanitizeFontValue(src.codeFont),
    codeLigatures: typeof src.codeLigatures === 'boolean' ? src.codeLigatures : def.codeLigatures,
    wallpaper: {
      enabled: wpSrc.enabled === true && Boolean(scene || active),
      kind: active ? ALLOWED_VIDEO_MIMES.includes(active.mime) ? 'video' : 'image' : 'none',
      file: active?.file || '',
      name: active?.name || '',
      mime: active?.mime || '',
      scene,
      library: [...unique.values()],
      favorites: subset(wpSrc.favorites, gallery),
      recent: subset(wpSrc.recent, gallery).slice(0, 12),
      dim: clampInt(wpSrc.dim, 0, 90, def.wallpaper.dim),
      blur, sceneBlur,
      panelAlpha: clampInt(wpSrc.panelAlpha, 0, 100, def.wallpaper.panelAlpha),
      bubbleAlpha: clampInt(wpSrc.bubbleAlpha, 0, 100, def.wallpaper.bubbleAlpha),
      convOverlay: clampInt(wpSrc.convOverlay, 0, 85, def.wallpaper.convOverlay),
      fit: pickEnum(wpSrc.fit, WALLPAPER_FITS, def.wallpaper.fit),
      position: pickEnum(wpSrc.position, WALLPAPER_POSITIONS, def.wallpaper.position),
      pauseOnBlur: typeof wpSrc.pauseOnBlur === 'boolean' ? wpSrc.pauseOnBlur : def.wallpaper.pauseOnBlur,
    },
    mascot: {
      enabled: typeof msSrc.enabled === 'boolean' ? msSrc.enabled : def.mascot.enabled,
      species,
      customTeam: msSrc.customTeam===true,
      lineup,
      size: pickEnum(msSrc.size, MASCOT_SIZES, def.mascot.size),
      taskReactions: typeof msSrc.taskReactions === 'boolean' ? msSrc.taskReactions : def.mascot.taskReactions,
      group: pickEnum(msSrc.group, ['solo', 'pair', 'quad'], def.mascot.group),
      minis: msSrc.minis === true,
      winter: msSrc.winter === true,
      winterPets: useDefaultWardrobe ? def.mascot.winterPets : winterPets,
      // v0.2.0 stored the outfit and typing snow under a single switch.
      snow: typeof msSrc.snow==='boolean' ? msSrc.snow : msSrc.winter===true,
      habitat: pickEnum(msSrc.habitat, HABITATS, def.mascot.habitat),
      sleepOnIdle: typeof msSrc.sleepOnIdle === 'boolean' ? msSrc.sleepOnIdle : def.mascot.sleepOnIdle,
    },
  };
}
