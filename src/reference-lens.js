let sceneComposer;
// The raycast uses the very same screen-to-lens mapping as the render pass.
const lensDistortion=.022;
const lensCrop=1+2*lensDistortion;

function projectDeskPoint(point){
 point.project(camera);
 if(sceneComposer){
  const radius=point.x**2+point.y**2;
  let scale=lensCrop;
  for(let i=0;i<6;i++)scale=lensCrop/(1+lensDistortion*radius*scale**2);
  point.multiplyScalar(scale);
 }
 return point;
}
const settledExposure=1.09;
let lensWidth,lensHeight,lensScale;
let deskAssetsReady=false;
let deskFrameReady=false;
const deskAssets=new THREE.LoadingManager(()=>{
 deskAssetsReady=true;
 draw();
});

function sizeReferenceLens(width,height) {
 if(!sceneComposer||!width||!height)return;
 const deviceScale=renderer.getPixelRatio();
 // Monitor transitions can use a smaller buffer. Keep the entrance at its
 // settled resolution so the image does not suddenly sharpen mid-reveal.
 const scale=tween?Math.min(deviceScale,.85,Math.sqrt(921600/(width*height))):deviceScale;
 if(scale!==lensScale){
  lensScale=scale;
  sceneComposer.setPixelRatio(scale);
 }
 if(width!==lensWidth||height!==lensHeight){
  lensWidth=width;
  lensHeight=height;
  sceneComposer.setSize(width,height);
 }
}

function positionSeatedCamera() {
 const time=intro.started ? (intro.done ? 1 : intro.phase??0) : 0;
 const settle=1-THREE.MathUtils.smoothstep(time,.13,.89);
 const lift=.035*settle;
 camera.position.set(
  basePos.x+drift.x,
  basePos.y+drift.y-lift,
  basePos.z+.042*settle,
 );
 camera.lookAt(baseTarget);
}

function frameReferenceDesk(width,height) {
 const aspect=width/height;
 const portrait=1-THREE.MathUtils.smoothstep(aspect,.64,1.27);
 const panoramic=THREE.MathUtils.smoothstep(aspect,1.8,2.6);
 const fov=30;
 camera.aspect=aspect;
 camera.fov=fov;
 // A consistent horizontal span keeps both screens visible as the aspect changes.
 const span=THREE.MathUtils.lerp(2.03,1.86,portrait);
 const aspectFloor=THREE.MathUtils.lerp(.65,.36,portrait);
 const halfAngle=THREE.MathUtils.degToRad(fov/2);
 const distance=span/(2*Math.tan(halfAngle)*Math.max(aspectFloor,aspect));
 basePos.z=Math.max(1.23-.05*panoramic,distance);
 const firstMonitor=displays.find(display=>display.userData.action==='right');
 // The physical first monitor carries the general desktop (action "right").
 if(firstMonitor){
  firstMonitor.localToWorld(baseTarget.set(0,0,.002));
  basePos.x=baseTarget.x;
  basePos.y=baseTarget.y+.045;
  baseTarget.x+=.065;
 }
}

function desktopFocusDistance(display,needed){
 const tangent=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
 if(display.userData.action!=='right')return Math.max(.34/tangent,needed*1.18);
 const halfHeight=display.userData.height/2+.01;
 // Allow for the nearer curved edges and keep the taskbar in frame.
 return Math.max(halfHeight/tangent,needed)*1.20+.045;
}

function moveReferenceCamera(position,target,duration=1750) {
 const roll=target===baseTarget?overviewRoll:0;
 const destination=camera.clone();
 destination.position.copy(position);
 destination.lookAt(target);
 destination.rotateZ(roll);
 if(reduce.matches){
  tween=null;
  sizeReferenceLens(root.clientWidth,root.clientHeight);
  camera.position.copy(position);
  camera.quaternion.copy(destination.quaternion);
  draw();
  return;
 }
 const from=camera.position.clone();
 const to=position.clone();
 const delta=to.clone().sub(from);
 const returning=target===baseTarget;
 const shoulder=THREE.MathUtils.clamp(Math.abs(delta.x)*.13,.006,.047);
 const direction=Math.sign(delta.x);
 const pullback=THREE.MathUtils.clamp(from.distanceTo(to)*.15,.02,.09);
 const first=from.clone().addScaledVector(delta,.32);
 first.x-=direction*shoulder;
 first.y+=returning?.014:.038;
 first.z+=pullback;
 const second=from.clone().addScaledVector(delta,.74);
 second.x+=direction*shoulder*.28;
 second.y+=returning?.018:.016;
 tween={
  path:new THREE.CubicBezierCurve3(from,first,second,to),
  fromQ:camera.quaternion.clone(),toQ:destination.quaternion.clone(),
  start:performance.now(),duration,
 };
 sizeReferenceLens(root.clientWidth,root.clientHeight);
 draw();
}

