let vmBootDisplay;

function bootHomelab(display){
 if(booting)return;
 booting=true;
 setScreen(display,true,false);
 hint.textContent='Starting Homelab';

 const desktop=display.material.emissiveMap;
 const canvas=document.createElement('canvas');
 canvas.width=1024;
 canvas.height=576;
 const context=canvas.getContext('2d');
 const texture=new THREE.CanvasTexture(canvas);
 texture.colorSpace=desktop.colorSpace;
 texture.anisotropy=desktop.anisotropy;
 display.material.emissiveMap=texture;
 const duration=reduce.matches?350:1900;
 vmBootDisplay={desktop,context,texture,start:performance.now(),duration};

 if(!reduce.matches){
  const center=display.localToWorld(new THREE.Vector3(0,0,.002));
  const normal=new THREE.Vector3(0,0,1).transformDirection(display.matrixWorld);
  const tangent=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
  const fillDistance=Math.min(display.userData.width/(camera.aspect*2*tangent),display.userData.height/(2*tangent));
  moveCamera(center.clone().addScaledVector(normal,fillDistance*.88),center,duration-150);
 }
 draw();
 setTimeout(()=>{
  desktop.dispose();
  location.assign('https://auth.kirkbala.ca/xp-signin');
 },duration);
}

function paintVmWindow(now){
 if(!vmBootDisplay)return;
 const {desktop,context,texture,start,duration}=vmBootDisplay;
 const phase=THREE.MathUtils.clamp((now-start)/duration,0,1);
 const expand=reduce.matches?0:THREE.MathUtils.smoothstep(phase,.34,.86);
 const width=THREE.MathUtils.lerp(570,1024,expand);
 const height=THREE.MathUtils.lerp(352,576,expand);
 const left=(1024-width)/2;
 const top=(576-height)/2;
 const titleHeight=42*(1-expand);
 context.drawImage(desktop.image,0,0,1024,576);
 context.save();
 context.beginPath();
 context.roundRect(left,top,width,height,10*(1-expand));
 context.clip();
 context.fillStyle='#080d1b';
 context.fillRect(left,top,width,height);
 if(titleHeight>0){
  context.globalAlpha=1-expand;
  context.fillStyle='#293755';
  context.fillRect(left,top,width,titleHeight);
  context.fillStyle='#a4d1ff';
  context.fillRect(left+15,top+13,19,13);
  context.fillStyle='#edf4ff';
  context.font='600 18px system-ui';
  context.fillText('Homelab VM',left+46,top+27);
 }
 context.globalAlpha=1;
 context.textAlign='center';
 context.fillStyle='#eff3ff';
 context.font='700 50px system-ui';
 context.fillText('Homelab XP',512,275);
 context.fillStyle='#adbbd2';
 context.font='21px system-ui';
 context.fillText('Starting your desktop',512,313);
 round(context,420,345,184,12,6,'#27395b');
 round(context,420,345,184*Math.max(.07,phase),12,6,'#72b4f1');
 context.globalAlpha=THREE.MathUtils.smoothstep(phase,.85,1);
 context.fillStyle='#4569b1';
 context.fillRect(left,top,width,height);
 context.restore();
 texture.needsUpdate=true;
 if(phase<1)draw();
}
