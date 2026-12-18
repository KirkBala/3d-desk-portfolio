// These small, individually modeled parts are placed inside the existing 3D case.
function rebuildCaseTopAccessory(root){
 const assembly=new THREE.Group();
 assembly.position.set(-.554,1.226,-.129);
 assembly.name='Ivory round desktop accessory';
 const housing=new THREE.MeshPhysicalMaterial({color:0xbcb5a3,roughness:.43,clearcoat:.14});
 const inset=new THREE.MeshStandardMaterial({color:0x191a1c,roughness:.62});
 const lens=new THREE.MeshPhysicalMaterial({color:0x353043,roughness:.28,clearcoat:.45});
 const base=new THREE.Mesh(new RoundedBoxGeometry(.062,.009,.055,3,.004),housing);
 base.position.y=.0045;
 base.castShadow=base.receiveShadow=true;
 assembly.add(base);
 const face=new THREE.Group();
 face.position.y=.043;
 face.rotation.x=-.12;
 assembly.add(face);
 const profile=[[0,-.020],[.031,-.020],[.038,-.016],[.041,-.008],[.041,.007],
  [.038,.015],[.035,.018],[.030,.018],[.029,.013],[0,.013]];
 const shell=new THREE.Mesh(new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),64),housing);
 shell.rotation.x=Math.PI/2;
 shell.castShadow=shell.receiveShadow=true;
 face.add(shell);
 const gasket=new THREE.Mesh(new THREE.TorusGeometry(.028,.0014,8,64),inset);
 gasket.position.z=.018;
 face.add(gasket);
 const front=new THREE.Mesh(new THREE.SphereGeometry(.0274,40,20),lens);
 front.scale.z=.12;
 front.position.z=.015;
 face.add(front);
 root.add(assembly);
}

const upperPcieSlotY=.960;
const gpuSlotLift=upperPcieSlotY-.933;
const cpuSocketX=-.433;
const cpuSocketY=1.081;
const torchContactShadowLayer=7;
const lowerBoardMounts=[[-.5413,.8725],[-.4292,.8723],[-.2865,.8728]];
let ms7b85Surface;

function loadMs7b85Surface(){
 if(!ms7b85Surface){
  // The top-down MSI product photo supplies local surface samples on the 3D board.
  ms7b85Surface=new THREE.TextureLoader().load('/desk/reference-ms7b85-surface.webp',()=>draw());
  ms7b85Surface.colorSpace=THREE.SRGBColorSpace;
  ms7b85Surface.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 }
 return ms7b85Surface;
}

