/* Studio 726 · modified 2027-01-02 · GPL-3.0-only */
/* Studio 711 · modified 2027-01-01 · GPL-3.0-only */
/* Local landscape plates · Codex Prism · GPL-3.0-only · 2026-12-14
 * Modified 2026-12-21 · Six original procedurally drawn Mac Studio plates.
 * A deterministic sky, terrain and water pass. The same composition is used for
 * gallery tiles and full-size plates, with no network or binary assets. */
const landscapePalettes = {
  aurora: ['#050e24','#123556','#60d7bb','#b3ead0','#273355','#102239','#071124'],
  ember:  ['#221c48','#935579','#f3a378','#ffe4ac','#754157','#44223f','#1c192f'],
  moon:   ['#090a22','#302f68','#887ac8','#d8c8fa','#494777','#252652','#0d1331'],
  mist:   ['#92afbe','#d1dddf','#ffedcf','#fffae8','#98a5a2','#587679','#29434e'],
  dune:   ['#b4c4df','#f3cebc','#ffe6bb','#fffcde','#de996e','#bd6e50','#7d3b42'],
  lagoon: ['#09314e','#127f94','#9ddccb','#f5fada','#387581','#114b61','#072b43'],
  fjord:  ['#102947','#427dad','#afdfec','#fff2c6','#6596b2','#275581','#102749'],
  grove:  ['#15454a','#497b72','#b4d8bb','#fff3c9','#59948a','#22645e','#092c33'],
  sakura: ['#51354e','#bd778a','#fec4b9','#fff6db','#a6647e','#783e5a','#341e3a'],
  copper: ['#472844','#bc5e42','#fbaa61','#ffe6a8','#9f4c3d','#612e36','#2c1e33'],
  iris:   ['#100d34','#392576','#865ed9','#f1ddff','#d1a3fd','#5643ab','#191540'],
  tide:   ['#041322','#07304c','#23b9b1','#a2fff0','#167486','#06465e','#041627'],
  cascade:['#303b68','#987a90','#ffb791','#fff4c9','#b6767b','#604569','#161d3c'],
  lantern:['#0e173e','#464682','#ec8e78','#ffe6a4','#66558b','#272452','#0f102d'],
  zenith: ['#030e2d','#114365','#51c6bd','#d3ffec','#2b6481','#16375e','#06142c'],
};
// Same color stops for the dock preview and the full-window highlights.
function sceneTone(node,id){
  node.dataset.scene=id || '';
  const p=landscapePalettes[id];
  node.style.setProperty('--cp-sun',p?.[3] || '');
  node.style.setProperty('--cp-mist',p?.[2] || '');
}
const sceneCache = new Map();
function sceneImage(id, large = false) {
  const key = id + large;
  if (sceneCache.has(key)) return sceneCache.get(key);
  if (!landscapePalettes[id]) return '';
  // The gallery crops 16:9 previews and scales them on hover. Leave enough
  // pixels for a wide dock at 2x, without drawing the full landscape 15 times.
  const canvas=drawLandscape(id,large ? 1920 : 512,large);
  const url=canvas.toDataURL('image/jpeg',.96);
  canvas.width=canvas.height=0;
  if (large) for (const k of sceneCache.keys()) if (k.endsWith('true')) sceneCache.delete(k);
  sceneCache.set(key,url);
  return url;
}
function drawLandscape(id,w,large) {
  const colors = landscapePalettes[id];
  const canvas = doc.createElement('canvas');
  canvas.width=w;
  const h = canvas.height = w*9/16;
  const g = canvas.getContext('2d', { alpha: false, willReadFrequently: true });
  const night = ['moon', 'aurora', 'ember'].includes(id);
  const lake = ['aurora', 'moon', 'lagoon'].includes(id);
  const soft = id === 'dune';
  let seed = 901 + catalogs.scenes.indexOf(id) * 303;
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
  const circle = (x,y,r,fill) => {
    g.beginPath(); g.arc(x,y,r,0,2 * Math.PI); g.fillStyle = fill; g.fill();
  };
  const gradient = (x,y,r,c) => {
    const gr = g.createRadialGradient(x,y,0,x,y,r);
    gr.addColorStop(0,c); gr.addColorStop(1,c.slice(0,7) + '00');
    circle(x,y,r,gr);
  };
  g.scale(w / 1600, h / 900);
  if(drawStudioScene(g,id,colors,random,large,gradient,circle))return exportPlate();
  const sky = g.createLinearGradient(0,0,0,630);
  [0,.54,.92,1].forEach((v,i) => sky.addColorStop(v, colors[i]));
  g.fillStyle = sky; g.fillRect(0,0,1600,900);
  const sx = ['mist','moon','ember'].includes(id) ? 1160 : 492;
  const sy = id === 'moon' ? 229 : id === 'ember' ? 474 : 322;
  if (night) for (let i = 0; i < 430; i++) {
    const x = random()*1600, y = random()*513;
    g.globalAlpha = (1-y/516)*random();
    circle(x,y,random()**4 * 1.7+.5,'#f6f3fa');
  }
  g.globalAlpha = 1;
  if (id === 'aurora') {
    g.globalCompositeOperation = 'screen';
    for (let a = 0; a < 2; a++) {
      for (let x = 0; x < 1600; x += 2) {
        const t = x / 1600;
        const b = 420 - 220*t + 98*Math.sin(t*6+1+a) + 54*Math.sin(t*10+a) + 60*a;
        const l = 136 + 186*Math.sin(t*7+1)**2 + random()*34;
        const col = a ? '#8184ff' : '#25e1b2';
        const gl = g.createLinearGradient(0,b-l,0,b+60);
        gl.addColorStop(0,col+'00');gl.addColorStop(.8,col+'bb');gl.addColorStop(1,col+'00');
        g.globalAlpha = (.65 + .35*random()) * (a ? .45 : .86);
        g.fillStyle=gl;g.fillRect(x,b-l,2.2,l+60);
      }
    }
    g.globalCompositeOperation = 'source-over';g.globalAlpha = 1;
  } else {
    gradient(sx,sy,418,colors[3]+'88');
    gradient(sx,sy,128,colors[3]+'84');
    circle(sx,sy,id === 'moon' ? 71 : 54,colors[3]);
  }
  const ridge = (layer, y, fill) => {
    const phase=random()*12, corr = new Float32Array(1601);
    for (let freq=2;freq<700;freq*=2) {
      const pitch=1600/freq;
      let a=random()-.5,b=random()-.5;
      for (let x=0;x<=1600;x++) {
        if (Math.floor(x/pitch)!==Math.floor((x-1)/pitch)) {a=b;b=random()-.5;}
        const t=(x/pitch)%1;
        corr[x]+=(a+(b-a)*t)*255/freq**.78;
      }
    }
    g.beginPath();g.moveTo(0,900);
    for (let x=0;x<=1600;x++) {
      const u=x/1600;
      const profile = soft ? Math.sin(u*6 + phase)*82 + Math.sin(phase+u*9)*14 :
        corr[x] + 53*Math.sin(phase+u*8) - 160*Math.pow(Math.abs(u-.5)*2,3);
      corr[x]=y+profile;g.lineTo(x,corr[x]);
    }
    g.lineTo(1600,900);g.closePath();g.fillStyle = fill;g.fill();
    if (soft) {
      g.beginPath();g.moveTo(0,900);
      for(let x=0;x<=1600;x++) g.lineTo(x,corr[x]+Math.max(0,Math.sin(x*.004+phase))*150);
      g.lineTo(1600,900);g.fillStyle='#36123330';g.fill();
    }
    if (layer>=3 && !soft && id!=='lagoon') {
      g.fillStyle = fill;
      for(let x=0;x<1600;x+=2) {
        const height=(random()**3+.12)*(layer===4?68:27);
        const base=corr[x]+6;
        for(let n=0;n<3;n++){
          const r=height*(.08+.029*n), b=base-(2-n)*height*.23;
          g.beginPath();g.moveTo(x-r,b);g.lineTo(x,b-.61*height);g.lineTo(x+r,b);g.fill();
        }
      }
    }
  };
  ridge(0,520,colors[4]+'77');
  ridge(1,584,colors[4]);
  ridge(2,643,colors[5]);
  if(lake){
    const water=g.createLinearGradient(0,625,0,900);
    water.addColorStop(0,colors[2]);water.addColorStop(.5,colors[1]);water.addColorStop(1,colors[0]);
    g.fillStyle=water;g.fillRect(0,624,1600,280);
    for(let j=0;j<1650;j++){
      const t=random(), x=random()*1600;
      const lit = Math.abs(sx-x) < (30+240*t)*random();
      g.globalAlpha=random()*(lit?.77:.2);
      g.fillStyle=lit?colors[3]:colors[5];
      g.fillRect(x,625+t*275,3+random()*110*t,1+2*t);
    }
    g.globalAlpha=1;
  }
  ridge(3,lake?879:722,colors[5]);
  ridge(4,lake?958:835,colors[6]);
  if(!night) for(let k=0;k<7;k++) {
    const x=1030+random()*262,y=252+random()*135,l=6+random()*10;
    g.beginPath();g.moveTo(x-l,y-l*.3);g.quadraticCurveTo(x-l*.3,y-l*.35,x,y);
    g.quadraticCurveTo(x+l*.24,y-l*.5,x+l*.93,y-l*.68);g.strokeStyle=colors[6];g.lineWidth=2;g.stroke();
  }
  return exportPlate();

  function exportPlate(){
    if (large) {
      // A seeded noise tile avoids a full-resolution canvas readback and
      // six million per-channel writes every time a plate changes.
      const tile=doc.createElement('canvas');
      tile.width=tile.height=144;
      const ctx=tile.getContext('2d');
      const grain=ctx.createImageData(144,144);
      for(let i=0;i<grain.data.length;i+=4){
        const n=random()-.5;
        grain.data[i]=grain.data[i+1]=grain.data[i+2]=n>0?255:0;
        grain.data[i+3]=Math.abs(n)*8;
      }
      ctx.putImageData(grain,0,0);
      g.resetTransform();g.globalAlpha=1;g.globalCompositeOperation='source-over';
      g.fillStyle=g.createPattern(tile,'repeat');g.fillRect(0,0,w,h);
    }
    return canvas;
  }
}

