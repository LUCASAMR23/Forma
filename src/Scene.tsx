import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { colors, type Design } from './design';
export type SceneAPI = { capture:()=>string|undefined; view:(view:'front'|'detail'|'reset')=>void; zoom:(direction:number)=>void };
type Props = { design:Design; night:boolean; exploded:boolean; rotate:boolean; onReady:()=>void };
export const Scene = forwardRef<SceneAPI,Props>(function Scene({design,night,exploded,rotate,onReady},ref){
 const host=useRef<HTMLDivElement>(null), settings=useRef({design,night,exploded,rotate}); settings.current={design,night,exploded,rotate};
 const ready=useRef(onReady);ready.current=onReady;
 const runtime=useRef<{renderer:THREE.WebGLRenderer;scene:THREE.Scene;camera:THREE.PerspectiveCamera;controls:OrbitControls}|null>(null);
 const [failed,setFailed]=useState(false);
 useImperativeHandle(ref,()=>({
  capture(){const r=runtime.current;if(!r||failed)return;r.renderer.render(r.scene,r.camera);return r.renderer.domElement.toDataURL('image/png');},
  view(view){const r=runtime.current;if(!r)return;r.controls.target.set(0,view==='detail'?1.4:1.1,0);r.camera.position.set(...(view==='front'?[0,1.7,6.7]:view==='detail'?[2.3,2.3,3.3]:[3.3,2.6,6.2]) as [number,number,number]);r.controls.update();},
  zoom(direction){const r=runtime.current;if(r){const delta=r.camera.position.clone().sub(r.controls.target).multiplyScalar(direction>0?.85:1.18);r.camera.position.copy(r.controls.target).add(delta);r.controls.update();}}
 }),[failed]);
 useEffect(()=>{
  if(!host.current)return;
  const element=host.current;let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});}catch{setFailed(true);ready.current();return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
  element.appendChild(renderer.domElement);renderer.domElement.setAttribute('role','img');renderer.domElement.setAttribute('aria-label','Luminária 3D. Arraste para observar por outros ângulos.');
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(35,1,.1,70);camera.position.set(3.3,2.6,6.2);
  const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,1.1,0);controls.enableDamping=true;controls.enablePan=false;controls.enableZoom=false;controls.minDistance=3;controls.maxDistance=10;controls.maxPolarAngle=Math.PI*.49;controls.minPolarAngle=.3;controls.autoRotateSpeed=.7;controls.update();
  const pmrem=new THREE.PMREMGenerator(renderer);const room=new RoomEnvironment();const env=pmrem.fromScene(room,.04);scene.environment=env.texture;room.dispose();pmrem.dispose();
  const paint=new THREE.MeshStandardMaterial({color:'#ce5033',roughness:.45,metalness:.08});
  const inner=new THREE.MeshStandardMaterial({color:'#fff0d7',side:THREE.BackSide,roughness:.6});
  const diffuser=new THREE.MeshStandardMaterial({color:'#ffead2',roughness:.5,emissive:'#ffd29c',emissiveIntensity:1});
  const accent=new THREE.MeshStandardMaterial({color:'#bbb9b0',metalness:.9,roughness:.24});
  const rubber=new THREE.MeshStandardMaterial({color:'#252622',roughness:.85});
  const floorMat=new THREE.MeshStandardMaterial({color:'#e4e3dd',roughness:.95});
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=-.19;floor.receiveShadow=true;scene.add(floor);
  const group=new THREE.Group();scene.add(group);const baseGroup=new THREE.Group(),stemGroup=new THREE.Group(),shadeGroup=new THREE.Group();group.add(baseGroup,stemGroup,shadeGroup);
  const mesh=(geometry:THREE.BufferGeometry,material:THREE.Material,parent:THREE.Group,y:number)=>{const m=new THREE.Mesh(geometry,material);m.position.y=y;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
  mesh(new THREE.CylinderGeometry(.63,.65,.16,96),paint,baseGroup,0);
  mesh(new THREE.CylinderGeometry(.59,.59,.04,64),rubber,baseGroup,-.095);
  mesh(new THREE.CylinderGeometry(.095,.12,1.37,48),paint,stemGroup,.7);
  mesh(new THREE.CylinderGeometry(.14,.14,.055,48),accent,stemGroup,.14);
  const button=mesh(new THREE.CylinderGeometry(.075,.075,.025,32),accent,baseGroup,.093);button.position.x=.37;
  const cordPath=new THREE.CatmullRomCurve3([new THREE.Vector3(0,-.07,-.5),new THREE.Vector3(-.25,-.13,-.85),new THREE.Vector3(-.65,-.13,-1.1),new THREE.Vector3(-.6,-.13,-1.65),new THREE.Vector3(-1,-.13,-2)]);
  mesh(new THREE.TubeGeometry(cordPath,64,.016,8,false),rubber,baseGroup,0);
  const glowCanvas=document.createElement('canvas');glowCanvas.width=128;glowCanvas.height=128;const ctx=glowCanvas.getContext('2d')!;const grad=ctx.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(255,206,130,0.65)');grad.addColorStop(.4,'rgba(255,190,100,0.20)');grad.addColorStop(1,'rgba(255,170,70,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const glowTexture=new THREE.CanvasTexture(glowCanvas);const glowMat=new THREE.MeshBasicMaterial({map:glowTexture,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});const glow=new THREE.Mesh(new THREE.PlaneGeometry(3.3,3.3),glowMat);glow.rotation.x=-Math.PI/2;glow.position.y=-.175;scene.add(glow);
  const hemi=new THREE.HemisphereLight('#ffffff','#aaa394',2.6);scene.add(hemi);
  const keyLight=new THREE.DirectionalLight('#fff4e4',4);keyLight.position.set(-3,6,4);keyLight.castShadow=true;keyLight.shadow.mapSize.set(1024,1024);keyLight.shadow.camera.left=-4;keyLight.shadow.camera.right=4;keyLight.shadow.camera.top=5;keyLight.shadow.camera.bottom=-4;keyLight.shadow.normalBias=.035;keyLight.shadow.bias=-.0004;keyLight.shadow.radius=4;scene.add(keyLight);
  const fill=new THREE.DirectionalLight('#d9e4ff',1.8);fill.position.set(4,3,-3);scene.add(fill);
  const bulb=new THREE.PointLight('#ffd09b',4,7,2);bulb.position.set(0,1.4,0);scene.add(bulb);
  let currentModel='',dirty=true,previous='',last=0,first=true,amount=0;let visible=true;
  const rebuild=(model:string)=>{while(shadeGroup.children.length){const child=shadeGroup.children.pop() as THREE.Mesh;child.geometry.dispose();child.parent=null;}
   if(model==='orb') {mesh(new THREE.SphereGeometry(.79,64,48),diffuser,shadeGroup,1.9);mesh(new THREE.CylinderGeometry(.23,.23,.12,64),paint,shadeGroup,1.2);}
   else {const points:THREE.Vector2[]=[];if(model==='dome'){for(let i=0;i<=40;i++){const a=i/40*Math.PI/2;points.push(new THREE.Vector2(Math.max(.012,Math.sin(a)*1.03),1.45+Math.cos(a)*.72));}}else{points.push(new THREE.Vector2(.24,2.25),new THREE.Vector2(.97,1.48));}
    const geo=new THREE.LatheGeometry(points.reverse(),96);const outer=mesh(geo,paint,shadeGroup,0);outer.material=paint;mesh(geo.clone(),inner,shadeGroup,0);
    const edge=mesh(new THREE.TorusGeometry(model==='dome'?1.03:.97,.022,12,96),paint,shadeGroup,model==='dome'?1.45:1.48);edge.rotation.x=Math.PI/2;
    mesh(new THREE.CylinderGeometry(.82,.82,.025,64),diffuser,shadeGroup,1.47);
    mesh(new THREE.SphereGeometry(.11,32,24),paint,shadeGroup,2.18);
   }currentModel=model;dirty=true;};
  controls.addEventListener('change',()=>{dirty=true;});
  const resize=()=>{const {width,height}=element.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/Math.max(height,1);camera.updateProjectionMatrix();dirty=true;};const observer=new ResizeObserver(resize);observer.observe(element);resize();
  const visibility=()=>{visible=!document.hidden;dirty=true;last=0;};document.addEventListener('visibilitychange',visibility);
  const lost=(event:Event)=>{event.preventDefault();setFailed(true);renderer.setAnimationLoop(null);};renderer.domElement.addEventListener('webglcontextlost',lost);
  runtime.current={renderer,scene,camera,controls};
  renderer.setAnimationLoop(time=>{
   if(!visible)return;const delta=last?Math.min((time-last)/1000,.05):0;last=time;const s=settings.current;const stamp=JSON.stringify(s);
   if(currentModel!==s.design.model)rebuild(s.design.model);
   if(stamp!==previous){const d=s.design;paint.color.set(colors.find(c=>c.id===d.color)!.hex);paint.roughness=d.finish==='matte'?.5:.22;paint.metalness=d.finish==='matte'?.1:.8;
    const lightColor=new THREE.Color('#e2ecff').lerp(new THREE.Color('#ffb45d'),d.warmth/100);diffuser.emissive.copy(lightColor);diffuser.emissiveIntensity=d.on?d.intensity/60:0;inner.emissive.copy(lightColor);inner.emissiveIntensity=d.on?d.intensity/230:0;bulb.color.copy(lightColor);bulb.intensity=d.on?d.intensity*.065:0;glow.visible=d.on;glowMat.opacity=d.intensity/100*(s.night?1:.3);
    const bg=s.night?'#252b30':'#e8e7e2';scene.background=new THREE.Color(bg);scene.fog=new THREE.Fog(bg,13,28);floorMat.color.set(s.night?'#303438':'#e4e3dd');hemi.intensity=s.night?.6:1.5;keyLight.intensity=s.night?1.1:2.5;fill.intensity=s.night?.65:1.0;scene.environmentIntensity=s.night?.3:.65;controls.autoRotate=s.rotate;previous=stamp;dirty=true;}
   const target=s.exploded?1:0;const next=THREE.MathUtils.damp(amount,target,7,delta);if(Math.abs(next-amount)>.0001){amount=next;stemGroup.position.y=amount*.33;shadeGroup.position.y=amount*.9;bulb.position.y=1.4+amount*.9;dirty=true;}
   controls.update(delta);if(dirty||s.rotate){renderer.render(scene,camera);dirty=false;}if(first){first=false;ready.current();}
  });
  return()=>{renderer.setAnimationLoop(null);observer.disconnect();document.removeEventListener('visibilitychange',visibility);renderer.domElement.removeEventListener('webglcontextlost',lost);controls.dispose();scene.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});[paint,inner,diffuser,accent,rubber,floorMat,glowMat].forEach(m=>m.dispose());glowTexture.dispose();env.dispose();renderer.dispose();renderer.domElement.remove();runtime.current=null;};
 },[]);
 return <div className="scene-canvas" ref={host}>{failed&&<div className="fallback"><div className="flat-lamp" style={{'--lamp-color':colors.find(c=>c.id===design.color)?.hex} as React.CSSProperties}><i/><b/><span/></div><p>Prévia simplificada. Ative a aceleração gráfica e WebGL 2 para explorar em 3D. Você ainda pode configurar e salvar sua peça.</p></div>}</div>;
});