function advanceReferenceCamera(time) {
 const fraction=THREE.MathUtils.clamp((time-tween.start)/tween.duration,0,1);
 const position=fraction*fraction*fraction*(fraction*(fraction*6-15)+10);
 tween.path.getPoint(position,camera.position);
 // Lead with the gaze, then settle the body into the monitor head-on.
 const turn=position+.075*Math.sin(Math.PI*position);
 camera.quaternion.slerpQuaternions(tween.fromQ,tween.toQ,turn);
 if(fraction===1){
  tween=null;
  sizeReferenceLens(root.clientWidth,root.clientHeight);
 }else draw();
}

function updateEntranceExposure(time) {
 const power=THREE.MathUtils.smoothstep(time,.10,.36);
 const adaptation=1-THREE.MathUtils.smoothstep(time,.32,.91);
 renderer.toneMappingExposure=settledExposure+.32*power*adaptation;
}

let monitorTopLight;
let monitorTopLightTarget;
let lastLitMonitor;

function addMonitorTopLight(){
 monitorTopLight=new THREE.SpotLight(0xffedda,0,1.8,Math.PI/3.7,.85,2);
 monitorTopLight.name='Soft overhead light for monitor close-ups';
 monitorTopLightTarget=monitorTopLight.target;
 scene.add(monitorTopLight,monitorTopLightTarget);
}

function meterMonitorExposure(){
 if(!intro.done)return;
 const proximity=THREE.MathUtils.smoothstep(basePos.z-camera.position.z,.22,1.06);
 renderer.toneMappingExposure=settledExposure/(1+.17*proximity);
 if(!monitorTopLight)return;
 if(focus&&focus!==lastLitMonitor){
  lastLitMonitor=focus;
  focus.getWorldPosition(monitorTopLightTarget.position);
  monitorTopLightTarget.position.y-=.035;
  monitorTopLight.position.copy(monitorTopLightTarget.position);
  monitorTopLight.position.y+=.56;
  monitorTopLight.position.z+=.23;
 }
 monitorTopLight.intensity=lastLitMonitor?proximity*(lastLitMonitor.userData.action==='main'?.49:.33):0;
}

function makeSensorScatter() {
 const options={type:THREE.HalfFloatType,depthBuffer:false};
 const horizontal=new THREE.WebGLRenderTarget(1,1,options);
 const vertical=new THREE.WebGLRenderTarget(1,1,options);
 const material=new THREE.ShaderMaterial({
  uniforms:{image:{value:null},stepSize:{value:new THREE.Vector2()},extractHighlights:{value:1}},
  depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:`
   varying vec2 imageUV;
   void main(){imageUV=uv;gl_Position=vec4(position.xy,0.0,1.0);}
  `,
  fragmentShader:`
   uniform sampler2D image;
   uniform vec2 stepSize;
   uniform float extractHighlights;
   varying vec2 imageUV;
   vec3 sampleLight(vec2 at){
    vec3 color=max(texture2D(image,at).rgb,vec3(0.0));
    if(extractHighlights>.5){
     float peak=max(color.r,max(color.g,color.b));
     color*=smoothstep(.59,1.49,peak);
    }
    return color;
   }
   void main(){
    vec3 light=sampleLight(imageUV)*.227027;
    vec2 nearOffset=1.384615*stepSize;
    vec2 farOffset=3.230769*stepSize;
    light+=(sampleLight(imageUV+nearOffset)+sampleLight(imageUV-nearOffset))*.316216;
    light+=(sampleLight(imageUV+farOffset)+sampleLight(imageUV-farOffset))*.070270;
    gl_FragColor=vec4(light,1.0);
   }
  `,
 });
 const quad=new FullScreenQuad(material);
 return (webgl,source)=>{
  const width=Math.max(1,Math.round(Math.min(640,source.width*.31)));
  const height=Math.max(1,Math.round(width*source.height/source.width));
  if(horizontal.width!==width||horizontal.height!==height){
   horizontal.setSize(width,height);
   vertical.setSize(width,height);
  }
  const savedTarget=webgl.getRenderTarget();
  const uniforms=material.uniforms;
  uniforms.image.value=source.texture;
  uniforms.stepSize.value.set(.94/width,0);
  uniforms.extractHighlights.value=1;
  webgl.setRenderTarget(horizontal);
  quad.render(webgl);
  uniforms.image.value=horizontal.texture;
  uniforms.stepSize.value.set(0,.94/height);
  uniforms.extractHighlights.value=0;
  webgl.setRenderTarget(vertical);
  quad.render(webgl);
  webgl.setRenderTarget(savedTarget);
  return vertical.texture;
 };
}

