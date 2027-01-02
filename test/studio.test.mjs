/* Studio 726 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 714 · modified 2027-01-01 · GPL-3.0-only */
/* GPL-3.0-only · Mac Studio 700 · 2026-12-21 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {BOREALIS,LOOKS,PRESET_KEYS} from '../src/config/studio.mjs';
import {normalizeConfig,SCENES} from '../src/config/schema.mjs';
import {mkdtempSync,rmSync,realpathSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {readConfig,updateConfigPatch} from '../src/config/store.mjs';
const y=hex=>hex.slice(1).match(/../g).reduce((sum,c,i)=>{
  const value=parseInt(c,16)/255;
  return sum+[.2126,.7152,.0722][i]*(value<=.04045?value/12.92:((value+.055)/1.055)**2.4);
},0);
test('All paired themes have matching art, valid colors and sufficient palette contrast',()=>{
  assert.equal(LOOKS.length,6);
  assert.equal(new Set(SCENES).size,15);
  for(const look of LOOKS){
    assert.ok(SCENES.includes(look.id));
    for(const scheme of ['light','dark']){
      const key=scheme==='light'?'lightPreset':'darkPalette';
      const id=look.id+'-'+scheme;
      assert.equal(normalizeConfig({[key]:id})[key],id);
      const colors=look[scheme];
      for(const hex of colors)assert.match(hex,/^#[0-9a-f]{6}$/);
      for(const bg of colors.slice(0,3))for(const ink of [colors[3],colors[4]]){
        const a=y(bg),b=y(ink);
        const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
        assert.ok(ratio>=4.5,look.id+' '+ink+' on '+bg+' '+ratio);
      }
    }
  }
});
test('Borealis persists four independent pairs with readable accent text and no phantom scene',()=>{
  assert.equal(new Set(BOREALIS.map(x=>x.id)).size,4);
  for(const look of BOREALIS){
    assert.ok(!SCENES.includes(look.id));
    const patch={themeMode:'auto',themeFamily:'borealis',borealisMode:'light',borealisPalette:look.id.slice(9),
      darkPalette:'warm',lightPreset:'alabaster',borealisStage:false};
    const old=normalizeConfig({themeMode:'dark',darkPalette:look.id+'-dark',lightPreset:look.id+'-light'});
    assert.equal(old.themeFamily,'borealis');
    assert.equal(old.borealisMode,'dark');
    assert.equal(old.borealisPalette,patch.borealisPalette);
    assert.deepEqual(normalizeConfig(old),old);
    const cfg=normalizeConfig({...patch,presets:[patch]});
    for(const [key,value] of Object.entries(patch)){
      assert.equal(cfg[key],value);
      assert.equal(cfg.presets[0][key],value);
    }
    for(const colors of [look.light,look.dark]){
      for(const bg of colors.slice(0,3))for(const ink of colors.slice(3,5)){
        const a=y(bg),b=y(ink);
        assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5,look.id+' '+ink+' on '+bg);
      }
    }
  }
});
test('Presets store only validated settings and never recursively accumulate other slots',t=>{
  const tmp=mkdtempSync(join(realpathSync(tmpdir()),'cp-mac-test-'));
  t.after(()=>rmSync(tmp,{recursive:true,force:true}));
  const slot={themeMode:'system',statsLayout:'compact',wallpaper:{name:'PRIVATE'},readingSize:999,inkFlow:'yes',
    darkPalette:'iris-dark',codeFont:'PRIVATE',arbitrary:'PRIVATE',presets:[{themeMode:'dark'}]};
  const cfg=updateConfigPatch({presets:[slot,null,slot,slot],turnNavigator:true,readingLeading:'relaxed'},tmp);
  assert.equal(cfg.presets.length,3);
  assert.equal(cfg.presets[1],null);
  assert.equal(cfg.presets[0].readingSize,0);
  assert.equal(cfg.presets[0].statsLayout,'compact');
  assert.deepEqual(Object.keys(cfg.presets[0]),PRESET_KEYS);
  assert.ok(!JSON.stringify(cfg).includes('PRIVATE'));
  assert.deepEqual(readConfig(tmp),cfg);
  assert.deepEqual(normalizeConfig(cfg),cfg);
  assert.deepEqual(normalizeConfig({presets:{},statsLayout:'garbage'}),normalizeConfig({}));
});

// Studio 707 · 2026-12-31 · GPL-3.0-only
test('Classic motion defaults on for legacy configs and survives preference and preset round trips',()=>{
  const dir=mkdtempSync(join(realpathSync(tmpdir()),'classic-'));
  try{
    assert.equal(normalizeConfig({darkPalette:'warm'}).classicFlow,true);
    updateConfigPatch({classicFlow:false,presets:[{themeMode:'dark',classicFlow:false}]},dir);
    const cfg=readConfig(dir);
    assert.equal(cfg.classicFlow,false);
    assert.equal(cfg.presets[0].classicFlow,false);
  }finally{rmSync(dir,{recursive:true,force:true})}
});

test('726 landscape blur migrates independently of user media and round-trips explicit settings',()=>{
  const settings=wallpaper=>normalizeConfig({wallpaper}).wallpaper;
  const migrated=settings({scene:'grove',blur:3,enabled:true});
  assert.equal(migrated.sceneBlur,0);
  assert.equal(migrated.blur,3);
  assert.equal(settings({scene:'sakura',blur:6}).sceneBlur,6);
  assert.equal(settings({blur:6}).sceneBlur,0);
  const custom=settings({scene:'grove',sceneBlur:3,blur:8});
  assert.equal(settings(custom).sceneBlur,3);
  assert.equal(settings(custom).blur,8);
  assert.equal(settings({sceneBlur:99}).sceneBlur,24);
  assert.equal(settings({sceneBlur:-5}).sceneBlur,0);
});