function addReferenceHardware(root){
 const firstHardware=root.children.length;
 const black=new THREE.MeshStandardMaterial({color:0x15181c,roughness:.63,metalness:.32});
 function box(name,x,y,z,w,h,d,mat,parent=root){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh}
 addReferenceBoardDetails(root);
 const gpuDetails=new THREE.Group();
 gpuDetails.name='Graphics card details aligned to top PCIe slot';
 gpuDetails.position.y=gpuSlotLift;
 root.add(gpuDetails);
 // The card's two raised side panels sit below its exposed aluminium fins.
 const shroud=new THREE.MeshPhysicalMaterial({color:0x303742,roughness:.56,metalness:.09});
 box('GPU heatsink body',-.369,.918,-.049,.305,.027,.085,black,gpuDetails);
 box('GPU board edge seated in PCIe socket',-.459,.933,-.132,.081,.0018,.066,black,gpuDetails);
 const fins=new THREE.InstancedMesh(
  new THREE.BoxGeometry(.00055,.016,.012),
  new THREE.MeshPhysicalMaterial({color:0x696c74,roughness:.51,metalness:.63}),
  125,
 );
 fins.name='Visible laminated edge of GPU heatsink';
 const finMatrix=new THREE.Matrix4();
 for(let fin=0;fin<125;fin++)fins.setMatrixAt(fin,finMatrix.makeTranslation(-.517+fin*.00240,.921,.0016));
 fins.receiveShadow=true;
 gpuDetails.add(fins);
 const nickel=new THREE.MeshPhysicalMaterial({color:0x73757b,metalness:.67,roughness:.41});
 for(const startX of [-.492,-.364]){
  const pipe=new THREE.CatmullRomCurve3([
   new THREE.Vector3(startX-.032,.927,-.009),
   new THREE.Vector3(startX-.021,.924,.001),
   new THREE.Vector3(startX,.924,.004),
   new THREE.Vector3(startX+.026,.925,.006),
   new THREE.Vector3(startX+.042,.930,-.010),
  ]);
  const heatPipe=new THREE.Mesh(new THREE.TubeGeometry(pipe,24,.0018,8,false),nickel);
  heatPipe.name='Nickel-plated GPU heatpipe';
  heatPipe.receiveShadow=true;
  gpuDetails.add(heatPipe);
 }
 for(const [x,width,y,word] of [[-.468,.111,.907,'msi'],[-.273,.122,.904,'GEFORCE RTX']]){
  const half=width*.5;
  const outline=new THREE.Shape();
  outline.moveTo(-half,-.006);
  outline.lineTo(-half+.009,.011);
  outline.lineTo(half-.006,.011);
  outline.lineTo(half,.005);
  outline.lineTo(half-.007,-.012);
  outline.lineTo(-half+.007,-.012);
  outline.closePath();
  const geometry=new THREE.ExtrudeGeometry(outline,{
   depth:.010,bevelEnabled:true,bevelThickness:.0013,bevelSize:.0013,bevelSegments:2,
  });
  const positions=geometry.getAttribute('position');
  const uv=geometry.getAttribute('uv');
  for(let index=0;index<uv.count;index++){
   uv.setXY(index,.5+positions.getX(index)/width,(positions.getY(index)+.012)/.023);
  }
  const canvas=document.createElement('canvas');
  canvas.width=512;
  canvas.height=112;
  const ink=canvas.getContext('2d');
  ink.fillStyle='#303742';
  ink.fillRect(0,0,512,112);
  ink.fillStyle='#d2d5db';
  ink.textAlign='center';
  ink.textBaseline='middle';
  ink.font='700 41px Arial';
  ink.fillText(word,256,59,436);
  const print=word==='msi'
   ?new THREE.TextureLoader().load('/desk/reference-msi-gpu.png',()=>draw())
   :new THREE.CanvasTexture(canvas);
  print.colorSpace=THREE.SRGBColorSpace;
  print.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  // Print on the actual cap material to eliminate the overlapping decal plane.
  const face=shroud.clone();
  face.color.setHex(0xffffff);
  face.map=print;
  const plate=new THREE.Mesh(geometry,[face,shroud]);
  plate.name='Graphics card side plate with '+word+' print';
  plate.position.set(x,y,.012);
  plate.castShadow=plate.receiveShadow=true;
  gpuDetails.add(plate);
 }
 box('Graphics card lower frame',-.369,.894,.003,.315,.005,.012,black,gpuDetails);
 const boardPrint=document.createElement('canvas');
 boardPrint.width=512;
 boardPrint.height=128;
 const lettering=boardPrint.getContext('2d');
 lettering.fillStyle='#abaeb4';
 lettering.font='700 88px Arial';
 lettering.textAlign='center';
 lettering.fillText('CARBON',256,98);
 const boardPrintMap=new THREE.CanvasTexture(boardPrint);
 boardPrintMap.colorSpace=THREE.SRGBColorSpace;
 boardPrintMap.anisotropy=4;
 const plaque=new THREE.Mesh(new THREE.PlaneGeometry(.044,.011),new THREE.MeshStandardMaterial({
  map:boardPrintMap,alphaTest:.37,roughness:.68,
 }));
 plaque.position.set(-.416,1.151,-.128);
 plaque.name='Motherboard heatsink lettering';
 root.add(plaque);
 const hardware=new THREE.MeshPhysicalMaterial({color:0x535762,metalness:.72,roughness:.49});
 for(const x of [cpuSocketX-.034,cpuSocketX+.034])for(const y of [cpuSocketY-.040,cpuSocketY+.040]){
  box('Cooler mounting ear',x,y,-.133,.015,.012,.007,black);
  const fastener=new THREE.Mesh(new THREE.CylinderGeometry(.0030,.0038,.003,20),hardware);
  fastener.rotation.x=Math.PI/2;
  fastener.position.set(x,y,-.1275);
  root.add(fastener);
  box('Cooler fastener recess',x,y,-.12595,.0030,.00065,.00012,black);
  box('Cooler fastener recess',x,y,-.12595,.00065,.0030,.00012,black);
 }
 // Individual dark coolant tubes attach to the pump and bend toward the radiator.
 const tubeMat=new THREE.MeshPhysicalMaterial({color:0x1a1b1c,roughness:.78,sheen:.22,sheenColor:0x42454a,sheenRoughness:.8});
 tubeMat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 braidUv;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbraidUv=uv;');
  shader.fragmentShader='varying vec2 braidUv;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 braidCell=braidUv*vec2(540.0,84.0);
   float braidMask=1.0-smoothstep(.7,2.8,max(length(dFdx(braidCell)),length(dFdy(braidCell))));
   float strands=cos(braidCell.x+braidCell.y)*cos(braidCell.x-braidCell.y);
   diffuseColor.rgb*=1.0+strands*.27*braidMask;
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor+=strands*.11*braidMask;
  `);
 };
 for(let i=0;i<2;i++){
  const d=i*.008;
  const points=[
   [cpuSocketX+.031,cpuSocketY-.010+d,-.118],[-.382,1.049+d,-.111],[-.356,1.025+d,-.104],
   [-.326,1.001+d,-.095],[-.262,.983+d,-.085],[-.223,.987+d,-.080],
   [-.202,1.023+d,-.071],[-.194,1.104+d,-.064],[-.179,1.147+d,-.064],
  ].map(point=>new THREE.Vector3(...point));
  const curve=new THREE.CatmullRomCurve3(points);
  const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,64,.0047,16,false),tubeMat);
  tube.name='Braided cooler hose';
  tube.castShadow=true;
  tube.receiveShadow=true;
  root.add(tube);
 }

 // The sleeved supply wires bend below the graphics card and enter the shroud.
 const wireMaterial=new THREE.MeshPhysicalMaterial({color:0x24242a,roughness:.73,sheen:.17});
 box('GPU power plug',-.279,.929,-.098,.023,.009,.013,black,gpuDetails);
 for(let wire=0;wire<8;wire++){
  const spacing=(wire-3.5)*.0018;
  const path=new THREE.CatmullRomCurve3([
   new THREE.Vector3(-.279+spacing,.932+gpuSlotLift,-.103),
   new THREE.Vector3(-.263+spacing,.941+gpuSlotLift,-.115),
   new THREE.Vector3(-.242+spacing,.931+gpuSlotLift,-.111),
   new THREE.Vector3(-.215+spacing,.905+gpuSlotLift*.65,-.077),
   new THREE.Vector3(-.213+spacing,.864,-.045),
   new THREE.Vector3(-.203+spacing,.839,-.041),
  ]);
  const cable=new THREE.Mesh(new THREE.TubeGeometry(path,22,.00083,6,false),wireMaterial);
  cable.name='Sleeved graphics card power wire';
  cable.receiveShadow=true;
  root.add(cable);
 }

 // The torch's contact shadow map is limited to the close hardware inside the case.
 for(const part of root.children.slice(firstHardware)){
  part.traverse(mesh=>{if(mesh.isMesh&&mesh.castShadow)mesh.layers.enable(torchContactShadowLayer);});
 }
 addReferencePump(root);
 for(const x of [-.484,-.339]){
  const fanSpill=new THREE.RectAreaLight(0x656cf0,0,.090,.088);
  fanSpill.name='Top fan diffuser spill';
  fanSpill.position.set(x,1.189,-.081);
  fanSpill.lookAt(x,1.02,-.149);
  root.add(fanSpill);
  intro.lights.push([fanSpill,1.05]);
 }
 for(const [height,intensity] of [[1.059,1.7],[.930,1.45]]){
  const fanSpill=new THREE.RectAreaLight(0x335fff,0,.089,.089);
  fanSpill.name='Front fan diffuser spill';
  fanSpill.position.set(-.172,height,-.086);
  fanSpill.lookAt(-.40,height,-.138);
  root.add(fanSpill);
  intro.lights.push([fanSpill,intensity]);
 }
 const lowerIntakeSpill=new THREE.RectAreaLight(0x607dff,0,.112,.050);
 lowerIntakeSpill.name='Lower intake light bounced by the PSU cover';
 lowerIntakeSpill.position.set(-.322,.859,-.045);
 lowerIntakeSpill.lookAt(-.435,.894,-.169);
 root.add(lowerIntakeSpill);
 intro.lights.push([lowerIntakeSpill,1.85]);
 const beam=new THREE.SpotLight(0x4768ff,0,.46,.69,.78,2);
 beam.name='Intake fan glow on the motherboard';
 beam.position.set(-.210,1.055,-.057);
 beam.target.position.set(-.429,1.046,-.169);
 beam.castShadow=true;
 beam.shadow.mapSize.set(512,512);
 beam.shadow.camera.near=.024;
 beam.shadow.camera.far=.46;
 beam.shadow.normalBias=.001;
 beam.shadow.bias=-.00015;
 beam.shadow.radius=2;
 root.add(beam,beam.target);
 intro.lights.push([beam,.34]);
 const exhaustSpill=new THREE.SpotLight(0x8a9ef1,0,.52,.68,.85,2);
 exhaustSpill.name='Rear fan spill across the GPU shroud';
 exhaustSpill.position.set(-.552,1.055,.015);
 exhaustSpill.target.position.set(-.381,.909,.024);
 root.add(exhaustSpill,exhaustSpill.target);
 intro.lights.push([exhaustSpill,.67]);
}

function finishReferenceMotherboard(board){
 const detail=new THREE.TextureLoader().load('/desk/reference-pcb-detail.png?v=1',()=>draw());
 detail.colorSpace=THREE.SRGBColorSpace;
 detail.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const boardReference=loadMs7b85Surface();
 const silkscreen=makeCarbonBoardSilkscreen();
 board.traverse(part=>{
  const name=part.name.toLowerCase().replaceAll('_',' ');
  if(!part.isMesh)return;
  // The donor board places the rear ports across the top and the CPU on the right.
  // Keep its PCB substrate and use the reference layout for the mounted hardware.
  part.visible=name.startsWith('printed circuit board');
  if(!part.visible)return;
  const materials=Array.isArray(part.material)?part.material:[part.material];
  const finish=materials.map(original=>{
   const material=original.clone();
   material.color.multiplyScalar(.38);
   material.roughness=.79;
   material.metalness=.05;
   if(material.name.toLowerCase().includes('with silkscreen')){
    material.onBeforeCompile=shader=>{
     shader.uniforms.referencePcb={value:detail};
     shader.uniforms.pcbSurface={value:boardReference};
     shader.uniforms.boardSilkscreen={value:silkscreen};
     shader.vertexShader='varying vec2 pcbPhotoUv;\n'+shader.vertexShader;
     shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 pcbPoint=(modelMatrix*vec4(position,1.0)).xyz;
      pcbPhotoUv=(pcbPoint.xy-vec2(-.555,.871))/vec2(.274,.283);
     `);
     shader.fragmentShader=`uniform sampler2D referencePcb;
      uniform sampler2D pcbSurface;
      uniform sampler2D boardSilkscreen;
      varying vec2 pcbPhotoUv;
      float pcbPatch(vec2 uv,vec2 lower,vec2 upper){
       vec2 edges=smoothstep(lower,lower+.018,uv)*(1.0-smoothstep(upper-.018,upper,uv));
       return edges.x*edges.y;
      }
     `+shader.fragmentShader;
     shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 pcbSample=texture2D(referencePcb,pcbPhotoUv).rgb;
      vec3 referenceDetail=pcbSample-vec3(.007,.0075,.009);
      vec3 markings=texture2D(boardSilkscreen,pcbPhotoUv).rgb;
      // Sample only the exposed laminate corridors. The mounted hardware stays three-dimensional.
      float exposed=clamp(
       pcbPatch(pcbPhotoUv,vec2(.05,.04),vec2(.91,.22))+
       pcbPatch(pcbPhotoUv,vec2(.88,.26),vec2(.997,.98))+
       pcbPatch(pcbPhotoUv,vec2(.62,.51),vec2(.735,.94))+
       pcbPatch(pcbPhotoUv,vec2(.294,.62),vec2(.395,.89))+
       pcbPatch(pcbPhotoUv,vec2(.35,.35),vec2(.76,.43)),0.0,1.0);
      vec2 surfaceUv=vec2(.056,.015)+pcbPhotoUv*vec2(.929,.961);
      vec3 boardSample=texture2D(pcbSurface,surfaceUv).rgb;
      float boardGrayscale=dot(boardSample,vec3(.2126,.7152,.0722));
      float contactFinish=min(.20,max(0.0,boardGrayscale-.018))*.55*exposed;
      float traceDensity=dot(markings,vec3(.333));
      vec2 cloth=pcbPhotoUv*750.0;
      float weave=sin(cloth.x)*sin(cloth.y)*(1.0-smoothstep(.6,3.1,length(fwidth(cloth))));
      diffuseColor.rgb=max(vec3(.003),diffuseColor.rgb*(.63+.055*weave)+referenceDetail*.84+markings*.76+contactFinish*vec3(.91,.97,1.0));
     `);
     shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor-.75*traceDensity-.95*contactFinish-.08*weave,.46,.87);
     `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      float copperRelief=(contactFinish*.00024+traceDensity*.00010);
      vec3 boardDx=dFdx(-vViewPosition);
      vec3 boardDy=dFdy(-vViewPosition);
      vec3 boardTangentX=cross(boardDy,normal);
      vec3 boardTangentY=cross(normal,boardDx);
      float boardDet=dot(boardDx,boardTangentX);
      vec3 copperGradient=dFdx(copperRelief)*boardTangentX+dFdy(copperRelief)*boardTangentY;
      normal=normalize(max(abs(boardDet),1e-12)*normal-sign(boardDet)*copperGradient);
     `);
    };
   }
   return material;
  });
  part.material=Array.isArray(part.material)?finish:finish[0];
 });
}

function makeCarbonBoardSilkscreen(){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=1024;
 const ink=canvas.getContext('2d');
 ink.fillStyle='#000';
 ink.fillRect(0,0,1024,1024);
 // Route groups follow the board's visible diagonal print, with gaps for components.
 ink.strokeStyle='#454750';
 ink.lineWidth=1.7;
 for(const [x,y,count,spacing,run,direction] of [
  [62,481,21,7,330,1],[11,649,18,7,232,1],[53,776,20,7,245,-1],
  [910,498,15,7,137,-1],[972,738,16,6,190,-1],[412,917,17,8,219,-1],
 ]){
  for(let i=0;i<count;i++){
   const offset=i*spacing;
   ink.beginPath();
   ink.moveTo(x+offset,y);
   ink.lineTo(x+offset+direction*run*.67,y+run*.67);
   ink.lineTo(x+offset+direction*run*.67,y+run);
   ink.stroke();
  }
 }
 ink.font='600 12px monospace';
 for(const [label,x,y] of [
  ['CPU_FAN1',669,55],['CORE BOOST',617,156],['DDR4 BOOST',716,156],['ATX_PWR1',925,356],
  ['M2_1',586,636],['PCI_E1',118,766],['PCI_E2',118,850],['PCI_E3',118,917],
  ['AUDIO BOOST',53,939],['BAT1',474,887],['EZ Debug LED',909,178],['MS-7B85',621,975],
 ]){
  ink.fillStyle='#73747a';
  ink.fillText(label,x,y);
 }
 for(const [left,top,columns,rows,spacing] of [
  [215,526,12,5,8],[442,504,8,6,7],[755,578,10,6,8],
  [257,866,11,6,7],[529,821,14,6,8],[922,452,5,12,8],
 ]){
  for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
   const variation=(row*17+col*31)%11;
   if(variation<3)continue;
   ink.fillStyle=variation<7?'#777468':'#494951';
   ink.fillRect(left+col*spacing,top+row*spacing,variation<7?2.8:4.2,1.6);
  }
 }
 const texture=new THREE.CanvasTexture(canvas);
 texture.colorSpace=THREE.SRGBColorSpace;
 texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 return texture;
}

function addReferenceBoardDetails(root){
 const plastic=new THREE.MeshStandardMaterial({color:0x18191e,roughness:.76});
 const graphite=new THREE.MeshPhysicalMaterial({color:0x181b22,metalness:.50,roughness:.68,clearcoat:.09,clearcoatRoughness:.48});
 const silver=new THREE.MeshStandardMaterial({color:0x898b92,metalness:.45,roughness:.48});
 const carbon=graphite.clone();
 carbon.color.setHex(0x171a21);
 carbon.metalness=.16;
 carbon.roughness=.57;
 const brushed=new THREE.MeshStandardMaterial({color:0x30343d,metalness:.56,roughness:.57});
 brushed.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 machiningPosition;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nmachiningPosition=position.xy;');
  shader.fragmentShader='varying vec2 machiningPosition;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   float groove=(machiningPosition.y+machiningPosition.x*.12)*4050.0;
   roughnessFactor+=sin(groove)*.096*(1.0-smoothstep(.34,2.0,fwidth(groove)));
  `);
 };
 carbon.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 carbonPosition;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\ncarbonPosition=(modelMatrix*vec4(position,1.0)).xy;');
  shader.fragmentShader='varying vec2 carbonPosition;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 fabric=mat2(.866,.5,-.5,.866)*carbonPosition*1120.0;
   vec2 tile=floor(fabric);
   float warp=mod(tile.x+tile.y,2.0);
   float yarn=sin(3.14159*mix(fract(fabric.x),fract(fabric.y),warp));
   float weave=mix(.62,1.35,yarn);
   vec2 pixel=fwidth(fabric);
   diffuseColor.rgb*=mix(weave,1.0,smoothstep(.25,.85,max(pixel.x,pixel.y)));
  `);
 };
 const coverSurface=new THREE.MeshPhysicalMaterial({color:0x22252c,metalness:.24,roughness:.64});
 coverSurface.onBeforeCompile=shader=>{
  shader.uniforms.coverReference={value:loadMs7b85Surface()};
  shader.vertexShader='varying vec2 coverPoint;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoverPoint=position.xy;');
  shader.fragmentShader='uniform sampler2D coverReference; varying vec2 coverPoint;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 faceUv=clamp((coverPoint-vec2(-.544,1.016))/vec2(.046,.126),0.0,1.0);
   vec2 carbonUv=mix(vec2(.155,.606),vec2(.227,.876),faceUv);
   vec3 carbonSample=texture2D(coverReference,carbonUv).rgb;
   float luminance=dot(carbonSample,vec3(.2126,.7152,.0722));
   float weaveArea=smoothstep(.18,.36,faceUv.x+faceUv.y*.13);
   diffuseColor.rgb*=mix(.84,.59+clamp(luminance*19.0,0.0,1.0)*1.02,weaveArea);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=mix(.69,.56+luminance*.9,weaveArea);
  `);
 };
 const diode=new THREE.MeshPhysicalMaterial({color:0x969db7,emissive:0x7c85ed,emissiveIntensity:.62,roughness:.59,clearcoat:.1});
 const contact=document.createElement('canvas');
 contact.width=contact.height=256;
 const ink=contact.getContext('2d');
 // The assembled board retains contact shading in the gaps between its raised components.
 for(const [x,y,width,height] of [[38,78,28,86],[84,41,49,24],[84,78,43,40],[141,83,28,86],[90,161,63,17],[169,85,20,43]]){
  ink.save();
  ink.translate(x,y);
  ink.scale(width,height);
  const gradient=ink.createRadialGradient(0,0,.26,0,0,1);
  gradient.addColorStop(0,'rgba(2,3,6,.50)');
  gradient.addColorStop(.56,'rgba(2,3,6,.28)');
  gradient.addColorStop(1,'rgba(2,3,6,0)');
  ink.fillStyle=gradient;
  ink.fillRect(-1,-1,2,2);
  ink.restore();
 }
 const occlusion=new THREE.Mesh(new THREE.PlaneGeometry(.272,.241),new THREE.MeshBasicMaterial({
  map:new THREE.CanvasTexture(contact),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
 }));
 occlusion.name='Motherboard component contact shading';
 occlusion.position.set(-.418,1.031,-.1689);
 root.add(occlusion);
 function component(name,x,y,z,w,h,d,material,radius){
  const part=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,radius),material);
  part.name=name;
  part.position.set(x,y,z);
  part.castShadow=true;
  part.receiveShadow=true;
  root.add(part);
  return part;
 }
 function heatShield(name,points,depth,z,material){
  const profile=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
  const mesh=new THREE.Mesh(new THREE.ExtrudeGeometry(profile,{
   depth,bevelEnabled:true,bevelSize:Math.min(depth*.6,.0013),bevelThickness:Math.min(depth*.6,.0013),bevelSegments:2,steps:1,
  }),material);
  mesh.name=name;
  mesh.position.z=z;
  mesh.castShadow=mesh.receiveShadow=true;
  root.add(mesh);
  return mesh;
 }
 heatShield('Rear I/O cover frame',[
  [-.548,1.019],[-.548,1.116],[-.529,1.148],[-.502,1.139],
  [-.492,1.116],[-.492,1.029],[-.508,1.009],[-.535,1.009],
 ],.023,-.157,graphite);
 heatShield('Carbon rear I/O cover insert',[
  [-.544,1.026],[-.544,1.114],[-.527,1.142],[-.506,1.135],
  [-.498,1.115],[-.498,1.032],[-.511,1.016],[-.532,1.016],
 ],.0012,-.133,coverSurface);
 const connectorShell=new THREE.MeshStandardMaterial({color:0x777a84,metalness:.7,roughness:.38});
 for(const [y,height,depth] of [[1.003,.014,.027],[.984,.018,.020]]){
  const x=-.539;
  component('Rear I/O folded connector shell',x,y,-.153,.022,height,depth,connectorShell,.0010);
  component('Rear I/O connector fold',x,y,-.153+depth*.5,.020,.0011,.0007,graphite,.00025);
  for(const end of [-1,1]){
   component('Rear I/O shell retention tab',x+end*.0074,y+height*.5,-.153,.0021,.0022,.010,connectorShell,.0003);
  }
 }
 for(const [x,y] of [[-.540,1.151],[-.288,1.124],[-.534,.977],[-.294,.986]]){
  const standoff=new THREE.Mesh(new THREE.CylinderGeometry(.0032,.0036,.0014,16).rotateX(Math.PI/2),silver);
  standoff.name='Motherboard chassis mounting screw';
  standoff.position.set(x,y,-.1681);
  root.add(standoff);
  component('Mounting screw Phillips recess',x,y,-.16734,.0028,.00050,.00018,plastic,.00008);
  component('Mounting screw Phillips recess',x,y,-.16734,.00050,.0028,.00018,plastic,.00008);
 }
 const screwFinish=new THREE.MeshStandardMaterial({color:0x4f535a,metalness:.62,roughness:.51});
 const platedSeat=new THREE.MeshStandardMaterial({color:0x5e5a4a,metalness:.54,roughness:.60});
 const driverRecess=new THREE.MeshStandardMaterial({color:0x18191d,roughness:.83});
 const headProfile=[[0,-.00112],[.00298,-.00105],[.00332,-.00070],[.00336,-.00028],[.00295,0],[0,0]];
 const headGeometry=new THREE.LatheGeometry(headProfile.map(([r,h])=>new THREE.Vector2(r,h)),32).rotateX(-Math.PI/2);
 const mountingSurface=-.1710;
 for(const [index,[x,y]] of lowerBoardMounts.entries()){
  const seat=new THREE.Mesh(new THREE.RingGeometry(.0019,.00465,32),platedSeat);
  seat.name='Lower motherboard plated mounting pad';
  seat.position.set(x,y,mountingSurface+.00008);
  root.add(seat);
  const head=new THREE.Mesh(headGeometry,screwFinish);
  head.name='Lower motherboard low-profile mounting screw';
  head.position.set(x,y,mountingSurface+.00012);
  root.add(head);
  for(const angle of [0,Math.PI/2]){
   const recess=new THREE.Mesh(new THREE.PlaneGeometry(.00265,.00055),driverRecess);
   recess.name='Recessed Phillips drive';
   recess.position.set(x,y,mountingSurface+.00128);
   recess.rotation.z=angle+index*.61+.17;
   root.add(recess);
  }
 }
 const coverPrint=document.createElement('canvas');
 coverPrint.width=256;
 coverPrint.height=64;
 const coverInk=coverPrint.getContext('2d');
 coverInk.font='700 39px Arial Narrow, sans-serif';
 coverInk.fillStyle='#848892';
 coverInk.textAlign='center';
 coverInk.fillText('GAMING PRO',128,46);
 const coverMap=new THREE.CanvasTexture(coverPrint);
 coverMap.colorSpace=THREE.SRGBColorSpace;
 const coverLabel=new THREE.Mesh(new THREE.PlaneGeometry(.056,.010),new THREE.MeshStandardMaterial({
  map:coverMap,alphaTest:.36,roughness:.73,
 }));
 coverLabel.position.set(-.503,1.069,-.1309);
 coverLabel.rotation.z=Math.PI/2;
 coverLabel.name='Gaming Pro I/O cover lettering';
 root.add(coverLabel);
 heatShield('Stepped upper VRM heatsink',[
  [-.508,1.125],[-.498,1.155],[-.478,1.161],[-.403,1.161],
  [-.392,1.149],[-.401,1.133],[-.455,1.133],[-.465,1.125],
 ],.021,-.153,graphite);
 heatShield('VRM heatsink brushed lower step',[
  [-.492,1.138],[-.481,1.142],[-.398,1.142],[-.401,1.136],
  [-.454,1.136],[-.465,1.130],[-.499,1.130],
 ],.0012,-.1304,brushed);
 for(const offset of [0,.005,.010]){
  heatShield('VRM heatsink diagonal ridge',[
   [-.500,1.135+offset],[-.461+offset,1.159],[-.455+offset,1.159],[-.499,1.137+offset],
  ],.0006,-.1304,graphite);
 }
 // MS-7B85 places the long M2_1 shield immediately above PCI_E1.
 const m2X=-.442;
 const m2Y=upperPcieSlotY+.023;
 for(const [x,y,width] of [[-.507,.977,.0052],[-.494,.998,.0042],[-.471,1.005,.0061],[-.386,1.006,.0052],[-.371,.978,.0041]]){
  component('M.2 power regulator package',x,y,-.1684,width,.0045,.0018,graphite,.00035);
  for(let pin=0;pin<4;pin++){
   const contactX=x+(pin-1.5)*width*.225;
   component('M.2 regulator terminal',contactX,y-.0025,-.1689,width*.12,.0008,.00045,silver,.00010);
   component('M.2 regulator terminal',contactX,y+.0025,-.1689,width*.12,.0008,.00045,silver,.00010);
  }
 }
 // The PCB and socket sit behind a thin, continuous shield.
 component('M.2 socket',m2X+.056,m2Y,-.166,.012,.021,.009,plastic,.0009);
 component('M.2 SSD PCB',m2X,m2Y,-.1625,.084,.019,.0015,plastic,.0004);
 const shieldFinish=brushed.clone();
 shieldFinish.color.setHex(0x20232a);
 shieldFinish.roughness=.72;
 shieldFinish.onBeforeCompile=brushed.onBeforeCompile;
 component('MS-7B85 M2_1 Shield',m2X,m2Y,-.1585,.124,.022,.004,shieldFinish,.0011);
 const screwX=m2X-.026;
 const retainer=new THREE.Mesh(new THREE.CylinderGeometry(.002,.002,.0012,20),silver);
 retainer.name='M.2 Shield retention screw';
 retainer.rotation.x=Math.PI/2;
 retainer.position.set(screwX,m2Y,-.1559);
 root.add(retainer);
 for(const angle of [0,Math.PI/2]){
  const recess=new THREE.Mesh(new THREE.PlaneGeometry(.0023,.00034),plastic);
  recess.position.set(screwX,m2Y,-.1552);
  recess.rotation.z=angle;
  root.add(recess);
 }
 const shieldInk=document.createElement('canvas');
 shieldInk.width=512;
 shieldInk.height=64;
 const shieldText=shieldInk.getContext('2d');
 for(const [polygon,direction] of [
  [[[9,7],[255,7],[119,57],[9,57]],1],
  [[[255,7],[373,57],[224,57],[126,41]],-1],
  [[[327,30],[426,7],[426,57],[376,57]],1],
  [[[475,7],[499,7],[499,50],[475,50]],1],
 ]){
  shieldText.save();
  shieldText.beginPath();
  polygon.forEach(([x,y],index)=>index?shieldText.lineTo(x,y):shieldText.moveTo(x,y));
  shieldText.closePath();
  shieldText.clip();
  shieldText.strokeStyle='rgba(170,174,183,.54)';
  shieldText.lineWidth=1.25;
  for(let x=-100;x<610;x+=10){
   shieldText.beginPath();
   shieldText.moveTo(x,58);
   shieldText.lineTo(x+direction*134,7);
   shieldText.stroke();
  }
  shieldText.restore();
 }
 shieldText.clearRect(136,21,25,23);
 shieldText.clearRect(210,21,20,23);
 shieldText.clearRect(286,21,20,23);
 shieldText.translate(453,32);
 shieldText.rotate(Math.PI/2);
 shieldText.font='700 12px Arial, sans-serif';
 shieldText.textAlign='center';
 shieldText.fillStyle='#8a8d96';
 shieldText.fillText('M.2',0,-2);
 shieldText.fillText('SHIELD',0,11);
 const shieldPrint=new THREE.CanvasTexture(shieldInk);
 shieldPrint.colorSpace=THREE.SRGBColorSpace;
 shieldPrint.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 const shieldLabel=new THREE.Mesh(new THREE.PlaneGeometry(.121,.020),new THREE.MeshStandardMaterial({
  map:shieldPrint,transparent:true,depthWrite:false,roughness:.66,
 }));
 shieldLabel.name='M.2 Shield marking';
 shieldLabel.position.set(m2X,m2Y,-.15635);
 root.add(shieldLabel);
 heatShield('Carbon chipset heatsink',[
  [-.367,.915],[-.361,.950],[-.337,.961],[-.299,.977],
  [-.287,.967],[-.291,.940],[-.313,.915],[-.348,.904],
 ],.009,-.166,carbon).position.y=-.020;
 heatShield('Chipset heatsink stepped accent',[
  [-.363,.946],[-.338,.957],[-.299,.973],[-.288,.966],
  [-.314,.951],[-.354,.934],
 ],.002,-.156,graphite).position.y=-.020;
 component('Top PCIe x16 slot body below cooler',-.461,upperPcieSlotY,-.163,.093,.008,.011,plastic,.001);
 for(const y of [.9567,.9633])component('Reinforced PCIe slot rail',-.461,y,-.1568,.089,.0014,.002,silver,.00035);
 component('PCIe slot release tab',-.412,.961,-.155,.010,.010,.006,plastic,.001);
 component('Short PCIe socket',-.509,.935,-.164,.028,.007,.010,plastic,.001);
 component('PCI_E3 short socket',-.509,.916,-.164,.028,.006,.010,plastic,.001);
 component('PCI_E4 lower x16 socket',-.461,.896,-.164,.094,.0065,.010,plastic,.001);
 component('M2_2 edge connector',-.385,.888,-.165,.006,.017,.009,plastic,.0009);
 component('Audio codec package',-.531,.903,-.166,.020,.017,.006,graphite,.001);
 const batterySocket=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.003,32).rotateX(Math.PI/2),plastic);
 batterySocket.position.set(-.420,.935,-.167);
 batterySocket.name='CMOS battery socket';
 root.add(batterySocket);
 const battery=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.002,32).rotateX(Math.PI/2),silver);
 battery.position.set(-.420,.935,-.1648);
 battery.name='CMOS coin cell';
 root.add(battery);
 for(const [name,x,y,count] of [
  ['CPU power sockets',-.485,1.159,6],['Board edge SATA sockets',-.286,.933,3],
  ['Internal USB headers',-.387,.879,4],['Front-panel header',-.302,.879,4],
 ]){
  const vertical=name.includes('SATA');
  const span=count*.0037;
  component(name,x,y,-.165,vertical?.006:span,vertical?span:.006,.012,plastic,.0008);
  for(let pin=0;pin<count;pin++){
   const along=(pin-(count-1)*.5)*.0037;
   component('Recessed connector pin',x+(vertical?0:along),y+(vertical?along:0),-.1587,.00072,.0008,.001,silver,.00015);
  }
 }
 const vias=new THREE.InstancedMesh(new THREE.CircleGeometry(.00047,7),silver,80);
 vias.name='Motherboard connector solder pads';
 const viaMatrix=new THREE.Matrix4();
 for(let index=0;index<80;index++){
  const row=Math.floor(index/20);
  const x=-.504+(index%20)*.0042;
  vias.setMatrixAt(index,viaMatrix.makeTranslation(x,.943+row*.0045,-.1703));
 }
 root.add(vias);
 component('Motherboard 24-pin socket housing',-.306,1.076,-.153,.012,.052,.024,plastic,.0015);
 const separator=new THREE.MeshStandardMaterial({color:0x0f1117,roughness:.82});
 for(let index=0;index<12;index++){
  const y=1.076+(index-5.5)*.0038;
  component('ATX socket molding rib',-.313,y,-.147,.0013,.0012,.011,graphite,.00022);
 }
 component('ATX plug seam',-.306,1.076,-.1404,.0085,.049,.0010,separator,.00035);
 component('ATX cable retention latch',-.3125,1.076,-.1398,.0031,.008,.0034,graphite,.00055);
 const braidedWire=new THREE.MeshStandardMaterial({color:0x1b1c24,roughness:.86});
 const bundle=new THREE.Group();
 bundle.name='Motherboard sleeved power loom';
 for(let wire=0;wire<12;wire++){
  const rise=(wire-5.5)*.0029;
  const route=new THREE.CatmullRomCurve3([
   new THREE.Vector3(-.301,1.076+rise,-.138),
   new THREE.Vector3(-.286,1.073+rise,-.128),
   new THREE.Vector3(-.271,1.065+rise,-.130),
   new THREE.Vector3(-.263,1.049+rise,-.150),
   new THREE.Vector3(-.256,1.034+rise,-.189),
  ]);
  const strand=new THREE.Mesh(new THREE.TubeGeometry(route,14,.00124,5,false),braidedWire);
  strand.receiveShadow=true;
  bundle.add(strand);
 }
 root.add(bundle);
 const capacitorBody=new THREE.MeshPhysicalMaterial({color:0x292d34,roughness:.5,metalness:.42});
 const capStamp=document.createElement('canvas');
 capStamp.width=capStamp.height=96;
 const capInk=capStamp.getContext('2d');
 capInk.fillStyle='#747982';
 capInk.fillRect(0,0,96,96);
 capInk.fillStyle='#32363d';
 capInk.fillRect(63,0,33,96);
 capInk.font='bold 18px monospace';
 capInk.fillText('560',21,46);
 capInk.fillText('6.3V',16,66);
 const capPrint=new THREE.CanvasTexture(capStamp);
 capPrint.colorSpace=THREE.SRGBColorSpace;
 const capacitorTop=silver.clone();
 capacitorTop.color.setHex(0xffffff);
 capacitorTop.map=capPrint;
 const capacitors=new THREE.InstancedMesh(new THREE.CylinderGeometry(.0027,.0027,.0065,20).rotateX(Math.PI/2),[capacitorBody,capacitorTop,capacitorBody],12);
 capacitors.name='Cooler and VRM filter capacitors';
 const offset=new THREE.Matrix4();
 for(let index=0;index<12;index++){
  const column=index%6;
  const x=index<6?-.484+column*.011:-.389;
  const y=index<6?1.122+(column%3===1?.002:0):1.022+column*.014;
  capacitors.setMatrixAt(index,offset.makeTranslation(x,y,-.163));
 }
 capacitors.castShadow=capacitors.receiveShadow=true;
 root.add(capacitors);
 const packageRows=[
  [-.407,1.021,3,7],[-.321,1.021,1,9],[-.479,1.005,4,2],
  [-.521,1.007,2,2],[-.390,1.105,2,4],[-.303,1.119,2,3],[-.376,.986,3,2],
 ];
 const packageCount=packageRows.reduce((total,[,,columns,rows])=>total+columns*rows,0);
 const packages=new THREE.InstancedMesh(new RoundedBoxGeometry(.0035,.0023,.0015,2,.00028),plastic,packageCount);
 const contacts=new THREE.InstancedMesh(new THREE.BoxGeometry(.0007,.0016,.001),silver,packageCount*2);
 packages.name='Motherboard surface-mount packages';
 contacts.name='Soldered component terminals';
 const packageMatrix=new THREE.Matrix4();
 let packageIndex=0;
 const packagePose=new THREE.Object3D();
 for(const [left,bottom,columns,rows] of packageRows){
  for(let row=0;row<rows;row++)for(let column=0;column<columns;column++){
   const variation=(packageIndex*19)%13;
   const x=left+column*.0058+(variation%3-1)*.00052;
   const y=bottom+row*.0051+(variation%4-1.5)*.00045;
   const size=.61+(variation%6)*.12;
   const vertical=variation%4===0;
   packagePose.position.set(x,y,-.1684);
   packagePose.rotation.z=vertical?Math.PI/2:0;
   packagePose.scale.set(size,size,1);
   packagePose.updateMatrix();
   packages.setMatrixAt(packageIndex,packagePose.matrix);
   packages.setColorAt(packageIndex,new THREE.Color(variation%5===0?0xc6a789:0xe3e5e9));
   for(const side of [-1,1]){
    const pinOffset=side*.00175*size;
    packageMatrix.copy(packagePose.matrix);
    packageMatrix.setPosition(x+(vertical?0:pinOffset),y+(vertical?pinOffset:0),-.1687);
    contacts.setMatrixAt(2*packageIndex+(side+1)/2,packageMatrix);
   }
   packageIndex++;
  }
 }
 packages.receiveShadow=contacts.receiveShadow=true;
 root.add(packages,contacts);
 const machinedEdge=new THREE.MeshStandardMaterial({color:0x4d515a,metalness:.52,roughness:.54});
 const ribs=new THREE.InstancedMesh(new THREE.BoxGeometry(.038,.0011,.0010),machinedEdge,4);
 ribs.name='Diagonal I/O cover machining';
 const stamp=new THREE.Object3D();
 stamp.rotation.z=-Math.PI/6;
 for(let i=0;i<4;i++){
  stamp.position.set(-.526,1.114+i*.0033,-.1302);
  stamp.updateMatrix();
  ribs.setMatrixAt(i,stamp.matrix);
 }
 root.add(ribs);
 for(const [index,x] of [-.374,-.360,-.346,-.332].entries()){
  component('DIMM socket',x,1.081,-.169,.007,.143,.008,plastic,.0015);
  for(const y of [1.009,1.152])component('DIMM retaining clip',x,y,-.165,.008,.007,.008,graphite,.001);
  if(index%2===0)continue;
  component('Installed RAM heat spreader',x,1.082,-.147,.0075,.128,.040,graphite,.0015);
  component('RAM metallic edge',x,1.082,-.125,.008,.121,.003,brushed,.0007);
  for(let segment=0;segment<18;segment++){
   const y=1.030+segment*.0061;
   component('RAM diffuser window',x,y,-.1227,.005,.0044,.0015,plastic,.0006);
   component('RAM light diffuser segment',x,y,-.1217,.0035,.0028,.0012,diode,.0004);
  }
 }
}