function makeDeskHoverMask(){
 const maskScene=new THREE.Scene();
 maskScene.background=new THREE.Color(0x000000);
 const material=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,toneMapped:false});
 const target=new THREE.WebGLRenderTarget(1,1,{
  minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,
  samples:Math.min(4,renderer.capabilities.maxSamples),
 });
 target.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
 const bounds=new THREE.Vector4();
 const corner=new THREE.Vector3();
 let selection;
 return (webgl,buffer)=>{
  if(!deskHoverMeshes.length)return null;
  if(selection!==deskHoverMeshes){
   selection=deskHoverMeshes;
   maskScene.clear();
   for(const source of selection){
    const mesh=new THREE.Mesh(source.geometry,material);
    mesh.matrixAutoUpdate=false;
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    maskScene.add(mesh);
   }
  }
  bounds.set(1,1,0,0);
  for(const [index,source] of selection.entries()){
   source.updateWorldMatrix(true,false);
   maskScene.children[index].matrix.copy(source.matrixWorld);
   maskScene.children[index].matrixWorldNeedsUpdate=true;
   const {min,max}=source.geometry.boundingBox;
   for(const x of [min.x,max.x]){
    for(const y of [min.y,max.y]){
     for(const z of [min.z,max.z]){
      corner.set(x,y,z).applyMatrix4(source.matrixWorld).project(camera);
      const u=corner.x*.5+.5,v=corner.y*.5+.5;
      bounds.set(Math.min(bounds.x,u),Math.min(bounds.y,v),Math.max(bounds.z,u),Math.max(bounds.w,v));
     }
    }
   }
  }
  // Keep the mask at least as sharp as the CSS-pixel halo on typical displays.
  const scale=Math.min(1,root.clientWidth*1.25/buffer.width,1920/buffer.width,1200/buffer.height);
  const width=Math.max(1,Math.round(buffer.width*scale));
  const height=Math.max(1,Math.round(buffer.height*scale));
  if(target.width!==width||target.height!==height)target.setSize(width,height);
  const savedTarget=webgl.getRenderTarget();
  webgl.setRenderTarget(target);
  webgl.render(maskScene,camera);
  webgl.setRenderTarget(savedTarget);
  return {target,bounds};
 };
}

