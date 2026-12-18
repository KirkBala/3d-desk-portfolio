const referenceKeyRows=[
 [[0,1,'Esc','accent'],[2,1,'F1'],[3,1,'F2'],[4,1,'F3'],[5,1,'F4'],[6.5,1,'F5'],[7.5,1,'F6'],[8.5,1,'F7'],[9.5,1,'F8'],[11,1,'F9'],[12,1,'F10'],[13,1,'F11'],[14,1,'F12'],[15.5,1,'Prt Sc','dark'],[16.5,1,'Scr Lk','dark'],[17.5,1,'Pause','accent']],
 [[0,1,'`'],[1,1,'1'],[2,1,'2'],[3,1,'3'],[4,1,'4'],[5,1,'5'],[6,1,'6'],[7,1,'7'],[8,1,'8'],[9,1,'9'],[10,1,'0'],[11,1,'−'],[12,1,'='],[13,2,'Backspace','dark'],[15.5,1,'Insert'],[16.5,1,'Home'],[17.5,1,'Pg Up']],
 [[0,1.5,'Tab','dark'],[1.5,1,'Q'],[2.5,1,'W'],[3.5,1,'E'],[4.5,1,'R'],[5.5,1,'T'],[6.5,1,'Y'],[7.5,1,'U'],[8.5,1,'I'],[9.5,1,'O'],[10.5,1,'P'],[11.5,1,'['],[12.5,1,']'],[13.5,1.5,'\\'],[15.5,1,'Delete'],[16.5,1,'End'],[17.5,1,'Pg Dn']],
 [[0,1.75,'Caps Lock','dark'],[1.75,1,'A'],[2.75,1,'S'],[3.75,1,'D'],[4.75,1,'F'],[5.75,1,'G'],[6.75,1,'H'],[7.75,1,'J'],[8.75,1,'K'],[9.75,1,'L'],[10.75,1,';'],[11.75,1,"'"],[12.75,2.25,'Enter','dark']],
 [[0,2.25,'Shift','dark'],[2.25,1,'Z'],[3.25,1,'X'],[4.25,1,'C'],[5.25,1,'V'],[6.25,1,'B'],[7.25,1,'N'],[8.25,1,'M'],[9.25,1,','],[10.25,1,'.'],[11.25,1,'/'],[12.25,2.75,'Shift','dark'],[16.5,1,'↑','dark']],
 [[0,1.25,'Ctrl','dark'],[1.25,1.25,'⊞','dark'],[2.5,1.25,'Alt','dark'],[3.75,6.25,''],[10,1.25,'Alt','dark'],[11.25,1.25,'Fn','dark'],[12.5,1.25,'≡','dark'],[13.75,1.25,'Ctrl','dark'],[15.5,1,'←','dark'],[16.5,1,'↓','dark'],[17.5,1,'→','dark']],
];

