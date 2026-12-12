'use strict';
(()=>{
 const outfits=[
  {name:'淺色西裝外套',detail:'深色有領上衣、深色寬褲',shirt:'#343631',coat:'#c9c6b7',pants:'#343833',hair:0},
  {name:'深色敞開外搭',detail:'淺色上衣、較淺長褲',shirt:'#e1dfcf',coat:'#353b34',pants:'#999b8b',hair:2},
  {name:'淺色短袖上衣',detail:'深色寬鬆長褲',shirt:'#e0ddcd',coat:null,pants:'#545c50',hair:2},
  {name:'花紋短袖上衣',detail:'深色長褲、腰帶',shirt:'#8c9080',coat:null,pants:'#3e463c',hair:2},
  {name:'多口袋工裝外套',detail:'深色內搭、淺色長褲',shirt:'#343b33',coat:'#687263',pants:'#cac9b6',hair:0},
  {name:'深色翻領上衣',detail:'寬鬆長褲',shirt:'#57614f',coat:null,pants:'#777f6c',hair:-1},
  {name:'深色皮夾克式外套',detail:'淺色牛仔褲、腰帶',shirt:'#303a31',coat:'#495549',pants:'#a6ac9a',hair:0},
  {name:'敞開格紋襯衫',detail:'深色圓領上衣、牛仔長褲',shirt:'#454d43',coat:'#a3a48d',pants:'#929a88',hair:2},
  {name:'深色寬鬆外套',detail:'深色有領內搭、深色長褲',shirt:'#4b5144',coat:'#303a32',pants:'#434f42',hair:3},
  {name:'深色高領上衣',detail:'寬鬆褶裥長褲、墨鏡',shirt:'#4a5548',coat:null,pants:'#343e35',hair:1},
 ];
 const cache=new Map(),proneCache=new Map();
 const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
 const mix=(a,b,t)=>a+(b-a)*t;
 function proneSprite(id,ghost=false){
  const key=id+':'+ghost;if(proneCache.has(key))return proneCache.get(key);
  const c=document.createElement('canvas');c.width=44;c.height=14;const a=c.getContext('2d');
  const r=(col,x,y,w,h)=>{a.fillStyle=col;a.fillRect(x,y,w,h);};
  const skin='#d3bc9a',shade='#ac9579',lit='#ddc7a5';
  r(skin,1,6,6,5);r(shade,5,10,4,2);r(skin,6,6,4,4);
  r(shade,9,4,7,7);r(skin,11,3,9,7);r(lit,13,2,8,3);
  r(skin,19,4,9,7);r(shade,22,9,7,2);r(lit,22,4,5,2);
  r(skin,27,6,8,3);r(skin,34,7,7,2);r(shade,28,10,8,2);r(skin,35,11,7,2);
  r(shade,10,10,12,2);r(skin,8,11,5,2);r(skin,5,11,4,1);
  r(lit,10,3,4,3);r(shade,1,10,4,1);
  if(outfits[id].hair>=0){r('#3a3c32',1,5,5,2);r('#3a3c32',0,7,2,3);if(outfits[id].hair>1)r('#3a3c32',1,10,3,1);}
  if(ghost){const data=a.getImageData(0,0,44,14),out=a.createImageData(44,14);for(let y=0;y<14;y++)for(let x=0;x<44;x++){const p=(y*44+x)*4;if(!data.data[p+3])continue;const edge=x===0||y===0||x===43||y===13||!data.data[p-1]||!data.data[p+7]||!data.data[p-44*4+3]||!data.data[p+44*4+3];if(edge&&(x+y)%3!==0){out.data[p]=226;out.data[p+1]=222;out.data[p+2]=188;out.data[p+3]=215;}}a.putImageData(out,0,0);}
  proneCache.set(key,c);return c;
 }
 function person(g,id,x,y,opts={}){
  const o=outfits[id],scale=opts.scale||1,nude=!!opts.nude,walk=opts.walk||0,climbing=!!opts.climbing;
  if(opts.prone){g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);g.drawImage(proneSprite(id,!!opts.ghost),-22,-13);g.restore();return;}
  const moving=walk!==0,frame=moving?((Math.floor(walk/(Math.PI*2)*8)%8)+8)%8:0,angle=frame*Math.PI/4;
  const key=[id,nude,climbing,moving,frame].join(':');let c=cache.get(key);
  if(!c){c=document.createElement('canvas');c.width=24;c.height=38;const a=c.getContext('2d');
   const r=(col,x,y,w,h)=>{a.fillStyle=col;a.fillRect(Math.round(x),Math.round(y),w,h)};
   const limb=(col,x1,y1,x2,y2,width=3)=>{const n=Math.ceil(Math.max(Math.abs(x2-x1),Math.abs(y2-y1)));for(let i=0;i<=n;i++){const t=n?i/n:0;r(col,mix(x1,x2,t),mix(y1,y2,t),width,width);}};
   const skin='#d1b997',shade='#ac9275',hair='#34372e',bob=moving?Math.round(Math.cos(angle*2)*.65):0,lean=climbing?2:0;
   if(climbing){const stride=moving?Math.sin(angle)*4:1;const feet=[{x:6-stride,y:34+(stride>0?0:-2),lift:moving?Math.max(0,-Math.cos(angle))*3:0},{x:11+stride,y:32,lift:moving?Math.max(0,Math.cos(angle))*3:0}];feet.forEach((f,i)=>{const kneeX=10+(f.x-10)*.55+2,kneeY=27-f.lift*.7,col=nude?(i?skin:shade):o.pants;limb(col,9+i*2,22+bob,kneeX,kneeY,3);limb(col,kneeX,kneeY,f.x,f.y-f.lift,3);r(nude?col:'#2b342b',f.x,f.y-f.lift+2,4,2);});}
   else{const step=moving?Math.round(Math.sin(angle)*2):0;r(nude?skin:o.pants,6-step,25,3,10);r(nude?shade:o.pants,11+step,25,3,10);r(nude?skin:'#2c342d',5-step,35,4,2);r(nude?shade:'#2c342d',11+step,35,4,2);}
   if(nude){r(skin,6+lean,12+bob,8,8);r(skin,7+lean,20+bob,6,6);r(shade,6+lean,14+bob,1,5);if(climbing){limb(skin,6+lean,13+bob,4,21,2);limb(skin,14+lean,13+bob,18,19,2);}else{r(skin,3,13,2,8);r(skin,4,20,2,5);r(shade,15,13,2,8);r(skin,14,20,2,5);}}
   else{r(o.coat||o.shirt,5+lean,12+bob,10,13);r(o.shirt,8+lean,12+bob,4,12);
    if(o.coat){r(o.coat,5+lean,12+bob,3,12);r(o.coat,12+lean,12+bob,3,12);r('#aaa991',7+lean,13+bob,1,8);if(id===4){r('#424e40',5+lean,17+bob,3,3);r('#424e40',12+lean,17+bob,3,3);}if(id===7){for(let v=13;v<24;v+=4)r('#5f6b58',5+lean,v+bob,3,1);r('#cbc7ae',5+lean,12+bob,1,12);r('#cbc7ae',13+lean,12+bob,1,12);}}
    if(id===3)for(let v=13;v<24;v+=3){r('#c0bfa6',6+lean,v+bob,2,1);r('#495647',11+lean,v+1+bob,2,1);}
    if(id===3||id===6||id===7){r('#323b31',6+lean,24+bob,8,1);r('#c2b493',10+lean,24+bob,1,1);}
    if(id===5||id===8){r('#bec0a6',8+lean,13+bob,1,2);r('#303d30',11+lean,13+bob,1,2);}
    const short=id===2||id===3,arm=o.coat||o.shirt;if(climbing){const swing=moving?Math.sin(angle)*2:0;limb(arm,5+lean,13+bob,4-swing,18+bob,2);limb(short?skin:arm,4-swing,18+bob,7-swing,23+bob,2);r(skin,7-swing,23+bob,2,2);limb(arm,14+lean,13+bob,17+swing,18+bob,2);limb(short?skin:arm,17+swing,18+bob,19+swing,16+bob,2);r(skin,19+swing,16+bob,2,2);}else{r(arm,3,13,3,short?5:10);r(skin,3,short?18:23,3,short?7:2);r(arm,15,13,3,short?5:10);r(shade,15,short?18:23,3,short?7:2);}
   }
   r(shade,9+lean,10+bob,3,3);r(skin,7+lean,4+bob,7,7);r(shade,14+lean,7+bob,1,3);
   if(o.hair>=0){r(hair,6+lean,3+bob,9,3);r(hair,6+lean,5+bob,2,3);if(o.hair===1){r(hair,5+lean,3+bob,2,3);r(hair,14+lean,4+bob,2,3);}if(o.hair>=2){r(hair,5+lean,5+bob,2,8);r(hair,14+lean,5+bob,2,8);}if(o.hair===3){r(hair,7+lean,5+bob,4,3);r(hair,13+lean,10+bob,3,4);}}
   if(climbing){r('#454938',13+lean,8+bob,1,1);r(skin,14+lean,8+bob,2,2);}else{r('#454938',9+lean,8+bob,1,1);r('#454938',12+lean,8+bob,1,1);}
   r(shade,11+lean,11+bob,2,1);if(id===9){r('#222c25',8+lean,7+bob,6,2);r('#71796b',10+lean,7+bob,1,1);}cache.set(key,c);
  }
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale,scale);g.drawImage(c,-10,-37);g.restore();
 }
 function groundAt(sx,worldX,worldY,summitMix){return mix(MountainCore.slope(sx+worldX)-worldY,MountainCore.summitGround(sx),summitMix);}
 function landscape(g,worldX=0,worldY=0,progress=0,summitMix=0,cloudTime=performance.now()/1000){
  summitMix=Number(summitMix);g.fillStyle='#c3c6ba';g.fillRect(0,0,480,270);
  const ridge=(base,amplitude,color,parallax,seed)=>{g.fillStyle=color;g.beginPath();g.moveTo(0,270);const shift=worldX*parallax;for(let sx=-4;sx<=484;sx+=4){const wx=sx+shift,part=Math.floor(wx/72),f=(wx/72)-part,ease=f*f*(3-2*f),h=(hash(part+seed)*(1-ease)+hash(part+seed+1)*ease)*amplitude;g.lineTo(sx,Math.round(base-h));}g.lineTo(480,270);g.closePath();g.fill();};
  // Thin irregular veils drift independently of the camera, even when walking stops.
  g.save();for(let k=0;k<3;k++){const center=((80+k*230+cloudTime*.45-worldX*.008)%720+720)%720-100,width=[104,78,126][k],cy=32+k*19;for(const cx of [center,center-720])for(let layer=0;layer<3;layer++){g.globalAlpha=[.1,.15,.09][layer];g.fillStyle=layer===1?'#e0e0d1':'#d0d2c5';for(let dx=-width;dx<=width;dx+=2){const u=dx/width,profile=Math.pow(Math.max(0,1-u*u),1.7),thickness=Math.max(0,Math.round(profile*(5+layer*2)+(hash(dx+k*43)*2-1)));if(thickness){const y=cy+layer*2+Math.sin(dx/29+k)*2;g.fillRect(Math.round(cx+dx),Math.round(y-thickness/2),2,thickness);}}}}g.restore();
  ridge(118,58,'#b4b8ac',.018,10);ridge(149,70,'#9fa897',.045,120);ridge(180,62,'#899784',.09,31);
  const ground=sx=>groundAt(sx,worldX,worldY,summitMix);g.fillStyle='#8b9275';g.beginPath();g.moveTo(0,270);for(let sx=0;sx<=480;sx+=2)g.lineTo(sx,Math.round(ground(sx)));g.lineTo(480,270);g.fill();
  const colors=['#a6a783','#748064','#939d79','#68775d','#b2aa82','#7e8c6c'];
  for(let gx=Math.floor(worldX/10)*10;gx<worldX+490;gx+=10){const sx=Math.floor(gx-worldX),top=ground(sx),n=Math.floor(gx/10),rows=Math.ceil((278-top)/9);for(let row=0;row<rows;row++){const h=hash(n*19+row*87),sy=Math.round(top+row*9+3+h*6),px=sx+Math.floor(h*7),height=3+Math.floor(hash(n+row*37)*5);g.fillStyle=colors[Math.floor(h*colors.length)];g.fillRect(px,sy-height,1,height);g.fillRect(px-2,sy-height+2,1,Math.max(1,height-2));g.fillRect(px+2,sy-height+1,1,Math.max(1,height-1));if(h>.65){g.fillStyle='#b2b18b';g.fillRect(px,sy-height,1,2);}}}
 }
 window.MountainArt={person,landscape,outfits,groundAt};
})();