function rebuildReferenceDesktop(desk) {
 const curve=new THREE.CatmullRomCurve3(
  referenceDeskProfile.front.map(([x,z])=>new THREE.Vector3(x,0,z)),
 );
 const points=curve.getPoints(154).map(({x,z})=>new THREE.Vector2(x,-z));
 for(const [x,z] of referenceDeskProfile.perimeter)points.push(new THREE.Vector2(x,-z));
 const geometry=new THREE.ExtrudeGeometry(new THREE.Shape(points),{
  depth:.028,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:4,
 });
 geometry.rotateX(-Math.PI/2);
 geometry.translate(0,.723,0);
 const previous=desk.geometry;
 desk.geometry=geometry;
 previous.dispose();
}

function alignDesktopHardware(root) {
 for(const name of referenceDeskProfile.retiredSupports){
  const support=root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name));
  if(support)support.visible=false;
 }
 const join=root.getObjectByName('Desk_join_left');
 if(join){
  join.position.x=-.125;
  join.position.z=.065;
  join.scale.z*=1.07/.94;
 }
}

function addReferenceCabinet(root, wood) {
 const laminate = new THREE.MeshPhysicalMaterial({
  color: 0x8e7568, map: wood.map, roughness: .71,
  clearcoat: .08, clearcoatRoughness: .58, envMapIntensity: .12,
 });
 const floorPads = new THREE.MeshStandardMaterial({color: 0x22211d, roughness: .83});
 const footGeometry = new THREE.BoxGeometry(.022, .011, .036);
 for(const {name,x,rear,front} of referenceDeskProfile.cabinetPanels){
  const geometry=new RoundedBoxGeometry(.028,.710,front-rear,3,.0017);
  const positions=geometry.getAttribute('position');
  const uv=geometry.getAttribute('uv');
  for(let i=0;i<positions.count;i++){
   uv.setXY(i,positions.getZ(i)*.73+positions.getX(i)*.30,positions.getY(i)*.67);
  }
  uv.needsUpdate=true;
  const panel=new THREE.Mesh(geometry,laminate);
  panel.name=name;
  panel.position.set(x,.365,(rear+front)/2);
  panel.castShadow=panel.receiveShadow=true;
  root.add(panel);
  for(const z of [rear+.04,front-.04]){
   const foot=new THREE.Mesh(footGeometry,floorPads);
   foot.position.set(x,.006,z);
   foot.castShadow=foot.receiveShadow=true;
   root.add(foot);
  }
 }
 renderer.shadowMap.needsUpdate=true;
}

const rightMonitorOffsetX=.040;

function alignRightMonitor(part,name) {
 part.position.x+=rightMonitorOffsetX;
 if(!name.startsWith('right monitor stand ')){
  part.position.y-=referenceDeskProfile.rightDisplayDrop;
 }
}

function rebuildReferenceWalls(root) {
 const oldRear=root.getObjectByName('Wall_behind_desk');
 const oldSide=root.getObjectByName('Wall_return_right');
 const oldTrim=root.getObjectByName('Baseboard');
 if(!oldRear||!oldSide||!oldTrim)return;
 oldRear.visible=oldSide.visible=oldTrim.visible=false;
 const {corner,wallRun}=referenceDeskProfile.room;
 const width=Math.SQRT2*wallRun;
 const trimGeometry=new THREE.BoxGeometry(width+.07,.075,.015);
 const plasterMaterial=makeReferencePlaster();
 for(const direction of [-1,1]){
  const normalX=direction*Math.SQRT1_2;
  const normalZ=-Math.SQRT1_2;
  const x=corner[0]+direction*wallRun/2;
  const z=corner[1]+wallRun/2;
  const angle=-Math.atan2(1,direction);
  const wallGeometry=new THREE.BoxGeometry(width+.12,3,.10);
  const wall=new THREE.Mesh(wallGeometry,plasterMaterial);
  wall.name='Wall behind desk at room corner';
  wall.position.set(x+normalX*.05,1.48,z+normalZ*.05);
  wall.rotation.y=angle;
  wall.receiveShadow=true;
  root.add(wall);
  wall.updateWorldMatrix(true,false);
  const positions=wallGeometry.getAttribute('position');
  const atlasUv=new Float32Array(positions.count*2);
  const paintUv=wallGeometry.getAttribute('uv');
  const point=new THREE.Vector3();
  for(let index=0;index<positions.count;index++){
   point.fromBufferAttribute(positions,index).applyMatrix4(wall.matrixWorld);
   const along=((point.x-corner[0])*direction+point.z-corner[1])/(2*wallRun);
   const height=THREE.MathUtils.clamp(point.y/2.98,0,1);
   const atlasOffset=direction===1 ? .5 : 0;
   atlasUv[index*2]=atlasOffset+.008+.484*THREE.MathUtils.clamp(along,0,1);
   atlasUv[index*2+1]=.014+.972*height;
   paintUv.setXY(index,along*2.8,height*2.4);
  }
  paintUv.needsUpdate=true;
  wallGeometry.setAttribute('uv1',new THREE.BufferAttribute(atlasUv,2));
  const trim=new THREE.Mesh(trimGeometry,oldTrim.material);
  trim.name='Baseboard along room corner';
  trim.position.set(x-normalX*.008,.0375,z-normalZ*.008);
  trim.rotation.y=angle;
  trim.receiveShadow=true;
  root.add(trim);
 }
 const ceiling=new THREE.Mesh(
  new THREE.BoxGeometry(2*wallRun+.4,.08,wallRun+5),
  new THREE.MeshStandardMaterial({color:0x62605d,roughness:.99,envMapIntensity:.10}),
 );
 ceiling.name='Painted room ceiling';
 ceiling.position.set(corner[0],3.01,corner[1]+(wallRun+4.9)/2);
 ceiling.receiveShadow=true;
 root.add(ceiling);

}

function makeReferencePlaster() {
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d');
 const patch=ctx.createImageData(256,256);
 let seed=780;
 for(let y=0;y<256;y++){
  for(let x=0;x<256;x++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const noise=((seed>>>23)/511-.5)*4;
   const u=x*Math.PI/128,v=y*Math.PI/128;
   const roller=2.9*Math.sin(u*3+v)+1.7*Math.sin(2*u-7*v)+1.2*Math.sin(11*u+4*v);
   const tint=noise+roller;
   const index=(256*y+x)*4;
   patch.data[index]=180+tint;
   patch.data[index+1]=181+tint;
   patch.data[index+2]=178+tint;
   patch.data[index+3]=255;
  }
 }
 ctx.putImageData(patch,0,0);
 const paint=new THREE.CanvasTexture(canvas);
 paint.colorSpace=THREE.SRGBColorSpace;
 paint.wrapS=paint.wrapT=THREE.RepeatWrapping;
 return new THREE.MeshStandardMaterial({map:paint,roughness:.97,envMapIntensity:.15,color:0x858787});
}

function finishReferenceDesktopEdge(desk,wood) {
 const geometry=desk.geometry;
 const sides=geometry.groups.find(group=>group.materialIndex===1);
 const positions=geometry.getAttribute('position');
 const uv=geometry.getAttribute('uv');
 for(let i=sides.start;i<sides.start+sides.count;i++){
  const along=positions.getX(i)*.74+positions.getZ(i)*.24;
  uv.setXY(i,along,.41+(positions.getY(i)-.719)*2.5);
 }
 uv.needsUpdate=true;
 const edge=new THREE.MeshPhysicalMaterial({
  color:0xb69a8e,map:wood.map,normalMap:wood.normalMap,
  normalScale:new THREE.Vector2(.10,.10),roughness:.54,
  clearcoat:.21,clearcoatRoughness:.49,
 });
 desk.material=[wood,edge];
}

// Static baked occlusion gives fixed objects contact depth without a render loop.
function addDeskOcclusion(desk,wood){
 const p=desk.geometry.getAttribute('position'),values=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){values[2*i]=(p.getX(i)+1.14)/2.28;values[2*i+1]=(p.getZ(i)+1.06)/2.54}
 desk.geometry.setAttribute('uv1',new THREE.BufferAttribute(values,2));
 new THREE.TextureLoader().load('/desk/reference-peripheral-desk-ao.png?v=1',map=>{
  map.channel=1;map.colorSpace=THREE.NoColorSpace;wood.aoMap=map;wood.aoMapIntensity=.38;wood.needsUpdate=true;window.__deskAOStatus='ready';draw();
 },undefined,error=>{window.__deskAOStatus='failed';console.warn('Desk occlusion unavailable',error)});
}

