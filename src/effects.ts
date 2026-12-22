import * as T from 'three'
import {weather as w} from './climate'
import {car as c,clamp} from './game'
import type {Road} from './route'

export const climateUniforms={atmosphere:{value:new T.Vector4()},bolt:{value:0},wxTime:{value:0}}
export const skyColor=`
 uniform vec4 atmosphere;
 uniform float bolt;
 uniform float wxTime;
 vec3 tintSky(vec3 col,vec3 ray){
   float snow=atmosphere.y,overcast=atmosphere.z;
   float y=clamp(ray.y+.3,0.,1.);
   float heightFog=1.-smoothstep(.03,.47,ray.y);
   vec3 mist=mix(vec3(.12,.18,.245),vec3(.53,.65,.77),snow);
   float light=dot(col,vec3(.27,.55,.18));
   vec3 cloudColor=vec3(.4,.58,.78)*(.03+light*.36);
   float ripples=sin(ray.x*9.+wxTime*.17+sin(ray.y*33.))*sin(ray.y*17.-wxTime*.08);
   cloudColor=mix(cloudColor,mist*(.84+.16*ripples),.21+heightFog*.48);
   col=mix(col,cloudColor,overcast*.96);
   if(bolt>0.&&ray.y>.04){
     float bend=.22+.13*y+.026*sin(31.*y)+.012*sin(108.*y)+.004*cos(320.*y);
     float x=abs(ray.x-bend);
     float strength=bolt*max(0.,-ray.z)*smoothstep(.04,.13,ray.y);
     col+=vec3(.68,.81,1.)*strength*(.34+exp(-x*41.)+.99*(1.-smoothstep(.0003,.002,x)));
   }
   return col;
 }`

