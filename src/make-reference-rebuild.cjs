const fs=require('fs');
let js=fs.readFileSync('app-bodycam-preview.js','utf8');
const insert=fs.readFileSync('reference-hardware.js','utf8')+'\n'+fs.readFileSync('reference-peripherals.js','utf8');
const lens=fs.readFileSync('reference-lens.js','utf8');
const pcInspector=fs.readFileSync('reference-pc-inspector.js','utf8');
const projectIconColors={o:'#172538',b:'#6798cf',s:'#ffe1ad',g:'#8ef0b8'};
const portfolioProjects=JSON.parse(fs.readFileSync('portfolio-projects.json','utf8')).map(({icon,...project})=>({
 ...project,
 iconPixels:icon.flatMap((row,y)=>[...row].flatMap((pixel,x)=>pixel==='.'?[]:[[x,y,projectIconColors[pixel]]])),
}));
const monitorUi='const portfolioAboutText='+JSON.stringify(fs.readFileSync('about_me.txt','utf8'))+';\nconst portfolioProjects='+JSON.stringify(portfolioProjects)+';\n'+fs.readFileSync('reference-portfolio-ui.js','utf8')+'\n'+fs.readFileSync('reference-monitor-ui.js','utf8');
const deskProfile=JSON.stringify(JSON.parse(fs.readFileSync('reference-desk-profile.json','utf8')));
js=`import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
${js}`;
if(!js.includes('function addPixelTorch(root)')||!js.includes('addPixelTorch(g.scene);'))throw Error('Missing scene insertion point');
js=js.replace('function addPixelTorch(root)',`const referenceDeskProfile=${deskProfile};\n`+insert+'\n'+lens+'\n'+pcInspector+'\nfunction addPixelTorch(root)');
js=js.replace('addPixelTorch(g.scene);','addReferenceTorch(g.scene);addDeskFigurine(g.scene);addDeskNotebook(g.scene);addReferenceHardware(g.scene);finishCaseChassis(g.scene);addCasePanelDetails(g.scene);addCaseDecals(g.scene);addSculptedCaseFans(g.scene);addDeskPadCable(g.scene);addDisplayCabling(g.scene);addPowerStripAndCords(g.scene);');
js=js.replace('!obj.material||obj.material.name.toLowerCase()', '!obj.material?.name||obj.material.name.toLowerCase()');
js=js.replace("if(n.startsWith('pixel ornament block'))o.visible=false;",
 "if(n.startsWith('pixel ornament block')||n.startsWith('braided coolant hose'))o.visible=false;");
js=js.replace("if(n==='main monitor bezel'||n==='right monitor bezel')o.visible=false",
 "if(n.endsWith('monitor bezel')||n.includes('monitor rear enclosure')||n.includes('monitor rear vent'))o.visible=false");
js=js.replace('o.geometry=curvedScreen(w,h);','o.geometry=curvedScreen(w,h);addCurvedMonitorHousing(o,w,h);addDisplayLight(o,w,h);');
js=js.replace("if(n.startsWith('right monitor '))o.position.x+=.065;","if(n.startsWith('right monitor '))alignRightMonitor(o,n);");
js=js.replace('pivot.position.x+=.01;','alignMonitorPair(pivot);');
js=js.replace('}addPadPrint(g.scene);','}rebuildMonitorStands(g.scene);alignDesktopHardware(g.scene);rebuildReferenceWalls(g.scene);addPulloutShelfRails(g.scene);');
js=js.replace(/^function addPadPrint\(root\)\{[\s\S]*?^\}\r?\n/m,'');
const shelfMaterial="if(n.includes('l-shaped corner desktop')||n==='keyboard pullout shelf')assignDesk(o);";
if(!js.includes(shelfMaterial))throw Error('Missing pull-out shelf');
js=js.replace(shelfMaterial,`if(n.includes('l-shaped corner desktop'))rebuildReferenceDesktop(o);
 ${shelfMaterial}
 if(n==='keyboard pullout shelf'){
  o.position.y-=.070;
  o.position.z+=.13;
  o.scale.multiply(new THREE.Vector3(.76/.70,.025/.022,.35/.28));
 }`);