function addDeskReflection(desk){
 if(!renderer.extensions.has('EXT_color_buffer_float'))return;
 desk.updateWorldMatrix(true,false);
 const source=desk.geometry.getAttribute('position');
 const geometry=desk.geometry.clone();
 const vertices=new Float32Array(source.count*3);
 const point=new THREE.Vector3();
 const surface=.755;
 for(let i=0;i<source.count;i++){
  point.fromBufferAttribute(source,i).applyMatrix4(desk.matrixWorld);
  vertices.set([point.x,-point.z,point.y-surface+.0003],i*3);
 }
 geometry.setAttribute('position',new THREE.BufferAttribute(vertices,3));
 geometry.computeBoundingSphere();
 const reflection=new Reflector(geometry,{
  textureWidth:384,textureHeight:256,multisample:0,clipBias:.002,
  shader:{
   uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},enabled:{value:0},
    finish:{value:desk.material[0].clearcoatRoughnessMap}},
   vertexShader:`
    uniform mat4 textureMatrix;
    varying vec4 reflectionUV;
    varying vec3 deskPoint;
   varying vec3 worldPoint;
    void main(){
     deskPoint=position;
     worldPoint=(modelMatrix*vec4(position,1.0)).xyz;
     reflectionUV=textureMatrix*vec4(position,1.0);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
    }`,
   fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform sampler2D finish;
    uniform float enabled;
    varying vec4 reflectionUV;
    varying vec3 deskPoint;
    varying vec3 worldPoint;
    void main(){
     if(enabled<=0.0||deskPoint.z<-.003||reflectionUV.w<=0.0)discard;
     vec2 uv=reflectionUV.xy/reflectionUV.w;
     vec2 frameEdge=min(uv,1.0-uv);
     float edgeFade=smoothstep(.025,.18,min(frameEdge.x,frameEdge.y));
     if(edgeFade<=0.0)discard;
     float grainAxis=deskPoint.x*.56+deskPoint.y*.83;
     float ripple=sin(grainAxis*163.0+sin(deskPoint.x*15.0)*1.2);
     uv+=vec2(.00065,.00028)*ripple;
     vec2 varnishUV=vec2((deskPoint.x+1.14)/2.28,(-deskPoint.y+1.06)/2.54);
     float roughness=texture2D(finish,varnishUV).g;
     float spread=mix(.58,1.7,roughness);
     float incidence=clamp(normalize(cameraPosition-worldPoint).y,0.0,1.0);
     float reflectance=.045+.955*pow(1.0-incidence,5.0);
     vec3 light=vec3(0.0);
     for(int i=0;i<10;i++){
      float sampleIndex=float(i);
      float angle=sampleIndex*2.399963;
      float radius=sqrt((sampleIndex+.5)/10.0);
      vec2 offset=vec2(cos(angle)*.046,sin(angle)*.081)*radius*spread;
      light+=texture2D(tDiffuse,uv+offset,mix(1.3,2.8,roughness)).rgb*.1;
     }
     gl_FragColor=vec4(light*min(.075,reflectance*.28)*mix(1.0,.62,roughness),edgeFade*enabled);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`,
  },
 });
 reflection.position.y=surface;
 reflection.rotation.x=-Math.PI/2;
 const reflectedLight=reflection.getRenderTarget().texture;
 reflectedLight.generateMipmaps=true;
 reflectedLight.minFilter=THREE.LinearMipmapLinearFilter;
 reflection.material.blending=THREE.AdditiveBlending;
 reflection.material.transparent=true;
 reflection.material.depthWrite=false;
 const renderReflection=reflection.onBeforeRender;
 reflection.onBeforeRender=function(renderer,scene,activeCamera){
  const visible=activeCamera===camera&&renderer.domElement.clientWidth>=650;
  const amount=visible?THREE.MathUtils.smoothstep(intro.done?1:(intro.phase??0),.57,.92):0;
  this.material.uniforms.enabled.value=amount;
  if(amount>0)renderReflection.call(this,renderer,scene,activeCamera);
 };
 reflection.name='Blurred monitor reflections in desk varnish';
 scene.add(reflection);
}

function addCurvedMonitorHousing(screen,width,height,radius=1.2){
 // Match the display curve while giving the enclosure a solid back and rounded corners.
 const halfWidth=width/2+.0092;
 const top=height/2+.0092;
 const bottom=-height/2-.012;
 const corner=.007;
 const outline=new THREE.Shape();
 outline.moveTo(-halfWidth+corner,bottom);
 outline.lineTo(halfWidth-corner,bottom);
 outline.quadraticCurveTo(halfWidth,bottom,halfWidth,bottom+corner);
 outline.lineTo(halfWidth,top-corner);
 outline.quadraticCurveTo(halfWidth,top,halfWidth-corner,top);
 outline.lineTo(-halfWidth+corner,top);
 outline.quadraticCurveTo(-halfWidth,top,-halfWidth,top-corner);
 outline.lineTo(-halfWidth,bottom+corner);
 outline.quadraticCurveTo(-halfWidth,bottom,-halfWidth+corner,bottom);
 const points=outline.getPoints(10);
 const ringCount=64;
 const coords=[],triangles=[];
 // Retessellate the housing along its width so its front and back curve continuously.
 for(let i=0;i<=ringCount;i++){
  const x=THREE.MathUtils.lerp(-halfWidth,halfWidth,i/ringCount);
  const ys=[];
  for(let edge=0;edge<points.length-1;edge++){
   const a=points[edge],b=points[edge+1];
   if(a.x===b.x||x<Math.min(a.x,b.x)||x>Math.max(a.x,b.x))continue;
   ys.push(THREE.MathUtils.lerp(a.y,b.y,(x-a.x)/(b.x-a.x)));
  }
  const lo=ys.length?Math.min(...ys):bottom+corner;
  const hi=ys.length?Math.max(...ys):top-corner;
  const z=radius-Math.sqrt(radius*radius-x*x);
  const depth=.024-.011*(x/halfWidth)**2;
  coords.push(x,lo,z-.002,x,hi,z-.002,x,hi,z-depth,x,lo,z-depth);
  if(i>0){
   const previous=4*(i-1),current=4*i;
   for(let face=0;face<4;face++){
    const next=(face+1)%4;
    triangles.push(previous+face,current+face,previous+next,current+face,current+next,previous+next);
   }
  }
 }
 const end=ringCount*4;
 triangles.push(0,1,2,0,2,3,end,end+2,end+1,end,end+3,end+2);
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
 geometry.setIndex(triangles);
 geometry.computeVertexNormals();
 const clockHousing=screen.name.toLowerCase().startsWith('right');
 const finish=new THREE.MeshPhysicalMaterial({
  color:0x1c1d20,roughness:.56,clearcoat:.08,side:THREE.DoubleSide,
  emissive:0x61708b,emissiveIntensity:clockHousing?.032:0,
 });
 const housing=new THREE.Mesh(geometry,finish);
 housing.name='Curved monitor polymer enclosure';
 housing.castShadow=true;
 housing.receiveShadow=true;
 screen.add(housing);
 if(screen.name.toLowerCase().startsWith('right')){
  // The upright sits behind the thin curved enclosure. Bridge it at the rear mount.
  const plate=new THREE.Mesh(new RoundedBoxGeometry(.064,.052,.018,3,.003),finish);
  plate.name='Right monitor rear stand mounting plate';
  plate.position.set(0,-.113,-.026);
  plate.castShadow=plate.receiveShadow=true;
  screen.add(plate);
  const hinge=new THREE.Mesh(new RoundedBoxGeometry(.047,.033,.052,3,.006),finish);
  hinge.name='Right monitor stand hinge';
  hinge.position.set(0,-.113,-.059);
  hinge.castShadow=hinge.receiveShadow=true;
  screen.add(hinge);
 }

 const curveDepth=x=>radius-Math.sqrt(radius*radius-x*x);
 const polymer=new THREE.MeshPhysicalMaterial({
  color:0x202124,roughness:.62,clearcoat:.10,clearcoatRoughness:.55,
 });
 const blackGasket=new THREE.MeshStandardMaterial({color:0x101215,roughness:.89});
 const rimBottom=-height/2-.0090;
 const seamPoints=[];
 for(let segment=0;segment<=40;segment++){
  const x=width*(segment/40-.5);
  seamPoints.push(new THREE.Vector3(x,rimBottom,curveDepth(x)+.0036));
 }
 const joint=new THREE.Mesh(
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPoints),48,.00032,5,false),
  blackGasket,
 );
 joint.name='Lower bezel assembly joint';
 screen.add(joint);

 const controlX=width*.418;
 const control=new THREE.Mesh(new RoundedBoxGeometry(.010,.0033,.007,3,.001),polymer);
 control.name='Recessed monitor menu control';
 control.position.set(controlX,-height/2-.0115,curveDepth(controlX)-.002);
 screen.add(control);
 const socket=new THREE.Mesh(new RoundedBoxGeometry(.027,.009,.006,2,.001),blackGasket);
 socket.name='Recessed display cable socket surround';
 socket.position.set(width*.105,-height/2-.002,curveDepth(width*.105)-.023);
 screen.add(socket);

 const indicator=new THREE.Mesh(
  new THREE.SphereGeometry(.00079,10,6),
  new THREE.MeshBasicMaterial({color:0x7db0ee})
 );
 const indicatorX=width*.43;
 indicator.position.set(indicatorX,-height/2-.0046,radius-Math.sqrt(radius*radius-indicatorX**2)+.0038);
 indicator.name='Monitor power indicator';
 screen.add(indicator);

 const brand=document.createElement('canvas');
 brand.width=256;
 brand.height=64;
 const ctx=brand.getContext('2d');
 ctx.font='bold 34px Arial';
 ctx.textAlign='center';
 ctx.textBaseline='middle';
 ctx.fillStyle='#96999e';
 ctx.fillText(screen.name.toLowerCase().startsWith('main')?'acer':'AOPEN',128,33);
 const print=new THREE.CanvasTexture(brand);
 print.colorSpace=THREE.SRGBColorSpace;
 const badge=new THREE.Mesh(
  new THREE.PlaneGeometry(.028,.0068),
  new THREE.MeshStandardMaterial({map:print,alphaTest:.4,roughness:.68})
 );
 badge.position.set(0,-height/2-.0046,.0039);
 badge.name='Printed manufacturer marking';
 screen.add(badge);
}

function addCaseGlassVariation(glass){
 const shader={
  uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:new THREE.Matrix4()},reflectRoom:{value:0}},
  vertexShader:`
   uniform mat4 textureMatrix;
   varying vec4 reflectedUv;
   varying vec3 worldPoint;
   varying vec3 viewNormal;
   void main(){
    reflectedUv=textureMatrix*vec4(position,1.0);
    worldPoint=(modelMatrix*vec4(position,1.0)).xyz;
    viewNormal=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
   }`,
  fragmentShader:`
   uniform sampler2D tDiffuse;
   uniform float reflectRoom;
   varying vec4 reflectedUv;
   varying vec3 worldPoint;
   varying vec3 viewNormal;
   void main(){
    vec3 axis=normalize(viewNormal*mat3(viewMatrix));
    vec3 ray=normalize(worldPoint-cameraPosition);
    float incidence=clamp(dot(-ray,axis),.0,1.0);
    float reflectance=.052+.948*pow(1.0-incidence,5.0);
    // Snell's law gives the path length through the tinted pane.
    float glassCosine=sqrt(1.0-(1.0-incidence*incidence)/(1.51*1.51));
    float transmission=(1.0-reflectance)*exp(-.60/glassCosine);
    float opacity=1.0-transmission;
    // Surface wear scatters the highlights in the glass instead of brightening the case interior.
    vec2 glassPoint=worldPoint.xy*vec2(1410.0,1260.0);
    vec2 dustCell=floor(glassPoint);
    float dustSeed=fract(sin(dot(dustCell,vec2(127.1,311.7)))*43758.5453);
    float dust=smoothstep(.988,1.0,dustSeed)*(1.0-smoothstep(.07,.30,length(fract(glassPoint)-.5)));
    float scattering=reflectance+dust*.018;
    vec3 color=vec3(0.0);
    if(reflectRoom>.5&&reflectedUv.w>0.0){
     vec2 uv=reflectedUv.xy/reflectedUv.w;
     vec2 blur=vec2(.0014,.0022);
     vec3 room=texture2D(tDiffuse,uv).rgb*.50;
     room+=(texture2D(tDiffuse,uv+blur).rgb+texture2D(tDiffuse,uv-blur).rgb)*.25;
     color=room*scattering/opacity;
    }
    // Forward scatter through the pane is strongest beside the front fan diffusers.
    float fanSide=1.0-smoothstep(.009,.087,abs(worldPoint.x+.177));
    vec2 fanHeights=(worldPoint.y-vec2(1.058,.928))/.052;
    vec2 fanRows=exp(-fanHeights*fanHeights);
    vec3 fanVeil=vec3(.002,.012,.073)*fanSide*(fanRows.x+fanRows.y)*(.67+2.8*dust);
    color+=fanVeil*reflectRoom/max(opacity,.05);
    gl_FragColor=vec4(color,opacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
 };
 let panel=glass;
 if(renderer.extensions.has('EXT_color_buffer_float')){
  glass.geometry.computeBoundingBox();
  const bounds=glass.geometry.boundingBox;
  const dimensions=bounds.getSize(new THREE.Vector3());
  const pane=new Reflector(new THREE.PlaneGeometry(dimensions.x,dimensions.y),{
   textureWidth:352,textureHeight:224,multisample:0,clipBias:.001,shader,
  });
  pane.position.copy(bounds.getCenter(new THREE.Vector3()).add(glass.position));
  pane.name='Tempered glass with planar room reflection';
  const refresh=pane.onBeforeRender;
  pane.onBeforeRender=function(webgl,world,activeCamera){
   const enabled=intro.done&&activeCamera===camera;
   this.material.uniforms.reflectRoom.value=Number(enabled);
   if(enabled)refresh.call(this,webgl,world,activeCamera);
  };
  glass.visible=false;
  glass.parent.add(pane);
  panel=pane;
 }else{
  glass.material=new THREE.ShaderMaterial(shader);
 }
 panel.material.transparent=true;
 panel.material.depthWrite=false;
 panel.castShadow=false;
 panel.renderOrder=3;
}

const mousepadTransform = new THREE.Matrix4().makeTranslation(.417,0,.218)
 .multiply(new THREE.Matrix4().makeRotationY(-.075))
 .multiply(new THREE.Matrix4().makeScale(1,1,1.23))
 .multiply(new THREE.Matrix4().makeTranslation(-.496,0,-.258));

function referencePadPoint(point) {
 return point.applyMatrix4(mousepadTransform);
}

function placeMousepadPart(part) {
 part.applyMatrix4(mousepadTransform);
}

function deskRearEdge(x){
 const [cornerX,cornerZ]=referenceDeskProfile.room.corner;
 return cornerZ+.025+Math.abs(x-cornerX);
}

function addDeskCable(root,name,points,radius,material){
 const path=new THREE.CatmullRomCurve3(points.map(point=>new THREE.Vector3(...point)));
 const cable=new THREE.Mesh(new THREE.TubeGeometry(path,112,radius,8,false),material);
 cable.name=name;
 cable.castShadow=cable.receiveShadow=true;
 root.add(cable);
}

function addDeskPadCable(root){
 const jacket=new THREE.MeshPhysicalMaterial({color:0xb5b0a1,roughness:.71,clearcoat:.09});
 const plastic=new THREE.MeshStandardMaterial({color:0xbdb8ac,roughness:.77});
 const socket=new THREE.MeshStandardMaterial({color:0x222329,roughness:.78});
 const port=referencePadPoint(new THREE.Vector3(.508,.762,.1325));
 const connector=new THREE.Group();
 connector.name='Mousepad USB connector and strain relief';
 connector.position.copy(port);
 connector.rotation.y=-.075;
 const housing=new THREE.Mesh(new RoundedBoxGeometry(.012,.006,.009,3,.0014),socket);
 housing.position.z=.001;
 const plug=new THREE.Mesh(new RoundedBoxGeometry(.008,.0046,.009,3,.0012),plastic);
 plug.position.z=-.0065;
 const boot=new THREE.Mesh(new THREE.CylinderGeometry(.00145,.00225,.009,8),plastic);
 boot.rotation.x=Math.PI/2;
 boot.position.z=-.014;
 for(const part of [housing,plug,boot])part.castShadow=part.receiveShadow=true;
 connector.add(housing,plug,boot);
 root.add(connector);
 const exit=connector.localToWorld(new THREE.Vector3(0,0,-.0185));
 addDeskCable(root,'Cream mousepad USB lead',[
  exit.toArray(),[.427,.758,.021],[.399,.757,-.021],[.368,.757,-.079],
  [.358,.757,-.149],[.350,.757,-.228],[.292,.757,-.326],
  [.292,.758,deskRearEdge(.292)+.024],[.292,.748,deskRearEdge(.292)-.006],
  [.292,.681,deskRearEdge(.292)-.009],
 ],.00135,jacket);
}

function addDisplayCabling(root){
 const jacket=new THREE.MeshPhysicalMaterial({color:0x1a1b20,roughness:.74,clearcoat:.10});
 for(const display of displays){
  const outlet=display.localToWorld(new THREE.Vector3(.07,-.107,-.042));
  const backdrop=display.localToWorld(new THREE.Vector3(.068,-.122,-.060));
  const foot=display.localToWorld(new THREE.Vector3(.042,-.16,-.164));
  const rear=deskRearEdge(foot.x);
  addDeskCable(root,'Display signal cable',[
   outlet.toArray(),backdrop.toArray(),[foot.x,.834,foot.z+.021],
   [foot.x,.781,foot.z],[foot.x,.758,Math.max(foot.z-.061,rear+.1)],
   [foot.x,.758,rear+.030],[foot.x,.750,rear-.006],[foot.x,.674,rear-.010],
  ],.00162,jacket);
 }
}

function addPhotographedWoodGrain(context, grainImage) {
 const {width, height} = context.canvas;
 const grainCanvas = document.createElement('canvas');
 grainCanvas.width = width;
 grainCanvas.height = height;
 const grainContext = grainCanvas.getContext('2d');
 grainContext.drawImage(grainImage, 0, 0, width, height);
 const detail = grainContext.getImageData(0, 0, width, height).data;
 grainContext.filter = 'blur(22px)';
 grainContext.drawImage(grainImage, 0, 0, width, height);
 const smoothed = grainContext.getImageData(0, 0, width, height).data;
 const wood = context.getImageData(0, 0, width, height);
 for (let offset = 0; offset < detail.length; offset += 4) {
  const fiber = (detail[offset + 1] - smoothed[offset + 1]) * .32;
  const figure = (smoothed[offset + 1] - 73) * .24;
  wood.data[offset] = wood.data[offset] * .96 + fiber + figure;
  wood.data[offset + 1] += fiber * .78 + figure * .65;
  wood.data[offset + 2] += fiber * .66 + figure * .51;
 }
 context.putImageData(wood, 0, 0);
}

function orientDeskWoodGrain(geometry) {
 const position=geometry.getAttribute('position');
 const uv=geometry.getAttribute('uv');
 const angle=1.17;
 const alongX=Math.cos(angle),alongZ=Math.sin(angle);
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i);
  const along=x*alongX+z*alongZ;
  const across=-x*alongZ+z*alongX;
  uv.setXY(i,along*.58,across*.52);
 }
 uv.needsUpdate=true;
}

function finishDeskVarnish(geometry){
 const positions=geometry.getAttribute('position');
 const uv=new Float32Array(positions.count*2);
 for(let i=0;i<positions.count;i++){
  uv[i*2]=(positions.getX(i)+1.14)/2.28;
  uv[i*2+1]=(positions.getZ(i)+1.06)/2.54;
 }
 geometry.setAttribute('uv2',new THREE.BufferAttribute(uv,2));
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=512;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#9c9c9c';
 ctx.fillRect(0,0,512,512);
 // Subtle satin wear where hands rest without mirror-gloss blotches.
 for(const [worldX,worldZ,radiusX,radiusZ] of [
  [.105,.327,.122,.041],
  [.48,.355,.15,.065],
  [.65,.48,.096,.066],
  [-.53,.66,.117,.080],
 ]){
  const x=(worldX+1.14)*512/2.28;
  const y=(1-(worldZ+1.06)/2.54)*512;
  const rx=radiusX*512/2.28,ry=radiusZ*512/2.54;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(-.12);
  ctx.scale(rx,ry);
  const gradient=ctx.createRadialGradient(0,0,0,0,0,1);
  gradient.addColorStop(0,'rgba(130,130,130,.55)');
  gradient.addColorStop(.55,'rgba(142,142,142,.32)');
  gradient.addColorStop(1,'rgba(156,156,156,0)');
  ctx.fillStyle=gradient;
  ctx.fillRect(-1,-1,2,2);
  ctx.restore();
 }
 // Very fine scratches run through the lacquer where objects slide.
 let seed=5401;
 function random(){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return seed/4294967296;
 }
 for(let i=0;i<310;i++){
  const x=51+random()*405,y=166+random()*151;
  const length=1.8+random()*16;
  ctx.strokeStyle=`rgba(175,175,175,${.06+random()*.077})`;
  ctx.lineWidth=.56;
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.quadraticCurveTo(x+length*.6,y+length*.065,x+length,y+length*.19);
  ctx.stroke();
 }
 const pixel=ctx.getImageData(0,0,512,512);
 for(let row=0;row<512;row++){
  for(let col=0;col<512;col++){
   const index=(row*512+col)*4;
   const grain=Math.sin(row*.51+Math.sin(col*.017)*2.1)*4+
    Math.sin(row*.19+col*.029)*5+Math.sin(row*.065-col*.038)*7;
   for(let channel=0;channel<3;channel++)pixel.data[index+channel]+=grain;
  }
 }
 ctx.putImageData(pixel,0,0);
 const map=new THREE.CanvasTexture(canvas);
 map.channel=2;
 map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
 return map;
}

function rebuildMonitorWebcam(root){
 root.traverse(part=>{
  if(part.name.toLowerCase().startsWith('reference_webcam'))part.visible=false;
 });
 const webcam=new THREE.Group();
 webcam.name='Webcam with hinged monitor clip';
 webcam.position.set(.22,1.226,-.048);
 root.add(webcam);
 const shell=new THREE.MeshPhysicalMaterial({
  color:0x23262a,roughness:.58,clearcoat:.14,clearcoatRoughness:.43,
 });
 const black=new THREE.MeshPhysicalMaterial({color:0x181b22,roughness:.51,clearcoat:.18});
 const ring=new THREE.MeshPhysicalMaterial({color:0x363942,roughness:.43,metalness:.56});
 const lensGlass=new THREE.MeshPhysicalMaterial({
  color:0x141d2a,roughness:.14,clearcoat:1,clearcoatRoughness:.11,ior:1.51,
 });
 function part(geometry,material,x,y,z){
  const mesh=new THREE.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  mesh.castShadow=mesh.receiveShadow=true;
  webcam.add(mesh);
  return mesh;
 }
 part(new RoundedBoxGeometry(.042,.010,.027,3,.002),black,0,-.002,-.010);
 part(new RoundedBoxGeometry(.033,.008,.015,3,.0019),shell,0,.004,.002);
 const hinge=part(new THREE.CylinderGeometry(.0044,.0044,.029,24),ring,0,.007,-.001);
 hinge.rotation.z=Math.PI/2;
 const shape=new THREE.Shape();
 shape.moveTo(-.012,.009);
 shape.lineTo(-.017,.056);
 shape.quadraticCurveTo(-.017,.060,-.013,.060);
 shape.lineTo(.013,.060);
 shape.quadraticCurveTo(.017,.060,.017,.056);
 shape.lineTo(.012,.009);
 shape.closePath();
 part(new THREE.ExtrudeGeometry(shape,{
  depth:.012,bevelEnabled:true,bevelThickness:.0015,bevelSize:.0015,bevelSegments:3,
 }),shell,0,0,-.012);
 const inset=new THREE.Shape([
  new THREE.Vector2(-.013,.045),new THREE.Vector2(0,.033),new THREE.Vector2(.013,.045),
  new THREE.Vector2(.010,.012),new THREE.Vector2(-.010,.012),
 ]);
 part(new THREE.ShapeGeometry(inset),black,0,0,.0016);
 const bezel=part(new THREE.TorusGeometry(.0050,.00135,10,27),ring,0,.052,.0027);
 bezel.name='Webcam lens retaining ring';
 const lens=part(new THREE.SphereGeometry(.0048,24,14),lensGlass,0,.052,.0020);
 lens.scale.z=.33;
 for(const x of [-.010,-.007,.007,.010]){
  part(new RoundedBoxGeometry(.0011,.006,.0008,2,.0003),black,x,.047,.0018);
 }
 part(new THREE.CircleGeometry(.0011,16),black,0,.043,.0022);
 const wire=new THREE.CatmullRomCurve3([
  new THREE.Vector3(.005,.014,-.015),new THREE.Vector3(.007,.006,-.027),
  new THREE.Vector3(.006,-.014,-.032),new THREE.Vector3(.004,-.044,-.033),
 ]);
 part(new THREE.TubeGeometry(wire,14,.00115,6,false),black,0,0,0);
}

function finishReferenceMousepad(root){
 root.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const name=mesh.name.toLowerCase().replace(/_/g,' ');
  if(name.startsWith('rounded mousepad'))placeMousepadPart(mesh);
  if(name.includes('mousepad')&&name.endsWith('textile')){
   const base=mesh.material;
   mesh.material=new THREE.MeshPhysicalMaterial({
    color:0x313438,map:base.map,bumpMap:base.bumpMap,bumpScale:.000065,
    roughness:.94,sheen:.18,sheenColor:0x444b57,sheenRoughness:.92,
   });
   const padPrint=makeMousepadPrint();
   mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.padArtwork={value:padPrint};
    shader.fragmentShader='uniform sampler2D padArtwork;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     #ifdef USE_MAP
     vec2 fiber=vMapUv*vec2(410.0,290.0);
     vec2 strand=sin(fiber*3.14159);
     float loom=strand.x*strand.y*(1.0-smoothstep(.22,.85,length(fwidth(fiber))));
     vec4 marking=texture2D(padArtwork,vec2(vMapUv.x,1.0-vMapUv.y));
     diffuseColor.rgb=mix(diffuseColor.rgb,marking.rgb,marking.a*.86)*(1.0+.10*loom);
     #endif
    `);
   };
  }
  if(name.includes('mousepad')&&name.endsWith('light edge'))mesh.visible=false;
 });
 addMousepadDiffuser(root);
 const car=root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName('Diecast Charger | 3D model'));
 if(car)finishDiecastCharger(car);
}

function finishDiecastCharger(car){
 car.position.x=.511;
 car.position.z=-.093;
 car.rotation.y=-.68;
 const enamel=new THREE.MeshPhysicalMaterial({
  color:0x303746,metalness:.39,roughness:.32,clearcoat:.96,clearcoatRoughness:.15,
 });
 enamel.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 diecastLocal;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\ndiecastLocal=position;');
  shader.fragmentShader='varying vec3 diecastLocal;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   vec3 cell=diecastLocal*162.0;
   float resolved=1.0-smoothstep(.6,3.0,length(fwidth(cell)));
   float paintTexture=sin(dot(cell,vec3(.87,.61,.42)))*cos(dot(cell,vec3(-.46,.77,.58)));
   roughnessFactor+=paintTexture*resolved*.039;
  `);
 };
 const vinyl=new THREE.MeshPhysicalMaterial({color:0x242626,roughness:.70,clearcoat:.12});
 const chrome=new THREE.MeshPhysicalMaterial({
  color:0xc3c5ca,metalness:.78,roughness:.25,clearcoat:.30,
 });
 const tintedGlass=new THREE.MeshPhysicalMaterial({
  color:0x526879,ior:1.49,roughness:.13,clearcoat:.53,clearcoatRoughness:.11,
  transparent:true,opacity:.29,depthWrite:false,specularIntensity:.82,
 });
 const rubber=new THREE.MeshStandardMaterial({color:0x1e1e1f,roughness:.86});
 const wheelCenters=new THREE.MeshPhysicalMaterial({color:0x36383c,roughness:.4,metalness:.51});
 const lights=new THREE.MeshPhysicalMaterial({color:0x741b17,roughness:.29,clearcoat:1});
 const grille=new THREE.MeshPhysicalMaterial({color:0x15171b,roughness:.53,metalness:.20});
 const seal=new THREE.MeshStandardMaterial({color:0x171a1e,roughness:.83});
 const cabin=new THREE.MeshPhysicalMaterial({color:0x25272c,roughness:.89,sheen:.13});
 const sealedBeam=new THREE.MeshPhysicalMaterial({
  color:0xb6bdc3,metalness:.29,roughness:.28,clearcoat:.88,clearcoatRoughness:.17,
 });
 const finishes={
  Red_Chasis:enamel,Roof_Black:vinyl,Metalic:chrome,glass:tintedGlass,
  tire:rubber,grey:chrome,black:wheelCenters,red_light:lights,really_Black:grille,
 };
 car.traverse(part=>{
  if(!part.isMesh)return;
  part.material=finishes[part.material.name]??part.material;
  if(part.material===tintedGlass)part.renderOrder=2;
  if([enamel,vinyl,tintedGlass,rubber].includes(part.material)){
   const original=part.geometry;
   const previousNormals=original.getAttribute('normal')?.clone();
   const previousIndex=original.getIndex();
   part.geometry=toCreasedNormals(original,Math.PI/5);
   const normals=part.geometry.getAttribute('normal');
   if(previousNormals&&part.material===enamel){
    const normal=new THREE.Vector3(),source=new THREE.Vector3();
    for(let index=0;index<normals.count;index++){
     normal.fromBufferAttribute(normals,index);
     source.fromBufferAttribute(previousNormals,previousIndex?previousIndex.getX(index):index);
     normal.lerp(source,.64).normalize();
     normals.setXYZ(index,normal.x,normal.y,normal.z);
    }
    normals.needsUpdate=true;
   }
   if(part.geometry!==original)original.dispose();
  }
  part.castShadow=part.receiveShadow=true;
 });

 function detail(name,finish,geometry,x,y,z){
  const part=new THREE.Mesh(geometry,finish);
  part.name=name;
  part.position.set(x,y,z);
  part.receiveShadow=true;
  car.add(part);
  return part;
 }
 function trimPath(name,points,radius,finish){
  const path=new THREE.CatmullRomCurve3(points.map(point=>new THREE.Vector3(...point)));
  return detail(name,finish,new THREE.TubeGeometry(path,24,radius,6,false),0,0,0);
 }

 // Glazing follows the donor shell. The interior gives the clear plastic
 // windows depth, while a narrow rubber gasket defines the windshield edge.
 detail('Dashboard behind windshield',grille,new RoundedBoxGeometry(1.79,.16,.35,3,.065),0,.89,.80);
 detail('Cabin floor',cabin,new RoundedBoxGeometry(1.73,.14,2.14,2,.04),0,.61,-.42);
 detail('Rear bench seat',cabin,new RoundedBoxGeometry(1.53,.25,.51,3,.095),0,.77,-1.19);
 detail('Rear bench back',cabin,new RoundedBoxGeometry(1.54,.36,.19,3,.070),0,.93,-1.42);
 const steering=detail('Steering wheel',seal,new THREE.TorusGeometry(.142,.019,8,24),-.48,.98,.63);
 steering.rotation.x=-.35;
 detail('Rearview mirror',chrome,new RoundedBoxGeometry(.29,.082,.059,3,.019),0,1.259,.50);
 trimPath('Upper windshield gasket',[
  [-.819,1.307,.453],[-.435,1.332,.523],[0,1.340,.557],[.435,1.332,.523],[.819,1.307,.453],
 ],.013,seal);
 trimPath('Windshield cowl and weather seal',[
  [-1.018,.905,.923],[-.55,.918,1.071],[0,.918,1.097],[.55,.918,1.071],[1.018,.905,.923],
 ],.016,seal);

 for(const side of [-1,1]){
  trimPath('Windshield pillar trim',[
   [side*1.016,.904,.925],[side*.924,1.107,.721],[side*.821,1.307,.463],
  ],.014,chrome);
  const seat=detail('Front seat upholstery',cabin,
   new RoundedBoxGeometry(.62,.43,.23,3,.094),side*.45,.99,-.45);
  seat.rotation.x=-.12;
  detail('Front seat cushion',cabin,new RoundedBoxGeometry(.65,.16,.6,3,.067),side*.45,.73,-.21);
  detail('Diecast door handle',chrome,new RoundedBoxGeometry(.038,.069,.34,2,.016),
   side*1.274,.838,.034);
  detail('Front marker lens',lights,new RoundedBoxGeometry(.027,.071,.17,2,.012),
   side*1.252,.60,2.72);
  detail('Windshield wiper',grille,new RoundedBoxGeometry(.48,.019,.029,2,.008),
   side*.34,.926,1.069).rotation.y=side*.22;

  // Reproduce the bright circular lamp inserts visible in the desk photo.
  for(const x of [.77,1.001]){
   const lensZ=3.044-(x-.77)*.036;
   detail('Chrome sealed-beam surround',chrome,new THREE.TorusGeometry(.096,.012,8,24),
    side*x,.542,lensZ);
   const lamp=detail('Recessed ribbed headlamp lens',sealedBeam,
    new THREE.SphereGeometry(.088,24,12),side*x,.542,lensZ-.004);
   lamp.scale.z=.23;
   for(const offset of [-.038,0,.038]){
    detail('Headlamp lens fluting',chrome,new RoundedBoxGeometry(.005,.133,.006,2,.002),
     side*x+offset,.542,lensZ+.014);
   }
  }
  for(const y of [.482,.519,.556,.593]){
   detail('Finned dark grille insert',grille,new RoundedBoxGeometry(.58,.014,.036,2,.005),
    side*.36,y,3.046);
  }
 }
 detail('Center grille divider',chrome,new RoundedBoxGeometry(.027,.218,.034,2,.009),
  0,.633,3.060);
 car.updateWorldMatrix(true,true);
 const bottom=new THREE.Box3().setFromObject(car).min.y;
 car.position.y+=.756-bottom;
 const shadowMaterial=scene.getObjectByName('Soft desk contact shadow')?.material;
 if(shadowMaterial){
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(.083,.159),shadowMaterial);
  shadow.name='Diecast tire and chassis contact shadow';
  shadow.position.set(car.position.x,.7558,car.position.z);
  shadow.rotation.set(-Math.PI/2,0,-car.rotation.y,'YXZ');
  car.parent.add(shadow);
 }

 // Add a gentle grazing highlight to the miniature without creating a harsh desk hotspot.
 const screenBounce=new THREE.RectAreaLight(0xb3c5de,0,.38,.16);
 screenBounce.name='Monitor spill across the diecast car and desk';
 screenBounce.position.set(.47,1.02,-.22);
 screenBounce.lookAt(.52,.756,-.07);
 car.parent.add(screenBounce);
 if(intro.done)screenBounce.intensity=.10;
 else intro.lights.push([screenBounce,.10]);
}

