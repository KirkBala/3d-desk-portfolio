const monitorControls={
 back:[792,18,1000,70],
 primary:[22,25,166,132],
 menuPrimary:[291,348,733,410],
 menuBack:[291,421,733,478],
};

function monitorTaskbarSlot(index,count){
 const left=512-count*25+index*50+2;
 return [left,527,left+46,571];
}

function monitorTaskbar(display){
 const homelab=display?.userData.action==='main';
 const apps=homelab?[]:portfolioTasks(display);
 const count=2+(homelab?1:apps.length);
 return {
  start:monitorTaskbarSlot(0,count),
  search:monitorTaskbarSlot(1,count),
  taskView:homelab?monitorTaskbarSlot(2,count):null,
 };
}

const portfolioShortcuts=[
 {id:'portfolio-projects',label:'Projects',bounds:[22,24,144,128]},
 {id:'portfolio-about',label:'about_me.txt',bounds:[148,24,270,128]},
 {id:'portfolio-resume',label:'resume.md',bounds:[274,24,396,128]},
];

for(const shortcut of document.querySelectorAll('.portfolio-launchers button')){
 shortcut.addEventListener('click',event=>{
  if(!intro.done||booting)return;
  const display=displays.find(screen=>screen.userData.action==='right');
  if(!display)return;
  event.preventDefault();
  root.tabIndex=-1;
  root.focus({preventScroll:true});
  activate(display);
  useDesktopPortfolio(display,shortcut.dataset.portfolioApp);
 },{capture:true});
}

let hoveredShortcut;
let deskHoverTarget;
let deskHoverMeshes=[];

function updateDeskHover(event,hit,action){
 let target,meshes;
 if(event?.pointerType==='mouse'&&intro.done&&!tween&&!booting){
  if(action==='torch'){
   target=torchSurfaces[0];
   meshes=torchSurfaces;
  }else if(action==='focus'){
   target=hit.object;
   meshes=[target.children.find(child=>child.name==='Curved monitor polymer enclosure')??target];
  }else if(action==='inspect-pc'){
   target=hit.object;
   meshes=[target];
  }
 }
 if(target===deskHoverTarget)return;
 deskHoverTarget=target;
 deskHoverMeshes=meshes??[];
 draw();
}

function updateDesktopShortcutHover(hit){
 const display=!tween&&!booting&&hit?.object===focus?focus:null;
 let next;
 if(display&&!display.userData.startOpen){
  const point={x:hit.uv.x*1024,y:(1-hit.uv.y)*576};
  if(display.userData.action==='main'){
   if(inside(point,monitorControls.primary))next=monitorControls.primary;
  }else if(!desktopPortfolioAction(point,display)){
   next=portfolioShortcuts.find(app=>inside(point,app.bounds))?.bounds;
  }
 }
 if(next===hoveredShortcut)return;
 hoveredShortcut=next;
 if(focus&&!booting){
  focus.material.emissiveMap?.userData.paintWallpaper?.(reduce.matches?undefined:performance.now());
  draw();
 }
}

function monitorAction(hit,display){
 if(!hit||booting)return null;
 if(hit.object.userData.torch)return 'torch';
 if(hit.object===pcGlass)return pcFocused?null:'inspect-pc';
 if(hit.object!==display)return 'focus';
 const point={x:hit.uv.x*1024,y:(1-hit.uv.y)*576};
 const taskbar=monitorTaskbar(display);
 if(inside(point,taskbar.start)||inside(point,taskbar.search))return 'menu';
 if(display.userData.startOpen){
  if(inside(point,monitorControls.menuPrimary))return 'primary';
  return 'dismiss';
 }
 if(taskbar.taskView&&inside(point,taskbar.taskView))return 'back';
 if(display.userData.action==='right'){
  const windowAction=desktopPortfolioAction(point,display);
  if(windowAction)return windowAction;
  const shortcut=portfolioShortcuts.find(app=>inside(point,app.bounds));
  if(shortcut)return shortcut.id;
 }
 if(display.userData.action==='main'&&inside(point,monitorControls.primary))return 'primary';
 return null;
}

function openMonitorPrimary(display){
 if(display.userData.action==='main'){
  bootHomelab(display);
 }else{
  const homelab=displays.find(screen=>screen.userData.action==='main');
  if(homelab)activate(homelab);
 }
}