// Wrap precipitation around the camera in world coordinates so speed changes the apparent angle.
function precipitation(snow:boolean){
 const amount=snow?2600:3600,n=snow?amount:amount*2
 const xyz=new Float32Array(3*n),tail=new Float32Array(n)
 for(let i=0;i<n;i++){
  if(!snow&&i%2){
   xyz.set(xyz.subarray(i*3-3,i*3),i*3);tail[i]=1
  }else xyz.set([Math.random()*38,Math.random()*16,Math.random()*38],i*3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('tail',new T.BufferAttribute(tail,1))
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  defines:snow?{FLAKES:1}:{},
  uniforms:{...climateUniforms,travel:{value:new T.Vector3()}},
  vertexShader:`
   attribute float tail;uniform vec3 travel;
   uniform float wxTime;uniform vec4 atmosphere;
   varying float fade;
   void main(){
    vec3 size=vec3(38.,16.,38.);
    vec3 p=position;
    #ifdef FLAKES
      p+=vec3(wxTime*2.4+sin(position.z+wxTime*1.43),-wxTime*2.9,wxTime*.3);
    #else
      p+=vec3(-wxTime*3.,-wxTime*22.,0.);
    #endif
    p=mod(p-cameraPosition+size*.5,size)-size*.5;
    #ifdef FLAKES
      fade=atmosphere.y*.88;
    #else
      p+=tail*(vec3(.045,.31,0.)+travel*.009);
      fade=atmosphere.x*(.49-tail*.43);
    #endif
    float dist=length(p);
    fade*=smoothstep(.8,3.,dist)*(1.-smoothstep(12.,19.,dist));
    gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);
    gl_PointSize=clamp(24./dist,1.5,7.);
   }`,
  fragmentShader:`varying float fade;
  void main(){
   float opacity=fade;
   #ifdef FLAKES
    opacity*=1.-smoothstep(.15,.5,distance(gl_PointCoord,vec2(.5)));
   #endif
   gl_FragColor=vec4(.87,.94,1.,opacity);
  }`
 })
 const mesh=snow?new T.Points(g,mat):new T.LineSegments(g,mat)
 mesh.frustumCulled=false;mesh.renderOrder=4
 return mesh
}
function trail({point}:Road){
 const slots=168,xyz=new Float32Array(slots*18),g=new T.BufferGeometry()
 const attr=new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('position',attr)
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0x211810,side:T.DoubleSide,transparent:true,opacity:.66,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}))
 mesh.frustumCulled=false
 let index=0,prevD=-100,prevX=0
 function update(reset:boolean){
  if(reset){xyz.fill(0);attr.needsUpdate=true;prevD=-100}
  const d=c.d-1.42,x=c.x-c.drift*1.3
  if(c.sliding<.16||c.rolling||c.air>.05){prevD=-100;return}
  if(d-prevD<.42)return
  if(d-prevD<6){
   for(const sign of [-1,1]){
    const a=point(prevD,prevX+sign*.94-.115,.018),b=point(prevD,prevX+sign*.94+.115,.018)
    const e=point(d,x+sign*.94-.115,.018),f=point(d,x+sign*.94+.115,.018)
    xyz.set([a.x,a.y,a.z,b.x,b.y,b.z,e.x,e.y,e.z,b.x,b.y,b.z,e.x,e.y,e.z,f.x,f.y,f.z],index*18)
    index=(index+1)%slots;attr.needsUpdate=true
   }
  }
  prevD=d;prevX=x
 }
 return {mesh,update}
}
function fragments({heading,point,elevation,length}:Road){
 const count=260,geo=new T.BoxGeometry(1,1,1),mat=new T.MeshBasicMaterial()
 const mesh=new T.InstancedMesh(geo,mat,count),o=new T.Object3D(),color=new T.Color()
 mesh.frustumCulled=false
 const parts=Array.from({length:count},()=>({p:new T.Vector3(),v:new T.Vector3(),size:0,time:0,kind:0}))
 let cursor=0,hits=0,nextShower=0
 function burst(n:number,kind:number){
  const a=heading(c.d)
  for(let i=0;i<n;i++){
   const k=cursor++%count,sp=parts[k],sign=i%2?-1:1,r=Math.random
   const x=kind===2?c.x+sign*(2+r()*3):kind===1?c.x+Math.sign(c.x)*.89:c.x+sign*.96
   const p=point(c.d+(kind===2?1+r()*6:-1.52),x,kind===2?1.2+r()*3:.37)
   sp.p.set(p.x,p.y,p.z);sp.kind=kind
   sp.v.set((r()-.5)*6-Math.sin(a)*5,r()*(kind===1?9:4)+1,(r()-.5)*5+Math.cos(a)*4)
   if(kind===2)sp.v.set(-sign*r()*4,r()*4,(r()-.5)*7)
   sp.time=kind===2?2.3:kind===1?.43+r()*.55:.21+r()*.4
   sp.size=kind===2?.098:kind===1?.031:.02+r()*.042
   mesh.setColorAt(k,color.set(kind===2?['#ff530e','#fff2c4','#ffc138'][i%3]:kind===1?(i%3?'#ffc448':'#fff8d3'):w.wet>.15?'#b4c6d2':'#705139'))
  }
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
 function update(dt:number,reset:boolean){
  if(reset){hits=0;nextShower=0;parts.forEach(p=>p.time=0)}
  if(c.collisions>hits){hits=c.collisions;burst(76,1)}
  if(c.rolling&&c.rolling<.68&&c.rolling>.39)burst(6,1)
  if(c.sliding>.18&&!c.rolling&&c.air<.03)burst(Math.ceil(dt*114),0)
  if(c.d>=length&&c.elapsed<1.8&&c.elapsed>=nextShower){nextShower=c.elapsed+.135;burst(46,2)}
  const floor=elevation(c.d)-.25
  parts.forEach((p,i)=>{
   p.time-=dt
   if(p.time>0){
    p.v.y-=dt*(p.kind===2?6.1:14)
    p.p.addScaledVector(p.v,dt)
    if(p.p.y<floor)p.time=0
    o.position.copy(p.p)
    const size=p.size*clamp(p.time*6)
    o.scale.set(size,size,p.kind===1?size*6:size*.7)
    if(p.kind===1)o.lookAt(p.p.x+p.v.x,p.p.y+p.v.y,p.p.z+p.v.z)
    else o.rotation.set(p.time*6+i,p.time*12,p.time*4)
   }else o.scale.setScalar(0)
   o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
  })
  mesh.instanceMatrix.needsUpdate=true
 }
 return {mesh,update}
}
export function sceneEffects(road:Road){
 const {heading,point}=road
 const rain=precipitation(false),snow=precipitation(true),marks=trail(road),pieces=fragments(road)
 const group=new T.Group()
 const beam=new T.PointLight(0xffda9f,0,23,1.6)
 group.add(rain,snow,marks.mesh,pieces.mesh,beam)
 let last=-1
 function update(dt:number){
  const reset=c.d<last;last=c.d
  climateUniforms.atmosphere.value.set(w.rain,w.snow,w.fog,w.wet)
  climateUniforms.bolt.value=w.flash*w.rain
  climateUniforms.wxTime.value=w.clock
  rain.visible=w.rain>.015;snow.visible=w.snow>.015
  const a=heading(c.d)
  rain.material.uniforms.travel.value.set(Math.sin(a)*c.v,0,-Math.cos(a)*c.v)
  const p=point(c.d+7,c.x*.7,1.83)
  beam.position.set(p.x,p.y,p.z);beam.intensity=w.tunnel?35:w.fog*6
  marks.update(reset);pieces.update(dt,reset)
 }
 return {group,update}
}