function addMousepadDiffuser(root){
 const positions=[],colors=[],indices=[],seamCoordinates=[];
 const radius=.018;
 const corners=[
  [.185-radius,.1285-radius,0],
  [-.185+radius,.1285-radius,Math.PI/2],
  [-.185+radius,-.1285+radius,Math.PI],
  [.185-radius,-.1285+radius,Math.PI*1.5],
 ];
 const perimeter=[];
 for(const [x,z,angle] of corners){
  for(let step=0;step<=10;step++){
   const theta=angle+Math.PI*step/20;
   perimeter.push([x,z,Math.cos(theta),Math.sin(theta)]);
  }
 }
 // The front indicator is a separate emitter in the diffuser.
 perimeter.splice(11,0,[.041,.1285-radius,0,1],[.015,.1285-radius,0,1],
  [0,.1285-radius,0,1],[-.015,.1285-radius,0,1],[-.041,.1285-radius,0,1]);
 const crossSection=[[.0162,.7600],[.0181,.76065],[.01845,.76155],[.0178,.7621],[.0159,.76235]];
 const width=crossSection.length;
 const point=new THREE.Vector3();
 let distance=0;
 for(let section=0;section<=perimeter.length;section++){
  const [x,z,nx,nz]=perimeter[section%perimeter.length];
  if(section>0){
   const [lastX,lastZ]=perimeter[section-1];
   distance+=Math.hypot(x-lastX,z-lastZ);
  }
  const frontIndicator=nz>.998&&z>0 ? Math.exp(-((x/.025)**2)) : 0;
  for(let side=0;side<width;side++){
   const [offset,y]=crossSection[side];
   point.set(.496+x+offset*nx,y,.261+z+offset*nz);
   referencePadPoint(point);
   positions.push(point.x,point.y,point.z);
   seamCoordinates.push(distance,side/(width-1));
   const brightness=.84+frontIndicator*.24;
   colors.push(brightness,brightness,brightness);
   if(section===0||side===0)continue;
   const index=section*width+side;
   indices.push(index-width-1,index-width,index-1,index-width,index,index-1);
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geometry.setAttribute('seamCoord',new THREE.Float32BufferAttribute(seamCoordinates,2));
 geometry.setIndex(indices);
 geometry.computeVertexNormals();
 const material=new THREE.MeshPhysicalMaterial({
  color:0x6b7048,emissive:0xdeee60,emissiveIntensity:1.25,roughness:.42,
  clearcoat:.24,clearcoatRoughness:.35,vertexColors:true,side:THREE.DoubleSide,
 });
 material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec2 seamCoord; varying vec2 diffuserSeam;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndiffuserSeam=seamCoord;');
  shader.fragmentShader='varying vec2 diffuserSeam;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace(
   '#include <emissivemap_fragment>',
   `#include <emissivemap_fragment>
   float thread=diffuserSeam.x*425.0+diffuserSeam.y*.75;
   float stitchFade=1.0-smoothstep(.13,.48,fwidth(thread));
   float stitch=smoothstep(.70,.87,fract(thread))*stitchFade;
   totalEmissiveRadiance*=vColor.rgb*(1.0-.34*stitch);`,
  );
 };
 const edge=new THREE.Mesh(geometry,material);
 edge.name='Rounded mousepad light diffuser';
 edge.receiveShadow=true;
 root.add(edge);
}

const displayEmission=.56;

let roofCatWallpaper;
function loadRoofCatWallpaper(){
 new THREE.ImageLoader(deskAssets).load('/desk/monitor-roof-cat-hd.webp',image=>{
  roofCatWallpaper=image;
  if(booting)return;
  const display=displays.find(display=>display.userData.action==='right');
  if(display)setScreen(display,focus===display,display.userData.startOpen);
 });
}

