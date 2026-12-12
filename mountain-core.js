'use strict';
((root)=>{
 const DURATION=20*60*1000, DEMO_DURATION=20*1000, TEST_DURATION=3*1000, LENGTH=12000;
 // Bodies overlap in depth; all heads point left rather than tiling a pyramid.
 const slots=[{x:237,y:211},{x:244,y:216},{x:251,y:221},{x:239,y:205},{x:247,y:210},{x:240,y:199},{x:248,y:204},{x:241,y:193},{x:249,y:198},{x:244,y:187}].map((slot,i)=>({...slot,layer:i<3?0:i<5?1:i<7?2:i<9?3:4}));
 function advance(elapsed,dt,held,duration=DURATION){return Math.min(duration,Math.max(0,elapsed)+(held?Math.max(0,Math.min(dt,100)):0));}
 function slope(x){return 220-x*.25+Math.sin(x/350)*7+Math.sin(x/63)*1.6;}
 function summitGround(x){return 209+(x-240)*(x-240)*.00016+Math.sin(x/95)*2;}
 function entryX(index){return slots[index].x-17;}
 function constrainWalker(x){const px=Math.max(42,Math.min(438,x));return {x:px,y:summitGround(px)};}
 function readSave(raw,duration){try{const s=JSON.parse(raw);if(!s||s.version!==1||s.duration!==duration||!Number.isInteger(s.person)||s.person<0||s.person>9||!Number.isFinite(s.elapsed)||s.elapsed<0||s.elapsed>duration)return null;return {person:s.person,elapsed:s.elapsed};}catch{return null;}}
 function withinSlot(point,index){return !!slots[index]&&Math.abs(point.x-entryX(index))<12&&Math.abs(point.y-summitGround(point.x))<5;}
 const api={DURATION,DEMO_DURATION,TEST_DURATION,LENGTH,slots,advance,slope,summitGround,entryX,constrainWalker,readSave,withinSlot};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.MountainCore=api;
})(typeof window!=='undefined'?window:globalThis);