// Match the dark, reddish lacquered wood in the supplied desk photographs.
const woodTint="rgba(52,34,32,.73)";
if(!js.includes(woodTint))throw Error('Missing wood tint anchor');
js=js.replace(woodTint,'rgba(56,25,20,.08)');
const woodColor='/desk/wood-pbr-color-1k.jpg?v=1';
if(!js.includes(woodColor))throw Error('Missing wood colour map anchor');
js=js.replace(woodColor,`/desk/desk-reference-albedo-v1.png?v=1','${woodColor}`);
const grainLoader='.then(([color,normal,rough])=>{const canvas=';
if(!js.includes(grainLoader))throw Error('Missing wood texture loader');
js=js.replace(grainLoader,'.then(([color,grain,normal,rough])=>{const canvas=');
js=js.replace('const subdued=new THREE.CanvasTexture(canvas);subdued.colorSpace=', 'addPhotographedWoodGrain(ctx,grain.image);grain.dispose();const subdued=new THREE.CanvasTexture(canvas);subdued.colorSpace=');
js=js.replace('o.material.normalScale.set(.10,.10)','o.material.normalScale.set(.23,.23)');
js=js.replace('o.material.color.set(0xd3c7c1)','o.material.color.set(0xe7ded2)');
// Keep the real left-hand desk joint; the right marker does not match the reference.
const hideJoints="if(obj.name.toLowerCase().replace(/_/g,' ').startsWith('desk join '))obj.visible=false";
if(!js.includes(hideJoints))throw Error('Missing desk joint anchor');
js=js.replace(hideJoints,"if(obj.name.toLowerCase().replace(/_/g,' ')==='desk join right')obj.visible=false;else if(obj.name.toLowerCase().replace(/_/g,' ')==='desk join left'){obj.material=obj.material.clone();obj.material.color.set(0x50312b);obj.material.roughness=.65}");
const woodEnd='if(old&&old!==color)old.dispose()});draw()}).catch(()=>{})';
if(!js.includes(woodEnd))throw Error('Missing desk material completion');
js=js.replace(woodEnd,"if(old&&old!==color)old.dispose()});let desk;g.scene.traverse(o=>{if(o.isMesh&&o.name.toLowerCase().replace(/_/g,' ').includes('l-shaped corner desktop'))desk=o});if(!desk)throw Error('Desk object missing');const wood=desk.material;finishReferenceDesktopEdge(desk,wood);addReferenceCabinet(g.scene,wood);addDeskOcclusion(desk,wood);addDeskReflection(desk);window.__deskSurfaceStatus='ready';draw()}).catch(()=>{})");
// The display material includes its own coating, avoiding a second specular highlight.
const separateGlass=/const glass=new THREE\.Mesh\(curvedScreen\(w,h\),new THREE\.MeshPhysicalMaterial\(\{color:0xb7c8d9.*?o\.add\(glass\);/;
if(!separateGlass.test(js))throw Error('Missing monitor glass anchor');
js=js.replace(separateGlass,'');
const screenGlare=/const reflection=new THREE\.Mesh\(curvedScreen\(w,h\),new THREE\.MeshBasicMaterial\(\{map:reflectionTexture,.*?o\.add\(reflection\);/;
if(!screenGlare.test(js))throw Error('Missing monitor glare anchor');
js=js.replace(screenGlare,'').replace(',reflectionTexture=screenReflections()','');
// The real desk has a varnished top: keep the textured roughness below a soft clear coat.
const deskFinish='const old=o.material.map;o.material.map=color;';
if(!js.includes(deskFinish))throw Error('Missing desk material anchor');
js=js.replace(deskFinish,`const previous=o.material;const old=previous.map;orientDeskWoodGrain(o.geometry);
o.material=new THREE.MeshPhysicalMaterial({
 color:previous.color.clone(),roughness:previous.roughness,metalness:0,
 clearcoat:.18,clearcoatRoughness:1,clearcoatRoughnessMap:finishDeskVarnish(o.geometry),
 clearcoatNormalMap:normal,clearcoatNormalScale:new THREE.Vector2(.03,.03),envMapIntensity:.22
});
previous.dispose();o.material.map=color;`);
const pcGlass='color:0xa5b5c9,transparent:true,opacity:.17,roughness:.12,metalness:0,clearcoat:.5,clearcoatRoughness:.2';
if(!js.includes(pcGlass))throw Error('Missing case glass anchor');
js=js.replace("o.material?.name?.toLowerCase().includes('tempered glass')","n==='tempered glass side window'||o.material?.name?.toLowerCase().includes('tempered glass')");
js=js.replace(`o.material=new THREE.MeshPhysicalMaterial({${pcGlass},side:THREE.DoubleSide,depthWrite:false});o.castShadow=false;o.renderOrder=2`,
 'pcGlass=o;addCaseGlassVariation(o);o.castShadow=false');
js=js.replace('new THREE.PointLight(0x9456c3,.3,1.5)','new THREE.PointLight(0x7e80cf,.032,.65,2)');
js=js.replace('new THREE.PointLight(0x8f70d0,.085,.7,2)','new THREE.PointLight(0x8f70d0,.035,.7,2)');
js=js.replace('color:0xb285ff,emissive:0x7c3ff0,emissiveIntensity:1.8','color:0x203b64,emissive:0x1644ff,emissiveIntensity:1.69');
const screenMaterial="o.material=new THREE.MeshBasicMaterial({map:screenTexture(main?'right':'main'),side:THREE.DoubleSide});";
if(!js.includes(screenMaterial))throw Error('Missing monitor display anchor');
js=js.replace(screenMaterial,"o.material=makeReferenceDisplay(screenTexture(main?'right':'main'));");
js=js.replace('const old=obj.material.map;obj.userData.startOpen=menu;obj.material.map=screenTexture','const old=obj.material.emissiveMap;obj.userData.startOpen=menu;obj.material.emissiveMap=screenTexture');
js=js.replace('obj.material.emissiveMap=screenTexture(obj.userData.action,zoomed,menu);','obj.material.emissiveMap=screenTexture(obj.userData.action,zoomed,menu);updateDisplaySpill(obj);');
const backgroundStart="const bg=x.createLinearGradient(0,0,1024,576);";
const taskbarStart="x.fillStyle='#151920e8';";
if(!js.includes(backgroundStart)||!js.includes(taskbarStart))throw Error('Missing display artwork anchors');
js=js.replace(backgroundStart,`if(!paintReferenceWallpaper(x,kind)){${backgroundStart}`);
js=js.replace(taskbarStart,`}${taskbarStart}`);
// Keep the case RGB and the peripherals as the only lights before display meshes load.
js=js.replace(/scene\.add\(new THREE\.HemisphereLight[^;]+;const key=[^\n]+?(?=const rim=)/,'');
js=js.replace(/const leftGlow=[^\n]+?(?=const pcLight=)/,'');
js=js.replace(/^ const monitorWash=[^\n]+\n/m,'');
js=js.replace('const basePos=new THREE.Vector3(.32,1.28,1.72),baseTarget=new THREE.Vector3(.32,.91,0)','const overviewRoll=0;const basePos=new THREE.Vector3(.22,1.093,1.23),baseTarget=new THREE.Vector3(.22,1.048,-.066)');
js=js.replaceAll('camera.lookAt(baseTarget)','camera.lookAt(baseTarget);camera.rotateZ(overviewRoll)');
js=js.replace('camera.position.set(basePos.x+drift.x,basePos.y+drift.y,basePos.z);camera.lookAt(baseTarget);camera.rotateZ(overviewRoll);','positionSeatedCamera();');
const framing='camera.aspect=w/h;camera.fov=w<650?55:40;basePos.z=Math.max(1.78,(w<650?2.60:2.80)/Math.max(.65,w/h));';
if(!js.includes(framing))throw Error('Missing camera framing anchor');
js=js.replace(framing,'frameReferenceDesk(w,h);');
js=js.replace('Math.max(.82,needed*1.18)','desktopFocusDistance(obj,needed)').replace('Math.max(.82,needed*1.18)','desktopFocusDistance(focus,needed)');
js=js.replace('const t=Math.min(1,Math.max(0,(time-intro.start)/2400));',`const frameDelta=intro.lastFrame===undefined?0:Math.max(0,time-intro.lastFrame);
 intro.lastFrame=time;
 // Shader compilation can delay the first reveal frame. Limit any one step of the fade.
 intro.elapsed=(intro.elapsed??0)+Math.min(frameDelta,190);
 const t=Math.min(1,intro.elapsed/2400);`);
js=js.replace('intro.top.intensity=2.8*smooth;',`intro.phase=t;
 updateEntranceExposure(t);
 for(const display of displays){
  const delay=display.userData.action==='right'?0:.09;
  setDisplayPower(display,THREE.MathUtils.smoothstep(t,.10+delay,.60+delay));
 }`);
js=js.replace("shade.classList.add('revealed')","shade?.classList.add('revealed')");
js=js.replace("if(t<1)draw();else{intro.done=true;document.querySelector('#entrance-shade')?.remove()}",
 "if(t<1)draw();else{intro.done=true;renderer.domElement.style.removeProperty('--entry-blur');document.body.style.removeProperty('--portfolio-reveal');sizeReferenceLens(root.clientWidth,root.clientHeight);document.querySelector('#entrance-shade')?.remove();if(location.hash==='#resume'){const d=displays.find(s=>s.userData.action==='right');if(d){activate(d);useDesktopPortfolio(d,'portfolio-resume')}}}");
js=js.replace('intro.top.intensity=2.8;shade.remove();return','for(const display of displays)setDisplayPower(display,1);status.hidden=true;shade.remove();if(location.hash==="#resume"){const d=displays.find(s=>s.userData.action==="right");if(d){activate(d);useDesktopPortfolio(d,"portfolio-resume")}}return');
const studioProbe="new RGBELoader().load('/desk/art-studio-1k.hdr?v=1',hdr=>{hdr.mapping=THREE.EquirectangularReflectionMapping;scene.environment=hdr;scene.environmentIntensity=.075;draw()},undefined,()=>{});";
if(!js.includes(studioProbe))throw Error('Missing room environment anchor');
js=js.replace(studioProbe,'');
js=js.replace('renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05','renderer.toneMapping=THREE.AgXToneMapping;renderer.toneMappingExposure=settledExposure')
 .replace('renderer.shadowMap.type=THREE.PCFSoftShadowMap;','renderer.shadowMap.type=THREE.PCFShadowMap;')
 .replace('RectAreaLightUniformsLib.init();','RectAreaLightUniformsLib.init();installDarkRoomEnvironment();');
const donorPeripherals=/try\{\s*const ktx=new KTX2Loader\([\s\S]*?\}catch\(e\)\{console\.warn\('Detailed peripherals unavailable',e\)\}/;
if(!donorPeripherals.test(js))throw Error('Missing donor peripherals');
js=js.replace(donorPeripherals,`
 rebuildDeskKeyboard(scene);
 rebuildDeskMouse(scene);
 g.scene.traverse(o=>{
  const name=o.name.toLowerCase().replace(/_/g,' ');
  if(name.startsWith('key ')||['compact mechanical keyboard','keyboard switch backlight','keyboard top plate','detailed mouse cc0 mint','keyboard usb cable','mouse usb cable'].includes(name))o.visible=false;
 });
 window.__deskPeripheralStatus={keyboard:'ready',mouse:'ready'};
`);
js=js.replace(/^import \{ (KTX2Loader|MeshoptDecoder) \}[^\r\n]*\r?\n/gm,'');
const entranceFinish='status.hidden=true;hint.hidden=false;beginEntrance();draw()';
if(!js.includes(entranceFinish))throw Error('Missing desk entrance anchor');
js=js.replace(entranceFinish,'resize();startMonitorClock();startMonitorMotion();draw()');
js=js.replace('[[.127,.213,.42,.20],[.496,.26,.43,.32],[.22,-.12,.30,.24],[.86,.10,.33,.22]]','[[.038,.234,.42,.20],[.417,.218,.41,.35],[.22,-.12,.30,.24],[.86,.10,.33,.22],[.040,-.040,.087,.097]]');
js=js.replace("new GLTFLoader().load('/desk/reference-matched-details.glb?v=4',asset=>{",
 "new GLTFLoader().load('/desk/reference-matched-details.glb?v=4',asset=>{finishReferenceMousepad(asset.scene);rebuildMonitorWebcam(asset.scene);");
js=js.replace("'mouse pad perimeter lighting','mouse pad edge stitching'","'mouse pad perimeter lighting','mouse pad edge stitching','mouse pad led indicator'");
js=js.replaceAll('0xb0ce40','0xdee979')
 .replaceAll('0xb4d339','0xe7ee9a')
 .replaceAll('0x8faf20','0x788e32')
 .replace('color:0x718c78,roughness:.95','color:0x59614c,roughness:.61');
js=js.replace('renderer.render(scene,camera)}','updateReferencePump(time);updateMonitorMotion(time);paintVmWindow(time);meterMonitorExposure();if(sceneComposer)sceneComposer.render();else renderer.render(scene,camera)}');
js=js.replace('renderer.setSize(w,h,false);','renderer.setSize(w,h,false);sizeReferenceLens(w,h);');
js=js.replace(/^ const overhead=[^\n]+/m,' if(renderer.extensions.has("EXT_color_buffer_float"))setUpReferenceLens();');
js=js.replace('if(o.isLight&&o!==overhead)','if(o.isLight)');
js=js.replace('raycaster.setFromCamera(pointer,camera);','if(sceneComposer)pointer.multiplyScalar((1+lensDistortion*pointer.lengthSq())/lensCrop);camera.updateMatrixWorld();raycaster.setFromCamera(pointer,camera);');
js=js.replace('raycaster.intersectObjects(displays,false)','raycaster.intersectObjects(pcGlass?[...displays,...torchSurfaces,pcGlass]:[...displays,...torchSurfaces],false)');
const oldMonitorUi=/^function screenTexture\([\s\S]*?(?=^function deskTexture\()/m;
if(!oldMonitorUi.test(js))throw Error('Missing monitor UI renderer');
js=js.replace(oldMonitorUi,()=>monitorUi+'\n');
js=js.replace(/^const bounds=\{back:[^\n]+\r?\n/m,'');
js=js.replace(/^ function point\(h\)[^\n]+\r?\n/m,'');
js=js.replace(/^ function clickable\(h\)[^\n]+/m,` function clickable(action){return action&&action!=='dismiss'&&action!=='portfolio-window'}`);
const monitorClick=/renderer\.domElement\.addEventListener\('click',e=>\{const h=hit\(e\)[^\n]+/;
if(!monitorClick.test(js))throw Error('Missing monitor click handler');
js=js.replace(monitorClick,`renderer.domElement.addEventListener('click',e=>{
  updateDeskHover();
  if(booting||suppressPortfolioClick)return;
  const h=hit(e),action=monitorAction(h,focus);
  if(action==='torch'){setTorchPower();return}
  if(tween)return;
  if(action==='inspect-pc'){inspectPc();return}
  if(action==='focus')activate(h.object);
  if(action==='back'||(!h&&focus&&!focus.userData.startOpen))overview();
  if(action==='menu')setScreen(focus,true,!focus.userData.startOpen);
  if(action==='primary')openMonitorPrimary(focus);
  if(action?.startsWith('portfolio-'))useDesktopPortfolio(focus,action);
  if(action==='dismiss'||(!h&&focus?.userData.startOpen))setScreen(focus,true,false);
 });`);
js=js.replace("obj.userData.action==='main'?'Open the Homelab VM icon, or use Start':'Use Back to desk to return'","obj.userData.action==='main'?'Open Homelab or use Start':'Switch to Homelab or go back to the desk'");
js=js.replace("if(obj)activate(obj);else location.assign('/signin.html')","if(!obj)location.assign('/signin.html');else if(focus===obj&&!tween)openMonitorPrimary(obj);else activate(obj)");
js=js.replace("if(e.key==='Escape'&&focus)overview()","if(e.key==='Escape'&&focus&&!document.querySelector('.portfolio-window[open]')){if(focus.userData.startOpen)setScreen(focus,true,false);else if(focus.userData.portfolio)useDesktopPortfolio(focus,'portfolio-close');else overview()}");
js=js.replace("if(e.key==='Escape'&&focus","if(e.key==='Escape'&&pcFocused){overview();return}if(e.key==='Escape'&&focus");
js=js.replace("document.querySelector('#keyboard-back').addEventListener('click',overview);","document.querySelector('#keyboard-back').addEventListener('click',overview);document.querySelector('#keyboard-torch').addEventListener('click',()=>{if(!booting)setTorchPower?.()});");
const originalCameraMove=/function moveCamera\([^\n]+\n/;
const originalCameraTick=/if\(tween\)\{const f=Math.min\(1,\(time-tween.start\)[^\n]+?else draw\(\)\}/;
if(!originalCameraMove.test(js)||!originalCameraTick.test(js))throw Error('Missing camera movement anchors');
js=js.replace(originalCameraMove,'const moveCamera=moveReferenceCamera;\n');
js=js.replace(originalCameraTick,'if(tween)advanceReferenceCamera(time);');
js=js.replace('function activate(obj){if(tween)return;','function activate(obj){if(booting)return;');
js=js.replace('new THREE.PointLight(0xdee979,.025,.55,2)','new THREE.PointLight(0xe9f399,.006,.42,2)');
js=js.replace('padGlow.position.set(.50,.80,.28);','padGlow.intensity=.008;padGlow.position.copy(referencePadPoint(new THREE.Vector3(.496,.815,.33)));');
const objectName="const n=o.name.toLowerCase().replace(/_/g,' ');if(n==='motherboard'";
if(!js.includes(objectName))throw Error('Missing fan material anchor');
js=js.replace(objectName,`const n=o.name.toLowerCase().replace(/_/g,' ');
 if(n==='room floor')finishRoomFloor(o);
 if(n.startsWith('round accessory')||n.startsWith('round grille slot'))o.visible=false;
 if(n.startsWith('window thumbscrew'))o.visible=false;
 if(n.startsWith('gpu power cable')||n.startsWith('monitor power and video bundle')||
  ['liquid cooling pump','cpu cooler led halo','cooler face label'].includes(n))o.visible=false;
 if(n.includes('intake')||n.includes('exhaust')){
  if(n.endsWith('blades'))o.visible=false;
  else finishCaseFan(o,n);
 }
 if(n.startsWith('memory module')||n.startsWith('memory light bar'))o.visible=false;
 if(n.startsWith('board capacitor')||n.startsWith('motherboard heatsink fin'))o.visible=false;
 if(n==='motherboard'`);
js=js.replace('new THREE.Vector3(-.385,.915,-.087)','new THREE.Vector3(-.385,.915,-.053)');
js=js.replace('part.scale.set(1,.72,1)','part.scale.set(1.12,.72,1)').replace('new THREE.Vector3(-.385,.915,-.053)','new THREE.Vector3(-.369,.915+gpuSlotLift,-.053)');
js=js.replace("part.name='Detailed 3D graphics card';","part.name='Detailed 3D graphics card';part.traverse(o=>{if(o.name.toLowerCase().replaceAll('_',' ').startsWith('heatsink fin stack'))o.visible=false});");
const oldGpuFilter="n.startsWith('graphics card ')||n.startsWith('gpu heatsink fin')";
if(!js.includes(oldGpuFilter))throw Error('Missing fallback graphics card filter');
js=js.replace(oldGpuFilter,"['graphics card cooler','graphics card pcb','graphics card trim'].includes(n)||n.startsWith('gpu heatsink fin')");
js=js.replace("part.name='Detailed 3D motherboard';","part.name='Detailed 3D motherboard';finishReferenceMotherboard(part);");
js=js.replace('part.scale.set(.90,.8,1.12)','part.scale.set(.90,.8,1.24)')
 .replace('new THREE.Vector3(-.418,1.035,-.155).sub(center)','new THREE.Vector3(-.418,1.0204,-.155).sub(center)');
const oldPumpLoader=/^new GLTFLoader.*pump-web[^\r\n]*\r?\n/m;
if(!oldPumpLoader.test(js))throw Error('Missing old pump loader');
js=js.replace(oldPumpLoader,'');
const bootHandler=/^function bootHomelab\(obj\)\{[^\r\n]*\}/m;
if(!bootHandler.test(js))throw Error('Missing Homelab VM launch handler');
js=js.replace(bootHandler,fs.readFileSync('reference-vm-window.js','utf8').trim());
const woodLoad="const loader=new THREE.TextureLoader();Promise.all(['/desk/desk-reference-albedo-v1.png";
if(!js.includes(woodLoad))throw Error('Missing desktop material batch');
js=js.replace(woodLoad,"const woodBatch='desktop material installation';deskAssets.itemStart(woodBatch);const loader=new THREE.TextureLoader();Promise.all(['/desk/desk-reference-albedo-v1.png");
js=js.replace("draw()}).catch(()=>{})}resize();","draw()}).catch(error=>{window.__deskSurfaceStatus='failed';console.warn('Desk material unavailable',error)}).finally(()=>deskAssets.itemEnd(woodBatch))}resize();");
if(!js.includes('finally(()=>deskAssets.itemEnd(woodBatch))'))throw Error('Missing desktop material batch completion');
js=js.replaceAll('new GLTFLoader()', 'new GLTFLoader(deskAssets)').replaceAll('new THREE.TextureLoader()', 'new THREE.TextureLoader(deskAssets)');
js=js.replace("new GLTFLoader(deskAssets).load('/desk/desk-woodwork", "loadRoofCatWallpaper();new GLTFLoader(deskAssets).load('/desk/desk-woodwork");
js=js.replace('function render(time){raf=0;if(document.hidden||!renderer)return;advanceEntrance(time);',`function render(time){
 raf=0;
 if(document.hidden||!renderer||!deskAssetsReady)return;
 if(deskFrameReady&&!intro.started)beginEntrance();
 if((tween||booting)&&deskHoverTarget)updateDeskHover();
 advanceEntrance(time);`);
js=js.replace('else renderer.render(scene,camera)}',`else renderer.render(scene,camera);
 positionPcLabels();
 if(!deskFrameReady){
  deskFrameReady=true;
  draw();
 }
}`);
js=js.replace("  requestAnimationFrame(()=>shade?.classList.add('revealed'));","  shade?.classList.add('revealed');");
js=js.replace("  intro.started=true;intro.start=performance.now();","  intro.started=true;intro.start=performance.now();hint.hidden=false;");
js=js.replace("  intro.phase=t;",`  intro.phase=t;
  document.body.style.setProperty('--portfolio-reveal',THREE.MathUtils.smoothstep(t,.62,.98).toFixed(3));
  document.getElementById('entrance-shade')?.style.setProperty('opacity',1-THREE.MathUtils.smoothstep(t,.04,.9));
  const clarity=THREE.MathUtils.smoothstep(t,.12,.88);
  renderer.domElement.style.setProperty('--entry-blur',((1-clarity)*10).toFixed(2)+'px');
  if(!status.hidden){
   const handoff=THREE.MathUtils.smoothstep(t,.06,.31);
   status.style.filter='blur('+(handoff*6).toFixed(2)+'px)';
   status.style.opacity=1-handoff;
   if(handoff===1)status.hidden=true;
  }`);
js=js.replace("renderer.domElement.addEventListener('click',e=>{\n  if(booting)return;", "renderer.domElement.addEventListener('click',e=>{\n  if(booting||!intro.done)return;");

js=js.replace('focus=obj;setScreen(obj,true);',"focus=obj;hoveredShortcut=undefined;portfolioHover=undefined;document.body.classList.add('desk-monitor-focused');setScreen(obj,true);");
js=js.replace('function overview(){','function overview(){closePcInspector();');
js=js.replace('if(focus===obj)return;','if(focus===obj)return;closePcInspector();');
js=js.replace("focus=null;hint.textContent='Select a monitor';","focus=null;hoveredShortcut=undefined;portfolioHover=undefined;document.body.classList.remove('desk-monitor-focused');hint.textContent='Select a monitor or inspect the PC';");
js=js.replaceAll('!tween&&!focus&&!reduce.matches','!tween&&!focus&&!pcFocused&&!reduce.matches');
js=js.replace('!focus&&!tween&&','!focus&&!pcFocused&&!tween&&');
js=js.replace('if(!focus&&!tween){camera.position.copy(basePos);','if(pcFocused){if(tween)moveCamera(pcCameraPosition(),pcCenter,500);else{camera.position.copy(pcCameraPosition());camera.lookAt(pcCenter)}}else if(!focus&&!tween){camera.position.copy(basePos);');
js=js.replace('/desk/desk-reference-albedo-v1.png?v=1','/desk/desk-reference-albedo-v2.webp');
js=js.replace('color:0x10141a,roughness:.65,metalness:.12,bumpMap:plasticBump','color:0x10141a,roughness:.65,metalness:.12,emissive:0x556680,emissiveIntensity:main?0:.038,bumpMap:plasticBump');
js=js.replace("makeReferenceDisplay(screenTexture(main?'right':'main'))","makeReferenceDisplay(screenTexture(main?'right':'main'),main?'right':'main')");
js=js.replace('const h=hit(e),over=clickable(h);',"const h=hit(e);if(movePortfolioDrag(e,h))return;const action=monitorAction(h,focus),over=clickable(action);updateDeskHover(e,h,action);updateDesktopShortcutHover(e.pointerType==='touch'?null:h);updatePortfolioHover(e.pointerType==='touch'?null:h);");
js=js.replace("addEventListener('pointerleave',()=>{","addEventListener('pointerleave',()=>{updateDeskHover();updateDesktopShortcutHover(null);updatePortfolioHover(null);");
js=js.replace(" renderer.domElement.addEventListener('pointermove'",` renderer.domElement.style.touchAction='none';
 renderer.domElement.addEventListener('pointerdown',event=>startPortfolioDrag(event,hit(event)));
 renderer.domElement.addEventListener('pointerup',endPortfolioDrag);
 renderer.domElement.addEventListener('pointercancel',endPortfolioDrag);
 renderer.domElement.addEventListener('lostpointercapture',endPortfolioDrag);
 renderer.domElement.addEventListener('wheel',event=>wheelProjectDetails(event,hit(event)),{passive:false});
 renderer.domElement.addEventListener('dblclick',event=>{
  if(!focus||tween||booting||suppressPortfolioClick)return;
  const action=monitorAction(hit(event),focus);
  if(action?.startsWith('portfolio-select-'))launchPortfolioProject(Number(action.at(-1)));
 });
 addEventListener('keydown',keyProjectDetails);
 renderer.domElement.addEventListener('pointermove'`);
js=js.replace('resize();\n const clothBump','addMonitorTopLight();resize();\n const clothBump');
if(!js.includes('addMonitorTopLight();resize();'))throw Error('Missing monitor light initialization');
fs.writeFileSync('app-reference-rebuild.js',js);
const aboutText=fs.readFileSync('about_me.txt','utf8').trim()
 .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const escapeText=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const projectPhoto=([file,caption,height])=>`<figure><img src="/desk/${escapeText(file)}" width="720" height="${height}" alt="" loading="lazy"><figcaption>${escapeText(caption)}</figcaption></figure>`;
const deskPreloads=[
 ['fetch','/desk/desk-woodwork.glb?v=1'],
 ['fetch','/desk/reference-matched-details.glb?v=4'],
 ['fetch','/desk/gpu-optimized-512.glb?v=1'],
 ['fetch','/desk/motherboard-optimized-512.glb?v=1'],
 ['image','/desk/desk-reference-albedo-v2.webp'],
 ['image','/desk/wood-pbr-color-1k.jpg?v=1'],
 ['image','/desk/wood-pbr-normal-1k.jpg?v=1'],
 ['image','/desk/wood-pbr-rough-1k.jpg?v=1'],
 ['image','/desk/reference-deepcool-cap.png'],
].map(([type,url])=>'<link rel="preload" crossorigin="anonymous" as="'+type+'" href="'+url+'">').join('');
const seoTags=`<link rel="icon" type="image/png" href="/desk/favicon.png?v=2"><meta name="description" content="Kirk (Karikalan) Balanayagam — Knowledge Integration @ UWaterloo. Interactive 3D desk portfolio, self-hosted Ubuntu/Docker homelab, PC refurbishment (Create Your Ripples Inc.), and Blender 3D systems."><link rel="canonical" href="https://kirkbala.ca/"><meta property="og:type" content="website"><meta property="og:url" content="https://kirkbala.ca/"><meta property="og:title" content="Kirk Balanayagam"><meta property="og:description" content="Interactive 3D desk portfolio showcasing a self-hosted Ubuntu/Docker homelab, hardware refurbishment at Create Your Ripples Inc., and Blender 3D modeling."><meta property="og:image" content="https://kirkbala.ca/desk/og-desk.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Kirk Balanayagam"><meta name="twitter:description" content="Interactive 3D desk portfolio, self-hosted Ubuntu/Docker homelab, and hands-on IT systems projects."><meta name="twitter:image" content="https://kirkbala.ca/desk/og-desk.jpg">`;
let html=fs.readFileSync('bodycam-preview.html','utf8')
 .replace('app-bodycam-preview-bundle.js?v=1','app-reference-rebuild-bundle-v286.js')
 .replace('<div class="keyboard-controls">',`<section id="pc-inspector" aria-label="PC hardware" hidden>
  <button id="pc-back" class="pc-inspect-control" type="button"><span aria-hidden="true">←</span> Back to desk</button>
  <ul></ul>
 </section>
 <div class="keyboard-controls"><button id="inspect-pc" type="button">Inspect PC</button>`)
 .replace('<title>',seoTags+deskPreloads+'<title>')
 .replace('<title>Kirk Bala | Home</title>','<title>Kirk Balanayagam</title>')
 .replace("<h1 class=\"sr-only\">Kirk Bala's desk</h1>",`<header class="portfolio-heading">
  <h1>Kirk Balanayagam</h1>
  <p>Knowledge Integration @ UWaterloo</p>
  <nav class="portfolio-launchers" aria-label="Portfolio">
   <button type="button" data-portfolio-app="portfolio-projects"><span aria-hidden="true">↗</span> Projects</button>
   <button type="button" data-portfolio-app="portfolio-about"><span aria-hidden="true">↗</span> About me</button>
   <button type="button" data-portfolio-app="portfolio-resume"><span aria-hidden="true">↗</span> Resume</button>
   <a href="https://github.com/KirkBala" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">↗</span> GitHub</a>
   <a href="https://www.linkedin.com/in/karikalanb/" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">↗</span> LinkedIn</a>
  </nav>
 </header>
 <dialog class="portfolio-window" id="portfolio-projects" aria-labelledby="portfolio-projects-title">
  <div class="portfolio-window-bar">
   <h2 id="portfolio-projects-title">Projects <span class="portfolio-window-type">File Explorer</span></h2>
   <form method="dialog"><button type="submit" aria-label="Close Projects" autofocus>&times;</button></form>
  </div>
  <div class="portfolio-path" aria-hidden="true">Portfolio <span>›</span> Projects</div>
  <div class="portfolio-window-content portfolio-files">
   ${portfolioProjects.map(({filename,type,iconPixels,url,lead,process,sections,compactSections,detail},index)=>`<details${index===0?' open':''}>
    <summary><span class="portfolio-file-icon" aria-hidden="true"><i style="box-shadow:${iconPixels.map(([x,y,color])=>`${x*2}px ${y*2}px ${color}`).join(',')}"></i></span>${escapeText(filename)} <span class="portfolio-window-type">${escapeText(type)}</span></summary>
    <h3>How I built it</h3>
    <ul>${process.map(step=>`<li>${escapeText(step)}</li>`).join('')}</ul>
    ${url?`<p><a class="portfolio-download" href="${escapeText(url)}"${url.startsWith('https://kirkbala.ca/')||url.startsWith('https://auth.kirkbala.ca/')?'':' target="_blank" rel="noopener noreferrer"'}>Open</a></p>`:''}
    ${compactSections
      ? `<ul>${sections.map(([heading,body])=>`<li><strong>${escapeText(heading)}</strong><br>${escapeText(body)}</li>`).join('')}</ul>`
      : sections.map(([heading,body])=>`<h3>${escapeText(heading)}</h3><p>${escapeText(body)}</p>`).join('')}
    ${projectPhoto(lead)}
    ${detail?projectPhoto(detail):''}
   </details>`).join('')}
  </div>
 </dialog>
 <dialog class="portfolio-window" id="portfolio-about" aria-labelledby="portfolio-about-title">
  <div class="portfolio-window-bar">
   <h2 id="portfolio-about-title">about_me.txt</h2>
   <form method="dialog"><button type="submit" aria-label="Close about_me.txt" autofocus>&times;</button></form>
  </div>
  <div class="portfolio-window-content">
   <pre class="portfolio-text">${aboutText}</pre>
   <a class="portfolio-download" href="/desk/about_me.txt?v=281" download>Download .txt</a>
  </div>
 </dialog>
 <dialog class="portfolio-window" id="portfolio-resume" aria-labelledby="portfolio-resume-title">
  <div class="portfolio-window-bar">
   <h2 id="portfolio-resume-title">resume.md</h2>
   <form method="dialog"><button type="submit" aria-label="Close resume.md" autofocus>&times;</button></form>
  </div>
  <div class="portfolio-window-content">
   <img src="/desk/resume-page.jpg?v=285" alt="Kirk Balanayagam minimalist resume" style="display:block;width:100%;height:auto;border-radius:6px">
  </div>
 </dialog>`)
 .replace('</style>',`
  .scene canvas{filter:contrast(1.035) saturate(.93) blur(var(--entry-blur,0px))}
  #scene-status{z-index:5;color:#cfdbed;font:500 13px system-ui,sans-serif;letter-spacing:.045em;text-shadow:0 2px 10px #000;pointer-events:none}
  body:has(#entrance-shade) #scene-status::after{content:"";display:block;width:33px;height:2px;margin:12px auto 0;border-radius:4px;background:#9cc1ee;animation:loading-breathe 1.6s ease-in-out infinite alternate}
  #entrance-shade::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 53%,#13243a 0%,#080e17 26%,transparent 61%);animation:loading-light .5s ease-out both}
  @keyframes loading-breathe{from{opacity:.22;transform:scaleX(.56)}to{opacity:.84;transform:scaleX(1)}}
  @keyframes loading-light{from{opacity:0}to{opacity:.74}}
  @media(prefers-reduced-motion:reduce){body:has(#entrance-shade) #scene-status::after,#entrance-shade::before{animation:none}}

  #entrance-shade{transition:none}
  #entrance-shade.revealed{opacity:1}
  .portfolio-heading{position:fixed;z-index:2;top:max(env(safe-area-inset-top),clamp(24px,6vh,70px));left:max(env(safe-area-inset-left),clamp(22px,5vw,86px));max-width:calc(100vw - 44px);font-family:system-ui,sans-serif;pointer-events:none;transition:opacity .22s ease,visibility .22s ease}
  body:has(#entrance-shade) .portfolio-heading{opacity:var(--portfolio-reveal,0);translate:0 calc((1 - var(--portfolio-reveal,0)) * 9px);transition:none}
  body:has(#entrance-shade) .portfolio-launchers button,body:has(#entrance-shade) .portfolio-launchers a{pointer-events:none}
  .portfolio-heading h1{margin:0;color:#f3f5f8;font-size:clamp(27px,4.2vw,54px);font-weight:650;letter-spacing:-.05em;line-height:1.04}
  .portfolio-heading p{margin:.55rem 0 0;color:#adbdcf;font-size:clamp(13px,1.6vw,19px);font-weight:500;letter-spacing:.02em}
  .portfolio-launchers{display:flex;flex-wrap:wrap;align-items:center;gap:clamp(12px,2.2vw,24px);margin-top:clamp(12px,2vh,20px)}
  .portfolio-launchers button,.portfolio-launchers a{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0;border:0;background:none;color:#f4efe4;font:500 clamp(12px,1.3vw,15px) ui-monospace,Consolas,monospace;text-decoration:none;white-space:nowrap;text-shadow:0 1px 8px #000;cursor:pointer;pointer-events:auto}
  .portfolio-launchers button span,.portfolio-launchers a span{color:#c4d8e9}
  .portfolio-launchers button:hover,.portfolio-launchers a:hover{text-decoration:underline;text-underline-offset:5px}
  .portfolio-launchers button:focus-visible,.portfolio-launchers a:focus-visible{outline:1px solid #dfa;outline-offset:4px;border-radius:2px}
  .keyboard-controls:focus-within,.scene-failed .keyboard-controls{flex-wrap:wrap;max-width:calc(100% - 24px)}
  .portfolio-window button:focus-visible{outline:2px solid #a7ceff;outline-offset:2px}
  .portfolio-window{width:min(460px,calc(100vw - 32px));max-height:calc(100dvh - 32px);padding:0;border:1px solid #526682;border-radius:13px;background:#121c2b;color:#e8f0fb;box-shadow:0 24px 80px #000a;font-family:system-ui,sans-serif}
  .portfolio-window::backdrop{background:#03070db8}
  .portfolio-window-bar{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 12px 9px 18px;border-bottom:1px solid #344760;background:#1c2c43}
  .portfolio-window-bar h2{margin:0;font-size:15px}
  .portfolio-window-bar button{display:grid;place-items:center;min-width:36px;min-height:36px;border:0;border-radius:6px;background:transparent;color:inherit;font-size:23px;cursor:pointer}
  .portfolio-window-bar button:hover{background:#344b69}
  .portfolio-window-content{padding:19px;color:#c3d0e3;font-size:15px;line-height:1.6}
  .portfolio-window-content h3{margin:0 0 4px;color:#f1f5fa;font-size:16px}
  .portfolio-window-content p{margin:0}
  .portfolio-window-type{margin-left:8px;color:#b0c3db;font-size:12px;font-weight:400}
  .portfolio-path{margin:12px 14px 0;padding:8px 12px;border:1px solid #344760;border-radius:6px;color:#dce8f5;font-size:13px}
  .portfolio-path span{margin:0 7px;color:#9fb2cd}
  .portfolio-files details+details{margin-top:15px;padding-top:15px;border-top:1px solid #344760}
  .portfolio-files summary{cursor:pointer;font-weight:650;color:#f1f5fa}
  .portfolio-file-icon{position:relative;display:inline-block;width:20px;height:20px;margin:0 7px 0 3px;vertical-align:middle}
  .portfolio-file-icon i{position:absolute;top:0;left:0;width:2px;height:2px}
  .portfolio-files h3{margin-top:12px}
  .portfolio-files figure{margin:12px 0 16px}
  .portfolio-files img{display:block;width:100%;height:auto;border-radius:6px}
  .portfolio-files figcaption{font-size:13px;color:#adc0d7}
  .portfolio-text{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-family:ui-monospace,monospace}
  .portfolio-download{display:inline-block;margin-top:15px;color:#b4d8ff;font-size:13px}
  .desk-monitor-focused .portfolio-heading{opacity:0;visibility:hidden}
  .pc-inspect-control{position:fixed;z-index:5;left:clamp(14px,4vw,64px);top:clamp(14px,3vh,36px);display:inline-flex;align-items:center;gap:8px;padding:10px 15px;border:1px solid #a4c5df42;border-radius:8px;background:#111c29ed;color:#eef7ff;font:600 13px system-ui;cursor:pointer;pointer-events:auto}
  .pc-inspect-control:hover,.pc-inspect-control:focus-visible{background:#22374c;border-color:#a7c9e6}
  .pc-inspect-control span{color:#9bd7ee;font-size:17px;line-height:1}
  body:has(#entrance-shade) #inspect-pc,.desk-monitor-focused #inspect-pc,.scene-failed #inspect-pc{display:none}
  #pc-inspector{position:fixed;z-index:4;inset:0;pointer-events:none;font-family:system-ui,sans-serif}
  #pc-inspector ul{list-style:none;padding:0;margin:0}
  #pc-inspector li{position:absolute;padding:3px 6px 4px;border-radius:4px;background:#080d15cd;color:#f1f7ff;font-size:clamp(10px,1.35vmin,13px);font-weight:650;line-height:1.2;text-align:center;white-space:nowrap;text-shadow:0 1px 2px #000}
  #pc-inspector li span{display:block}
  #pc-inspector li span+span{margin-top:1px;color:#b8d7ec;font-size:.9em;font-weight:550}
  #pc-inspector li::before,#pc-inspector li::after{content:"";position:absolute;left:var(--part-x);top:var(--part-y)}
  #pc-inspector li::before{width:var(--leader-length);height:1px;background:linear-gradient(90deg,#d5efff,#9fbed38c);transform:rotate(var(--leader-angle));transform-origin:left center}
  #pc-inspector li::after{width:5px;height:5px;border-radius:50%;background:#d5efff;transform:translate(-50%,-50%);box-shadow:0 0 5px #a5d9ff91}
  @media(prefers-reduced-motion:reduce){.portfolio-heading{transition:none}}
 </style>`)
 .replace('Getting the desk ready...','Loading desk')
 .replace('.film-grain{opacity:.10}','.film-grain{opacity:.045}')
 .replace('<button id="keyboard-back">','<button id="keyboard-torch" aria-pressed="false">Minecraft torch</button><button type="button" data-portfolio-app="portfolio-projects" aria-haspopup="dialog">Projects</button><button type="button" data-portfolio-app="portfolio-about" aria-haspopup="dialog">about_me.txt</button><button id="keyboard-back">')
 .replace(/<div id="vm-boot".*?(?=<script)/,'');
html=html.replace('</body>',`<script>
 for(const launcher of document.querySelectorAll('[data-portfolio-app]')){
  launcher.addEventListener('click',event=>{
   if(event.defaultPrevented)return;
   if(launcher.dataset.portfolioApp)document.getElementById(launcher.dataset.portfolioApp).showModal();
  });
 }
 </script></body>`);
fs.writeFileSync('reference-rebuild.html',html);