const dotClockDigits=[
 [14,17,17,17,17,17,14], [4,12,4,4,4,4,14], [14,17,1,2,4,8,31],
 [30,1,1,14,1,1,30], [2,6,10,18,31,2,2], [31,16,16,30,1,1,30],
 [14,16,16,30,17,17,14], [31,1,2,4,8,8,8], [14,17,17,14,17,17,14],
 [14,17,17,15,1,1,14],
];
const dotClockColon=[0,0,1,0,0,1,0];
const dotClockColors=['#f6b7b3','#eb665c','#d32d26'];
function paintDotClock(context,now){
 context.fillStyle='#1b0606';
 context.fillRect(0,0,1024,576);
 const time=[now.getHours(),now.getMinutes(),now.getSeconds()]
  .map(value=>String(value).padStart(2,'0')).join(':');
 const step=14;
 let x=512-19*step;
 const y=264-3*step;
 context.save();
 context.shadowBlur=10;
 for(let index=0;index<time.length;index++){
  const colon=time[index]===':';
  const glyph=colon?dotClockColon:dotClockDigits[Number(time[index])];
  const columns=colon?1:5;
  const color=colon?'#ffe6e0':dotClockColors[Math.floor(index/3)];
  context.shadowColor=color;
  context.fillStyle=color;
  context.beginPath();
  for(let row=0;row<glyph.length;row++){
   for(let column=0;column<columns;column++){
    if(!(glyph[row]&(1<<(columns-1-column))))continue;
    const cx=x+column*step;
    const cy=y+row*step;
    context.moveTo(cx+4.6,cy);
    context.arc(cx,cy,4.6,0,Math.PI*2);
   }
  }
  context.fill();
  x+=(columns+1)*step;
 }
 context.restore();
}

function paintRoofCatMotion(context,time){
 context.save();
 context.globalCompositeOperation='screen';
 const glow=context.createRadialGradient(854,162,58,854,162,162);
 glow.addColorStop(0,'#ffdc8b');
 glow.addColorStop(1,'#ffdc8b00');
 context.globalAlpha=.05+.025*Math.sin(time*.0018);
 context.fillStyle=glow;
 context.fillRect(692,0,324,324);

 context.fillStyle='#f5eaff';
 for(let index=0;index<24;index++){
  const x=(index*143.3+29)%710;
  const y=(index*97.7+17)%290;
  context.globalAlpha=.1+.15*(1+Math.sin(time*(.001+index%4*.0005)+index));
  context.fillRect(x,y,index%6===0?2:1,index%6===0?2:1);
 }
 context.restore();
}

function paintReferenceWallpaper(context,kind,time){
 if(kind==='main'){
  paintDotClock(context,new Date());
  return true;
 }
 if(!roofCatWallpaper?.naturalWidth)return false;
 context.drawImage(roofCatWallpaper,0,0,1024,576);
 if(time!==undefined)paintRoofCatMotion(context,time);
 return true;
}

function startMonitorMotion(){
 let timer;
 function sync(){
  clearInterval(timer);
  if(document.hidden||booting)return;
  draw();
  timer=setInterval(()=>{
   if(document.hidden||booting){sync();return;}
   if(intro.done&&!tween)draw();
  },reduce.matches?1000:1000/15);
 }
 document.addEventListener('visibilitychange',sync);
 reduce.addEventListener('change',sync);
 addEventListener('pagehide',()=>clearInterval(timer));
 addEventListener('pageshow',sync);
 sync();
}

let lastWallpaperFrame=0;
let lastDotClockSecond=-1;
function updateMonitorMotion(time){
 if(!intro.done||document.hidden||booting||tween)return;
 const second=Math.floor(Date.now()/1000);
 if(second!==lastDotClockSecond){
  lastDotClockSecond=second;
  displays.find(display=>display.userData.action==='main')
   ?.material.emissiveMap?.userData.paintWallpaper?.();
 }
 if(reduce.matches||time-lastWallpaperFrame<65)return;
 lastWallpaperFrame=time;
 displays.find(display=>display.userData.action==='right')
  ?.material.emissiveMap?.userData.paintWallpaper?.(time);
}

function installDarkRoomEnvironment(){
 const pmrem=new THREE.PMREMGenerator(renderer);
 const envScene=new THREE.Scene();
 envScene.background=new THREE.Color(0x0c0e13);
 const parts=[];
 function panel(w,h,color,x,y,z,rx,ry){
  const geometry=new THREE.PlaneGeometry(w,h);
  const material=new THREE.MeshBasicMaterial({color,toneMapped:false});
  const mesh=new THREE.Mesh(geometry,material);
  mesh.position.set(x,y,z);
  mesh.rotation.set(rx,ry,0);
  envScene.add(mesh);
  parts.push(geometry,material);
 }
 // Dim room enclosure + soft cool monitor bounce + PC blue accent + dark mahogany floor.
 panel(5,3.2,0x20242d,0,1.2,-2.6,0,0);
 panel(5,3.2,0x171a22,0,1.2,2.6,0,Math.PI);
 panel(5,3.2,0x191d28,-2.6,1.2,0,0,Math.PI/2);
 panel(5,3.2,0x161820,2.6,1.2,0,0,-Math.PI/2);
 panel(5,5,0x222630,0,2.8,0,Math.PI/2,0);
 panel(5,5,0x281813,0,-.4,0,-Math.PI/2,0);
 // Bright emitter reflections for metallic highlights (GPU fins, heatpipes, chrome, lacquer).
 panel(1.4,.75,0x7da6e8,.15,1.05,1.75,0,Math.PI);
 panel(.9,.55,0x6e4848,1.15,1.02,1.75,0,Math.PI);
 panel(.65,.95,0x3360d4,-1.85,1.02,.15,0,Math.PI/2);
 panel(.8,.5,0x8d8274,.05,2.35,.75,Math.PI/2,0);
 const envTarget=pmrem.fromScene(envScene,.045);
 scene.environment=envTarget.texture;
 scene.environmentIntensity=.28;
 for(const item of parts)item.dispose();
 pmrem.dispose();
}

function addDisplayLight(screen,width,height) {
 const light=new THREE.RectAreaLight(0x83adf4,0,width*.93,height*.91);
 // Align to the display surface so only objects facing the screen receive its spill.
 light.position.z=.027;
 light.rotation.set(.23,Math.PI,0);
 screen.add(light);
 screen.userData.spill=light;
 screen.userData.spillLevel=0;
 const backSpill=new THREE.PointLight(0x83adf4,0,.85,2);
 // Keep reflected fill high enough to softly light the desk without pinpoint glare dots.
 backSpill.position.set(0,-height*.38,.18);
 screen.add(backSpill);
 screen.userData.backSpill=backSpill;
 // Soft indirect bounce behind the curved housing to reveal the corner plaster wall.
 const wallBounce=new THREE.PointLight(0x7ea5e4,0,2.4,2);
 wallBounce.position.set(0,height*.02,-.34);
 screen.add(wallBounce);
 screen.userData.wallBounce=wallBounce;
}

const monitorSample=document.createElement('canvas');
monitorSample.width=8;
monitorSample.height=4;
const monitorSampleContext=monitorSample.getContext('2d',{willReadFrequently:true});

function updateDisplaySpill(display) {
 const canvas=display.material.emissiveMap?.image;
 const spill=display.userData.spill;
 if(!canvas||!spill)return;
 monitorSampleContext.drawImage(canvas,0,0,8,4);
 const pixels=monitorSampleContext.getImageData(0,0,8,4).data;
 const mean=new THREE.Color(0,0,0);
 const sample=new THREE.Color();
 for(let offset=0;offset<pixels.length;offset+=4){
  sample.setRGB(pixels[offset]/255,pixels[offset+1]/255,pixels[offset+2]/255,THREE.SRGBColorSpace);
  mean.add(sample);
 }
 mean.multiplyScalar(1/32);
 const luminance=.2126*mean.r+.7152*mean.g+.0722*mean.b;
 const peak=Math.max(mean.r,mean.g,mean.b,.001);
 const clockScreen=display.userData.action==='main';
 spill.color.setHex(clockScreen?0xc1cee7:0x9abced)
  .lerp(mean.multiplyScalar(1/peak),clockScreen?.14:.35);
 display.userData.litSpill=clockScreen
  ?THREE.MathUtils.clamp(.14+luminance*1.7,.14,.24)
  :THREE.MathUtils.clamp(.43+luminance*1.8,.43,.68);
 spill.intensity=display.userData.litSpill*display.userData.spillLevel;
 display.userData.backSpill.color.copy(spill.color);
 display.userData.backSpill.intensity=spill.intensity*(clockScreen?.05:.09);
 if(display.userData.wallBounce){
  display.userData.wallBounce.color.copy(spill.color).lerp(new THREE.Color(clockScreen?0x8a6d78:0x82a8e6),.45);
  display.userData.wallBounce.intensity=spill.intensity*(clockScreen?.34:.28);
 }
}

function setDisplayPower(display,level) {
 display.material.emissiveIntensity=displayEmission*level;
 if(display.material.userData.panelPower)display.material.userData.panelPower.value=displayEmission*level;
 display.userData.spillLevel=level;
 if(display.userData.litSpill===undefined)updateDisplaySpill(display);
 display.userData.spill.intensity=(display.userData.litSpill??.18)*level;
 display.userData.backSpill.intensity=display.userData.spill.intensity*(display.userData.action==='main'?.11:.18);
 if(display.userData.wallBounce){
  display.userData.wallBounce.intensity=display.userData.spill.intensity*(display.userData.action==='main'?.34:.28);
 }
}

