import {skyTrack} from './skyTrack'
import {Canvas,useFrame,useLoader} from '@react-three/fiber'
import {useMemo,useEffect} from 'react'
import * as T from 'three'
import {car,step,useGame,clamp} from './game'
import type {Road} from './route'
import type {Stage} from './stages'
import {buildTrack,paint} from './terrain'
import {cityPanorama,newYearStyle} from './cityMaterials'
import {createFleet,makeShadow} from './car'
import {weather as w} from './climate'
import {climateUniforms,sceneEffects,skyColor} from './effects'
import {sound} from './sound'
function makeSky(map:T.Texture,offshore=false){
 const geo=new T.SphereGeometry(890,60,32)
 const m=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{...climateUniforms,offshore:{value:offshore},image:{value:map}},
  vertexShader:`varying vec3 vDir;
  void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:skyColor+`uniform sampler2D image;
  uniform bool offshore;
  varying vec3 vDir;
  void main(){
    vec3 d=normalize(vDir);
    float u=.54+atan(d.x,-d.z)/3.1415926;
    float v=.412+asin(d.y)*.88;
    vec3 col=texture2D(image,vec2(1.-abs(mod(u,2.)-1.),clamp(v,.001,.999))).rgb;
    col=mix(col,vec3(.035,.10,.14),smoothstep(.94,1.28,v));
    col=tintSky(col,d);
    if(offshore)col=mix(vec3(.831,.546,.361),col,smoothstep(-.055,.085,d.y));
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`
 })
 const sky=new T.Mesh(geo,m);sky.renderOrder=-10;return sky
}
function dustSystem({point}:Road){
 const map=paint(128,128,c=>{
  for(let i=0;i<54;i++){
   const x=29+Math.random()*70,y=29+Math.random()*70
   const g=c.createRadialGradient(x,y,0,x,y,28);g.addColorStop(0,'#ffdeac50');g.addColorStop(1,'#ffddae00')
   c.fillStyle=g;c.fillRect(0,0,128,128)
  }
 })
 const group=new T.Group()
 const dust=Array.from({length:56},(_,i)=>{
  const mat=new T.SpriteMaterial({map,transparent:true,depthWrite:false,opacity:0,rotation:Math.random()*6})
  const sp=new T.Sprite(mat);group.add(sp)
  return {sp,age:2,side:i%2?1:-1,velocity:Math.random()*2}
 })
 let idx=0,timer=0
 function update(dt:number,on:boolean){
  timer+=dt
  if(!on){for(const d of dust){d.age=2;d.sp.visible=false}timer=0;return}
  const amount=(.21+Math.abs(car.side)*.028+car.sliding*.37)*(w.tunnel?.22:1)
  for(const d of dust)d.sp.material.color.set(w.snow>.3?'#d8f1ff':w.rain>.3?'#95c6eb':'#ffce92')
  while(timer>.021){
   timer-=.021
   const d=dust[idx++%dust.length],p=point(car.d-1.75-timer*car.v,car.x-car.drift*1.3+d.side*.95-car.side*timer,.16+Math.random()*.24)
   d.sp.position.set(p.x,p.y,p.z);d.age=timer
  }
  for(const d of dust){
   d.age+=dt
   d.sp.visible=d.age<1
   if(d.sp.visible){
    const r=.24+d.age*(3+d.velocity+car.sliding*1.7)
    d.sp.scale.set(r,r*.79,1)
    d.sp.position.x+=dt*(d.side*(1+d.velocity)-car.side*.41);d.sp.position.y+=dt*(.31+d.velocity*.67)
    d.sp.material.opacity=(1-d.age)**2*amount*clamp(car.v/30)
   }
  }
 }
 return {group,update}
}
const target=new T.Vector3()
function disposeScene(root:T.Object3D,sky:T.Texture,env:T.Texture){
 const geometries=new Set<T.BufferGeometry>()
 const materials=new Set<T.Material>()
 const textures=new Set<T.Texture>([env])
 root.traverse(node=>{
  if(node instanceof T.InstancedMesh)node.dispose()
  if('geometry' in node&&node.geometry instanceof T.BufferGeometry)geometries.add(node.geometry)
  if('material' in node&&node.material instanceof T.Material)materials.add(node.material)
 })
 for(const material of materials){
  for(const value of Object.values(material))if(value instanceof T.Texture&&value!==sky)textures.add(value)
  material.dispose()
 }
 for(const geometry of geometries)geometry.dispose()
 for(const texture of textures)texture.dispose()
}
function Scene({course}:{course:Stage}){
 const {point,slope,heading,frame}=course.road
 const map=useLoader(T.TextureLoader,'./sky.png')
 const stage=useMemo(()=>{
  map.colorSpace=T.SRGBColorSpace
  const urban=course.cityStyle??(course.id==='new-year-2027'?newYearStyle:undefined)
  const panorama=urban?cityPanorama(urban,map.image,paint):map
  const env=panorama.clone();env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
  const world=frame?skyTrack(course.road):buildTrack(panorama,course),racers=createFleet(env),sky=makeSky(panorama,!!frame),shadow=makeShadow(),dust=dustSystem(course.road)
  const root=new T.Group(),effects=sceneEffects(course.road,course.id==='new-year-2027')
  root.add(effects.group)
  const sun=new T.DirectionalLight(0xffd098,2.2);sun.position.set(38,31,-26)
  const fill=new T.HemisphereLight(0xfff0ed,0x988171,1.57)
  root.add(world,shadow,dust.group,sky,sun,fill)
  return {effects,root,world,racers,sky,shadow,dust,sun,fill,env,panorama}
 },[map,course])
 const vehicle=useGame(s=>s.vehicle)
 const racer=stage.racers(vehicle)
 useEffect(()=>{
  stage.root.add(racer.body)
  return ()=>{racer.body.visible=false}
 },[stage,racer])
 useEffect(()=>{
  useGame.setState({ready:true})
  return ()=>{
   disposeScene(stage.root,map,stage.env)
   if(stage.panorama!==map)stage.panorama.dispose()
  }
 },[stage,map])
 useFrame(({camera},delta)=>{
  const {world,sky,shadow,dust,sun,fill}=stage
  const {phase,paused,view}=useGame.getState()
  if(paused||phase==='menu'||phase==='results')return
  let dt=Math.min(.15,delta)
  const elapsed=dt
  while(dt>0){const sub=Math.min(dt,1/100);step(sub);dt-=sub}
  const c=car,a=heading(c.d),pitch=slope(c.d),p=point(c.d,c.x)
  const {body,wheels,glow,hot}=racer
  const isDrive=phase==='race'||phase==='count'
  const inTunnel=w.tunnel
  stage.effects.update(elapsed)
  const night=climateUniforms.twilight.value.x,dawn=climateUniforms.twilight.value.y
  sun.intensity=inTunnel?.26:(2.14-w.fog*1.78+w.flash*1.5)*(1-night*.68+dawn*.22)
  sun.color.setRGB(1,dawn?.74:.816,dawn?.46:.596)
  fill.intensity=inTunnel?.63:(1.7-.42*w.fog+w.flash*.86)*(1-night*.45+dawn*.14)
  fill.color.setRGB((1-w.fog*.52)*(1-night*.42+dawn*.18),(.87-.21*w.fog)*(1-night*.34+dawn*.05),(.85+w.fog*.1)*(1+night*.12-dawn*.15))
  for(const piece of world.children){
   if(frame){
    piece.visible=!piece.name||Math.abs(Number(piece.name)-c.d)<1100
    continue
   }
   const offset=Number(piece.name)-c.d;piece.visible=offset<((course.cityStyle||course.id==='new-year-2027')?540:350)&&offset> -300
  }
  const shake=(Math.random()-.5)*(c.shake+c.v*.00073)
  const orientation=frame?.(c.d)
  body.position.set(p.x,p.y,p.z)
  if(orientation){
   body.quaternion.copy(orientation)
   body.translateY(shake*.38+c.compression)
   body.rotateY(-c.drift);body.rotateX(c.pitch);body.rotateZ(c.tilt)
  }else{
   body.position.y+=c.air+shake*.38+c.compression
   body.rotation.set(c.air>.02?Math.atan(c.vy/Math.max(c.v,1)):pitch+c.pitch,-a-c.drift,c.tilt,'YXZ')
  }
  const spin=c.rollDir*2*Math.PI*(1-c.rolling)
  if(c.rolling){
   // Rotate around the car's center of mass and clear the ground at each quarter turn.
   const lift=1.32*Math.sin(Math.PI*c.rolling)+.35*Math.abs(Math.sin(spin))
   if(orientation){
    body.quaternion.copy(orientation);body.translateY(.78+lift)
    body.rotateY(-c.drift);body.rotateX(.12*Math.sin(spin));body.rotateZ(spin)
   }else{
    body.rotation.set(pitch+.12*Math.sin(spin),-a-c.drift,spin,'YXZ')
    body.position.y+=.78+lift
   }
   body.translateY(-.78)
  }
  body.visible=!isDrive||view===0||!!c.rolling
  for(const [i,w] of wheels.entries()){
   w.rotation.order='YXZ';w.rotation.x=-c.d*2.65
   const front=i%2===0
   w.rotation.y=front?-c.steer*.31+c.drift*.54:0
   w.position.y=.38-c.compression+(front?-1:1)*1.4*c.pitch-w.position.x*c.tilt
  }
  racer.exhaust(c.surge,c.time)
  glow.opacity=c.brake?1.8:.63;hot.color.set(c.brake?'#ffffa5':'#ffad87')
  shadow.position.set(p.x,p.y,p.z)
  if(orientation){
   shadow.quaternion.copy(orientation);shadow.translateY(.049);shadow.rotateY(-c.drift)
  }else{
   shadow.position.y+=.049;shadow.rotation.set(pitch,-a-c.drift,0,'YXZ')
  }
  shadow.material.opacity= .93/(1+c.air+Math.sin(c.rolling*Math.PI))
  dust.update(elapsed,(phase==='race'||phase==='finish')&&c.v>4&&c.air<.06&&(!(course.cityStyle||frame)||w.wet>.2||c.sliding>.32))
  const cam=camera as T.PerspectiveCamera
  const mobile=cam.aspect<.95
  let fov=52+c.v*.263+(mobile?14:0)
  const t=c.elapsed
  function look(s:number,lane:number,h:number,toS:number,toLane:number,toH:number){
   const eye=point(s,lane,h),focus=point(toS,toLane,toH)
   cam.position.set(eye.x,eye.y,eye.z)
   target.set(focus.x,focus.y,focus.z)
  }
  if(phase==='intro'){
   if(t<3.3){
    const k=1-t/3.3
    look(-8-46*k,3+9*k,4+19*k,32*k,0,2)
    fov=57
   }else if(t<4.32){
    look(-3.59,1.66-(t-3.3)*.52,.79,-1.5,.46,.876)
    fov=39
   }else{
    look(4.5,-3.97+(t-4.32)*.68,1.28,0,0,.82)
    fov=39
   }
  }else if(phase==='finish'){
   const angle=t*.67
   look(c.d-Math.cos(angle)*5.1,c.x*.45+Math.sin(angle)*4.85,1.4+t*.46,c.d,c.x,.76)
   fov=49+(mobile?20:0)
  }else if(view===0||c.rolling){
   const dist=7.28+c.v*.018+c.surge*.42+(mobile?1.7:0)+Math.sin(c.rolling*Math.PI)*2.9
   const aim=9+c.v*.095
   if(orientation){
    look(c.d-dist,clamp(c.x-c.drift*1.4,-4.4,4.4),2.95+c.v*.011+shake,c.d+aim,c.x*.94,.25+Math.sin(c.rolling*Math.PI)*1.56)
    // Keep the car in frame as the track rises in front of the chase camera.
    const up=cam.up.set(0,1,0).applyQuaternion(orientation)
    const rise=(target.x-p.x)*up.x+(target.y-p.y)*up.y+(target.z-p.z)*up.z
    target.addScaledVector(up,-clamp(rise-.25,0,1.5))
   }else{
    const home=point(c.d,clamp(c.x-c.drift*1.4,-4.4,4.4))
    const y=(course.cityStyle||course.id==='new-year-2027')?p.y-course.road.elevation(c.d-dist):Math.sin(pitch)*dist*.53
    cam.position.set(home.x-Math.sin(a)*dist,p.y+2.98+c.v*.011+shake+c.air*.6-y,home.z+Math.cos(a)*dist)
    const focus=point(c.d+aim,c.x*.94)
    target.set(focus.x,focus.y+.24+c.air*.48+shake*.37+Math.sin(c.rolling*Math.PI)*1.56,focus.z)
   }
  }else{
   const x=c.x-(view===2?.32:0)
   look(c.d+.24,x,(view===1?1.29:1.36)+c.air+shake*.46,c.d+16,x+c.drift*4,1.17+c.air)
   // Keep the hood and cockpit perspective readable at speed. The old linear
   // FOV expansion made the interior look like a flat HUD overlay above 240 km/h.
   fov=(view===1?67:73)+Math.min(c.v*.12,9)
  }
  cam.up.set(0,1,0)
  if(orientation)cam.up.applyQuaternion(orientation)
  cam.lookAt(target);cam.rotateZ(isDrive?c.tilt*.38+shake*.032:0)
  cam.fov=fov+c.surge*7+3.5*c.sliding+Math.min(c.air*2,6);cam.updateProjectionMatrix();sky.position.copy(cam.position)
 })
 return <><fogExp2 attach="fog" args={['#ebc3a2',frame?.00195:.0056]}/><primitive object={stage.root}/></>
}
export default function World({stage}:{stage:Stage}){
 const mode=useGame(s=>s.phase==='menu'||s.phase==='results'||s.paused?'never':'always')
 useEffect(()=>{if(mode==='never'&&useGame.getState().phase!=='results')sound.pause(true)},[mode])
 return <Canvas dpr={[1,1.5]} frameloop={mode} camera={{near:.05,far:1150}} gl={{antialias:true,powerPreference:'high-performance'}}><Scene course={stage}/></Canvas>
}
