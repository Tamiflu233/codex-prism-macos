/* Studio 722 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 721 · modified 2027-01-02 · GPL-3.0-only */
// Studio 715 · GPL-3.0-only · adapted 2027-01-01 from TsunamiFisher/codex-borealis
// src/host/bundle.mjs. Local artwork only, loaded on demand or during foreground idle time.
import fs from 'node:fs';
import {Script} from 'node:vm';

let bundle;
export function borealisBundle(){
  if(bundle)return bundle;
  const read=(file,encoding='utf8')=>fs.readFileSync(new URL('../../assets/borealis-live/'+file,import.meta.url),encoding);
  const orb=read('engines/borealis-orb-v7.bundle.js');
  const engines=['fluid-stage','props-3d'].map(k=>read('engines/borealis-'+k+'.bundle.js'));
  const modules=['icon-kit','ceramic-audio','home-popovers','home-theater','home-living','home-orb-lite','home-stage']
    .map(k=>read('modules/borealis-'+k+'.js'));
  const styles=['tokens','islands','home','living','motion'].map(k=>read('styles/borealis-styles-'+k+'.css'));
  const textures={};
  for(const name of ['google-sans-flex-latin-full-normal.woff2','velvet_micro_pile_2k.webp','velvet_micro_normal_2k.webp']){
    const type=name.endsWith('.woff2')?'font/woff2':'image/webp';
    textures[name]='data:'+type+';base64,'+read('assets/'+name,'base64');
  }
  // Load the same local mesh code in a private scope when the host has
  // idle time. This path owns no document, editor, WebGL context or timer.
  const args='window,globalThis,self,document,performance,requestAnimationFrame,cancelAnimationFrame,ResizeObserver,CustomEvent,setTimeout,clearTimeout,navigator,Image,HTMLElement,Element,HTMLCanvasElement,localStorage,sessionStorage,location';
  const js='(()=>{function installOrb('+args+'){\n'+orb+'\n}\n'+
    'function prepareMeshes(){const scope={};installOrb(scope,scope);return scope.__agPrismBorealisOrbEngine.buildOrbMeshes();}\n'+
    'window.__codexPrismBorealis?.(function load('+args+'){\ninstallOrb(...arguments);\n'+
    [...engines,...modules].join('\n;\n')+'\n},'+JSON.stringify(styles.concat(read('host.css')).join('\n'))+','+JSON.stringify(textures)+',prepareMeshes);})();true;';
  new Script(js);
  return bundle=js;
}