function makeReferenceDisplay(texture,kind){
 const clockScreen=kind==='main';
 const material=new THREE.MeshPhysicalMaterial({
  color:0x090b10,emissive:0xffffff,emissiveMap:texture,
  emissiveIntensity:displayEmission,roughness:clockScreen?.49:.64,specularIntensity:clockScreen?.24:.07,
  clearcoat:clockScreen?.13:.02,clearcoatRoughness:.44,envMapIntensity:.18,
  side:THREE.DoubleSide,
 });
 material.customProgramCacheKey=()=>kind;
 material.onBeforeCompile=shader=>{
  shader.uniforms.panelBlackFloor={value:clockScreen?.0081:.0024};
  shader.uniforms.clockGlass={value:clockScreen?1:0};
  shader.uniforms.panelPower={value:material.emissiveIntensity};
  material.userData.panelPower=shader.uniforms.panelPower;
  shader.fragmentShader='uniform float panelBlackFloor; uniform float panelPower; uniform float clockGlass;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   // A display is a directional emitter. Its dark tones lift slightly at an angle.
   float panelAngle=clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
   float offAxis=1.0-panelAngle;
   vec2 edge=min(vEmissiveMapUv,1.0-vEmissiveMapUv);
   float edgeFade=smoothstep(0.0,.025,min(edge.x,edge.y));
   float cornerBleed=(1.0-smoothstep(0.0,.23,length(edge)))*smoothstep(.08,.7,offAxis+.19);
   float panelVariation=.987+.013*sin(vEmissiveMapUv.x*10.0)*sin(vEmissiveMapUv.y*8.0);
   float highlight=clamp(max(totalEmissiveRadiance.r,max(totalEmissiveRadiance.g,totalEmissiveRadiance.b)),0.0,1.0);
   float blackShift=(1.0-highlight)*(1.0-highlight);
   float screenPower=clamp(max(totalEmissiveRadiance.r,max(totalEmissiveRadiance.g,totalEmissiveRadiance.b))*8.0,0.0,1.0);
   totalEmissiveRadiance*=panelVariation*mix(.96,1.0,edgeFade)*(1.0-.15*offAxis);
   totalEmissiveRadiance+=vec3(.003,.004,.007)*(offAxis+.55*cornerBleed)*screenPower*blackShift;
   // The LCD still has a low black level where the rendered wallpaper is nearly black.
   float cornerLift=pow(1.0-clamp(length(vEmissiveMapUv-vec2(.16,.20)),0.0,1.0),3.0);
   float blackFloor=panelBlackFloor*(.39+.65*offAxis+.45*cornerLift);
   totalEmissiveRadiance+=vec3(.71,.79,1.0)*blackFloor*blackShift*panelPower;
   // A faint diffuse reflection from the adjacent screen breaks up the dark glass.
   vec2 glassUv=(vEmissiveMapUv-vec2(.02,.39))*vec2(2.5,1.55);
   float adjacentScreen=exp(-dot(glassUv,glassUv)*2.3);
   totalEmissiveRadiance+=vec3(.0031,.0044,.0061)*adjacentScreen*clockGlass*panelPower*blackShift;

  `);
 };
 return material;
}

function addCasePanelDetails(root){
 const steel=new THREE.MeshPhysicalMaterial({color:0x2b2a2c,roughness:.49,metalness:.48,clearcoat:.16});
 const blackOxide=new THREE.MeshStandardMaterial({color:0x19191b,roughness:.38,metalness:.62});
 const recess=new THREE.MeshStandardMaterial({color:0x131215,roughness:.79});
 for(const y of [.786,1.209]){
  const rail=new THREE.Mesh(new RoundedBoxGeometry(.437,.003,.002,3,.0008),steel);
  rail.name='Folded steel window flange';
  rail.position.set(-.3785,y,.0291);
  rail.castShadow=rail.receiveShadow=true;
  root.add(rail);
 }
 for(const x of [-.590,-.168])for(const y of [.7955,1.2025]){
  const screw=new THREE.Group();
  screw.name='Recessed glass panel fastener';
  screw.position.set(x,y,.0345);
  const washer=new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0055,.0014,24),recess);
  washer.rotation.x=Math.PI/2;
  screw.add(washer);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.0041,.0046,.0026,24),blackOxide);
  cap.rotation.x=Math.PI/2;
  cap.position.z=.0015;
  screw.add(cap);
  const socket=new THREE.Mesh(new THREE.CircleGeometry(.00175,6),recess);
  socket.position.z=.00286;
  screw.add(socket);
  root.add(screw);
 }
}

let referencePump;

function addReferencePump(root){
 const pump=new THREE.Group();
 pump.name='DeepCool AIO pump';
 pump.position.set(cpuSocketX,cpuSocketY,-.1452);
 pump.rotation.x=Math.PI/2;
 root.add(pump);

 function addPart(name,geometry,material){
  const part=new THREE.Mesh(geometry,material);
  part.name=name;
  part.castShadow=part.receiveShadow=true;
  part.layers.enable(torchContactShadowLayer);
  pump.add(part);
  return part;
 }

 const profile=[
  [0,.003],[.027,.003],[.030,.005],[.0315,.009],[.0315,.014],
  [.0335,.017],[.0345,.021],[.0345,.036],[.033,.040],[0,.040],
 ];
 addPart('Pump housing',new THREE.LatheGeometry(profile.map(([radius,height])=>new THREE.Vector2(radius,height)),64),
  new THREE.MeshPhysicalMaterial({color:0x13171f,roughness:.66,metalness:.08}));
 addPart('Copper cold plate',new THREE.CylinderGeometry(.0213,.0213,.003,48).translate(0,.0015,0),
  new THREE.MeshStandardMaterial({color:0x9c4b2e,metalness:.7,roughness:.37}));

 const capMaterial=new THREE.MeshPhysicalMaterial({
  color:0x10131b,roughness:.40,metalness:.24,clearcoat:.23,clearcoatRoughness:.34,
 });
 const capProfile=[[0,.0396],[.0296,.0396],[.0312,.0408],[.0312,.0432],[.0302,.0444],[0,.0444]];
 addPart('Pump cap rim',new THREE.LatheGeometry(capProfile.map(([radius,height])=>new THREE.Vector2(radius,height)),64),capMaterial);
 const logoMaterial=capMaterial.clone();
 logoMaterial.emissive.setHex(0x8dc9ff);
 logoMaterial.emissiveIntensity=0;
 const logo=addPart('DeepCool illuminated cap',new THREE.CircleGeometry(.03095,64).rotateX(-Math.PI/2).translate(0,.04448,0),logoMaterial);
 logo.castShadow=false;

 const ring=new THREE.MeshStandardMaterial({
  color:0x203b64,emissive:0x1644ff,emissiveIntensity:0,roughness:.36,
 });
 addPart('Blue RGB diffuser',
  new THREE.TorusGeometry(.0328,.00155,12,96).rotateX(-Math.PI/2).translate(0,.0425,0),ring
 ).castShadow=false;
 const spill=new THREE.RectAreaLight(0x3759ff,0,.050,.050);
 spill.name='Blue spill from the pump ring';
 spill.position.set(cpuSocketX,cpuSocketY,-.097);
 spill.lookAt(cpuSocketX,cpuSocketY,-.171);
 root.add(spill);
 referencePump={ring,spill,logoMaterial,logoReadyAt:null};

 new THREE.TextureLoader().load('/desk/reference-deepcool-cap.png',marking=>{
  marking.colorSpace=THREE.SRGBColorSpace;
  marking.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  logoMaterial.emissiveMap=marking;
  logoMaterial.needsUpdate=true;
  referencePump.logoReadyAt=performance.now();
  draw();
 });
}

function updateReferencePump(time){
 if(!referencePump)return;
 const {ring,spill,logoMaterial,logoReadyAt}=referencePump;
 const power=intro.done?1:THREE.MathUtils.smoothstep(intro.phase??0,.08,.79);
 let logoPower=0;
 if(logoReadyAt!==null){
  // Keep the fade visible even if the first textured frame takes time to compile.
  const previous=referencePump.logoFrame??time;
  referencePump.logoFrame=time;
  referencePump.logoElapsed=Math.min(380,(referencePump.logoElapsed??0)+Math.min(90,Math.max(0,time-previous)));
  logoPower=reduce.matches?1:THREE.MathUtils.smoothstep(referencePump.logoElapsed,0,380);
 }
 ring.emissiveIntensity=1.69*power;
 spill.intensity=.68*power;
 logoMaterial.emissiveIntensity=1.5*power*logoPower;
 if(intro.done&&logoReadyAt!==null&&logoPower<1)draw();
}

function addCaseDecals(root) {
 root.traverse(part=>{
  if(part.isMesh&&/decal/i.test(part.name))part.visible=false;
 });
 function decal(name,size,x,y,artwork) {
  let map;
  if(typeof artwork==='string'){
   map=new THREE.TextureLoader().load(artwork,()=>draw());
  }else{
   const canvas=document.createElement('canvas');
   canvas.width=canvas.height=256;
   artwork(canvas.getContext('2d'));
   map=new THREE.CanvasTexture(canvas);
  }
  map.colorSpace=THREE.SRGBColorSpace;
  const material=new THREE.MeshPhysicalMaterial({
   map,alphaTest:.48,roughness:.50,clearcoat:.12,clearcoatRoughness:.47,
  });
  const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size,size),material);
  mesh.name=name;
  mesh.position.set(x,y,.0301);
  mesh.receiveShadow=true;
  root.add(mesh);
 }
 decal('Round blue vinyl goose decal',.071,-.205,1.116,ctx=>{
  const ink=ctx.createLinearGradient(0,250,235,15);
  ink.addColorStop(0,'#574a75');
  ink.addColorStop(1,'#396579');
  ctx.beginPath();
  ctx.arc(128,128,119,0,Math.PI*2);
  ctx.fillStyle=ink;
  ctx.fill();
  ctx.strokeStyle='#c9cbd0';
  ctx.lineWidth=7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(128,128,108,0,Math.PI*2);
  ctx.lineWidth=2;
  ctx.stroke();
  ctx.fillStyle='#b9bec8';
  ctx.font='bold 13px sans-serif';
  ctx.textAlign='center';
  const lettering='IN GOOSE WE TRUST';
  for(let i=0;i<lettering.length;i++){
   ctx.save();
   ctx.translate(128,128);
   ctx.rotate((i-(lettering.length-1)/2)*.118);
   ctx.fillText(lettering[i],0,-86);
   ctx.restore();
  }
  ctx.beginPath();
  ctx.moveTo(106,210);
  ctx.bezierCurveTo(69,198,63,170,68,153);
  ctx.bezierCurveTo(70,143,71,132,73,114);
  ctx.bezierCurveTo(78,95,97,83,120,86);
  ctx.bezierCurveTo(146,87,156,96,175,102);
  ctx.lineTo(211,109);
  ctx.quadraticCurveTo(218,116,209,119);
  ctx.lineTo(157,132);
  ctx.bezierCurveTo(131,142,118,161,122,181);
  ctx.quadraticCurveTo(135,215,106,210);
  ctx.fillStyle='#292d37';
  ctx.fill();
  ctx.strokeStyle='#c8cad1';
  ctx.lineWidth=4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(129,143);
  ctx.quadraticCurveTo(134,124,109,100);
  ctx.quadraticCurveTo(119,97,141,120);
  ctx.quadraticCurveTo(151,125,160,130);
  ctx.lineTo(129,143);
  ctx.fillStyle='#c2c6d0';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(148,104,2.7,0,Math.PI*2);
  ctx.fill();
 });
 decal('MSI dragon shield vinyl decal',.036,-.202,1.186,'/desk/reference-msi-shield.png');
}

function finishCaseChassis(root) {
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=128;
 const context=canvas.getContext('2d');
 const pixels=context.createImageData(128,128);
 let seed=1289;
 for(let i=0;i<pixels.data.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const value=146+(seed>>>28)*4;
  pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=value;
  pixels.data[i+3]=255;
 }
 context.putImageData(pixels,0,0);
 const powderCoat=new THREE.CanvasTexture(canvas);
 powderCoat.wrapS=powderCoat.wrapT=THREE.RepeatWrapping;
 powderCoat.repeat.set(3,3);
 const steel=new THREE.MeshPhysicalMaterial({
  color:new THREE.Color().setRGB(.022,.023,.026),
  roughness:.83,metalness:.63,roughnessMap:powderCoat,
  clearcoat:.13,clearcoatRoughness:.47,
 });
 const moldedCover=new THREE.MeshPhysicalMaterial({
  color:new THREE.Color().setRGB(.031,.030,.033),
  roughness:.83,metalness:.08,roughnessMap:powderCoat,
  clearcoat:.16,clearcoatRoughness:.43,
 });
 root.traverse(part=>{
  if(!part.isMesh)return;
  const name=part.name.toLowerCase().replace(/_/g,' ');
  if(name.startsWith('intake grille fin'))part.visible=false;
  if(/^(horizontal case rail|vertical case rail|case end floor rail|roof vent rib)/.test(name)){
   part.material=steel;
  }
  if(name==='power supply shroud')part.material=moldedCover;
 });
 addMotherboardMounts(root,steel,moldedCover);
 const lip=new THREE.Mesh(new RoundedBoxGeometry(.425,.0023,.0032,3,.0008),steel);
 lip.position.set(-.379,.8466,.0143);
 lip.name='Folded lip of power supply cover';
 lip.castShadow=lip.receiveShadow=true;
 root.add(lip);
 const ventMaterial=new THREE.MeshStandardMaterial({color:0x08090c,roughness:.95});
 const vents=new THREE.InstancedMesh(new THREE.CircleGeometry(.0016,8).rotateX(-Math.PI/2),ventMaterial,216);
 vents.name='Power supply cover ventilation holes';
 const placement=new THREE.Matrix4();
 for(let row=0;row<9;row++)for(let column=0;column<24;column++){
  vents.setMatrixAt(row*24+column,placement.makeTranslation(-.525+column*.009+(row%2)*.0045,.84825,-.127+row*.007));
 }
 root.add(vents);
 addCaseIntake(root,steel);
}

function addMotherboardMounts(root,steel,moldedCover){
 const mount=new THREE.Group();
 mount.name='Motherboard tray and rear I/O mounting hardware';
 root.add(mount);
 function formedPart(name,width,height,depth,x,y,z,material,radius){
  const mesh=new THREE.Mesh(new RoundedBoxGeometry(width,height,depth,3,radius),material);
  mesh.name=name;
  mesh.position.set(x,y,z);
  mesh.receiveShadow=true;
  mount.add(mesh);
 }
 formedPart('Raised motherboard tray',.294,.319,.010,-.426,1.020,-.1815,steel,.003);
 for(const [x,y] of [[-.540,1.151],[-.288,1.124],[-.534,.977],[-.294,.986],...lowerBoardMounts]){
  const standoff=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.007,6).rotateX(Math.PI/2),steel);
  standoff.name='ATX tray standoff';
  standoff.position.set(x,y,-.1738);
  mount.add(standoff);
 }

 // Rear ports span the space between the PCB's I/O edge and the rear panel.
 formedPart('Rear I/O shield',.003,.163,.043,-.580,1.076,-.161,steel,.0011);
 const connector=new THREE.MeshStandardMaterial({color:0x262a32,metalness:.49,roughness:.68});
 for(const [y,height,depth] of [[1.143,.019,.032],[1.120,.018,.031],[1.096,.018,.027],[1.074,.018,.033],[1.051,.016,.024],[1.025,.020,.029],[1.003,.014,.029],[.984,.016,.028]]){
  formedPart('Rear I/O connector body',.030,height,depth,-.565,y,-.174,connector,.0012);
 }

 // A stamped routing channel and rubber-lined opening give the loom a physical exit.
 const notch=new THREE.MeshStandardMaterial({color:0x080a0e,roughness:.95});
 formedPart('Vertical cable management channel',.057,.281,.009,-.252,1.020,-.181,steel,.004);
 formedPart('Rubber cable pass-through surround',.025,.062,.006,-.255,1.034,-.173,moldedCover,.003);
 formedPart('Recess behind cable pass-through',.016,.052,.001,-.255,1.034,-.1698,notch,.0004);
 for(const y of [1.010,1.058]){
  formedPart('Cable grommet retention lip',.018,.003,.002,-.255,y,-.1690,moldedCover,.0007);
 }
}

function addCaseIntake(root,steel) {
 const canvas=document.createElement('canvas');
 canvas.width=64;
 canvas.height=112;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#eee';
 ctx.fillRect(0,0,64,112);
 ctx.fillStyle='#282828';
 for(const [x,y] of [[0,0],[64,0],[0,112],[64,112],[32,56]]){
  ctx.beginPath();
  ctx.arc(x,y,20,0,2*Math.PI);
  ctx.fill();
 }
 const perforation=new THREE.CanvasTexture(canvas);
 perforation.wrapS=perforation.wrapT=THREE.RepeatWrapping;
 perforation.repeat.set(27,28);
 perforation.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const meshFinish=new THREE.MeshPhysicalMaterial({
  color:0x18191c,metalness:.53,roughness:.61,alphaMap:perforation,
  transparent:true,depthWrite:false,side:THREE.FrontSide,
 });
 const grille=new THREE.Mesh(new THREE.PlaneGeometry(.196,.345),meshFinish);
 grille.name='Perforated steel intake screen';
 grille.position.set(-.143,1.031,-.086);
 grille.rotation.y=Math.PI/2;
 grille.renderOrder=2.5;
 grille.receiveShadow=true;
 root.add(grille);
 const surroundGeometry=new RoundedBoxGeometry(.011,.356,.010,3,.0023);
 for(const z of [-.188,.016]){
  const rail=new THREE.Mesh(surroundGeometry,steel);
  rail.name='Intake screen retaining trim';
  rail.position.set(-.145,1.031,z);
  rail.castShadow=rail.receiveShadow=true;
  root.add(rail);
 }
 const coverGeometry=new RoundedBoxGeometry(.011,.014,.212,3,.003);
 for(const y of [.853,1.210]){
  const cap=new THREE.Mesh(coverGeometry,steel);
  cap.name='Intake screen end cap';
  cap.position.set(-.145,y,-.086);
  cap.castShadow=cap.receiveShadow=true;
  root.add(cap);
 }
}

function finishCaseFan(mesh,name){
 if(name.endsWith('led rim')){
  mesh.material=new THREE.MeshPhysicalMaterial({
   color:0x252933,roughness:.62,emissive:0x285bff,emissiveIntensity:name.startsWith('front intake')?1.35:.24,
  });
 }
}

function addSculptedCaseFans(root){
 const plastic=new THREE.MeshPhysicalMaterial({
  color:0x555967,roughness:.54,clearcoat:.13,side:THREE.DoubleSide,
  emissive:0x5784ff,emissiveIntensity:.09,transparent:true,opacity:.26,depthWrite:false,
 });
 const topPlastic=plastic.clone();
 topPlastic.emissive.setHex(0x5752fa);
 topPlastic.emissiveIntensity=.18;
 const shutter=createFanShutterMap();
 const spinningBlue=new THREE.MeshPhysicalMaterial({
  color:0x62677a,alphaMap:shutter,transparent:true,depthWrite:false,side:THREE.DoubleSide,
  emissive:0x3c60ff,emissiveIntensity:1.29,roughness:.77,opacity:.84,
 });
 const spinningTop=spinningBlue.clone();
 spinningTop.emissive.setHex(0x5853ff);
 spinningTop.emissiveIntensity=.47;
 const vertices=[],indices=[];
 const steps=9;
 for(let blade=0;blade<7;blade++){
  const angle=blade*2*Math.PI/7;
  const start=vertices.length/3;
  for(let step=0;step<=steps;step++){
   const t=step/steps;
   const radius=THREE.MathUtils.lerp(.018,.054,t);
   const lead=angle+.48*t;
   const chord=.27+.44*Math.sin(t*Math.PI*.73);
   for(let across=0;across<3;across++){
    const fraction=across/2;
    const theta=lead+chord*fraction;
    const z=.005*(.5-fraction)*(1-.38*t)+.0018*Math.sin(fraction*Math.PI);
    vertices.push(radius*Math.cos(theta),radius*Math.sin(theta),z);
    if(step===0||across===0)continue;
    const i=start+step*3+across;
    indices.push(i-4,i-3,i-1,i-3,i,i-1);
   }
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 geometry.setIndex(indices);
 geometry.computeVertexNormals();
 const fans=[
  ['Rear exhaust',-.584,1.099,-.086,0,Math.PI/2],
  ['Front intake upper',-.178,1.059,-.086,0,Math.PI/2],
  ['Front intake lower',-.178,.930,-.086,0,Math.PI/2],
  ['Top exhaust left',-.484,1.202,-.086,Math.PI/2,0],
  ['Top exhaust right',-.339,1.202,-.086,Math.PI/2,0],
 ];
 for(const [name,x,y,z,rx,ry] of fans){
  const rotor=new THREE.Mesh(geometry,rx ? topPlastic : plastic);
  rotor.name=name+' | curved blades';
  rotor.position.set(x,y,z);
  rotor.rotation.set(rx,ry,.18);
  rotor.receiveShadow=true;
  root.add(rotor);
  const sweptBlades=new THREE.Mesh(new THREE.PlaneGeometry(.108,.108),rx?spinningTop:spinningBlue);
  sweptBlades.name=name+' | blades in motion';
  sweptBlades.rotation.copy(rotor.rotation);
  sweptBlades.position.set(x,y,z);
  sweptBlades.translateZ(.0055);
  sweptBlades.renderOrder=2;
  root.add(sweptBlades);
 }
}

function createFanShutterMap(){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=128;
 const context=canvas.getContext('2d');
 const pixels=context.createImageData(canvas.width,canvas.height);
 for(let y=0;y<canvas.height;y++){
  for(let x=0;x<canvas.width;x++){
   const radius=Math.hypot((x+.5)/64-1,(y+.5)/64-1);
   const start=THREE.MathUtils.smoothstep(radius,.31,.43);
   const end=1-THREE.MathUtils.smoothstep(radius,.82,.995);
   const chord=.37+.46*Math.sin(radius*Math.PI);
   const value=255*start*end*chord;
   const offset=4*(y*canvas.width+x);
   pixels.data[offset]=pixels.data[offset+1]=pixels.data[offset+2]=value;
   pixels.data[offset+3]=255;
  }
 }
 context.putImageData(pixels,0,0);
 return new THREE.CanvasTexture(canvas);
}

function addPowerStripAndCords(root){
 const housing=new THREE.MeshPhysicalMaterial({color:0x948a7b,roughness:.67});
 const nylon=new THREE.MeshStandardMaterial({color:0x262427,roughness:.81});
 const rubber=new THREE.MeshPhysicalMaterial({color:0x171719,roughness:.84,clearcoat:.07});
 const strip=new THREE.Group();
 strip.name='Power strip on the carpet';
 const {center,rotation}=referenceDeskProfile.powerStrip;
 strip.position.set(center[0],.009,center[1]);
 strip.rotation.y=rotation;
 const body=new THREE.Mesh(new RoundedBoxGeometry(.26,.026,.055,3,.0038),housing);
 body.position.y=.011;
 body.castShadow=true;
 body.receiveShadow=true;
 strip.add(body);
 const footGeometry=new THREE.BoxGeometry(.016,.008,.027);
 for(const x of [-.10,.10]){
  const foot=new THREE.Mesh(footGeometry,rubber);
  foot.position.set(x,-.005,0);
  foot.castShadow=true;
  strip.add(foot);
 }
 for(let i=0;i<4;i++){
  const receptacle=new THREE.Mesh(new THREE.BoxGeometry(.022,.0005,.022),nylon);
  receptacle.position.set(-.085+i*.043,.024,0);
  strip.add(receptacle);
 }
 const lamp=new THREE.Mesh(new RoundedBoxGeometry(.009,.002,.013,2,.0007),
  new THREE.MeshStandardMaterial({color:0x5c2928,emissive:0xf52b20,emissiveIntensity:.22,roughness:.57}));
 lamp.position.set(.108,.025,0);
 strip.add(lamp);
 const plugHousing=new THREE.Mesh(new RoundedBoxGeometry(.021,.020,.025,3,.002),rubber);
 plugHousing.position.set(-.042,.030,.001);
 plugHousing.castShadow=plugHousing.receiveShadow=true;
 strip.add(plugHousing);
 root.add(strip);
 strip.updateWorldMatrix(true,false);
 const cords=[
  {origin:[-.132,.012,0],points:[[.115,.010,-.305],[.082,.006,-.359],[.025,.006,-.381],[-.043,.006,-.355],[-.085,.008,-.331],[-.153,.008,-.328]],radius:.0033},
  {origin:[-.042,.034,-.009],points:[[.248,.031,-.315],[.339,.008,-.349],[.420,.008,-.412],[.454,.008,-.611],[.454,.026,-.771],[.454,.183,-.813],[.454,.480,-.817],[.454,.725,-.818]],radius:.0029},
 ];
 for(const {origin,points,radius} of cords){
  const start=strip.localToWorld(new THREE.Vector3(...origin));
  const path=new THREE.CatmullRomCurve3([start,...points.map(point=>new THREE.Vector3(...point))]);
  const cord=new THREE.Mesh(new THREE.TubeGeometry(path,44,radius,8,false),nylon);
  cord.name='Power cable routed under the desk';
  cord.castShadow=true;
  cord.receiveShadow=true;
  root.add(cord);
 }
}

function alignMonitorPair(pivot){
 const left=displays.find(display=>display.userData.action==='right');
 const right=displays.find(display=>display.userData.action==='main');
 if(!left||!right)return;
 const edge=(display,direction)=>display.localToWorld(new THREE.Vector3(
  direction*(display.userData.width/2+.010),display.userData.height/2+.007,.038,
 ));
 const leftEdge=edge(left,1);
 const rightEdge=edge(right,-1);
 pivot.position.x+=leftEdge.x+.018-rightEdge.x;
 const center=new THREE.Vector3();
 const leftCenterY=left.getWorldPosition(center).y;
 pivot.position.y+=leftCenterY-right.getWorldPosition(center).y;
 pivot.updateWorldMatrix(true,true);
}

function rebuildMonitorStands(root){
 const frame=new THREE.MeshPhysicalMaterial({color:0x282b31,roughness:.64,metalness:.16,clearcoat:.13,clearcoatRoughness:.48});
 const redMetal=new THREE.MeshPhysicalMaterial({color:0x65323a,metalness:.68,roughness:.43});
 const rubber=new THREE.MeshStandardMaterial({color:0x171719,roughness:.91});
 const satinEdge=new THREE.MeshPhysicalMaterial({color:0x2c2c2e,roughness:.46,clearcoat:.12});
 const replacements=[];
 root.traverse(part=>{
  if(!part.isMesh)return;
  const name=part.name.toLowerCase().replace(/_/g,' ');
  if(!/^(main|right) monitor (stand|round stand)/.test(name))return;
  if(name.startsWith('right monitor stand')){
   part.visible=false;
   return;
  }
  part.geometry.computeBoundingBox();
  const size=part.geometry.boundingBox.getSize(new THREE.Vector3());
  const center=part.geometry.boundingBox.getCenter(new THREE.Vector3());
  const group=new THREE.Group();
  group.name=part.name+' | rebuilt';
  group.position.copy(part.position);
  group.quaternion.copy(part.quaternion);
  group.scale.copy(part.scale);
  const base=name.includes('round stand');
  const stem=name.includes('main')&&name.includes('upright');
  let shape;
  if(base||stem){
   shape=new THREE.Mesh(new THREE.CylinderGeometry(.48,.50,1,48,1),stem?redMetal:frame);
   shape.scale.copy(size);
   if(stem)shape.scale.x*=.84;
  }else{
   shape=new THREE.Mesh(new RoundedBoxGeometry(size.x,size.y,size.z,3,Math.min(size.x,size.y,size.z)*.19),frame);
  }
  shape.position.copy(center);
  shape.castShadow=shape.receiveShadow=true;
  group.add(shape);
  if(base||stem){
   const rim=new THREE.Mesh(new THREE.CylinderGeometry(.493,.5,1,48),base?rubber:satinEdge);
   rim.scale.set(size.x*(stem?.86:1),Math.min(.004,size.y*.2),size.z);
   rim.position.copy(center);
   rim.position.y-=size.y/2-rim.scale.y/2;
   rim.castShadow=rim.receiveShadow=true;
   group.add(rim);
  }
  replacements.push([part,group]);
 });
 for(const [part,group] of replacements){
  part.parent.add(group);
  part.visible=false;
 }
 addRightMonitorFoot(root,frame,rubber);
}

function addRightMonitorFoot(root,polymer,rubber){
 const monitor=displays.find(display=>display.userData.action==='main');
 if(!monitor)return;
 const hinge=root.getObjectByName('Right monitor stand hinge');
 if(!hinge)return;
 const mount=hinge.getWorldPosition(new THREE.Vector3());
 const joint=mount.clone();
 joint.y=.755;
 const base=new THREE.Group();
 base.name='Right monitor tapered V stand';
 base.position.copy(joint);
 root.add(base);
 const normal=new THREE.Vector3(0,0,1).transformDirection(monitor.matrixWorld);
 base.rotation.y=Math.atan2(normal.x,normal.z);
 const hingeHeight=mount.y-joint.y;
 const stem=new THREE.Mesh(new RoundedBoxGeometry(.039,hingeHeight+.012,.042,4,.005),polymer);
 stem.name='Display 1 stand upright';
 stem.position.y=hingeHeight/2;
 stem.castShadow=stem.receiveShadow=true;
 base.add(stem);
 const collar=new THREE.Mesh(new RoundedBoxGeometry(.049,.032,.050,4,.006),polymer);
 collar.name='Display 1 stand hinge collar';
 collar.position.y=hingeHeight-.002;
 collar.castShadow=collar.receiveShadow=true;
 base.add(collar);
 const spine=new THREE.Mesh(new RoundedBoxGeometry(.028,hingeHeight*.73,.0028,4,.0013),
  new THREE.MeshPhysicalMaterial({color:0x30333a,metalness:.31,roughness:.52,clearcoat:.12,emissive:0x63728a,emissiveIntensity:.018}));
 spine.name='Satin front insert on the monitor upright';
 spine.position.set(0,hingeHeight*.50,.0212);
 spine.receiveShadow=true;
 base.add(spine);
 const ambient=new THREE.RectAreaLight(0xbac9ea,0,.36,.18);
 ambient.name='Adjacent monitor light grazing the right stand';
 ambient.position.set(joint.x-.24,1.02,joint.z+.27);
 ambient.lookAt(joint.x,.82,joint.z);
 root.add(ambient);
 intro.lights.push([ambient,.08]);
 const hub=new THREE.Mesh(new RoundedBoxGeometry(.063,.014,.061,4,.004),polymer);
 hub.position.y=.010;
 hub.castShadow=hub.receiveShadow=true;
 base.add(hub);
 for(const [offsetX,offsetZ] of [[-.148,.152],[.148,.152]]){
  const length=Math.hypot(offsetX,offsetZ);
  const outline=new THREE.Shape([
   new THREE.Vector2(-.016,.015),new THREE.Vector2(.016,.015),
   new THREE.Vector2(.008,-length),new THREE.Vector2(-.008,-length),
  ]);
  const geometry=new THREE.ExtrudeGeometry(outline,{
   depth:.007,bevelEnabled:true,bevelThickness:.0016,bevelSize:.0018,bevelSegments:3,
  });
  geometry.rotateX(-Math.PI/2);
  const leg=new THREE.Mesh(geometry,polymer);
  leg.name='Display 1 tapered stand foot';
  leg.position.y=.003;
  leg.rotation.y=Math.atan2(offsetX,offsetZ);
  leg.castShadow=leg.receiveShadow=true;
  base.add(leg);
  const grip=new THREE.Mesh(new RoundedBoxGeometry(.014,.003,.023,2,.001),rubber);
  grip.position.set(offsetX*.93,.0015,offsetZ*.93);
  grip.rotation.y=leg.rotation.y;
  grip.castShadow=grip.receiveShadow=true;
  base.add(grip);
 }
}

function finishRoomFloor(mesh){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=256;
 const ctx=canvas.getContext('2d');
 const pixels=ctx.createImageData(256,256);
 let seed=2137;
 for(let i=0;i<pixels.data.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const fiber=69+(seed>>>27);
  pixels.data[i]=fiber;
  pixels.data[i+1]=fiber-2;
  pixels.data[i+2]=fiber-4;
  pixels.data[i+3]=255;
 }
 ctx.putImageData(pixels,0,0);
 const fibers=['rgba(155,150,141,.33)','rgba(43,41,40,.31)','rgba(103,105,107,.42)'];
 for(let tuft=0;tuft<4700;tuft++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const x=(seed>>>4)&255;
  const y=(seed>>>16)&255;
  const length=1+(seed>>>28)/8;
  ctx.strokeStyle=fibers[tuft%fibers.length];
  ctx.lineWidth=.66;
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.quadraticCurveTo(x+length*.7,y+.3,x+length,y+1);
  ctx.stroke();
 }
 const color=new THREE.CanvasTexture(canvas);
 color.colorSpace=THREE.SRGBColorSpace;
 color.wrapS=color.wrapT=THREE.RepeatWrapping;
 const bump=color.clone();
 bump.colorSpace=THREE.NoColorSpace;
 const position=mesh.geometry.getAttribute('position');
 const texcoords=new Float32Array(position.count*2);
 for(let i=0;i<position.count;i++){
  texcoords[i*2]=position.getX(i)*3.5;
  texcoords[i*2+1]=position.getZ(i)*3.5;

 }
 mesh.geometry.setAttribute('uv',new THREE.BufferAttribute(texcoords,2));
 mesh.material=new THREE.MeshStandardMaterial({map:color,bumpMap:bump,bumpScale:.0008,roughness:.94});

}

const torchSurfaces=[];
let setTorchPower;

function addReferenceTorch(root) {
 const width = .076;
 const depth = .071;
 const base = .755;
 const torchX = -.574;
 const torchZ = .115;
 const palette = {
  brown: '#4b3d32', ocher: '#9e6636', earth: '#695747',
  sandstone: '#b1a57f', cream: '#d2c19a', yellow: '#d4bb65',
 };
 const faces = [
  ['YYO', 'CSS', 'EEB', 'SBE', 'SBE', 'EBE', 'EBB', 'SSS', 'BBB'],
  ['OYY', 'SSC', 'BEE', 'EBS', 'EBS', 'EBE', 'BBE', 'SSS', 'BBB'],
  ['YYO', 'SSC', 'EBB', 'EBS', 'EBS', 'EBE', 'BBE', 'SSS', 'BBB'],
  ['YYO', 'CSC', 'EBB', 'SBE', 'SBE', 'EBE', 'EBB', 'SSS', 'BBB'],
 ];
 const colors = {
  B: palette.brown, O: palette.ocher, E: palette.earth,
  S: palette.sandstone, C: palette.cream, Y: palette.yellow,
 };
 function printedPlastic(rows, roughness) {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = rows.length * 32;
  const context = canvas.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((code, x) => {
   context.fillStyle = colors[code];
   context.fillRect(x * 32, y * 32, 32, 32);
  }));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return new THREE.MeshPhysicalMaterial({
   map: texture, roughness, clearcoat: .12, clearcoatRoughness: .28,
  });
 }
 const top = printedPlastic(['CYY', 'YYO', 'YOO'], .40);
 const bottom = new THREE.MeshStandardMaterial({color: palette.brown, roughness: .52});
 const upperFaces = faces.map(rows => printedPlastic(rows.slice(0, 2), .37));
 const lowerFaces = faces.map(rows => printedPlastic(rows.slice(2), .53));
 function shell(name, height, bottomY, sides, cap, inset = 0) {
  const mesh = new THREE.Mesh(
   new RoundedBoxGeometry(width - inset, height, depth - inset, 3, .00125),
   [sides[0], sides[1], cap, bottom, sides[2], sides[3]],
  );
  mesh.name = name;
  mesh.position.set(torchX, bottomY + height / 2, torchZ);
  mesh.rotation.y = -.08;
  mesh.userData.torch=true;
  mesh.castShadow = mesh.receiveShadow = true;
  root.add(mesh);
  torchSurfaces.push(mesh);
 }
 shell('Torch handle with printed panels', .253, base, lowerFaces, bottom);
 shell('Torch molded housing seam', .0015, base + .253, Array(4).fill(bottom), bottom, .001);
 shell('Torch translucent-colored cap', .072, base + .2545, upperFaces, top);
 const light=new THREE.PointLight(0xffc857,0,.85,2);
 light.name='Minecraft torch light';
 light.position.set(torchX,base+.34,torchZ+.025);
 // The torch is fixed. Keep the shadow map and shader configuration ready
 // even at zero intensity so switching the light on only changes uniforms.
 light.castShadow=true;
 light.shadow.mapSize.set(512,512);
 light.shadow.camera.near=.014;
 light.shadow.camera.far=.64;
 light.shadow.camera.layers.set(torchContactShadowLayer);
 light.shadow.bias=-.00035;
 light.shadow.normalBias=.0011;
 light.shadow.radius=4.0;
 light.shadow.intensity=.48;
 light.shadow.autoUpdate=false;
 light.shadow.needsUpdate=true;
 const torchBounce=new THREE.PointLight(0xffd37a,0,.64,2);
 torchBounce.name='Warm reflection from the desk near the torch';
 torchBounce.position.set(torchX+.075,base+.035,torchZ+.040);
 root.add(light,torchBounce);
 for(const [index,material] of [top,...upperFaces].entries()){
  const src=material.map.image;
  const glowCanvas=document.createElement('canvas');
  glowCanvas.width=src.width;
  glowCanvas.height=src.height;
  const gx=glowCanvas.getContext('2d');
  gx.drawImage(src,0,0);
  // Darken outer plastic seams slightly and warm the backlit core for translucent depth.
  const core=gx.createRadialGradient(
   src.width*.5,index===0?src.height*.5:src.height*.32,src.width*.08,
   src.width*.5,index===0?src.height*.5:src.height*.48,src.width*.78,
  );
  core.addColorStop(0,'rgba(255,246,200,.42)');
  core.addColorStop(.58,'rgba(255,212,110,.06)');
  core.addColorStop(1,'rgba(36,16,4,.46)');
  gx.globalCompositeOperation='source-atop';
  gx.fillStyle=core;
  gx.fillRect(0,0,src.width,src.height);
  const glowMap=new THREE.CanvasTexture(glowCanvas);
  glowMap.colorSpace=THREE.SRGBColorSpace;
  material.emissive.setHex(0xffcb48);
  material.emissiveMap=glowMap;
  material.emissiveIntensity=0;
 }
 setTorchPower=()=>{
  const on=light.intensity===0;
  light.intensity=on?.60:0;
  torchBounce.intensity=on?.09:0;
  for(const material of [top,...upperFaces])material.emissiveIntensity=on?1.52:0;
  document.querySelector('#keyboard-torch').setAttribute('aria-pressed',String(on));
  hint.textContent=on?'Minecraft torch on':'Minecraft torch off';
  draw();
 };
}

function addDeskFigurine(root) {
 const display = new THREE.Group();
 display.name = 'Miniature desk figure and display stand';
 display.position.set(.040, .755, -.051);
 display.rotation.y = .22;
 const ceramic = new THREE.MeshPhysicalMaterial({
  color: 0xdad6ca, roughness: .66, clearcoat: .07,
 });
 const paintedBlue = new THREE.MeshPhysicalMaterial({
  color: 0x3161a0, roughness: .44, clearcoat: .23, clearcoatRoughness: .47,
 });
 const paintedWhite = new THREE.MeshPhysicalMaterial({
  color: 0xcfd6dc, roughness: .45, clearcoat: .17,
 });
 const darkParts = new THREE.MeshStandardMaterial({color: 0x242735, roughness: .58});
 const trim = new THREE.MeshStandardMaterial({color:0x515a64,metalness:.38,roughness:.54});
 const visorFinish = new THREE.MeshPhysicalMaterial({
  color:0x151c28,roughness:.26,clearcoat:.71,clearcoatRoughness:.28,
 });
 function piece(geometry, material, x, y, z) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  display.add(mesh);
  return mesh;
 }
 piece(new RoundedBoxGeometry(.065,.010,.068,3,.003),ceramic,0,.005,.012);
 piece(new THREE.CylinderGeometry(.029,.031,.011,36),ceramic,0,.012,-.007);
 const insert=piece(new THREE.CircleGeometry(.025,36),darkParts,0,.0177,-.007);
 insert.rotation.x=-Math.PI/2;
 const marking=piece(new THREE.RingGeometry(.020,.021,36),ceramic,0,.01785,-.007);
 marking.rotation.x=-Math.PI/2;
 const emblem=new THREE.Shape();
 emblem.moveTo(-.019,.009);
 emblem.lineTo(.017,.015);
 emblem.lineTo(.009,-.010);
 emblem.lineTo(.001,-.001);
 emblem.lineTo(-.004,-.010);
 emblem.closePath();
 const platformPrint=piece(new THREE.ShapeGeometry(emblem),ceramic,0,.0179,-.007);
 platformPrint.rotation.x=-Math.PI/2;
 const label=piece(new RoundedBoxGeometry(.055,.002,.015,2,.0007),darkParts,0,.012,.038);
 label.rotation.x=.24;
 for(const x of [-.015,-.010,-.006,.004,.008,.013,.018]){
  const print=piece(new THREE.BoxGeometry(.0012,.0005,.0038),ceramic,x,.0135,.039);
  print.rotation.x=.24;
 }
 piece(new RoundedBoxGeometry(.024, .010, .014, 3, .003), darkParts, 0, .046, -.003);
 piece(new RoundedBoxGeometry(.028, .025, .015, 3, .004), paintedWhite, 0, .060, -.004);
 piece(new RoundedBoxGeometry(.018,.016,.004,4,.0024),trim,0,.060,.005);
 piece(new RoundedBoxGeometry(.016,.011,.0025,3,.0017),darkParts,0,.057,.007);
 for(const x of [-.004,0,.004]){
  piece(new RoundedBoxGeometry(.0013,.0042,.0008,2,.00032),trim,x,.058,.0082);
 }
 piece(new RoundedBoxGeometry(.015,.023,.007,3,.0029),paintedBlue,0,.059,-.014);
 piece(new THREE.CylinderGeometry(.0047,.0074,.004,16),darkParts,0,.074,-.002);
 const helmet=piece(new THREE.SphereGeometry(.0115,32,24),paintedWhite,0,.083,-.002);
 helmet.scale.set(.96,.92,1.05);
 const visor=piece(new RoundedBoxGeometry(.012,.0065,.004,4,.002),visorFinish,0,.084,.008);
 visor.rotation.x=-.16;
 const headInset=piece(new THREE.SphereGeometry(.0036,18,12),darkParts,0,.089,.0072);
 headInset.scale.z=.4;
 for(const side of [-1,1]){
  const pivot=piece(new THREE.CylinderGeometry(.0043,.0043,.0039,18),trim,side*.0107,.083,-.002);
  pivot.rotation.z=Math.PI/2;
 }
 for (const side of [-1, 1]) {
  const knee=piece(new THREE.SphereGeometry(.0056,13,9),darkParts,side*.011,.036,.001);
  knee.scale.set(.8,1,1.12);
  piece(new RoundedBoxGeometry(.013,.011,.014,3,.0025),paintedBlue,side*.010,.042,-.002).rotation.z=side*.15;
  piece(new RoundedBoxGeometry(.010,.013,.012,3,.0028),paintedBlue,side*.012,.029,.002).rotation.z=side*.13;
  piece(new RoundedBoxGeometry(.006,.009,.0022,3,.001),paintedWhite,side*.012,.029,.0072).rotation.z=side*.13;
  piece(new RoundedBoxGeometry(.014,.007,.018,3,.0025),paintedWhite,side*.013,.022,.002);
  piece(new RoundedBoxGeometry(.012,.012,.015,3,.003),paintedBlue,side*.018,.070,-.003).rotation.z=side*.30;
  piece(new RoundedBoxGeometry(.009,.012,.010,3,.0018),paintedWhite,side*.021,.061,-.001).rotation.z=side*.23;
  const elbow=piece(new THREE.CylinderGeometry(.0037,.0037,.0047,16),trim,side*.025,.055,.001);
  elbow.rotation.z=Math.PI/2;
  piece(new RoundedBoxGeometry(.010,.013,.011,3,.0025),paintedBlue,side*.024,.049,.004).rotation.z=side*.13;
  piece(new RoundedBoxGeometry(.007,.007,.009,3,.0023),paintedWhite,side*.023,.042,.005);
 }
 root.add(display);
}

function addPulloutShelfRails(root) {
 const steel = new THREE.MeshStandardMaterial({
  color: 0x2b2b2a, metalness: .62, roughness: .49,
 });
 const railGeometry = new RoundedBoxGeometry(.012, .017, .282, 2, .0012);
 const hangerGeometry = new RoundedBoxGeometry(.012, .093, .024, 2, .0015);
 const shelfHardware = new THREE.Group();
 shelfHardware.name = 'Steel slides and brackets below desktop';
 for (const x of [-.249, .489]) {
  const rail = new THREE.Mesh(railGeometry, steel);
  rail.position.set(x, .625, .353);
  rail.castShadow = rail.receiveShadow = true;
  shelfHardware.add(rail);
  for (const z of [.248, .438]) {
   const hanger = new THREE.Mesh(hangerGeometry, steel);
   hanger.position.set(x, .674, z);
   hanger.castShadow = hanger.receiveShadow = true;
   shelfHardware.add(hanger);
  }
 }
 root.add(shelfHardware);
}
