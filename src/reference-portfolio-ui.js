const portfolioWindowBounds=[48,84,976,510];
const portfolioClose=[922,85,975,118];
const portfolioMinimize=[806,85,861,118];
const portfolioMaximize=[864,85,919,118];
const portfolioWorkArea=[0,0,1024,521];
function portfolioTasks(display){
 const apps=display?.userData.portfolioApps;
 const shortcuts=portfolioShortcuts.filter(shortcut=>apps?.has(shortcut.id));
 return shortcuts.map((shortcut,index)=>({shortcut,bounds:monitorTaskbarSlot(index+2,shortcuts.length+2)}));
}
let portfolioDrag;
let portfolioHover;
let suppressPortfolioClick=false;

function portfolioFrame(state){
 return state.maximized?portfolioWorkArea:state.frame;
}

function portfolioRelativePoint(point,state){
 const [x,y,right,bottom]=portfolioFrame(state);
 const [lx,ly,lr,lb]=portfolioWindowBounds;
 return {x:lx+(point.x-x)*(lr-lx)/(right-x),y:ly+(point.y-y)*(lb-ly)/(bottom-y)};
}

function paintPortfolioWindows(ctx,display,helpers){
 const state=display?.userData.portfolio;
 if(!display)return;
 const apps=display.userData.portfolioApps;
 const visible=[...(apps?.values()??[])].filter(app=>!app.minimized&&app!==state);
 if(state)visible.push(state);
 for(const window of visible){
  const [x,y,right,bottom]=portfolioFrame(window);
  const [lx,ly,lr,lb]=portfolioWindowBounds;
  ctx.save();
  ctx.translate(x,y);
  ctx.scale((right-x)/(lr-lx),(bottom-y)/(lb-ly));
  ctx.translate(-lx,-ly);
  paintDesktopPortfolio(ctx,window,helpers);
  ctx.restore();
 }
 for(const {shortcut,bounds:[x,y,right,bottom]} of portfolioTasks(display)){
  const active=state?.app===shortcut.id;
  const center=(x+right)/2;
  const hover=portfolioHover==='portfolio-task-'+portfolioShortcuts.indexOf(shortcut);
  if(active||hover)round(ctx,x,y,right-x,bottom-y,6,active?'#cfdef529':'#cfdef51a');
  if(shortcut.id==='portfolio-projects'){
   round(ctx,center-13,y+10,12,8,2,'#d39843');
   round(ctx,center-14,y+15,28,17,3,'#f3bd5f');
   round(ctx,center-12,y+20,24,11,2,'#e6a94f');
  }else if(shortcut.id==='portfolio-resume'){
   round(ctx,center-9,y+9,18,24,3,'#f4f6fb');
   ctx.fillStyle='#52525b';
   for(const line of [15,20,25])ctx.fillRect(center-5,y+line,10,1.5);
  }else{
   round(ctx,center-9,y+9,18,24,3,'#dceaff');
   ctx.fillStyle='#7694be';
   for(const line of [16,21,26])ctx.fillRect(center-5,y+line,10,1.5);
  }
  const underline=active?16:7;
  round(ctx,center-underline/2,bottom-5,underline,2,1,active?'#a7d0ff':'#9ca8ba');
  if(hover){
   const w=shortcut.label.length*8+22;
   helpers.panel(center-w/2,489,w,30,5,'#262b35','#5b6679');
   helpers.text(shortcut.label,center-w/2+10,509,14,'#f1f5fb',550);
  }
 }
}

function updatePortfolioHover(hit){
 const display=focus?.userData.action==='right'&&!tween&&!booting?focus:null;
 let action;
 if(display&&hit?.object===display){
  const hitAction=monitorAction(hit,display);
  if(/^portfolio-(?:task-|close$|maximize$|minimize$|select-|sidebar-|details$)/.test(hitAction??''))action=hitAction;
 }
 if(action===portfolioHover)return;
 portfolioHover=action;
 if(display)setScreen(display,true,display.userData.startOpen);
}