function screenTexture(kind,zoomed=false,menu=false){
 const canvas=document.createElement('canvas');
 canvas.width=2048;
 canvas.height=1152;
 const overlay=document.createElement('canvas');
 overlay.width=canvas.width;
 overlay.height=canvas.height;
 const ctx=overlay.getContext('2d');
 ctx.scale(2,2);
 const homelab=kind==='main';
 const desktop=displays.find(screen=>screen.userData.action===kind);
 const taskbar=monitorTaskbar(desktop??{userData:{action:kind}});
 const action=homelab?'Open Homelab':'Switch to Homelab';
 const skin='#a5d7ff';
 const now=new Date();
 function text(label,x,y,size=20,color='#f1f5fb',weight=500){
  ctx.fillStyle=color;
  ctx.font=weight+' '+size+'px system-ui, sans-serif';
  ctx.fillText(label,x,y);
 }
 function panel(x,y,w,h,corner,fill,line){
  round(ctx,x,y,w,h,corner,fill);
  ctx.strokeStyle=line;
  ctx.lineWidth=1.4;
  ctx.stroke();
 }
 function button([x,y,right,bottom],label){
  panel(x,y,right-x,bottom-y,11,'#253247','#d4e8ff40');
  const size=bottom-y<38?16:20;
  text(label,x+19,y+(bottom-y)/2+size*.34,size,'#f5f7ff',650);
 }
 function serverRackIcon(x,y,size,color){
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(size/48,size/48);
  // Two stacked 1U server rack units with status LEDs and drive vents.
  for(const top of [4,25]){
   panel(2,top,44,17,3,'#1a2b40',color);
   ctx.fillStyle='#ffe1ad';
   ctx.fillRect(7,top+6,10,5);
   ctx.fillStyle='#7298c4';
   ctx.fillRect(21,top+7,12,3);
   ctx.fillStyle='#6ef2a8';
   ctx.beginPath();
   ctx.arc(39,top+8.5,2.5,0,Math.PI*2);
   ctx.fill();
  }
  ctx.restore();
 }
 function centered(label,x,y,size=18){
  ctx.save();
  ctx.textAlign='center';
  ctx.shadowColor='#000';
  ctx.shadowBlur=5;
  text(label,x,y,size,'#f1f5fb',550);
  ctx.restore();
 }
 function launcherIcon(x,y){
  const colors=['#8ad4ff','#64a6f0','#4f96e8'];
  for(let i=0;i<3;i++)round(ctx,x+(i%2)*12,y+Math.floor(i/2)*12,10,10,2,colors[i]);
  round(ctx,x+12,y+12,10,10,5,'#b6edff');
 }
 function taskIcon([x,y,right,bottom],active,drawIcon){
  if(active)panel(x,y,right-x,bottom-y,9,'#8cb9ed37','#bdddff52');
  drawIcon((x+right)/2,(y+bottom)/2);
 }
 if(!menu&&!homelab){
  ctx.save();
  const fade=ctx.createRadialGradient(139,290,24,139,290,140);
  fade.addColorStop(0,'#080d1e9c');
  fade.addColorStop(1,'#080d1e00');
  ctx.fillStyle=fade;
  ctx.fillRect(0,150,280,280);
  ctx.textAlign='center';
  ctx.shadowColor='#000';
  ctx.shadowBlur=7;
  text(monitorDay.format(now).toUpperCase(),139,248,13,'#f5ecb3',700);
  const clock=monitorLargeTime.formatToParts(now);
  const digits=clock.filter(part=>part.type!=='dayPeriod').map(part=>part.value).join('').trim();
  const period=clock.find(part=>part.type==='dayPeriod')?.value;
  text(digits,139,304,55,'#fff6d9',300);
  ctx.fillStyle='#e4d25c';
  ctx.fillRect(110,317,58,1.5);
  text([monitorLongDate.format(now),period].filter(Boolean).join('  /  '),139,340,14,'#f5ecb3',550);
  ctx.restore();
 }
 if(homelab){
  serverRackIcon(67,38,54,skin);
  centered('Homelab',94,114);
 }else{
  for(const [index,{label,bounds:[x,y,right]}] of portfolioShortcuts.entries()){
   const center=(x+right)/2;
   if(index===0){
    round(ctx,center-21,y+20,23,15,4,'#e8b454');
    panel(center-24,y+28,48,31,5,'#f5ca68','#fff3b786');
    round(ctx,center-21,y+36,42,22,4,'#d59a39');
   }else if(index===1){
    ctx.fillStyle='#e6f2ff';
    ctx.beginPath();
    ctx.moveTo(center-17,y+15);
    ctx.lineTo(center+6,y+15);
    ctx.lineTo(center+17,y+26);
    ctx.lineTo(center+17,y+61);
    ctx.lineTo(center-17,y+61);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle='#a2bedf';
    ctx.beginPath();
    ctx.moveTo(center+6,y+15);
    ctx.lineTo(center+17,y+26);
    ctx.lineTo(center+6,y+26);
    ctx.closePath();
    ctx.fill();
    for(const line of [32,39,46])ctx.fillRect(center-10,y+line,20,2);
   }else{
    ctx.fillStyle='#f4f6fb';
    ctx.beginPath();
    ctx.moveTo(center-17,y+15);
    ctx.lineTo(center+6,y+15);
    ctx.lineTo(center+17,y+26);
    ctx.lineTo(center+17,y+61);
    ctx.lineTo(center-17,y+61);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle='#c4cad6';
    ctx.beginPath();
    ctx.moveTo(center+6,y+15);
    ctx.lineTo(center+17,y+26);
    ctx.lineTo(center+6,y+26);
    ctx.closePath();
    ctx.fill();
    round(ctx,center-10,y+30,20,2,1,'#27272a');
    for(const line of [37,43,49])ctx.fillRect(center-10,y+line,20,1.5);
   }
   centered(label,center,y+83);
  }
 }
 const tray=ctx.createLinearGradient(0,521,0,576);
 tray.addColorStop(0,'#121b2dd9');
 tray.addColorStop(1,'#0b1323fa');
 ctx.fillStyle=tray;
 ctx.fillRect(0,521,1024,55);
 ctx.fillStyle='#c0dbfc39';
 ctx.fillRect(0,521,1024,1);
 taskIcon(taskbar.start,menu,(x,y)=>launcherIcon(x-11,y-11));
 taskIcon(taskbar.search,false,(x,y)=>{
  ctx.save();
  ctx.strokeStyle='#e4efff';
  ctx.lineWidth=2.5;
  ctx.lineCap='round';
  ctx.beginPath();
  ctx.arc(x-3,y-3,6.75,0,Math.PI*2);
  ctx.moveTo(x+2,y+2);
  ctx.lineTo(x+9,y+9);
  ctx.stroke();
  ctx.restore();
 });
 if(taskbar.taskView)taskIcon(taskbar.taskView,false,(x,y)=>{
  panel(x-15,y-9,23,17,3,'#233e5f','#9bc8f6');
  panel(x-7,y-5,23,17,3,'#395c87','#bfdffc');
 });
 ctx.save();
 ctx.textAlign='right';
 text(monitorTime.format(now),1005,544,17,'#e7efff',550);
 text(monitorDate.format(now),1005,565,16,'#d3e0f5',500);
 ctx.restore();

 if(!homelab&&zoomed&&!menu){
  paintPortfolioWindows(ctx,desktop,{text,panel});
 }
 if(menu&&zoomed){
  panel(268,275,488,155,18,'#152137fb','#cadfff52');
  launcherIcon(292,302);
  text('Start',329,322,24,'#f5f7ff',700);
  text('Pinned',633,321,16,'#c7d8ef',600);
  button(monitorControls.menuPrimary,action);
 }

 const texture=new THREE.CanvasTexture(canvas);
 texture.colorSpace=THREE.SRGBColorSpace;
 texture.anisotropy=renderer?Math.min(8,renderer.capabilities.getMaxAnisotropy()):1;
 const screen=canvas.getContext('2d');
 texture.userData.paintWallpaper=(time)=>{
  screen.setTransform(2,0,0,2,0,0);
  if(!paintReferenceWallpaper(screen,kind,time)){
   const gradient=screen.createLinearGradient(0,0,1000,560);
   gradient.addColorStop(0,'#102233');
   gradient.addColorStop(1,'#30466b');
   screen.fillStyle=gradient;
   screen.fillRect(0,0,1024,576);
  }
  if(zoomed&&!menu&&focus?.userData.action===kind&&hoveredShortcut){
   const [left,top,right,bottom]=hoveredShortcut;
   const x=(left+right)/2,y=(top+bottom)/2,radius=Math.max(right-left,bottom-top)*.66;
   const glow=screen.createRadialGradient(x,y,4,x,y,radius);
   glow.addColorStop(0,'#b8d8ff44');
   glow.addColorStop(1,'#b8d8ff00');
   screen.fillStyle=glow;
   screen.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  screen.drawImage(overlay,0,0,1024,576);
  texture.needsUpdate=true;
 };
 texture.userData.paintWallpaper();
 return texture;
}

const monitorTime=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'});
const monitorDate=new Intl.DateTimeFormat(undefined,{year:'numeric',month:'numeric',day:'numeric'});
const monitorDay=new Intl.DateTimeFormat(undefined,{weekday:'long'});
const monitorLongDate=new Intl.DateTimeFormat(undefined,{month:'long',day:'numeric',year:'numeric'});
const monitorLargeTime=new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit',hour12:true});

function startMonitorClock(){
 let timer;
 let previous=Math.floor(Date.now()/60000);
 function refresh(){
  clearTimeout(timer);
  if(document.hidden)return;
  const now=Date.now();
  const minute=Math.floor(now/60000);
  if(minute!==previous&&!booting){
   previous=minute;
   for(const display of displays)setScreen(display,display===focus,display.userData.startOpen);
  }
  timer=setTimeout(refresh,60000-now%60000+40);
 }
 document.addEventListener('visibilitychange',refresh);
 refresh();
}
