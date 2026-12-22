import {climateUniforms,skyColor} from './effects'
import * as T from 'three'
import type {Road} from './route'
import type {Stage} from './stages'
import {cityscape} from './cityscape'

let seed=107
function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
export function paint(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){
 const el=document.createElement('canvas');el.width=w;el.height=h
 draw(el.getContext('2d')!)
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 return tex
}
export function cityPanorama(style:NonNullable<Stage['cityStyle']>){
 const palettes={
  beijing:['#567e9e','#f5bf9c','#7d8185'],
  shanghai:['#4a819a','#f0d3bf','#677c90'],
  guangzhou:['#508eaa','#f5e1b8','#557f80'],
  chongqing:['#5c718e','#f0bcb0','#676376'],
  shenzhen:['#3e819d','#b6e0d8','#4b7c8a']
 }
 const [zenith,horizon,shadow]=palettes[style.kind]
 return paint(1024,512,c=>{
  const sky=c.createLinearGradient(0,0,0,512)
  sky.addColorStop(0,zenith);sky.addColorStop(.59,horizon)
  sky.addColorStop(.81,shadow);sky.addColorStop(1,'#2a434b')
  c.fillStyle=sky;c.fillRect(0,0,1024,512)
  for(let layer=0;layer<3;layer++){
   c.fillStyle=shadow
   c.globalAlpha=.18+.11*layer
   c.beginPath()
   c.moveTo(0,512)
   for(let x=0;x<=1024;x+=8){
    const noise=Math.sin(x*.013+layer)+.45*Math.cos(x*.031-layer)+.2*Math.sin(x*.086)
    const lowland=style.kind==='shanghai'
    const height=(lowland?9:20)+layer*(lowland?3:7)
    c.lineTo(x,306+layer*11+noise*height)
   }
   c.lineTo(1024,512);c.closePath();c.fill()
  }
  if(style.kind!=='beijing'){
   c.globalAlpha=.34;c.fillStyle=shadow
   for(let x=0;x<1024;x+=9){
    const cluster=.6+.4*Math.cos(x*.009)+.18*Math.sin(x*.08)
    const height=Math.max(4,cluster*(22+20*Math.sin(x*.96)**4))
    c.fillRect(x,313-height,4+3*Math.sin(x*.015)**2,height)
   }
  }
  c.globalAlpha=1
 })
}
function texture(road:boolean){
 const tex=paint(1024,1024,c=>{
  c.fillStyle=road?'#ae8965':'#968064';c.fillRect(0,0,1024,1024)
  for(let i=0;i<16000;i++){
   const size=random()**4*75+1
   c.fillStyle=random()>.5?'#3726140d':'#ffe2bc0b'
   c.beginPath();c.ellipse(random()*1024,random()*1024,size*(road?.35:1),size,0,0,7);c.fill()
  }
  if(road){
   for(const x of [175,326,395,536,619,707,865]){
    for(let j=0;j<170;j++){
     c.fillStyle=random()>.32?'#2214110c':'#ffe8ca0a'
     c.fillRect(x+(random()+random()-1)*73,0,random()*7,1024)
    }
   }
   for(let i=0;i<5;i++){
    c.strokeStyle='#39221426';c.lineWidth=7
    c.beginPath()
    for(let y=0;y<=1024;y+=8)c.lineTo(100+i*196+19*Math.sin(y*Math.PI/512),y)
    c.stroke()
   }
  }
  const pixels=c.getImageData(0,0,1024,1024),d=pixels.data
  for(let i=0;i<d.length;i+=4){
   const val=(random()+random()-1)*(road?60:100)
   for(let j=0;j<3;j++)d[i+j]+=val
  }
  c.putImageData(pixels,0,0)
  for(let i=0;i<52000;i++){
   const x=random()*1024,y=random()*1024,r=random()**3*(road?2.8:7)*(road&&x>100&&x<920?.6:1)+.4
   c.fillStyle='#3723156a';c.fillRect(x,y,r*1.5,r)
   c.fillStyle=random()>.5?'#ffe7b3a0':'#68564aa0';c.fillRect(x,y-1,r,r*.64)
  }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
type Pos=ReturnType<Road['point']>
type Piece=[T.BufferGeometry,T.Material,T.Matrix4,T.Color]
const white=new T.Color('white')
function label(text:string,bg:string,w=1024,h=128){
 const map=paint(w,h,c=>{
  c.fillStyle=bg;c.fillRect(0,0,w,h)
  c.fillStyle='white';c.font='italic 1000 '+h*.74+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h*.55,w*.92)
 })
 return new T.MeshBasicMaterial({map,side:T.DoubleSide})
}
function citySurface(color:string,road:boolean){
 const tex=paint(256,256,c=>{
  c.fillStyle=color;c.fillRect(0,0,256,256)
  for(let i=0;i<14000;i++){
   c.fillStyle=random()<.52?'#070b121b':'#c5cdd31b'
   c.fillRect(random()*256,random()*256,random()*2+.25,random()*4+.25)
  }
  if(road){
   c.fillStyle='#e8e1cb'
   c.fillRect(14,0,3,256);c.fillRect(239,0,3,256)
   c.fillStyle='#d9aa46';c.fillRect(126,24,3,109)
  }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}
function rockFace(){
 const tex=paint(512,512,c=>{
  const values=Float32Array.from({length:256*256},()=>random())
  const sample=(x:number,y:number)=>values[(x&255)+256*(y&255)]
  const noise=(x:number,y:number)=>{
   const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j
   return ((1-u)*sample(i,j)+u*sample(i+1,j))*(1-v)+((1-u)*sample(i,j+1)+u*sample(i+1,j+1))*v
  }
  const data=c.createImageData(512,512)
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   let val=0
   const offset=17*noise(x/40,y/70)+6*noise(x/9,y/18)
   for(let k=1;k<96;k*=2)val+=(Math.abs(noise((x+offset)*k/81,(y-x*.32+offset)*k/35)-.5)-.23)*205/Math.pow(k,.46)
   const idx=(y*512+x)*4
   val+=random()*48-24
   data.data.set([Math.max(0,129+val),Math.max(0,120+val),Math.max(0,116+val),255],idx)
  }
  c.putImageData(data,0,0)
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return new T.MeshLambertMaterial({map:tex})
}
export function buildTrack(sky:T.Texture,stage:Stage){
 const {heading,point,inTunnel,tunnels,onBridge,bridges,length,sectors,sectorAt}=stage.road
 const style=stage.cityStyle
 seed=107
 const world=new T.Group()
 const rock=style?undefined:rockFace()
 const flat=new T.MeshLambertMaterial(),light=new T.MeshBasicMaterial()
 const asphalt=new T.MeshLambertMaterial({map:style?citySurface(style.asphalt,true):texture(true),vertexColors:true,side:T.DoubleSide})
 asphalt.defines={USE_UV_ROAD:1}
 const water=style?new T.MeshLambertMaterial({color:'#447c86',side:T.DoubleSide}):undefined
 const earth=new T.MeshLambertMaterial({map:style?citySurface(style.ground,false):texture(false),vertexColors:true,side:T.DoubleSide})
 const chevron=new T.MeshBasicMaterial({map:paint(128,128,c=>{
  c.fillStyle='#ff5105';c.fillRect(0,0,128,128);c.fillStyle='white'
  c.beginPath();for(const [x,y] of [[12,0],[69,0],[119,64],[69,128],[12,128],[62,64]])c.lineTo(x,y)
  c.fill()
 }),side:T.DoubleSide})
 const banner=label('APEX   RALLY','#f74d12',768,180)
 const box=new T.BoxGeometry(),plane=new T.PlaneGeometry(),stone=new T.DodecahedronGeometry(1,0),pine=new T.ConeGeometry(1,1,7)
 const dummy=new T.Object3D()
 let list:Piece[]=[]
 function add(p:Pos,a:number,x:number,y:number,z:number,col:string,geo:T.BufferGeometry=box,mat:T.Material=flat,rz=0,rx=0){
  dummy.position.set(p.x,p.y,p.z);dummy.scale.set(x,y,z);dummy.rotation.set(rx,-a,rz,'YXZ');dummy.updateMatrix()
  list.push([geo,mat,dummy.matrix.clone(),col==='#fff'?white:new T.Color(col)])
 }
 const city=style?cityscape(style,stage.road,add,random):undefined
 function panels(geometry:T.BufferGeometry,material:T.Material,group:T.Group){
  const m=new T.Mesh(geometry,material);group.add(m)
 }
 for(let start=-160;start<length+240;start+=160){
  const group=new T.Group();group.name=String(start)
  world.add(group)
  list=[]
  function strip(offsets:number[],road=false){
   const pos:number[]=[],uv:number[]=[],colors:number[]=[],ind:number[]=[]
   const n=offsets.length
   for(let s=start;s<=start+160;s+=2){
    for(const [i,d] of offsets.entries()){
     const edge=Math.abs(d),dist=edge-5.4,dir=Math.sign(d)
     const bank=-dir*(Math.sin(s*.0037+.3)+.6*Math.cos(s*.009))
     const cliff=onBridge(s)?-2.3:Math.tanh((bank-.1)*5)
     const rough=Math.sin(s*.15+d)*.081+Math.sin(s*.032)*.19+.73
     const height=road?-.008*d*d/5:dist<2?-.047-dist*.055:dist*(rough+Math.sin(s*.38+d)*.036)*cliff-.47
     const p=point(s,d,city&&!road&&dist>=2?city.bank(s,d):height)
     pos.push(p.x,p.y,p.z);uv.push(road?(d+5.4)/10.8:d/6,s/(road?11:6))
     const k=1+Math.sin(s*.07)*.06+Math.cos(s*.134)*.045
     const shade=style?.91+random()*.11:road?(edge>4.8?.54+random()*.28:.88+random()*.08):(.7+random()*.52)
     const value=shade*k*(inTunnel(s)?.24:onBridge(s)?.68:1)
     const zone=sectorAt(s)
     if(!style&&!road&&zone===1){colors.push(value*.57,value*.88,value*.52)}
     else if(!style&&!road&&zone===2)colors.push(value*1.18,value*1.64,value*2.23)
     else
     colors.push(value, value*(road?1:1.04),value*(road?1:1.12))
     const idx=pos.length/3-1
     if(s>start&&i>0)ind.push(idx-n-1,idx-n,idx,idx,idx-1,idx-n-1)
    }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ind);g.computeVertexNormals()
   panels(g,road?asphalt:earth,group)
  }
  strip([-5.4,-5,-4.5,-3,-1,0,1,3,4.5,5,5.4],true)
  for(const dir of [-1,1])strip([5.4,6.1,7.25,9,13,19,28,39].map(x=>dir*x))
  if(water)for(const [from,to] of bridges){
   const first=Math.max(start,from),last=Math.min(start+160,to)
   if(first>=last)continue
   const y=Math.min(point(from).y,point(to).y)-(style?.kind==='chongqing'?47:25)
   const corners=[point(first,-85),point(first,85),point(last,-85),point(last,85)]
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(corners.flatMap(p=>[p.x,y,p.z]),3))
   geometry.setIndex([0,1,2,1,3,2]);geometry.computeVertexNormals()
   panels(geometry,water,group)
  }
  for(let s=start;s<start+160;s+=2){
   if(!inTunnel(s))city?.landmark(s)
   const a=heading(s),curvature=heading(s+8)-heading(s-8)
   const inside=inTunnel(s),zone=sectorAt(s)
   const forest=zone===1,ice=zone===2
   for(const sign of [-1,1]){
    const at=(d:number,h:number,t=s)=>point(t,d*sign,h)
    const uphill=sign*(Math.sin(s*.0037+.3)+.6*Math.cos(s*.009))<-.1
    if(onBridge(s)){
     city?.decorate(s,sign)
     const paint=style?.bridge??(ice?'#2a617c':zone===3?'#bf7021':'#a83924')
     const y1=at(6.42,0),y2=at(6.42,0,s+2)
     const tilt=Math.atan2(y2.y-y1.y,2)
     add(at(6.44,.45,s+1),a,.42,1.15,2.09,'#454950',box,flat,0,tilt)
     add(at(6.45,1,s+1),a,.51,.14,2.09,s%8<4?'#ece3ce':paint,box,flat,0,tilt)
     add(at(6.48,9.15,s+1),a,.53,.48,2.15,paint,box,flat,0,tilt)
     if(s%16===0){
      add(at(6.48,4.58),a,.63,9.7,.61,paint)
      add(at(3.25,9.14),a,6.58,.52,.61,paint)
      add(at(5.22,7.98),a,3.64,.36,.56,paint,box,flat,-sign*.74)
      add(at(4.9,8.76),a,1.55,.14,.43,'#ffebc5',box,light)
     }
     if(s%8===4)add(at(6.49,5),a,.34,.38,11.94,paint,box,flat,0,tilt+(s%16===4?.79:-.79))
     if(s%4===0)add(at(6.13,.72),a,.08,.26,.15,'#ff591f',box,light)
     continue
    }
    if(inside){
     add(at(7.5,3),a,1,8,2.1,'#383d41')
     add(at(4,7),a,8,1,2.1,'#191f25')
     add(at(6.8,.65),a,.45,1.4,2.1,s%8?'#272b31':'#f3511a')
     if(!(s%12)){add(at(4.5,6.4),a,.42,.18,5,'#ffbd71',box,light);add(at(6.9,3.7),a,.3,5.7,.5,'#867769')}
     continue
    }
    if(!(s%8)){
     add(at(6.18,.46),a,.14,1.16,.17,'#ece0c3')
     add(at(6.18,.83),a,.152,.25,.183,'#181d23')
     add(at(6.18,.86,s-.1),a,.097,.11,.03,sign<0?'#fff':'#ff3d09',box,light)
    }
    if((city||!uphill||curvature*sign<-.08)&&s>25&&s<length-30){
     const p=at(6.46,.54,s+1),prev=at(6.46,0),next=at(6.46,0,s+2)
     const size=Math.hypot(next.x-prev.x,next.z-prev.z)
     const tilt=Math.atan2(next.y-prev.y,size)
     add(p,heading(s+1),.14,.35,size+.09,'#777e83',box,flat,0,tilt)
     add(at(6.46,.71,s+1),heading(s+1),.16,.055,size+.09,'#e5d7bb',box,flat,0,tilt)
     if(s%4===0)add(at(6.55,.22),a,.2,1,.22,'#55585b')
    }
    if(curvature*sign<-.1&&s%16===0){
     add(at(6.54,.64),a,.11,1.33,.11,'#332c29')
     add(at(6.54,1.9,s-.13),a+(sign===1?Math.PI:0),1.32,1.32,1,'#fff',plane,chevron)
    }
    if((sectors.some(sec=>s>=sec.at-8&&s<sec.at+54)||s>length-85&&s<length+15)&&s%12===0){
     add(at(6.9,2.4),a,.09,5.4,.09,'#23242a')
     add(at(7.47,3.1),a,3.92,.98,1,'#fff',plane,banner,-Math.PI/2)
     add(at(6.4,.29),a,.75,.9,2.2,s%24?'#f74d15':'#dad6c6')
    }
    if(city){city.decorate(s,sign);continue}
    if(uphill&&random()<(forest?.23:.68)){
     const r=2+random()*5
     add(at(8.2+r*.84,r*.53),a+random(),r*.94,r*(1+random()),r,ice?'#d6e8ff':zone===3?'#e1986a':'#bbb3ad',stone,rock,random()*.55)
    }
    if(s>90&&s<length-70&&random()<(forest?.8:ice?.071:uphill?.42:.068)){
     const d=9+random()*(forest?6:12),h=(forest?7:3)+random()*9,base=uphill?(d-5)*.64:-(d-5)*.82
     add(at(d,base+h*.33),a,.27,h,.27,'#453027')
     for(let j=0;j<4;j++)add(at(d,base+h*(.33+j*.16)),a+random(),h*(.22-j*.032),h*.56,h*(.207-j*.031),ice?'#d8ecf1':j===3?'#414a32':'#25352e',pine)
    }
    for(let j=0;j<5;j++){
     const r=.025+random()**3*.32,d=5.2+random()*2.5
     add(at(d,-.085,s+random()*2),a+random(),r*1.8,r,r*1.35,random()<.5?'#8d7762':'#624f44',stone)
    }
    for(let j=0;j<8;j++){
     const d=5.45+random()*2,t=s+random()*2,r=.1+random()**2*.64
     add(at(d,r*.3-.11,t),a,.065,r,.04,random()>.3?'#ad873b':'#68612b',pine,flat,random()*1.5-.75)
    }
   }
  }
  const batches=new Map<string,Piece[]>()
  for(const piece of list){
   const key=piece[0].id+':'+piece[1].id
   if(!batches.has(key))batches.set(key,[])
   batches.get(key)!.push(piece)
  }
  for(const pieces of batches.values()){
   const [geo,mat]=pieces[0],mesh=new T.InstancedMesh(geo,mat,pieces.length)
   pieces.forEach(([, ,matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
   group.add(mesh)
  }
 }
 for(const s of [12,length,...tunnels.map(pair=>pair[0]),...sectors.slice(1).map(z=>z.at)]){
  const g=new T.Group(),p=point(s);g.position.set(p.x,p.y,p.z);g.rotation.y=-heading(s)
  const portal=inTunnel(s),finish=s===length,gate=sectors.findIndex(z=>z.at===s)
  function block(x:number,y:number,z:number,w:number,h:number,d:number,color:string){
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color}))
   mesh.position.set(x,y,z);g.add(mesh)
  }
  for(const sign of [-1,1]){
   block(sign*(portal?10:6.46),3,0,portal?6:1,8,1.35,'#242630')
   for(let j=0;j<3;j++)block(sign*6.44,j*.9+1,.716,1,.51,.1,'#fa4914')
  }
  block(0,6.33,0,portal?26:14,1.86,1.34,'#1c2632')
  const face=new T.Mesh(new T.PlaneGeometry(13.8,1.66),label(portal?(style?'▲   TUNNEL':'▲   SUMMIT   PASS'):finish?'▧   FINISH   ▧':gate>0?sectors[gate].name:stage.name,finish?'#f04a12':'#131e27'))
  face.position.set(0,6.33,.68);g.add(face)
  if(!portal&&gate<0)for(let j=-10;j<10;j++)for(let i=0;i<2;i++)block(j*.54+.27,.027,i*.54,.54,.01,.54,(i+j)%2?'#15191c':'#fff')
  g.name=String(s);world.add(g)
 }
 // Blend distant geometry into the same panorama used by the sky dome.
 const configured=new Set<T.Material>()
 world.traverse(node=>{
  if(!(node instanceof T.Mesh)||configured.has(node.material))return
  const mat:T.Material=node.material
  configured.add(mat)
  mat.onBeforeCompile=shader=>{
   shader.uniforms.panorama={value:sky}
   Object.assign(shader.uniforms,climateUniforms)
   shader.vertexShader='varying vec3 toGround;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    toGround=inverseTransformDirection(mvPosition.xyz,viewMatrix)*length(mvPosition.xyz);
   `)
   shader.fragmentShader=skyColor+'uniform sampler2D panorama; varying vec3 toGround;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
    float distanceToCamera=length(toGround);
    float haze=atmosphere.z;
    vec3 air=mix(vec3(.325,.421,.502),vec3(.657,.724,.79),atmosphere.y);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,air,haze*.8*smoothstep(12.,137.,distanceToCamera));
    gl_FragColor.rgb+=bolt*.13;
    #ifdef USE_UV_ROAD
      float edge=smoothstep(.28,.52,abs(vMapUv.x-.5));
      float grain=texture2D(map,vMapUv*vec2(.8,1.4)).r;
      float sheen=smoothstep(.14,.43,grain)*(.18+.15*edge);
      float farShine=1.-smoothstep(.02,.28,abs(normalize(toGround).y));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.43,.53,.63),atmosphere.x*sheen*(1.+farShine));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.79,.83,.89),atmosphere.y*(.18+edge*.48+grain*.22));
    #endif
    if(distanceToCamera> ${style?'125.':'70.'}){
      vec3 ray=normalize(toGround);
      float u=.54+atan(ray.x,-ray.z)/3.1415926;
      float v=.412+asin(ray.y)*.88;
      vec3 bg=texture2D(panorama,vec2(1.-abs(mod(u,2.)-1.),clamp(v,.001,.999))).rgb;
      gl_FragColor.rgb=mix(gl_FragColor.rgb,sRGBTransferOETF(vec4(tintSky(bg,ray),1.)).rgb,smoothstep(${style?'125.,620.':'70.,235.'},distanceToCamera));
    }
   `)
  }
 })
 return world
}
