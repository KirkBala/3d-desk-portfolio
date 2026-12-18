const pcInspector=document.querySelector('#pc-inspector');
const pcInspectButton=document.querySelector('#inspect-pc');
const pcCloseButton=document.querySelector('#pc-back');
const pcCallouts=[
 [['AMD Ryzen 9','3900X'],[cpuSocketX,cpuSocketY,-.089],-1,-16],
 [['Corsair 16 GB','DDR4-3200'],[-.346,1.081,-.12],1,-12],
 [['Samsung 980','500 GB NVMe SSD'],[-.442,upperPcieSlotY+.023,-.155],-1,-8],
 [['GeForce RTX 3080'],[-.369,.925,-.012],1,12],
 [['MSI B450','Gaming Pro Carbon AC'],[-.468,.889,-.159],-1,20],
].map(([lines,position,side,offsetY])=>{
 const label=document.createElement('li');
 for(const line of lines){
  const span=document.createElement('span');
  span.textContent=line;
  label.append(span);
 }
 pcInspector.querySelector('ul').append(label);
 return {label,position:new THREE.Vector3(...position),side,offsetY};
});
const pcCenter=new THREE.Vector3(-.379,1.007,-.09);
const pcProjected=new THREE.Vector3();
let pcGlass;
let pcFocused=false;
let pcLayoutWidth=0;
let pcLayoutHeight=0;
let pcOpenedByKeyboard=false;

function pcCameraPosition(){
 const distance=Math.max(.74,.235/(Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect));
 return pcCenter.clone().add(new THREE.Vector3(.036,.018,distance));
}

function inspectPc(){
 if(!pcGlass||pcFocused||booting||!intro.done)return;
 if(focus)setScreen(focus,false);
 focus=null;
 hoveredShortcut=undefined;
 portfolioHover=undefined;
 pcFocused=true;
 pcOpenedByKeyboard=document.activeElement===pcInspectButton;
 document.body.classList.add('desk-monitor-focused','desk-pc-focused');
 hint.textContent='Inspecting PC hardware';
 moveCamera(pcCameraPosition(),pcCenter,1250);
}

function closePcInspector(){
 if(!pcFocused)return;
 const restoreFocus=pcOpenedByKeyboard;
 pcFocused=false;
 pcOpenedByKeyboard=false;
 pcInspector.hidden=true;
 document.body.classList.remove('desk-pc-focused');
 if(restoreFocus)requestAnimationFrame(()=>pcInspectButton.focus());
}

function positionPcLabels(){
 if(!pcFocused||tween)return;
 const {clientWidth:width,clientHeight:height}=root;
 if(!pcInspector.hidden&&width===pcLayoutWidth&&height===pcLayoutHeight)return;
 pcLayoutWidth=width;
 pcLayoutHeight=height;
 const opened=pcInspector.hidden;
 pcInspector.hidden=false;
 camera.updateMatrixWorld();
 const labelSizes=pcCallouts.map(({label})=>[label.offsetWidth,label.offsetHeight]);
 const gap=THREE.MathUtils.clamp(width*.025,16,30);
 for(const [index,{label,position,side,offsetY}] of pcCallouts.entries()){
  projectDeskPoint(pcProjected.copy(position));
  const x=(pcProjected.x+1)*width/2,y=(1-pcProjected.y)*height/2;
  const [labelWidth,labelHeight]=labelSizes[index];
  const left=THREE.MathUtils.clamp(x+side*(gap+labelWidth/2)-labelWidth/2,8,width-labelWidth-8);
  const top=THREE.MathUtils.clamp(y+offsetY-labelHeight/2,8,height-labelHeight-8);
  const endX=(side===1?0:labelWidth)-(x-left);
  const endY=labelHeight/2-(y-top);
  label.style.left=left+'px';
  label.style.top=top+'px';
  label.style.setProperty('--part-x',x-left+'px');
  label.style.setProperty('--part-y',y-top+'px');
  label.style.setProperty('--leader-length',Math.hypot(endX,endY)+'px');
  label.style.setProperty('--leader-angle',Math.atan2(endY,endX)+'rad');
 }
 if(opened&&pcOpenedByKeyboard)pcCloseButton.focus();
}

pcInspectButton.addEventListener('click',inspectPc);
pcCloseButton.addEventListener('click',()=>overview());