function rebuildDeskKeyboard(scene){
 const keyboard=new THREE.Group();
 keyboard.name='Reference mechanical keyboard';
 keyboard.position.set(.038,.7558,.234);
 keyboard.rotation.set(.058,.08,0,'YXZ');
 scene.add(keyboard);
 const width=.355,depth=.136,pitch=.0187;
 const shell=new THREE.MeshPhysicalMaterial({color:0x40464c,roughness:.71,metalness:.19});
 const base=new THREE.MeshPhysicalMaterial({color:0x252a2d,roughness:.80,metalness:.11});
 const plateFinish=new THREE.MeshPhysicalMaterial({color:0x1a1c23,roughness:.66,metalness:.36});
 function layer(name,w,h,d,y,finish,radius){
  const mesh=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,radius),finish);
  mesh.name=name;
  mesh.position.y=y;
  mesh.castShadow=mesh.receiveShadow=true;
  keyboard.add(mesh);
 }
 layer('Keyboard lower housing',width,.013,depth,.0115,base,.003);
 layer('Keyboard upper housing',width,.0052,depth,.0198,shell,.0024);
 layer('Keyboard beveled front wall',width-.002,.006,depth-.0008,.0151,shell,.0022);
 const split=new THREE.MeshStandardMaterial({color:0x101114,roughness:.82});
 layer('Keyboard casing separation seam',width+.0002,.00055,depth+.0002,.0171,split,.00024);
 layer('Recessed keyboard switch plate',width-.007,.0014,depth-.007,.0227,plateFinish,.0006);

 const labels=document.createElement('canvas');
 labels.width=2048;
 labels.height=784;
 const ink=labels.getContext('2d');
 const positions=[],colors=[],labelCoords=[],indices=[];
 const keyFinish=new THREE.MeshPhysicalMaterial({color:0xffffff,vertexColors:true,roughness:.79,clearcoat:.06,clearcoatRoughness:.75});
 const keyTones={ivory:new THREE.Color('#dfded4'),dark:new THREE.Color('#262b32'),accent:new THREE.Color('#cf6229')};
 const switchColor=new THREE.Color();
 const switchHousings=new THREE.InstancedMesh(new RoundedBoxGeometry(.0118,.0048,.0118,2,.00065),
  new THREE.MeshStandardMaterial({color:0x617188,roughness:.63,emissive:0x788ce6,emissiveIntensity:.62}),
  referenceKeyRows.flat().length);
 const matrix=new THREE.Matrix4();
 let switchIndex=0;
 const rowZ=[-.055,-.031,-.012,.007,.026,.045];
 ink.textAlign='left';
 ink.textBaseline='middle';
 for(const [row,keys] of referenceKeyRows.entries()){
  for(const [start,units,label,tone='ivory'] of keys){
   const x=(start+units/2-9.25)*pitch;
   const z=rowZ[row];
   const capWidth=units*pitch-.00155;
   const capDepth=.01705;
   const roomy=units>=2.25&&label==='';
   const slope=[-.080,-.045,-.012,.024,.066,.080][row];
   const height=[.0113,.0104,.0093,.0088,.0094,.0102][row];
    const functionGroup=row===0&&start>=6.5&&start<=9.5;
    const navigationKey=row<=2&&start>=15.5&&tone!=='accent';
    const arrowKey=row>=4&&start>=15.5;
    const keyStyle=functionGroup||navigationKey?'dark':arrowKey?'ivory':tone;
    const color=keyTones[keyStyle];
   const rings=[
    [1,1,.0000],[.997,.990,.0012],[1-.0031/capWidth,.83,height-.0018],
    [1-.0039/capWidth,.755,height-.0002],[.68,.55,height-.00027],[.35,.31,height-.00039],
   ];
   const first=positions.length/3;
   const segments=24;
   function vertex(px,py,pz,face){
    positions.push(px,py,pz);
    colors.push(color.r,color.g,color.b);
    labelCoords.push(.5+px/width,.5-pz/depth,face);
   }
   for(const [ring,[sx,sz,dy]] of rings.entries()){
    const halfX=capWidth*sx/2,halfZ=capDepth*sz/2;
    const radius=Math.min(.0017,halfX*.44,halfZ*.44);
    for(let index=0;index<segments;index++){
     const corner=Math.floor(index/6);
     const angle=corner*Math.PI/2+index%6*Math.PI/10;
     const xx=(corner===0||corner===3?1:-1)*(halfX-radius)+Math.cos(angle)*radius;
     const zz=(corner<2?1:-1)*(halfZ-radius)+Math.sin(angle)*radius;
   const dish=(roomy?.00042:.00087)*(zz/capDepth)**2;
     vertex(x+xx,.0255+dy+zz*slope+dish,z+zz,ring<3?0:1);
     if(ring){
      const a=first+ring*segments+index;
      const next=first+ring*segments+(index+1)%segments;
      indices.push(a-segments,a,next-segments,next-segments,a,next);
     }
    }
   }
   const center=positions.length/3;
   vertex(x,.0255+height-(roomy?.00033:.00047),z,1);
   for(let index=0;index<segments;index++){
    const a=first+(rings.length-1)*segments+index;
    const b=first+(rings.length-1)*segments+(index+1)%segments;
    indices.push(b,a,center);
   }
   switchHousings.setMatrixAt(switchIndex,matrix.makeTranslation(x,.0242,z));
   switchColor.setRGB(.65+.20*Math.sin(x*18),.60,.86+.09*Math.cos(x*15));
   switchHousings.setColorAt(switchIndex++,switchColor);
   if(label){
    ink.fillStyle=keyStyle==='ivory'?'#36363a':'#f0ebe2';
    const px=(.5+(x-capWidth/2+.0046)/width)*labels.width;
    const py=(.5+(z-.0018)/depth)*labels.height;
    ink.font=`550 ${label.length>5?13:label.length>2?15:23}px system-ui`;
    ink.fillText(label,px,py,(capWidth-.008)*labels.width/width);
   }
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.setAttribute('keyLegendUv',new THREE.Float32BufferAttribute(labelCoords,3));
 geometry.setIndex(indices);
 geometry.computeVertexNormals();
 const print=new THREE.CanvasTexture(labels);
 print.colorSpace=THREE.SRGBColorSpace;
 print.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 keyFinish.onBeforeCompile=shader=>{
  shader.uniforms.keyPrint={value:print};
  shader.vertexShader='attribute vec3 keyLegendUv; varying vec3 printPoint;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nprintPoint=keyLegendUv;');
  shader.fragmentShader='uniform sampler2D keyPrint; varying vec3 printPoint;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec4 marking=texture2D(keyPrint,printPoint.xy);
   vec2 grit=printPoint.xy*vec2(1960.0,750.0);
   float frequency=1.0-smoothstep(.35,1.6,length(fwidth(grit)));
   float molded=sin(grit.x)*sin(grit.y)*frequency;
   diffuseColor.rgb=mix(diffuseColor.rgb*(1.0+.032*molded),marking.rgb,marking.a*smoothstep(.86,.99,printPoint.z));
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float band=printPoint.x*4.0;
   vec3 spill=.5+.5*cos(vec3(0.0,2.094,4.189)+band);
   totalEmissiveRadiance+=spill*diffuseColor.rgb*mix(.18,.014,printPoint.z);
  `);
 };
 const caps=new THREE.Mesh(geometry,keyFinish);
 caps.name='Sculpted keycaps with printed legends';
 caps.castShadow=caps.receiveShadow=true;
 switchHousings.name='Frosted switch housings';
 switchHousings.receiveShadow=true;
 keyboard.add(caps,switchHousings);
 const homingRidgeMaterial=new THREE.MeshStandardMaterial({color:0xdfded4,roughness:.78});
 const homingRidgeShape=new RoundedBoxGeometry(.0038,.00038,.00068,2,.00017);
 for(const key of [6.25,9.25]){
  const ridge=new THREE.Mesh(homingRidgeShape,homingRidgeMaterial);
  ridge.name='Touch-typing homing ridge';
  ridge.position.set((key-9.25)*pitch,.03445,.0115);
  keyboard.add(ridge);
 }
 const usbPlastic=new THREE.MeshPhysicalMaterial({color:0x24262b,roughness:.69,clearcoat:.08});
 const plug=new THREE.Mesh(new RoundedBoxGeometry(.009,.005,.014,3,.0014),usbPlastic);
 plug.name='Rear keyboard USB connector';
 plug.position.set(-.081,.014,-.071);
 plug.castShadow=plug.receiveShadow=true;
 keyboard.add(plug);
 const cableExit=keyboard.localToWorld(new THREE.Vector3(-.081,.014,-.078));
 addDeskCable(scene,'Keyboard USB lead',[
  cableExit.toArray(),[-.050,.765,.130],[-.058,.758,.089],[-.052,.757,.037],
  [-.045,.757,-.038],[-.046,.757,-.118],[-.041,.757,-.221],
  [-.040,.757,-.354],[-.040,.757,deskRearEdge(-.040)+.020],
  [-.040,.750,deskRearEdge(-.040)-.006],[-.040,.684,deskRearEdge(-.040)-.009],
 ],.00165,usbPlastic);
 const bounce=new THREE.RectAreaLight(0xbdc2dc,0,.48,.105);
 bounce.name='Monitor light reflected from the front of the desk';
 bounce.position.set(.105,.777,.436);
 bounce.lookAt(.112,.802,.220);
 scene.add(bounce);
 intro.lights.push([bounce,.26]);
}

function rebuildDeskMouse(scene){
 const mouse=new THREE.Group();
 mouse.name='Reference mouse with separate buttons and wheel';
 mouse.position.set(.343,.7615,.241);
 mouse.rotation.y=.60;
 scene.add(mouse);
 const shell=new THREE.MeshPhysicalMaterial({color:0x30343a,roughness:.63,clearcoat:.18,clearcoatRoughness:.43});
 const button=new THREE.MeshPhysicalMaterial({color:0x31353c,roughness:.68,clearcoat:.07,clearcoatRoughness:.62});
 const lower=new THREE.MeshStandardMaterial({color:0x1b1d22,roughness:.78});
 const wheelRim=new THREE.MeshStandardMaterial({color:0x40464d,roughness:.55,metalness:.14});
 const rubber=new THREE.MeshStandardMaterial({color:0x36383d,roughness:.90});
 const tread=new THREE.MeshStandardMaterial({color:0x3b4149,roughness:.85});
 const grip=rubber.clone();
 grip.color.setHex(0x24272c);
 grip.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 gripPosition;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\ngripPosition=position;');
  shader.fragmentShader='varying vec3 gripPosition;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 pattern=gripPosition.zy*vec2(695.0,915.0);
   float resolved=1.0-smoothstep(.6,2.3,length(fwidth(pattern)));
   float dimples=sin(pattern.x+pattern.y)*sin(pattern.x-pattern.y);
   float abrasion=exp(-pow((gripPosition.z-.013)*116.0,2.0))*sin(pattern.x*.061+pattern.y*.071);
   diffuseColor.rgb*=1.0+resolved*.15*dimples;
   diffuseColor.rgb+=max(0.0,abrasion)*.010;
  `);
 };
 const gripLip=new THREE.MeshStandardMaterial({color:0x393b41,roughness:.63});
 const contactCanvas=document.createElement('canvas');
 contactCanvas.width=contactCanvas.height=64;
 const contactInk=contactCanvas.getContext('2d');
 const contactGradient=contactInk.createRadialGradient(32,32,6,32,32,32);
 contactGradient.addColorStop(0,'rgba(0,0,0,.78)');
 contactGradient.addColorStop(.57,'rgba(0,0,0,.54)');
 contactGradient.addColorStop(1,'rgba(0,0,0,0)');
 contactInk.fillStyle=contactGradient;
 contactInk.fillRect(0,0,64,64);
 const contact=new THREE.Mesh(new THREE.PlaneGeometry(.084,.135),new THREE.MeshBasicMaterial({
  map:new THREE.CanvasTexture(contactCanvas),transparent:true,depthWrite:false,
 }));
 contact.name='Mouse contact shadow on cloth';
 contact.rotation.x=-Math.PI/2;
 contact.position.set(0,.00025,.003);
 mouse.add(contact);
 const contour=new THREE.CatmullRomCurve3([
  [.002,.010,-.060],[.018,.013,-.056],[.027,.018,-.049],[.030,.024,-.037],
  [.031,.028,-.022],[.032,.033,-.004],[.034,.036,.013],[.033,.034,.030],
  [.026,.026,.045],[.014,.014,.055],[.002,.008,.060],
 ].map(([x,y,z])=>new THREE.Vector3(x,y,z)));
 const sampled=new THREE.Vector3();
 shell.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 shellLocal;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshellLocal=position;');
  shader.fragmentShader=`
   varying vec3 shellLocal;
   float mouseWearPatch(vec2 at){
    float edge=.0525-.0039*sin((at.x+.011)*118.0)+.00083*sin(at.x*714.0);
    float limit=1.0-smoothstep(.006,.014,abs(at.x+.0005));
    return smoothstep(edge-.0007,edge+.0007,at.y)*limit;
   }
  `+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 mark=(shellLocal.xz-vec2(.004,.026))*vec2(168.0,151.0);
   float ring=abs(length(mark)-.91);
   float border=1.0-smoothstep(.05,.15,ring);
   float bars=1.0-smoothstep(.055,.16,abs(abs(mark.x)-.27));
   float printedMark=max(border,bars*(1.0-smoothstep(.33,.48,abs(mark.y+mark.x*.30))));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.108,.112,.119),printedMark*.43);
   float heelWear=mouseWearPatch(shellLocal.xz);
   vec2 scuffCell=shellLocal.xz*vec2(2410.0,2680.0);
   float scuff=sin(scuffCell.x+scuffCell.y*.46)*sin(scuffCell.y)*.006;
   scuff*=1.0-smoothstep(.4,2.4,length(fwidth(scuffCell)));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.074,.080,.088)+scuff,heelWear*.75);

  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec2 grain=shellLocal.xz*4300.0;
   float subsampled=1.0-smoothstep(.50,2.6,length(fwidth(grain)));
   float gripWear=exp(-dot((shellLocal.xz-vec2(.003,.020))*vec2(58.0,45.0),
                          (shellLocal.xz-vec2(.003,.020))*vec2(58.0,45.0)));
   vec2 palm=(shellLocal.xz-vec2(-.014,.026))*vec2(72.0,53.0);
   float wornPolymer=exp(-dot(palm,palm));
   float scratches=sin(grain.x+grain.y*.36)*sin(grain.y*.72)*subsampled;
   roughnessFactor+=scratches*.075-gripWear*.10-wornPolymer*.10;
   roughnessFactor+=mouseWearPatch(shellLocal.xz)*.14;
  `);
 };
 function surface(t,u,edgeOnly=false){
  contour.getPoint(t,sampled);
  const waist=Math.exp(-(((t-.49)/.20)**2));
  const offset=.0019*Math.sin(Math.PI*t)+waist*.003;
  const halfWidth=sampled.x*(1+(u<0?-.16:.065)*waist);
  const edge=.0034+sampled.y*(u<0?.47:.25);
  const crown=Math.pow(Math.max(0,1-u*u),.70);
  return [offset+halfWidth*u,edgeOnly?edge:edge+(sampled.y-edge)*crown,sampled.z];
 }
 function addSurface(name,finish,getPoint,steps=36,across=24){
  const vertices=[],faces=[];
  for(let row=0;row<=steps;row++)for(let column=0;column<=across;column++){
   vertices.push(...getPoint(row/steps,column/across));
   if(row&&column){
    const a=row*(across+1)+column;
    faces.push(a,a-across-1,a-1,a-1,a-across-1,a-across-2);
   }
  }
  const data=new THREE.BufferGeometry();
  data.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  data.setIndex(faces);
  data.computeVertexNormals();
  const part=new THREE.Mesh(data,finish);
  part.name=name;
  part.castShadow=part.receiveShadow=true;
  mouse.add(part);
 }
 const buttonEnd=.49;
 addSurface('Molded rear mouse shell',shell,(t,u)=>surface(.495+t*.505,u*2-1),60,40);
 addSurface('Button seam backing',lower,(t,u)=>{
  const [x,y,z]=surface(.004+t*.500,u*2-1);
  return [x*.984,y-.0015,z];
 });
 for(const side of [-1,1]){
  addSurface(side<0?'Left mouse button':'Right mouse button',button,(t,u)=>{
   const wheelCut=.020+.16*Math.exp(-(((t-.53)/.19)**2));
   const across=side<0?THREE.MathUtils.lerp(-1,-wheelCut,u):THREE.MathUtils.lerp(wheelCut,1,u);
   return surface(.006+t*(buttonEnd-.006),across);
  });
  addSurface('Lower shell edge',lower,(t,u)=>{
   const [x,y,z]=surface(side<0?t:1-t,side,1);
   const tuck=side<0?.22:.10;
   return [x*(1-tuck*Math.pow(1-u,1.6)),.0025+(y-.0025)*u,z];
  },48,8);
 }
 addSurface('Recessed textured thumb grip',grip,(t,u)=>{
  const [x,y,z]=surface(.20+t*.55,-1,true);
  const feather=Math.sin(t*Math.PI);
  const top=y-.0020;
  const bottom=top-Math.min(.0085,(top-.003)*feather);
  const height=THREE.MathUtils.lerp(bottom,top,u);
  const inset=.22*Math.pow(1-(height-.0025)/(y-.0025),1.6);
  return [x*(1-inset)-.00016,height,z];
 },32,8);
 // A scuffed edge around the recessed thumb panel catches the desk light.
 const gripEdge=Array.from({length:25},(_,index)=>{
  const [x,y,z]=surface(.20+index/24*.55,-1,true);
  const height=y-.0013;
  const inset=.22*Math.pow(1-(height-.0025)/(y-.0025),1.6);
  return new THREE.Vector3(x*(1-inset)-.00024,height,z);
 });
 const lip=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(gripEdge),34,.00029,7,false),gripLip);
 lip.name='Curved seam above the thumb grip';
 lip.receiveShadow=true;
 mouse.add(lip);
 for(const end of [0,1]){
  addSurface(end?'Rounded heel of lower shell':'Nose of mouse shell',lower,(height,across)=>{
   const u=end?1-across*2:across*2-1;
   const [x,y,z]=surface(end,u);
   return [x,.0025+(y-.0025)*height,z];
  },6,18);
 }
 function mousePart(name,geometry,finish,position){
  const part=new THREE.Mesh(geometry,finish);
  part.position.set(...position);
  part.name=name;
  part.castShadow=part.receiveShadow=true;
  mouse.add(part);
  return part;
 }
 const wheelHeight=.0184;
 const wheelZ=-.0375;
 const wheelX=.0030;
 mousePart('Wheel well',new RoundedBoxGeometry(.0104,.0046,.024,3,.0022),lower,[wheelX,.020,wheelZ]);
 const wheel=mousePart('Rubber scroll wheel',new THREE.CylinderGeometry(.0069,.0069,.0064,48),rubber,[wheelX,wheelHeight,wheelZ]);
 wheel.rotation.z=Math.PI/2;
 for(const offset of [-.0034,.0034]){
  const rim=mousePart('Scroll-wheel rim',new THREE.CylinderGeometry(.0067,.0067,.00054,48),wheelRim,[wheelX+offset,wheelHeight,wheelZ]);
  rim.rotation.z=Math.PI/2;
 }
 const ridges=new THREE.InstancedMesh(new THREE.BoxGeometry(.0062,.00048,.00068),tread,36);
 ridges.name='Scroll-wheel tread';
 const ridge=new THREE.Object3D();
 for(let i=0;i<36;i++){
  const angle=i*Math.PI/18;
  ridge.position.set(wheelX,wheelHeight+Math.cos(angle)*.00694,wheelZ+Math.sin(angle)*.00694);
  ridge.rotation.x=angle;
  ridge.updateMatrix();
  ridges.setMatrixAt(i,ridge.matrix);
 }
 mouse.add(ridges);
 for(const [t,length] of [[.37,.0095],[.48,.0108]]){
  const [x,y,z]=surface(t,-1,true);
  const sideButton=mousePart('Thumb button',new RoundedBoxGeometry(.0023,.0031,length,3,.0010),button,[x+.0007,y-.0051,z]);
  sideButton.rotation.y=-.20;
 }
 const [toggleX,toggleY,toggleZ]=surface(.32,0);
 mousePart('DPI switch behind wheel',new RoundedBoxGeometry(.0045,.0012,.0063,3,.00055),lower,[toggleX,toggleY+.0002,toggleZ]);
 for(const [key,length] of [[-.037,.020],[.041,.015]]){
  mousePart('Low-profile mouse skate',new RoundedBoxGeometry(.023,.0014,length,3,.0006),lower,[.001,.0012,key]);
 }
}

function makeMousepadPrint(){
 const canvas=document.createElement('canvas');
 canvas.width=1024;
 canvas.height=706;
 const ink=canvas.getContext('2d');
 ink.lineJoin='round';
 ink.lineCap='round';
 function trace(points,tone,width){
  ink.strokeStyle=tone;
  ink.lineWidth=width;
  ink.beginPath();
  points.forEach(([x,y],index)=>index?ink.lineTo(x,y):ink.moveTo(x,y));
  ink.stroke();
 }
 const main='#9bb896', muted='#6d8567';
 for(let lane=0;lane<3;lane++){
  const offset=lane*13;
  trace([[26+offset,0],[26+offset,153],[118+offset,224]],main,2.7);
  trace([[19+offset,705],[19+offset,511-offset],[53+offset,465-offset],
   [53+offset,353-offset],[132+offset,288-offset]],main,2.5);
  trace([[945+offset,0],[945+offset,139+offset],[882+offset,226+offset],
   [882+offset,277+offset],[917+offset,328+offset],[917+offset,417+offset],
   [956+offset,470+offset],[956+offset,705]],main,2.5);
 }
 trace([[85,705],[85,579],[144,509],[144,433],[112,395]],muted,2.1);
 trace([[113,705],[113,596],[170,530],[170,481]],muted,2.1);
 trace([[906,316],[865,373],[865,467],[913,530],[913,705]],muted,2.1);
 trace([[909,404],[895,423],[895,477],[934,529],[934,705]],muted,2.1);
 ink.strokeStyle='#98b093';
 ink.lineWidth=1.7;
 for(const radius of [24,29,34]){
  ink.beginPath();
  ink.arc(860,102,radius,.25,Math.PI*1.91);
  ink.stroke();
 }
 trace([[847,107],[854,94],[861,113],[870,93],[876,107]],'#98b093',2.1);
 const texture=new THREE.CanvasTexture(canvas);
 texture.colorSpace=THREE.SRGBColorSpace;
 texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 return texture;
}

function addDeskNotebook(root){
 const book=new THREE.Group();
 book.name='Orange notebook and pen';
 const width=.142, length=.205, coverHeight=.0031;
 const pageHeight=.020, pageBase=coverHeight-.00015;
 const coverTop=pageBase+pageHeight+coverHeight-.00015;
 book.position.set(.752,.7555,.426);
 root.add(book);

 const stand=root.getObjectByName('Right monitor tapered V stand');
 if(stand){
  const standOnDesk=root.worldToLocal(stand.getWorldPosition(new THREE.Vector3()));
  const standAngle=Math.atan2(standOnDesk.x-book.position.x,standOnDesk.z-book.position.z);
  const cornerAngle=Math.atan2(width,-length);
  book.rotation.y=standAngle-cornerAngle;
 }
 const cover=new THREE.MeshPhysicalMaterial({color:0xa0543b,roughness:.68,sheen:.22,sheenColor:0xac795b,clearcoat:.09,clearcoatRoughness:.63});
 const spine=new THREE.MeshPhysicalMaterial({color:0xa77744,roughness:.50,metalness:.39});
 const elastic=new THREE.MeshStandardMaterial({color:0xc76437,roughness:.93});
 const paper=new THREE.MeshStandardMaterial({color:0xd8c6a6,roughness:.93,emissive:0xa7a6ae,emissiveIntensity:.078});
 function add(name,geometry,material,x,y,z,parent=book){
  const object=new THREE.Mesh(geometry,material);
  object.name=name;
  object.position.set(x,y,z);
  object.castShadow=object.receiveShadow=true;
  parent.add(object);
  return object;
 }
 add('Bottom cloth-bound board',new RoundedBoxGeometry(width,coverHeight,length,4,.0014),cover.clone(),0,coverHeight/2,0);
 add('Thick rounded cream page block',new RoundedBoxGeometry(width-.005,pageHeight,length-.005,5,.003),
  paper,.0003,pageBase+pageHeight/2,0);
 paper.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 pagePoint;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npagePoint=position;');
  shader.fragmentShader='varying vec3 pagePoint;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float layer=pagePoint.y*4850.0+sin(pagePoint.x*116.0+pagePoint.z*49.0)*.18;
   float resolved=1.0-smoothstep(.36,1.35,fwidth(layer));
   float leaf=1.0-smoothstep(.0,.22,abs(fract(layer)-.5));
   float binding=1.0-smoothstep(.0075,.010,abs(pagePoint.y));
   float fibers=.5+.5*sin(pagePoint.x*1178.0+pagePoint.z*746.0+layer*.61);
   float pageShade=(.77+.23*binding)*(1.0-resolved*(.23*leaf+.045*fibers));
   diffuseColor.rgb*=pageShade;
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance*=pageShade;
  `);
 };
 paper.color.setHex(0xddd5c4);

 add('Rounded hardcover board',new RoundedBoxGeometry(width,coverHeight,length,4,.0014),
  cover,0,coverTop-coverHeight/2,0);
 add('Rounded book spine',new RoundedBoxGeometry(.0051,coverTop,length-.002,5,.00245),
  spine,-width/2+.0022,coverTop/2,0);
 const foil=document.createElement('canvas');
 foil.width=768;foil.height=1108;
 const ink=foil.getContext('2d');
 ink.strokeStyle='#fff';
 ink.lineWidth=2.85;
 ink.lineJoin='round';
 const pitch=210;
 for(let row=-1;row<=6;row++){
  for(let column=-1;column<=4;column++){
   ink.save();
   ink.translate(70+column*pitch+(row%2?pitch/2:0),36+row*181.87);
   ink.beginPath();
   for(let petal=0;petal<6;petal++){
    ink.moveTo(0,0);
    ink.bezierCurveTo(-38,-20,-37,-67,0,-105);
    ink.bezierCurveTo(37,-67,38,-20,0,0);
    ink.rotate(Math.PI/3);
   }
   ink.stroke();
   ink.rotate(Math.PI/6);
   ink.strokeRect(29,83,76,76);
   ink.restore();
  }
 }
 const foilMask=new THREE.CanvasTexture(foil);
 foilMask.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 cover.onBeforeCompile=shader=>{
  shader.uniforms.notebookFoil={value:foilMask};
  shader.vertexShader='varying vec3 coverPoint;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoverPoint=position;');
  shader.fragmentShader='uniform sampler2D notebookFoil; varying vec3 coverPoint;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 uv=vec2(coverPoint.x/.142+.5,.5-coverPoint.z/.205);
   vec2 fiber=coverPoint.xz*6450.0;
   float weave=sin(fiber.x)*sin(fiber.y)*(1.0-smoothstep(.4,2.2,length(fwidth(fiber))));
   float topFacing=smoothstep(.0009,.00152,coverPoint.y);
   float foil=texture2D(notebookFoil,uv).a*topFacing;
   float grain=.96+.037*weave+.023*sin(dot(coverPoint.xz,vec2(252.0,176.0)));
   diffuseColor.rgb=mix(diffuseColor.rgb*grain,vec3(.63,.408,.187),foil);
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=mix(roughnessFactor,.38,foil);
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
   #include <metalnessmap_fragment>
   metalnessFactor=mix(metalnessFactor,.47,foil);
  `);
 };
 const bandX=width/2-.016;
 const elasticTexture=document.createElement('canvas');
 elasticTexture.width=32;elasticTexture.height=64;
 const elasticInk=elasticTexture.getContext('2d');
 elasticInk.fillStyle='#bb593b';
 elasticInk.fillRect(0,0,32,64);
 for(let x=1;x<32;x+=3){
  elasticInk.fillStyle=x%4===0?'#de805b':'#d37150';
  elasticInk.fillRect(x,0,1,64);
 }
 elastic.map=new THREE.CanvasTexture(elasticTexture);
 elastic.map.colorSpace=THREE.SRGBColorSpace;
 elastic.map.wrapT=THREE.RepeatWrapping;
 elastic.emissive.setHex(0x8e4530);
 elastic.emissiveIntensity=.035;
 elastic.color.setHex(0xffffff);
 const bandOutline=new THREE.Shape();
 const z=length/2-.001;
 const r=.0015;
 bandOutline.moveTo(-z,.0001);
 bandOutline.lineTo(z,.0001);
 bandOutline.quadraticCurveTo(z+r,.0001,z+r,r);
 bandOutline.lineTo(z+r,coverTop-r);
 bandOutline.quadraticCurveTo(z+r,coverTop+.001,z,coverTop+.001);
 bandOutline.lineTo(-z,coverTop+.001);
 bandOutline.quadraticCurveTo(-z-r,coverTop+.001,-z-r,coverTop-r);
 bandOutline.lineTo(-z-r,r);
 bandOutline.quadraticCurveTo(-z-r,.0001,-z,.0001);
 const strap=new THREE.Path();
 strap.moveTo(-z+.001,.001);
 strap.lineTo(-z+.001,coverTop+.00008);
 strap.lineTo(z-.001,coverTop+.00008);
 strap.lineTo(z-.001,.001);
 strap.closePath();
 bandOutline.holes.push(strap);
 const binding=new THREE.ExtrudeGeometry(bandOutline,{depth:.006,bevelEnabled:false,curveSegments:8});
 binding.rotateY(Math.PI/2);
 const position=binding.getAttribute('position'),uv=binding.getAttribute('uv');
 for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i)/.006,position.getZ(i)*28);
 add('Continuous woven elastic closure',binding,elastic,bandX-.003,0,0);
 const bookmark=new THREE.CatmullRomCurve3([
  new THREE.Vector3(-.054,.003,length/2-.005),new THREE.Vector3(-.066,.002,length/2+.015),
  new THREE.Vector3(-.084,.0011,length/2+.034),new THREE.Vector3(-.097,.0013,length/2+.051),
 ]);
 const ribbonVertices=[], ribbonIndices=[];
 for(let step=0;step<=16;step++){
  const point=bookmark.getPoint(step/16);
  const tangent=bookmark.getTangent(step/16);
  for(const side of [-1,1]){
   ribbonVertices.push(point.x+side*tangent.z*.003,point.y,point.z-side*tangent.x*.003);
  }
  if(step){
   const end=step*2;
   ribbonIndices.push(end-2,end,end-1,end-1,end,end+1);
  }
 }
 const ribbon=new THREE.BufferGeometry();
 ribbon.setAttribute('position',new THREE.Float32BufferAttribute(ribbonVertices,3));
 ribbon.setIndex(ribbonIndices);ribbon.computeVertexNormals();
 const ribbonMaterial=elastic.clone();
 ribbonMaterial.side=THREE.DoubleSide;
 add('Orange fabric ribbon bookmark',ribbon,ribbonMaterial,0,0,0);

 const pen=new THREE.Group();
 pen.position.set(-.010,coverTop+.0039,.004);
 pen.rotation.y=.86;
 book.add(pen);
 const mint=new THREE.MeshPhysicalMaterial({color:0xb5c0b4,roughness:.49,clearcoat:.28,emissive:0x82978b,emissiveIntensity:.055});
 const grip=new THREE.MeshPhysicalMaterial({color:0xb3bab0,roughness:.51,clearcoat:.21,emissive:0x969e99,emissiveIntensity:.045});
 const steel=new THREE.MeshStandardMaterial({color:0x888d91,roughness:.32,metalness:.7});
 function cylinder(name,front,back,size,z,finish){
  const part=add(name,new THREE.CylinderGeometry(front,back,size,20),finish,0,0,z,pen);
  part.rotation.x=Math.PI/2;
 }
 cylinder('Mint pen barrel',.0037,.0037,.088,-.023,mint);
 cylinder('Pen push button',.0029,.0031,.009,-.070,mint);
 cylinder('Satin pen grip',.0032,.00372,.035,.0385,grip);
 cylinder('Tapered pen nose',.0008,.0032,.010,.061,grip);
 cylinder('Ballpoint tip',.00028,.00075,.003,.067,steel);
 cylinder('Grip collar',.00325,.00325,.00135,.0550,steel);
 for(const z of [.035,.038,.041,.044])cylinder('Molded grip ring',.00348,.00348,.00048,z,grip);
 cylinder('Barrel assembly seam',.00373,.00373,.00045,.019,steel);
 const clip=add('Pen pocket clip',new RoundedBoxGeometry(.003,.0013,.027,3,.0006),mint,0,.004,-.053,pen);
 clip.rotation.x=.040;

 const softShadow=scene.getObjectByName('Soft desk contact shadow')?.material;
 if(softShadow){
  const shadow=add('Notebook contact shadow',new THREE.PlaneGeometry(.173,.231),softShadow,-.003,.00035,0);
  shadow.rotation.x=-Math.PI/2;
  shadow.castShadow=shadow.receiveShadow=false;
 }
}