// Compose in a common coordinate system. Keep the reading column quiet.
// All major geometry uses identical seeds at preview and wallpaper sizes.
function drawStudioScene(g,id,p,rand,large,glow,circle){
  if(!['fjord','grove','sakura','copper','iris','tide','cascade','lantern','zenith'].includes(id))return false;
  const {sin,cos,PI}=Math;
  const ramp=(x,y,X,Y,...colors)=>{
    const grad=g.createLinearGradient(x,y,X,Y);
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));
    return grad;
  };
  const backdrop=(...colors)=>{
    g.fillStyle=ramp(0,0,0,900,...colors);
    g.fillRect(0,0,1600,900);
  };
  const polygon=(fill,...pts)=>{
    g.beginPath();
    for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.closePath();g.fillStyle=fill;g.fill();
  };
  const line=(c,width,...pts)=>{
    g.beginPath();
    for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
    g.strokeStyle=c;g.lineWidth=width;g.stroke();
  };
  const sun=(x,y,r)=>{
    glow(x,y,r*4,p[3]+'70');glow(x,y,r*1.55,p[3]+'a0');circle(x,y,r,p[3]);
  };
  const sea=(y,x0)=>{
    g.fillStyle=ramp(0,y,0,900,p[2],p[5],p[6]);
    g.fillRect(0,y,1600,900-y);
    for(let n=0;n<1150;n++){
      const t=rand(), x=rand()*1600, w=(rand()**3*108+3)*(.3+t);
      const lit=Math.abs(x-x0)<(60+t*175)*rand();
      g.fillStyle=lit?p[3]+'af':n%3?p[1]+'45':p[3]+'32';
      if(large||w>6)g.fillRect(x-w*.5,y+t*(900-y),w,1+t*2.2);
    }
  };
  const flecks=(n,color,height=900)=>{
    g.fillStyle=color;
    for(let j=0;j<n;j++){
      const x=rand()*1600,y=rand()*height,r=rand()**6*1.6+.42;
      if(!large&&r<.85)continue;
      g.globalAlpha=(.35+.62*Math.abs(x/800-1))*(.6+.4*cos(x*y));
      g.fillRect(x,y,r,r);
    }
    g.globalAlpha=1;
  };
  // Ridgelines share a seed across resolutions. Haze is painted between
  // silhouettes, leaving the foreground in sharp relief.
  if(['cascade','lantern','zenith'].includes(id)){
    function ridge(y,amplitude,phase,fill){
      const pts=[];
      let rock=0;
      for(let x=0;x<=1600;x+=4){
        rock=rock*.84+rand()-.5;
        const t=x*.006+phase;
        pts.push(x,y+amplitude*(.67*sin(t)+.22*sin(t*2.75)+.08*sin(t*6)+rock*.08));
      }
      polygon(fill,...pts,1600,900,0,900);
    }
    if(id==='cascade'){
      backdrop(p[0],p[1],p[2],p[3],p[4]);
      glow(1150,340,610,'#ffcb8f80');sun(1150,329,83);
      for(let i=0;i<80;i++){
        const x=rand()*1600,y=100+rand()*340,w=rand()*380;
        polygon('#ffe9c324',x-w,y+3,x,y-rand()*8,x+w*.7,y);
      }
      for(let i=0;i<5;i++){
        const y=438+92*i;
        ridge(y,72+i*14,1.4+i*2,ramp(0,y-86,0,y+115,
          ['#ac7280','#855b75','#664d70','#3b365a','#202445'][i],i<3?'#ffcfaa':'#b98691'));
        for(let j=0;j<18;j++){
          g.save();g.translate(rand()*1600,y+34+rand()*96);
          g.scale(1,.06+rand()*.11);glow(0,0,110+rand()*275,'#ffecd338');g.restore();
        }
      }
      ridge(868,94,10.6,p[6]);
      for(let i=0;i<9;i++){
        const x=180+i*39,y=260-45*sin(i*.38)+rand()*23,r=rand()*6+4;
        line('#40344f',1.8,x-r,y-4,x,y,x+r,y-5);
      }
    }
    if(id==='lantern'){
      backdrop(p[0],p[1],'#985483',p[2],p[3]);flecks(600,p[3],420);
      sun(393,303,100);
      for(let i=0;i<4;i++)ridge(431+i*51,82,2+i*3.4,ramp(0,352+i*44,0,600+i*44,p[5],p[2]));
      sea(618,393);
      polygon(p[6],775,621,1030,577,1276,564,1600,443,1600,673,940,636);
      // Pavilion with upturned eaves and warm paper windows.
      const x=1226;
      line(p[6],4,x,588,x,215);
      for(let i=0;i<4;i++){
        const y=590-i*74,r=135-i*19;
        g.fillStyle=p[6];g.fillRect(x-r*.56,y-58,1.12*r,63);
        for(let j=-3;j<=3;j++){
          g.fillStyle=j%2?'#e68652':p[3];g.fillRect(x+(j-.34)*r*.132,y-43,.09*r,31);
        }
        polygon(p[6],x-r,y-71,x-r*.84,y-63,x-r*.56,y-65,x,y-116,x+r*.56,y-65,x+r*.84,y-63,x+r,y-71,x+r*.82,y-47,x-r*.82,y-47);
        line('#ffb169',1.4,x-r,y-71,x-r*.88,y-59,x,y-54,x+r*.88,y-59,x+r,y-71);
        glow(x,y-28,85,'#ff884436');
      }
      for(let i=0;i<48;i++){
        const x=rand()*1600,y=rand()*510+64,r=2+rand()**4*10;
        if(x>1000&&x<1380||Math.abs(x-393)<130)continue;
        glow(x,y,5*r,'#ff9545a0');g.fillStyle='#ffb261';g.fillRect(x-r*.65,y-r,r*1.3,1.66*r);
        circle(x,y+r*.35,r*.42,p[3]);
      }
      for(let i=0;i<95;i++)g.fillRect(1226+(rand()-.5)*170,656+rand()*190,rand()*28,1.8);
    }
    if(id==='zenith'){
      backdrop(p[0],p[1],p[2],p[5]);flecks(2700,p[3],680);
      g.save();g.translate(745,325);g.rotate(-.58);g.scale(1,.24);
      for(let i=0;i<45;i++){
        const x=rand()*2000-1000;
        glow(x,90*sin(x*.01)+rand()*300-150,200+rand()*400,i%2?'#68f5df24':'#cba4fc26');
      }
      g.restore();
      for(let i=0;i<1450;i++){
        const x=rand()*1600,y=815-x*.65+(rand()+rand()-1)*160;
        circle(x,y,.35+rand()**5*1.6,'#e8fcffab');
      }
      for(let i=0;i<4;i++)ridge(590+i*85,92,i*2.4,ramp(0,487,0,950,p[4+i%3],p[6]));
      polygon(p[6],815,900,1028,765,1120,678,1394,663,1600,626,1600,900);
      circle(1250,565,108,ramp(1142,565,1358,565,'#7fb6cb',p[5],p[6]));
      polygon(p[6],1140,558,1360,558,1360,680,1140,680);
      polygon(p[6],1166,464,1181,451,1270,558,1237,558);
      line(p[6],18,1227,528,1129,414);line(p[6],26,1149,437,1129,414);
      for(let x=1152;x<1340;x+=26){
        g.fillStyle='#ffda97';g.fillRect(x,584,11,16);glow(x,588,21,'#ffb96868');
      }
      line('#95fff6',2,1134,559,1366,559);
    }
    return true;
  }
  if(id==='fjord'){
    backdrop(p[0],p[1],p[2],p[3]);
    sun(1130,286,72);
    for(let j=0;j<45;j++){
      const x=rand()*1600,y=200+rand()*205;
      polygon('#d2f3ff1c',x,y,x+rand()*225,y-11,x+90,y+6,x-50,y+8);
    }
    for(let i=0;i<14;i++){
      const x=i*127-34, y=435+rand()*85;
      polygon(p[4],x-233,650,x,y,x+240,650);
      polygon('#d3eeff',x-70,y+65,x,y,x+45,y+41,x+4,y+20,x+6,y+44,x-22,y+33);
    }
    sea(575,1130);
    // Angular snow cornices above vertical blue rock faces and a fjord reflection.
    const cliff=(x,y,w,b,lit,dark,ice)=>{
      const pt=(u,v)=>[x+w*u,y+(b-y)*v];
      polygon(dark,...pt(-.48,1),...pt(-.31,.28),x,y,...pt(.19,.14),
        ...pt(.32,.46),...pt(.66,.81),...pt(1,1));
      polygon(lit,x,y,...pt(.19,.14),...pt(.32,.46),...pt(.66,.81),...pt(.24,.62),
        ...pt(.33,.91),...pt(.04,.56),...pt(.11,.46),...pt(-.08,.28));
      polygon(ice,...pt(-.31,.28),x,y,...pt(.19,.14),...pt(.32,.46),
        ...pt(.13,.22),...pt(.15,.32),...pt(.02,.13),...pt(-.07,.21),...pt(-.09,.14));
      polygon(dark+'68',...pt(-.48,1),...pt(1,1),...pt(.39,1.12),...pt(.56,1.15),
        ...pt(.07,1.29),...pt(-.38,1.22));
      for(let j=0;j<24;j++){
        const a=rand()*.79;
        const h=1.02+rand()*.085;
        line(lit+'85',1+rand()*2,...pt(a-.08-rand()*.15,h),...pt(a,h));
      }
    };
    cliff(384,323,382,600,'#5995ba','#366794','#e5f8ff');
    cliff(1380,240,-396,640,p[4],p[5],'#f6fbff');
    cliff(140,184,458,693,p[5],'#173b63','#9fc7df');
    cliff(1590,355,-340,762,p[5],p[6],'#6d9dbd');
    polygon(p[6],0,334,156,734,353,824,630,900,0,900);
    polygon('#bbeaff',750,722,806,675,850,704,882,723);
    polygon('#4b87ae',806,675,850,704,882,723,811,730,768,723,801,708);
    polygon('#2d597b88',766,729,874,728,806,756);
  }
  if(id==='grove'){
    backdrop(p[0],p[1],p[2],p[0]);
    glow(414,225,610,p[3]+'aa');
    for(let j=0;j<14;j++){
      const x=240+rand()*270;
      polygon('#fff7c510',x,0,x+40,0,x+540,830,x+400,850);
    }
    const pine=(x,y,h,fill)=>{
      const r=h*(.095+.08*rand()), pts=[x,y-h];
      for(let side of [1,-1]){
        if(side===-1)pts.push(x+.018*h,y,x+.018*h,y+h*.16,x-.018*h,y+h*.16,x-.018*h,y);
        for(let i=0;i<8;i++){
          const j=side>0?i:7-i, v=(j+1)/8, yy=y-h+h*v;
          const dx=r*(.26+.75*v)*side;
          const tier=[[x+dx*.72,yy-h*.062],[x+dx*.6,yy-h*.062],
            [x+dx,yy],[x+dx*.41,yy-h*.052]];
          if(side<0)tier.reverse();
          for(const point of tier)pts.push(...point);
        }
      }
      polygon(fill,...pts);
    };
    for(let layer=0;layer<5;layer++){
      const h=[42,65,94,156,302][layer], fill=['#78a99a',p[4],p[5],'#14464a',p[6]][layer];
      const base=x=>472+layer*112+sin(x/235+layer*2.6)*59-
        (120+layer*33)*Math.abs(x/800-1)**2;
      let hill=[-10,930];
      for(let x=-10;x<=1610;x+=12)hill.push(x,base(x));
      polygon(fill,...hill,1610,930);
      for(let x=-32;x<1650;x+=h*(.057+.14*rand())){
        const height=h*(.35+.66*rand());
        pine(x,base(x)+6,height,fill);
      }
      if(layer<4){
        g.fillStyle=ramp(0,200+layer*92,0,580+layer*92,'#d4ffeb00','#d4ffeba0');
        g.fillRect(0,0,1600,900);
      }
    }
    glow(445,540,355,'#ffe5ae50');
    for(let i=0;i<42;i++){
      const x=rand()*1600,y=485+rand()*440;
      if(Math.abs(x-800)>330){glow(x,y,14,'#ffed9055');circle(x,y,1+rand()*1.5,'#fff6af');}
    }
  }
  if(id==='sakura'){
    backdrop(p[0],p[1],p[2],'#753f6d');
    sun(1065,321,97);
    for(let i=0;i<5;i++){
      const pts=[0,900];
      for(let x=0;x<=1600;x+=10)pts.push(x,578+i*70+76*sin(x/245+i*3.53)+20*cos(x/119));
      polygon([p[4]+'44',p[4]+'87',p[5]+'88',p[5],p[6]][i],...pts,1600,900);
    }
    const petal=(x,y,a,r,c)=>{
      g.beginPath();g.ellipse(x,y,r,r*.54,a,0,PI*2);g.fillStyle=c;g.fill();
    };
    const buds=[];
    const branch=(x,y,ang,len,width,d)=>{
      const xx=x+len*cos(ang), yy=y+len*sin(ang);
      line(p[6],width,x,y,x+len*.42*cos(ang+.2),y+len*.42*sin(ang+.2),xx,yy);
      if(d<3)buds.push([xx,yy]);
      if(!d)return;
      branch(xx,yy,ang+rand()*.52-.24,len*.77,width*.64,d-1);
      branch(xx,yy,ang+(rand()>.5?.9:-.9),len*.62,width*.56,d-1);
    };
    g.lineCap='round';
    branch(-120,333,-.43,232,45,6);
    branch(-25,245,.31,135,19,5);
    branch(1690,-50,2.5,192,24,5);
    for(const [x,y] of buds){
      for(let j=0;j<6;j++){
        const dx=x+(rand()-.5)*56,dy=y+(rand()-.5)*51,r=3+rand()*8;
        const c=['#ee809d','#ffb5be','#ffe4d8','#df678e'][j%4];
        for(let f=0;f<5;f++){
          const a=PI*2*f/5+j;
          if(large||r>5)petal(dx+cos(a)*r*.77,dy+sin(a)*r*.77,a,r*.86,c);
        }
        circle(dx,dy,r*.27,'#bd486c');
      }
    }
    for(let i=0;i<110;i++){
      const x=rand()*1600;
      if(Math.abs(x-800)>260)petal(x,rand()*900,rand()*PI,rand()**3*12+2,'#ffd0d4b0');
    }
  }
  if(id==='copper'){
    backdrop(p[0],p[1],p[2],p[3]);
    sun(410,368,137);
    for(let i=0;i<26;i++){
      const x=rand()*1600,y=220+rand()*320;
      line(p[1]+'72',rand()*7,x,y,x+rand()*395,y);
    }
    for(let j=0;j<3;j++){
      const c=[p[4]+'b0',p[4],p[5]][j];
      for(let x=-40;x<1620;){
        const w=rand()*48+10,h=rand()**2*(56+162*Math.abs(x/800-1)),y=554+j*39-h;
        g.fillStyle=c;g.fillRect(x,y,w,674-y);
        if(rand()<.38){
          g.fillRect(x+w*.25,y-12,w*.48,12);
          line(c,2,x+w*.5,y-39,x+w*.5,y);
        }
        g.fillStyle=p[3]+'a3';
        for(let k=0;k<12;k++)g.fillRect(x+Math.floor(rand()*w/6)*6,y+rand()*h,3,1.6);
        x+=w+rand()*5;
      }
    }
    sea(674,410);
    const deck=x=>585+(x-1200)*.028;
    const cable=x=>x<202?283+(-x+202)*1.08:x>1290?165+(x-1290)*1.03:
      470-246*((x-746)/544)**2-(x-746)*.11;
    const iron=p[6];
    for(let x=-10;x<1600;x+=10)line(iron,4,x,cable(x),x+10,cable(x+10));
    for(let x=0;x<1600;x+=25)line(iron,1.8,x,cable(x),x,deck(x));
    line(iron,17,0,deck(0),1600,deck(1600));
    line(iron,3,0,deck(0)-15,1600,deck(1600)-15);
    for(const x of [202,1290]){
      const y=cable(x)-20;
      for(const d of [-1,1]){
        const k=x+d*22;
        polygon(iron,k-6,y,k+6,y,k+11,714,k-11,714);
        glow(k,y,14,'#ffb65f77');circle(k,y,2.2,p[3]);
      }
      for(let k=y+15;k<710;k+=91)line(iron,12,x-21,k,x+21,k);
      polygon(iron,x-51,732,x-42,689,x+42,689,x+51,732);
    }
    for(let x=6;x<1600;x+=36)circle(x,deck(x)-6,1.75,p[3]);
    polygon(iron,0,680,123,715,286,791,611,900,0,900);
    polygon(iron,1600,686,1380,817,1250,900,1600,900);
  }
  if(id==='iris'){
    backdrop(p[0],p[1],p[6]);
    glow(1225,251,740,'#a65aff87');glow(87,710,538,'#658fff98');
    flecks(2260,p[3]);
    for(const [x,y,r,a] of [[197,705,96,-.33],[1298,237,208,-.48]]){
      g.save();g.translate(x,y);g.rotate(a);
      glow(0,0,r*1.6,'#ccabff99');
      const rings=side=>{
        const steps=large?80:32;
        for(let i=0;i<steps;i++){
          const q=i/steps,b=r*(1.17+q*.85);
          if(q>.64&&q<.72)continue;
          g.beginPath();g.ellipse(0,0,b,b*.184,0,side*PI,(side+1)*PI);
          g.strokeStyle=q<.3?p[4]:p[3];
          g.lineWidth=(.3+.7*Math.abs(cos(q*27)))*r/steps;
          g.globalAlpha=(.28+.56*sin(q*13)**2)*(1-.5*q);
          g.stroke();
        }
        g.globalAlpha=1;
      };
      rings(1);
      const planet=g.createRadialGradient(r*.43,r*.38,r*.2,r*.26,r*.2,r*1.36);
      [p[0],p[6],p[1],p[2],p[3]].forEach((c,i)=>planet.addColorStop([0,.38,.69,.92,1][i],c));
      circle(0,0,r,planet);
      rings(0);g.restore();
    }
    for(const [x,y,r] of [[980,183,12],[336,294,21],[1291,677,29],[511,756,8]]){
      glow(x,y,r*3,p[4]+'67');
      circle(x,y,r,ramp(x-r,y-r,x+r,y+r,p[3],p[5],p[0]));
    }
    for(const [x,y] of [[190,134],[387,509],[961,548],[1458,637],[1178,763]]){
      glow(x,y,45,p[4]+'70');
      polygon(p[3],x,y-16,x+2,y-2,x+10,y,x+2,y+2,x,y+16,x-2,y+2,x-10,y,x-2,y-2);
    }
  }
  if(id==='tide'){
    backdrop(p[0],p[1],p[0]);
    glow(1411,204,600,p[2]+'36');glow(150,810,586,p[4]+'65');
    flecks(900,p[3]);
    const ribbon=(base,angle,amp,phase,body,edge)=>{
      const path=(t)=>{
        g.beginPath();
        const step=large?5:10;
        for(let x=0;x<=1600;x+=step){
          const u=x/1600;
          const y=base+angle*(u-.5)+t*145+amp*sin(u*6+phase+t*1.8)+
            46*cos(u*10+phase-t*2)+t*40*cos(phase+u*9);
          g.lineTo(x,y);
        }
      };
      path(0);g.lineTo(1600,910);g.lineTo(0,910);g.closePath();
      g.fillStyle=ramp(0,base-120,0,base+160,body,p[0]);g.fill();
      const count=large?42:16;
      g.strokeStyle=ramp(0,0,1600,0,edge,edge+'70',edge+'8a',edge);
      for(let i=0;i<count;i++){
        const t=i/count;
        path(t);g.lineWidth=i===0?3.6:large?1.2:2.8;
        g.globalAlpha=i===0?.97:(1-t)*.78;
        g.stroke();
      }
      g.globalAlpha=1;
    };
    ribbon(476,-420,112,4.3,p[5],p[2]);
    ribbon(543,194,145,5.3,p[4],p[3]);
    ribbon(622,-217,117,4.71,p[4],p[2]);
    ribbon(779,75,108,3.85,p[6],p[3]);
    ribbon(931,-137,140,4.33,p[0],p[4]);
    glow(1474,557,285,'#34ffff32');
  }
  return true;
}
