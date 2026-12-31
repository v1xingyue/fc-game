import * as T from 'three'
import {weather as w} from './climate'
import {car as c,clamp} from './game'
import type {Road} from './route'
import {sound} from './sound'

export const climateUniforms={atmosphere:{value:new T.Vector4()},twilight:{value:new T.Vector2()},bolt:{value:0},wxTime:{value:0}}
export const skyColor=`
 uniform vec4 atmosphere;
 uniform vec2 twilight;
 uniform float bolt;
 uniform float wxTime;
 vec3 tintSky(vec3 col,vec3 ray){
   float snow=atmosphere.y,overcast=atmosphere.z;
   float y=clamp(ray.y+.3,0.,1.);
   float heightFog=1.-smoothstep(.03,.47,ray.y);
   if(twilight.x>0.){
     vec3 night=mix(vec3(.09,.12,.22),vec3(.025,.04,.1),smoothstep(-.04,.46,ray.y));
     float spark=pow(max(0.,sin(ray.x*137.+ray.z*193.)*sin(ray.y*179.-ray.x*113.)),18.);
     night+=vec3(1.,.86,.62)*spark*smoothstep(.16,.55,ray.y)*(.55+.45*sin(wxTime*2.7+ray.x*40.));
     col=mix(col,night,twilight.x*.9);
   }
   if(twilight.y>0.){
     float horizon=1.-smoothstep(-.03,.38,ray.y);
     vec3 dawn=mix(vec3(.96,.48,.24),vec3(1.,.82,.45),smoothstep(.0,.22,ray.y));
     col=mix(col,dawn,twilight.y*horizon*.72);
   }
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
function festiveEffects(road:Road){
 const {point,sectors,length}=road
 const n=520,mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({toneMapped:false}),n)
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const o=new T.Object3D(),palette=[0xffd166,0xff3b30,0x48e9ff,0xff85c0,0xff9f1c].map(v=>new T.Color(v))
 const parts=Array.from({length:n},()=>({p:new T.Vector3(),v:new T.Vector3(),time:0,max:1,size:.4,kind:0}))
 for(let i=0;i<n;i++)mesh.setColorAt(i,palette[i%palette.length])
 if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 let slot=0,nextBurst=.08,nextFountain=0,nextFlake=0
 function spawn(x:number,y:number,z:number,vx:number,vy:number,vz:number,life:number,size:number,kind:number,col:T.Color){
  const p=parts[slot];mesh.setColorAt(slot,col);slot=(slot+1)%n
  p.p.set(x,y,z);p.v.set(vx,vy,vz);p.time=life;p.max=life;p.size=size;p.kind=kind
 }
 function burst(side?:number){
  sound.firework()
  const s=side??(Math.random()<.5?-1:1)
  const origin=point(c.d+95+Math.random()*135,s*(20+Math.random()*50),34+Math.random()*38)
  const primary=palette[Math.floor(Math.random()*palette.length)],accent=palette[Math.floor(Math.random()*palette.length)]
  for(let i=0;i<60;i++){
   const theta=Math.random()*Math.PI*2,phi=Math.acos(2*Math.random()-1),speed=26+Math.random()*28
   const vx=Math.sin(phi)*Math.cos(theta)*speed,vy=Math.cos(phi)*speed+6,vz=Math.sin(phi)*Math.sin(theta)*speed
   spawn(origin.x,origin.y,origin.z,vx,vy,vz,1.45+Math.random()*.55,.68,0,i%3===0?accent:primary)
  }
 }
 function update(dt:number,reset:boolean){
  if(reset){nextBurst=.08;nextFountain=0;nextFlake=0;parts.forEach(p=>p.time=0)}
  nextBurst-=dt
  if(nextBurst<=0){
   burst(-1)
   if(Math.random()<.65||c.d>11250||c.d>=length)burst(1)
   nextBurst=c.d>11250||c.d>=length?.42+Math.random()*.32:.78+Math.random()*.48
  }
  const nearGate=c.d<140||c.d>length-260||sectors.some(s=>Math.abs(c.d-s.at)<105)
  nextFountain-=dt
  if(nearGate&&nextFountain<=0){
   nextFountain=.035
   for(const side of [-1,1]){
    const p=point(c.d+16+Math.random()*36,side*6.3,.35)
    spawn(p.x,p.y,p.z,(Math.random()-.5)*3.4,14+Math.random()*10,(Math.random()-.5)*3.4,.95+Math.random()*.35,.28,1,palette[Math.random()<.65?0:4])
   }
  }
  nextFlake-=dt
  if(nextFlake<=0){
   nextFlake=.022
   const p=point(c.d+6+Math.random()*36,(Math.random()*2-1)*12,5.5+Math.random()*8)
   spawn(p.x,p.y,p.z,(Math.random()-.5)*2.6,-2.2-Math.random()*1.8,(Math.random()-.5)*2.6,2.1,.42,2,palette[Math.random()<.5?0:1])
  }
  let dirty=false
  parts.forEach((p,i)=>{
   p.time-=dt
   if(p.time>0){
    dirty=true
    if(p.kind===0){
     p.v.multiplyScalar(Math.max(0,1-dt*1.15));p.v.y-=dt*9.5
     p.p.addScaledVector(p.v,dt);o.position.copy(p.p)
     const s=p.size*clamp(p.time/p.max*1.6)
     o.scale.set(s,s,s*6.5);o.lookAt(p.p.x+p.v.x,p.p.y+p.v.y,p.p.z+p.v.z)
    }else if(p.kind===1){
     p.v.y-=dt*14;p.p.addScaledVector(p.v,dt);o.position.copy(p.p)
     const s=p.size*clamp(p.time/p.max*2)
     o.scale.set(s,s,s*4.5);o.lookAt(p.p.x+p.v.x,p.p.y+p.v.y,p.p.z+p.v.z)
    }else{
     p.p.addScaledVector(p.v,dt);o.position.copy(p.p)
     const s=p.size*clamp(p.time*2)
     o.scale.set(s,s*.18,s*1.3);o.rotation.set(p.time*6+i,p.time*9,p.time*5)
    }
   }else o.scale.setScalar(0)
   o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
  })
  if(dirty&&mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  mesh.instanceMatrix.needsUpdate=true
 }
 return {mesh,update}
}
export function sceneEffects(road:Road,newYear=false){
 const {heading,point,length}=road
 const rain=precipitation(false),snow=precipitation(true),marks=trail(road),pieces=fragments(road)
 const festive=newYear?festiveEffects(road):undefined
 const group=new T.Group()
 const beam=new T.PointLight(0xffda9f,0,23,1.6)
 group.add(rain,snow,marks.mesh,pieces.mesh,beam)
 if(festive)group.add(festive.mesh)
 let last=-1
 function update(dt:number){
  const reset=c.d<last;last=c.d
  climateUniforms.atmosphere.value.set(w.rain,w.snow,w.fog,w.wet)
  if(newYear){
   const p=clamp(c.d/length)
   const dawn=clamp((p-.68)/.29)
   const night=clamp(.78+.18*Math.sin(p*Math.PI/.72)-dawn*.78)
   climateUniforms.twilight.value.set(night,dawn*dawn*(3-2*dawn))
  }else climateUniforms.twilight.value.set(0,0)
  climateUniforms.bolt.value=w.flash*w.rain
  climateUniforms.wxTime.value=w.clock
  rain.visible=w.rain>.015;snow.visible=w.snow>.015
  const a=heading(c.d)
  rain.material.uniforms.travel.value.set(Math.sin(a)*c.v,0,-Math.cos(a)*c.v)
  const p=point(c.d+7,c.x*.7,1.83)
  beam.position.set(p.x,p.y,p.z);beam.intensity=Math.max(w.tunnel?35:w.fog*6,climateUniforms.twilight.value.x*14)
  marks.update(reset);pieces.update(dt,reset);festive?.update(dt,reset)
 }
 return {group,update}
}
