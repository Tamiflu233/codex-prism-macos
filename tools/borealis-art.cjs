// Studio 714 · 2027-01-01 · GPL-3.0-only. Optional offline art build.
// From project root, node tools/borealis-art.cjs /path/to/prism-borealis-console
// Requires the v0.2.5 checkout (69b28a1), playwright-core, Chrome and sharp.
// Only the resulting transparent images are shipped in the app.
const {chromium}=require('playwright-core'),fs=require('node:fs'),sharp=require('sharp');
const path=process.argv[2]+'/prism-dlc/';
const out='assets/borealis/';
function data(f,t){return 'data:'+t+';base64,'+fs.readFileSync(path+'assets/'+f).toString('base64')}
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage({viewport:{width:1320,height:880},deviceScaleFactor:2,offline:true});
page.on('pageerror',e=>console.error(e.message));
await page.setContent('<style>*{margin:0}main,canvas{position:absolute;inset:0;width:100%;height:100%}#orb,#whip{width:200px;height:200px;left:550px;top:290px}</style><main id="stage"><canvas id="props"></canvas><canvas id="orb"></canvas><canvas id="whip"></canvas></main>');
const title=await page.evaluate(async url=>{
  const font=new FontFace('BorealisDisplay','url('+url+')',{weight:'620',variationSettings:'"wght" 620,"ROND" 20,"wdth" 99,"opsz" 144'});
  document.fonts.add(await font.load());
  const c=document.createElement('canvas');
  c.width=3200;c.height=540;
  const ctx=c.getContext('2d');
  ctx.font='620 480px BorealisDisplay';
  ctx.letterSpacing='-13.44px';
  ctx.fillText('Make it real',10,450);
  return c.toDataURL();
},data('google-sans-flex-latin-full-normal.woff2','font/woff2'));
await sharp(Buffer.from(title.split(',')[1],'base64')).trim({threshold:1}).png({palette:true}).toFile(out+'title.png');
await page.evaluate(({ltc,maps})=>{window.__agPrismBorealisPropsLtcUrl=ltc;window.maps=maps},
  {ltc:data('shaders/props-ltc.glsl','text/plain'),maps:['pile','normal'].map(x=>data('velvet_micro_'+x+'_2k.webp','image/webp'))});
for(const f of ['borealis-props-3d','borealis-orb-v7'])await page.addScriptTag({path:path+'engines/'+f+'.bundle.js'});
await page.evaluate(()=>{
  const E=window.__agPrismBorealisProps3DEngine;
  window.host=E.createProps3DStage({canvas:props,stageEl:stage,captureMode:true,initialEnv:'lilac',getOrbCircle:()=>({x:650,y:390,r:90})});
  window.sphere=window.__agPrismBorealisOrbEngine.createBorealisOrbHost({orbCanvas:orb,whipCanvas:whip,
    initialSkin:'mint_sky',initialBgHex:'#17141d',initialRimTint:[.72,.66,.98],initialRimStrength:.34,
    loadAssetUrl:async key=>maps[key.includes('pile')?0:1],onReady:()=>window.ready=true});
});
await page.waitForFunction(()=>host.isLtcReady() && window.ready);
for(const [id,skin] of [['lilac','mint_sky'],['mint','classic'],['terracotta','aurora'],['midnight','mint_sky']]){
  await page.evaluate(([id,skin])=>{host.setStudioEnv(id,true);sphere.setSkin(skin,{instant:true})},[id,skin]);
  await page.waitForTimeout(350);
  const img=await page.screenshot({omitBackground:true});
  for(const [part,x,y,size] of [['star',230,200,370],['rings',1080,200,370],['command',1175,680,280],['braces',214,692,320],['orb',650,390,402]]){
    const tile=sharp(img).extract({left:x*2-size,top:y*2-size,width:size*2,height:size*2});
    const {width,height}=await sharp(await tile.png().toBuffer()).trim({threshold:9}).webp({quality:92}).toFile(out+id+'-'+part+'.webp');
    if(width<116||height<116||width>=size*2||height>=size*2)throw Error('Check bounds: '+id+' '+part+' '+width+'x'+height);
  }
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