function portfolioTitleButtons(ctx,state){
 const [min,max,close]=[portfolioMinimize,portfolioMaximize,portfolioClose];
 const controls=[['minimize',min],['maximize',max],['close',close]];
 if(portfolioHover){
  const control=controls.find(([name])=>portfolioHover==='portfolio-'+name);
  if(control){
   const [name,[x,y,right,bottom]]=control;
   round(ctx,x+2,y+2,right-x-4,bottom-y-4,4,name==='close'?'#a63442':'#ffffff22');
  }
 }
 const center=bounds=>(bounds[0]+bounds[2])/2;
 ctx.strokeStyle='#e6edf8';
 ctx.lineWidth=1.5;
 ctx.beginPath();
 ctx.moveTo(center(min)-5,105);
 ctx.lineTo(center(min)+5,105);
 const mx=center(max);
 if(state.maximized){
  ctx.moveTo(mx-2,98);
  ctx.lineTo(mx+6,98);
  ctx.lineTo(mx+6,106);
 }
 ctx.rect(mx-5,state.maximized?101:99,10,9);
 const cx=center(close);
 ctx.moveTo(cx-4,100);
 ctx.lineTo(cx+4,108);
 ctx.moveTo(cx+4,100);
 ctx.lineTo(cx-4,108);
 ctx.stroke();
}

function portfolioPointerPoint(hit){
 return {x:hit.uv.x*1024,y:(1-hit.uv.y)*576};
}

function startPortfolioDrag(event,hit){
 suppressPortfolioClick=false;
 const display=hit?.object,state=display?.userData.portfolio;
 if(event.button!==0||!display||display!==focus||!state||tween||display.userData.startOpen)return;
 const point=portfolioPointerPoint(hit);
 const local=portfolioRelativePoint(point,state);
 if(projectDetailsAt(display,local)&&(event.pointerType!=='mouse'||local.x>=950)){
  portfolioDrag={display,state,pointer:event.pointerId,scroll:true,startY:local.y,offset:state.detailsScroll??0,scrollbar:local.x>=950};
  event.currentTarget.setPointerCapture(event.pointerId);
  return;
 }
 if(state.maximized)return;
 const [x,y,right,bottom]=state.frame;
 if(!inside(point,state.frame))return;
 if(local.y<=118&&local.x>=portfolioMinimize[0])return;
 const edge=8;
 const horizontal=point.x<x+edge?-1:point.x>right-edge?1:0;
 const vertical=point.y<y+edge?-1:point.y>bottom-edge?1:0;
 if(!horizontal&&!vertical&&local.y>118)return;
 portfolioDrag={display,state,pointer:event.pointerId,start:point,frame:[...state.frame],horizontal,vertical};
 event.currentTarget.setPointerCapture(event.pointerId);
}

function movePortfolioDrag(event,hit){
 const drag=portfolioDrag;
 if(!drag||drag.pointer!==event.pointerId)return false;
 if(hit?.object!==drag.display||!hit.uv)return true;
 if(drag.scroll){
  const local=portfolioRelativePoint(portfolioPointerPoint(hit),drag.state);
  const dy=local.y-drag.startY;
  if(Math.abs(dy)>=3)suppressPortfolioClick=true;
  if(suppressPortfolioClick){
   const scale=drag.scrollbar?1+drag.state.detailsScrollMax/288:-1;
   scrollProjectDetails(drag.display,drag.offset+dy*scale);
  }
  return true;
 }
 const {x,y}=portfolioPointerPoint(hit);
 const dx=x-drag.start.x,dy=y-drag.start.y;
 if(!suppressPortfolioClick&&Math.hypot(dx,dy)<3)return true;
 suppressPortfolioClick=true;
 const [left,top,right,bottom]=drag.frame;
 const clamp=THREE.MathUtils.clamp;
 const width=right-left,height=bottom-top;
 if(!drag.horizontal&&!drag.vertical){
  const x=clamp(left+dx,0,1024-width),y=clamp(top+dy,0,521-height);
  drag.state.frame=[x,y,x+width,y+height];
 }else{
  drag.state.frame=[
   drag.horizontal<0?clamp(left+dx,0,right-660):left,
   drag.vertical<0?clamp(top+dy,0,bottom-310):top,
   drag.horizontal>0?clamp(right+dx,left+660,1024):right,
   drag.vertical>0?clamp(bottom+dy,top+310,521):bottom,
  ];
 }
 if(!drag.repaint){
  drag.repaint=requestAnimationFrame(()=>{
   drag.repaint=0;
   if(focus===drag.display&&!booting)setScreen(drag.display,true,false);
  });
 }
 return true;
}

