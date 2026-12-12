'use strict';
(() => {
  const groups={intro:['01','02'],requirements:['03','04'],preparation:['05','06'],workshop:['07'],washing:['08','09'],result:['10','11']};
  const pauses={'01':400,'02':650,'03':500,'04':850,'05':350,'06':750,'07':750,'10':500,'11':600};
  const buffers=new Map();let context,gain,scene='',generation=0,timer,current,muted=false;
  window.washingNarrationSpeaking=false;
  function load(key){if(!context)return Promise.reject(new Error('Audio not unlocked'));if(!buffers.has(key))buffers.set(key,fetch(`assets/washing/narration-news-revised/${key}.mp3?v=audio3`).then(r=>{if(!r.ok)throw new Error('Missing narration');return r.arrayBuffer();}).then(bytes=>context.decodeAudioData(bytes)).catch(e=>{buffers.delete(key);throw e;}));return buffers.get(key);}
  function unlock(){if(!context){const Engine=window.AudioContext||window.webkitAudioContext;if(!Engine)return;context=new Engine();gain=context.createGain();gain.gain.value=muted?0:.94;gain.connect(context.destination);const silent=context.createBufferSource();silent.buffer=context.createBuffer(1,1,context.sampleRate);silent.connect(gain);silent.start();for(const key of Object.values(groups).flat())load(key).catch(()=>{});}context.resume().catch(()=>{});}
  // Unlock once inside a real user gesture; subsequent scene playback uses this context.
  document.addEventListener('pointerdown',unlock,{capture:true});document.addEventListener('keydown',unlock,{capture:true});
  function stop(){generation++;clearTimeout(timer);if(current){current.onended=null;try{current.stop();}catch{}current.disconnect();}current=null;window.washingNarrationSpeaking=false;}
  function playGroup(key){stop();if(!groups[key])return;const token=generation;let index=0;
    async function next(){if(token!==generation)return;if(muted||document.hidden||!context||context.state!=='running'||!document.getElementById('stage-card').hidden){timer=setTimeout(next,120);return;}if(index>=groups[key].length){if(key!=='washing')return;index=0;}const clip=groups[key][index++];let buffer;try{buffer=await load(clip);}catch{if(token===generation)timer=setTimeout(next,200);return;}if(token!==generation)return;const source=context.createBufferSource();source.buffer=buffer;source.connect(gain);current=source;source.onended=()=>{source.disconnect();if(token!==generation)return;if(current===source)current=null;window.washingNarrationSpeaking=false;timer=setTimeout(next,key==='washing'?2200:pauses[clip]);};window.washingNarrationSpeaking=!muted;source.start();}
    timer=setTimeout(next,180);
  }
  const visible=id=>!document.getElementById(id).hidden;
  function update(){const machine=document.getElementById('machine');const key=visible('result')?'result':visible('workshop')?machine.classList.contains('washing')?machine.classList.contains('draining')?'draining':'washing':machine.classList.contains('finished')?'finished':'workshop':visible('preparation')?'preparation':visible('intro')?document.getElementById('intro-copy').classList.contains('requirements')?'requirements':'intro':'cover';if(key!==scene){scene=key;playGroup(key);}}
  document.getElementById('sound').addEventListener('click',()=>{muted=document.getElementById('sound').getAttribute('aria-pressed')==='false';if(gain)gain.gain.setTargetAtTime(muted?0:.94,context.currentTime,.02);window.washingNarrationSpeaking=!muted&&!!current;if(!muted)unlock();});
  document.addEventListener('visibilitychange',()=>{if(!context)return;if(document.hidden){context.suspend().catch(()=>{});window.washingNarrationSpeaking=false;}else{context.resume().catch(()=>{});window.washingNarrationSpeaking=!muted&&!!current;}});
  new MutationObserver(update).observe(document.querySelector('main'),{subtree:true,attributes:true,attributeFilter:['hidden','class']});addEventListener('pagehide',stop);update();
})();
