'use strict';
(()=>{
 const cover=document.getElementById('cover'),stage=document.getElementById('stage'),main=document.querySelector('main');
 function fit(){main.style.setProperty('--scene-height',(main.clientWidth*270/480)+'px');}fit();addEventListener('resize',fit);
 document.getElementById('start').onclick=()=>{cover.hidden=true;stage.hidden=false;document.getElementById('back').focus();};
 document.getElementById('back').onclick=()=>{stage.hidden=true;cover.hidden=false;document.getElementById('start').focus();};
})();