function endPortfolioDrag(event){
 if(portfolioDrag?.pointer===event.pointerId)portfolioDrag=undefined;
}

const portfolioRows=portfolioProjects.map((_,index)=>[184,220+index*44,534,262+index*44]);
const portfolioSidebarToggle=[56,228,165,257];
const portfolioSidebarRows=portfolioProjects.map((_,index)=>[56,261+index*36,165,294+index*36]);
const portfolioDetailsToggle=[860,160,964,194];
const portfolioOpenButton=[771,160,851,194];
const portfolioDetailsPane=[542,195,975,483];
const portfolioResumePane=[54,126,970,483];
const portfolioImages=new Map();

function projectDetailsAt(display,point){
 const state=display?.userData.portfolio;
 return state?.app==='portfolio-projects'&&state.details&&inside(point,portfolioDetailsPane);
}

function scrollProjectDetails(display,offset){
 const state=display.userData.portfolio;
 const next=THREE.MathUtils.clamp(offset,0,state.detailsScrollMax??0);
 if(next===(state.detailsScroll??0))return;
 state.detailsScroll=next;
 if(state.detailsScrollFrame)return;
 state.detailsScrollFrame=requestAnimationFrame(()=>{
  state.detailsScrollFrame=0;
  if(focus===display&&display.userData.portfolio===state&&!booting&&!display.userData.startOpen)setScreen(display,true,false);
 });
}

function wheelProjectDetails(event,hit){
 if(!focus||hit?.object!==focus||tween||booting||focus.userData.startOpen)return;
 const state=focus.userData.portfolio;
 if(!state||!projectDetailsAt(focus,portfolioRelativePoint(portfolioPointerPoint(hit),state)))return;
 event.preventDefault();
 const unit=event.deltaMode===1?18:event.deltaMode===2?288:1;
 scrollProjectDetails(focus,(state.detailsScroll??0)+event.deltaY*unit);
}

function keyProjectDetails(event){
 const state=focus?.userData.portfolio;
 if(!state||state.app!=='portfolio-projects'||focus.userData.startOpen||tween||booting||
    event.altKey||event.ctrlKey||event.metaKey||document.querySelector('dialog[open]'))return;
 if(event.key==='Enter'&&(event.target===root||event.target===document.body)){
  event.preventDefault();
  launchPortfolioProject(state.project);
  return;
 }
 if(!state.details)return;
 const keys={ArrowUp:-32,ArrowDown:32,PageUp:-252,PageDown:252,Home:-Infinity,End:Infinity};
 if(!Object.hasOwn(keys,event.key))return;
 event.preventDefault();
 scrollProjectDetails(focus,(state.detailsScroll??0)+keys[event.key]);
}

function launchPortfolioProject(index){
 const url=portfolioProjects[index]?.url;
 if(!url)return;
 if(url.startsWith('https://kirkbala.ca/')||url.startsWith('https://auth.kirkbala.ca/'))location.assign(url);
 else window.open(url,'_blank','noopener,noreferrer');
}