function setUpReferenceLens(){
 const target=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:Math.min(4,renderer.capabilities.maxSamples)});
 target.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
 sceneComposer=new EffectComposer(renderer,target);
 sceneComposer.addPass(new RenderPass(scene,camera));
 const renderSensorScatter=makeSensorScatter();
 const renderDeskHoverMask=makeDeskHoverMask();
 const lensPass=new ShaderPass({
  uniforms:{
   tDiffuse:{value:null},tDepth:{value:null},tScatter:{value:null},
   tHoverMask:{value:null},tHoverDepth:{value:null},hoverActive:{value:false},hoverPixel:{value:new THREE.Vector2()},hoverBounds:{value:new THREE.Vector4()},
   distortion:{value:lensDistortion},crop:{value:lensCrop},
   cameraNear:{value:camera.near},cameraFar:{value:camera.far},
   focusDepth:{value:1.7},texel:{value:new THREE.Vector2()},sensorGain:{value:0},cameraMoving:{value:false},
  },
  vertexShader:`
   varying vec2 cameraUV;
   void main(){cameraUV=uv;gl_Position=vec4(position.xy,0.0,1.0);}
  `,
  fragmentShader:`
   uniform sampler2D tDiffuse;
   uniform sampler2D tDepth;
   uniform sampler2D tScatter;
   uniform sampler2D tHoverMask;
   uniform sampler2D tHoverDepth;
   uniform bool hoverActive;
   uniform vec2 hoverPixel;
   uniform vec4 hoverBounds;
   uniform float distortion;
   uniform float crop;
   uniform float cameraNear;
   uniform float cameraFar;
   uniform float focusDepth;
   uniform float sensorGain;
   uniform bool cameraMoving;
   uniform vec2 texel;
   varying vec2 cameraUV;
   float sceneDepth(vec2 uv){
    float depth=texture2D(tDepth,uv).x;
    return cameraNear*cameraFar/(cameraFar-depth*(cameraFar-cameraNear));
   }
   float hoverGlow(vec2 uv){
    vec2 padding=hoverPixel*6.0;
    if(any(lessThan(uv,hoverBounds.xy-padding))||any(greaterThan(uv,hoverBounds.zw+padding)))return 0.0;
    float interior=texture2D(tHoverMask,uv).r;
    if(interior>.98)return 0.0;
    float foreground=texture2D(tDepth,uv).x;
    float glow=0.0;
    for(int i=0;i<12;i++){
     float angle=.52359878*float(i);
     vec2 nearUV=uv+vec2(cos(angle),sin(angle))*hoverPixel*1.5;
     float outerAngle=angle+.26179939;
     vec2 farUV=uv+vec2(cos(outerAngle),sin(outerAngle))*hoverPixel*3.3;
     float closeDepth=texture2D(tHoverDepth,nearUV).x;
     float farDepth=texture2D(tHoverDepth,farUV).x;
     float nearVisible=1.0-smoothstep(.0007,.0025,closeDepth-foreground);
     float farVisible=1.0-smoothstep(.0007,.0025,farDepth-foreground);
     glow+=.06*texture2D(tHoverMask,nearUV).r*nearVisible;
     glow+=.021*texture2D(tHoverMask,farUV).r*farVisible;
    }
    return glow*(1.0-interior);
   }
   float sensorHash(vec2 pixel){
    vec3 mixed=fract(vec3(pixel.xyx)*.1031);
    mixed+=dot(mixed,mixed.yzx+33.33);
    return fract((mixed.x+mixed.y)*mixed.z);
   }
   vec3 addSensorNoise(vec3 light,vec2 pixel){
    float signal=max(0.0,dot(light,vec3(.2126,.7152,.0722)));
    float readNoise=sensorHash(pixel)+sensorHash(pixel+vec2(871.0,293.0))-1.0;
    float contrast=1.0-smoothstep(.10,.48,signal);
    float grain=(.00029+.0060*sqrt(signal))*contrast;
    float chroma=sensorHash(floor(pixel*.53)+vec2(3.0,61.0))-.5;
    vec3 noise=vec3(readNoise)+vec3(.35,-.21,.34)*chroma;
    return max(vec3(0.0),light+noise*grain*sensorGain);
   }
   float contactShade(vec2 uv,float depth){
    // Sample near intersections and reject depth jumps at object silhouettes.
    float reach=clamp(5.0/max(depth,1.0),1.4,4.0);
    vec2 stepUV=reach*texel;
    vec2 dx=vec2(stepUV.x,0.0);
    vec2 dy=vec2(0.0,stepUV.y);
    float left=sceneDepth(uv-dx),right=sceneDepth(uv+dx);
    float down=sceneDepth(uv-dy),up=sceneDepth(uv+dy);
    float occlusion=0.0;
    // Comparing opposite samples cancels the gradient across a continuous plane.
    float horizontal=2.0*depth-left-right;
    float vertical=2.0*depth-down-up;
    float maxJump=.052+.009*depth;
    if(max(abs(left-depth),abs(right-depth))<maxJump){
     occlusion+=smoothstep(.002,.024,horizontal);
    }
    if(max(abs(down-depth),abs(up-depth))<maxJump){
     occlusion+=smoothstep(.002,.024,vertical);
    }
    return 1.0-.067*occlusion;
   }
   void main(){
    vec2 p=cameraUV*2.0-1.0;
    float radial=dot(p,p);
    vec2 uv=.5+.5*p*(1.0+distortion*radial)/crop;
    vec2 fringe=p*radial*.00055;
    vec4 color=texture2D(tDiffuse,uv);
    color.r=texture2D(tDiffuse,uv+fringe).r;
    color.b=texture2D(tDiffuse,uv-fringe).b;
    // Keep monitor controls sharp and let foreground objects soften with distance.
    float depth=sceneDepth(uv);
    float blur=clamp(abs(depth-focusDepth)/max(depth,.4)*2.6-.52,0.0,1.5);
    if(!cameraMoving && blur>.12){
     vec3 nearby=color.rgb;
     float weight=1.0;
     for(int i=0;i<5;i++){
      float angle=6.2831853*float(i)/5.0;
      vec2 sampleUV=uv+vec2(cos(angle),sin(angle))*texel*blur;
      float sampleDepth=sceneDepth(sampleUV);
      float continuity=1.0-smoothstep(.075,.25,abs(sampleDepth-depth));
      nearby+=texture2D(tDiffuse,sampleUV).rgb*continuity;
      weight+=continuity;
     }
     color.rgb=mix(color.rgb,nearby/weight,smoothstep(.12,1.1,blur));
    }
    // Optical scatter follows the visible emitter and fades toward the frame edge.
    vec3 spill=texture2D(tScatter,uv).rgb;
    if(!cameraMoving && depth < 7.0)color.rgb*=contactShade(uv,depth);
    color.rgb+=spill*(.11-.03*radial);
    if(hoverActive)color.rgb+=vec3(.16,.30,.48)*hoverGlow(uv);
    color.rgb*=1.0-.11*radial;
    // The focus area retains exposure as the small lens falls off into the room.
    float edgeFalloff=smoothstep(.20,1.42,dot(p*vec2(.79,1.18),p*vec2(.79,1.18)));
    color.rgb*=1.0-.21*edgeFalloff;
    gl_FragColor=vec4(addSensorNoise(color.rgb,floor(gl_FragCoord.xy)),color.a);
   }
  `,
 });
 const projectedFocus=new THREE.Vector3();
 const renderLens=lensPass.render.bind(lensPass);
 lensPass.render=(webgl,writeBuffer,readBuffer,deltaTime,maskActive)=>{
  const uniforms=lensPass.uniforms;
  uniforms.cameraMoving.value=Boolean(tween);
  uniforms.tDepth.value=readBuffer.depthTexture;
  uniforms.tScatter.value=renderSensorScatter(webgl,readBuffer);
  const hoverMask=renderDeskHoverMask(webgl,readBuffer);
  uniforms.hoverActive.value=Boolean(hoverMask);
  if(hoverMask){
   uniforms.tHoverMask.value=hoverMask.target.texture;
   uniforms.tHoverDepth.value=hoverMask.target.depthTexture;
   uniforms.hoverBounds.value.copy(hoverMask.bounds);
   uniforms.hoverPixel.value.set(1/root.clientWidth,1/root.clientHeight);
  }
  uniforms.texel.value.set(1/readBuffer.width,1/readBuffer.height);
  uniforms.sensorGain.value=intro.done ? 1 : THREE.MathUtils.smoothstep(intro.phase??0,.12,.58);
  if(focus)focus.getWorldPosition(projectedFocus);
  else projectedFocus.copy(baseTarget);
  uniforms.focusDepth.value=Math.max(.4,-projectedFocus.applyMatrix4(camera.matrixWorldInverse).z);
  renderLens(webgl,writeBuffer,readBuffer,deltaTime,maskActive);
 };
 sceneComposer.addPass(lensPass);
 sceneComposer.addPass(new OutputPass());
 document.querySelector('.film-grain')?.setAttribute('hidden','');
}