function desktopPortfolioAction(point,display){
 const tasks=display.userData.portfolioApps;
 const task=portfolioTasks(display).find(({bounds})=>inside(point,bounds));
 if(task)return 'portfolio-task-'+portfolioShortcuts.indexOf(task.shortcut);
 const state=display.userData.portfolio;
 if(!state||!inside(point,portfolioFrame(state))){
  const index=portfolioShortcuts.findIndex(({id})=>{const app=tasks?.get(id);return app&&!app.minimized&&inside(point,portfolioFrame(app));});
  return index>=0?'portfolio-task-'+index:null;
 }
 point=portfolioRelativePoint(point,state);
 if(inside(point,portfolioClose))return 'portfolio-close';
 if(inside(point,portfolioMinimize))return 'portfolio-minimize';
 if(inside(point,portfolioMaximize))return 'portfolio-maximize';
 if(state.app==='portfolio-projects'){
  if(inside(point,portfolioSidebarToggle))return 'portfolio-sidebar-toggle';
  if(state.sidebarExpanded){
   const child=portfolioSidebarRows.findIndex(bounds=>inside(point,bounds));
   if(child>=0)return 'portfolio-sidebar-project-'+child;
  }
  if(inside(point,portfolioDetailsToggle))return 'portfolio-details';
  if(portfolioProjects[state.project].url&&inside(point,portfolioOpenButton))return 'portfolio-open';
  const row=portfolioRows.findIndex(([left,top,right,bottom])=>inside(point,[left,top,state.details?right:portfolioWindowBounds[2]-12,bottom]));
  if(row>=0)return 'portfolio-select-'+row;
 }
 return 'portfolio-window';
}

function useDesktopPortfolio(display,action){
 const state=display.userData.portfolio;
 if(action==='portfolio-window')return;
 if(action==='portfolio-open')return launchPortfolioProject(state?.project);
 const apps=display.userData.portfolioApps??=new Map();
 if(action==='portfolio-close'&&state){
  apps.delete(state.app);
  display.userData.portfolio=[...apps.values()].reverse().find(app=>!app.minimized);
 }else if(action==='portfolio-minimize'&&state){
  state.minimized=true;
  display.userData.portfolio=[...apps.values()].reverse().find(app=>!app.minimized);
 }else if(action==='portfolio-maximize'&&state){
  state.maximized=!state.maximized;
 }else if(action.startsWith('portfolio-task-')){
  const tab=apps.get(portfolioShortcuts[Number(action.at(-1))].id);
  if(tab===state)return useDesktopPortfolio(display,'portfolio-minimize');
  tab.minimized=false;
  display.userData.portfolio=tab;
 }else if(action==='portfolio-projects'||action==='portfolio-about'||action==='portfolio-resume'){
  if(!apps.has(action))apps.set(action,{
   app:action,project:0,details:true,maximized:action!=='portfolio-about',
   frame:action==='portfolio-about'?[120,103,904,474]:[48,72,976,496],
  });
  display.userData.portfolio=apps.get(action);
  display.userData.portfolio.minimized=false;
 }else if(action==='portfolio-details'&&state){
  state.details=!state.details;
 }else if(action==='portfolio-sidebar-toggle'&&state){
  state.sidebarExpanded=!state.sidebarExpanded;
 }else if((action.startsWith('portfolio-select-')||action.startsWith('portfolio-sidebar-project-'))&&state){
  const project=Number(action.at(-1));
  if(project!==state.project)state.detailsScroll=0;
  state.project=project;
  if(action.startsWith('portfolio-sidebar-project-'))state.details=true;
 }else return;
 setScreen(display,true,false);
}

function paintPortfolioTextEditor(ctx,state,{text,panel}){
 const [x,y,right,bottom]=portfolioWindowBounds;
 const width=right-x;
 ctx.save();
 ctx.shadowColor='#000a';
 ctx.shadowBlur=22;
 panel(x,y,width,bottom-y,10,'#25272d','#626773');
 ctx.restore();

 // A single document tab and a continuous paper-like editing surface.
 round(ctx,x+9,y+6,197,31,6,'#303239');
 round(ctx,x+22,y+13,12,16,2,'#b4cced');
 ctx.fillStyle='#526687';
 for(const line of [18,21,24])ctx.fillRect(x+24,y+line,8,1);
 text('about_me.txt',x+44,y+26,16,'#eef1f6',600);
 portfolioTitleButtons(ctx,state);
 ctx.fillStyle='#1b1d22';
 ctx.fillRect(x+1,y+39,width-2,bottom-y-66);
 ctx.fillStyle='#42464f';
 ctx.fillRect(x+1,y+39,width-2,1);
 ctx.fillRect(x+1,bottom-27,width-2,1);

 const editorLeft=x+20;
 const lineHeight=22;
 let baseline=y+64;
 ctx.font='16px Consolas, ui-monospace, monospace';
 ctx.fillStyle='#f2f4fa';
 for(const paragraph of portfolioAboutText.trimEnd().split(/\r?\n/)){
  if(!paragraph.trim()){
   baseline+=10;
   continue;
  }
  let line='';
  for(const word of paragraph.split(' ')){
   const next=line?line+' '+word:word;
   if(line&&ctx.measureText(next).width>width-42){
    ctx.fillText(line,editorLeft,baseline);
    baseline+=lineHeight;
    line=word;
   }else line=next;
  }
  ctx.fillText(line,editorLeft,baseline);
  baseline+=lineHeight;
 }
 text('Read-only',x+15,bottom-9,14,'#c0c8d6',500);
 ctx.save();
 ctx.textAlign='right';
 text('UTF-8',right-15,bottom-9,14,'#c0c8d6',500);
 ctx.restore();
}

function paintPortfolioPdfViewer(ctx,state,{text,panel}){
 const [x,y,right,bottom]=portfolioWindowBounds;
 const width=right-x;
 ctx.save();
 ctx.shadowColor='#000a';
 ctx.shadowBlur=22;
 panel(x,y,width,bottom-y,10,'#212429','#616773');
 ctx.restore();

 round(ctx,x+9,y+6,172,31,6,'#303239');
 round(ctx,x+22,y+13,12,16,2,'#f4f6fb');
 ctx.fillStyle='#52525b';
 for(const line of [18,21,24])ctx.fillRect(x+24,y+line,8,1);
 text('resume.md',x+44,y+26,15,'#eef1f6',600);
 portfolioTitleButtons(ctx,state);

 ctx.fillStyle='#414651';
 ctx.fillRect(x+1,y+39,width-2,1);

 const [paneLeft,paneTop,paneRight,paneBottom]=portfolioResumePane;
 const paneWidth=paneRight-paneLeft,paneHeight=paneBottom-paneTop;
 ctx.fillStyle='#16191f';
 ctx.fillRect(x+1,paneTop,width-2,paneHeight);

 const file='resume-page.jpg?v=285';
 if(!portfolioImages.has(file)){
  const image=new Image();
  const repaint=()=>{
   if(focus?.userData.portfolio?.app==='portfolio-resume'&&!focus.userData.startOpen&&!booting)setScreen(focus,true,false);
  };
  image.addEventListener('load',repaint,{once:true});
  image.addEventListener('error',repaint,{once:true});
  portfolioImages.set(file,image);
  image.src='/desk/'+file;
 }
 const pageImg=portfolioImages.get(file);
 const aspect=pageImg.naturalWidth?pageImg.naturalHeight/pageImg.naturalWidth:352/900;
 const maxW=paneWidth-12,maxH=paneHeight-12;
 let drawW=maxW,drawH=Math.round(drawW*aspect);
 if(drawH>maxH){drawH=maxH;drawW=Math.round(drawH/aspect);}
 state.detailsScrollMax=0;
 state.detailsScroll=0;

 const drawX=paneLeft+Math.round((paneWidth-drawW)/2);
 const drawY=paneTop+Math.round((paneHeight-drawH)/2);
 ctx.save();
 ctx.shadowColor='#0009';
 ctx.shadowBlur=14;
 if(pageImg.naturalWidth){
  ctx.drawImage(pageImg,drawX,drawY,drawW,drawH);
 }else{
  ctx.fillStyle='#ffffff';
  ctx.fillRect(drawX,drawY,drawW,drawH);
  text(pageImg.complete?'Resume unavailable':'Loading Resume...',drawX+28,drawY+48,18,'#334155',600);
 }
 ctx.restore();

 ctx.fillStyle='#414651';
 ctx.fillRect(x+1,bottom-27,width-2,1);
 ctx.save();
 ctx.textAlign='right';
 text('kirkbala.ca',right-15,bottom-9,12,'#c0c8d6',500);
 ctx.restore();
}

function paintDesktopPortfolio(ctx,state,{text,panel}){
 const [x,y,right,bottom]=portfolioWindowBounds;
 if(state.app==='portfolio-resume'){
  paintPortfolioPdfViewer(ctx,state,{text,panel});
  return;
 }
 const explorer=state.app==='portfolio-projects';
 if(!explorer){
  paintPortfolioTextEditor(ctx,state,{text,panel});
  return;
 }
 function divider(left,top,width,height=1){
  ctx.fillStyle='#414651';
  ctx.fillRect(left,top,width,height);
 }
 function folder(left,top){
  round(ctx,left,top,9,10,2,'#e1ab50');
  round(ctx,left,top+4,19,12,2,'#f2c56d');
 }
 ctx.save();
 ctx.shadowColor='#000a';
 ctx.shadowBlur=22;
 panel(x,y,right-x,bottom-y,10,'#212429','#616773');
 ctx.restore();
 panel(x+9,y+6,172,26,5,'#343a43','#343a43');
 text('Projects',x+21,y+25,16,'#f2f4f8',650);
 portfolioTitleButtons(ctx,state);
 panel(x+12,125,right-x-24,30,5,'#30343b','#464b56');
 folder(x+25,132);
 text('Portfolio  \u203a  Projects',x+52,146,15,'#e2e5ed');
 divider(x+1,159,right-x-2);
 text('Project files',x+16,181,14,'#d5d9e2',600);
 if(portfolioProjects[state.project].url){
  const [left,top,right,bottom]=portfolioOpenButton;
  panel(left,top+3,right-left,bottom-top-6,5,'#394453','#4a5362');
  text('Open',left+21,182,14,'#eef0f5',600);
 }
 const [toggleX,toggleY,toggleRight,toggleBottom]=portfolioDetailsToggle;
 panel(toggleX,toggleY+3,toggleRight-toggleX,toggleBottom-toggleY-6,5,
  state.details?'#394453':portfolioHover==='portfolio-details'?'#343d4c':'#292d35','#4a5362');
 text('Details',toggleX+30,182,14,'#eef0f5',600);
 ctx.strokeStyle='#c0c9da';
 ctx.strokeRect(toggleX+10,170,12,9);
 ctx.strokeRect(toggleX+18,170,4,9);
 divider(x+1,194,right-x-2);
 ctx.fillStyle='#262930';
 ctx.fillRect(x+1,195,124,288);
 divider(173,195,1,288);
 text('Portfolio',x+15,218,13,'#aeb8ca',650);
 round(ctx,x+8,228,109,29,4,portfolioHover==='portfolio-sidebar-toggle'?'#465368':'#383f4b');
 text(state.sidebarExpanded?'▾':'▸',x+13,247,13,'#bdcee4',650);
 folder(x+29,234);
 text('Projects',x+53,247,14,'#e8edf5',600);
 if(state.sidebarExpanded){
  for(const [index,[left,top,right,bottom]] of portfolioSidebarRows.entries()){
   const project=portfolioProjects[index];
   const selected=index===state.project;
   if(selected||portfolioHover==='portfolio-sidebar-project-'+index){
    round(ctx,left,top,right-left,bottom-top,4,selected?'#435977':'#343d4c');
   }
   for(const [px,py,color] of project.iconPixels){
    ctx.fillStyle=color;
    ctx.fillRect(left+12+px,top+12+py,1,1);
   }
   const nameX=left+28;
   const twoLine={
    'Homelab dashboard':['Homelab','Dashboard'],
    'Create Your Ripples':['Create Your','Ripples'],
    '3D Smart Home':['3D Smart','Home'],
   }[project.name];
   if(twoLine){
    text(twoLine[0],nameX,top+14,12,'#e8edf5',550);
    text(twoLine[1],nameX,top+27,12,'#e8edf5',550);
   }else{
    text(project.name,nameX,top+21,12,'#e8edf5',550);
   }
  }
 }
 const listRight=state.details?537:right-12;
 text('Name',192,212,15,'#e1e6ef',600);
 text('Type',425,212,15,'#e1e6ef',600);
 divider(416,201,1,15);
 divider(174,218,listRight-174);
 for(const [index,project] of portfolioProjects.entries()){
  const [rowX,rowY]=portfolioRows[index];
  if(index===state.project||portfolioHover==='portfolio-select-'+index){
   round(ctx,rowX,rowY,listRight-rowX,42,4,index===state.project?'#435977':'#343d4c');
   if(index===state.project)round(ctx,rowX,rowY+10,3,22,1,'#aacfff');
  }
  for(const [px,py,color] of project.iconPixels){
   ctx.fillStyle=color;
   ctx.fillRect(rowX+8+px*2,rowY+11+py*2,2,2);
  }
  text(project.filename,rowX+33,rowY+26,14,'#f8faff',600);
  text(project.type,425,rowY+26,13,'#e2e9f4');
 }
 divider(x+1,483,right-x-2);
 text(portfolioProjects.length+' items  /  1 selected',x+15,501,12,'#c5ccda');
 if(!state.details)return;

 divider(541,195,1,288);
 const [paneLeft,paneTop,paneRight,paneBottom]=portfolioDetailsPane;
 const paneHeight=paneBottom-paneTop;
 const scroll=state.detailsScroll??0;
 ctx.save();
 ctx.beginPath();
 ctx.rect(paneLeft,paneTop,paneRight-paneLeft,paneHeight);
 ctx.clip();
 ctx.translate(0,-scroll);
 const project=portfolioProjects[state.project];
 const left=557,maxWidth=right-left-28;
 text(project.name,left,222,22,'#f5f8ff',650);
 function wrap(value,baseline,indent=0,fontSize=16,color='#ecf1f8',weight=500){
  const lineHeight=fontSize+5;
  ctx.font=weight+' '+fontSize+'px system-ui, sans-serif';
  let line='';
  for(const word of value.split(' ')){
   const next=line?line+' '+word:word;
   if(line&&ctx.measureText(next).width>maxWidth-indent){
    text(line,left+indent,baseline,fontSize,color,weight);
    baseline+=lineHeight;
    line=word;
   }else line=next;
  }
  text(line,left+indent,baseline,fontSize,color,weight);
  return baseline+lineHeight;
 }
 function illustration([file,caption,imageHeight],top){
  const height=maxWidth*imageHeight/720;
  if(top+height>=paneTop+scroll&&top<=paneBottom+scroll){
   if(!portfolioImages.has(file)){
    const image=new Image();
    const repaint=()=>{
     if(focus?.userData.portfolio?.app==='portfolio-projects'&&!focus.userData.startOpen&&!booting)setScreen(focus,true,false);
    };
    image.addEventListener('load',repaint,{once:true});
    image.addEventListener('error',repaint,{once:true});
    portfolioImages.set(file,image);
    image.src='/desk/'+file;
   }
   const image=portfolioImages.get(file);
   if(image.naturalWidth){
    ctx.drawImage(image,left,top,maxWidth,height);
   }else{
    panel(left,top,maxWidth,height,6,'#111721','#4a5362');
    if(image.complete)text('Preview unavailable',left+14,top+height/2,14,'#b2c4dc');
   }
  }
  return wrap(caption,top+height+18,0,13,'#adc0d7')+12;
 }
 text('How I built it',left,249,17,'#c1d8f7',650);
 let nextLine=275;
 for(const step of project.process){
  text('\u2022',left,nextLine,16,'#a2c4ed');
  nextLine=wrap(step,nextLine,16)+7;
 }
 for(const [heading,body] of project.sections){
  if(project.compactSections){
   text('\u2022',left,nextLine,16,'#a2c4ed');
   text(heading,left+16,nextLine,16,'#c1d8f7',650);
   nextLine=wrap(body,nextLine+21,16)+9;
  }else{
   text(heading,left,nextLine+5,17,'#c1d8f7',650);
   nextLine=wrap(body,nextLine+31)+12;
  }
 }
 nextLine=illustration(project.lead,nextLine);
 if(project.detail)nextLine=illustration(project.detail,nextLine);
 ctx.restore();
 state.detailsScrollMax=Math.max(0,nextLine-paneBottom);
 const thumbHeight=Math.max(22,paneHeight*paneHeight/(paneHeight+state.detailsScrollMax));
 const thumbTop=paneTop+scroll/Math.max(1,state.detailsScrollMax)*(paneHeight-thumbHeight);
 round(ctx,959,paneTop,7,paneHeight,3,'#161c25');
 round(ctx,960,thumbTop,5,thumbHeight,2,'#8297b4');
}
