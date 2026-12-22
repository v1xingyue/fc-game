import * as T from 'three'
import type {Road} from './route'
import {paint} from './terrain'

export function skyTrack(road:Road){
 const {point,length,frame}=road
 if(!frame)throw Error('Missing track orientation')
 const root=new T.Group()
 const surface=paint(1024,1024,c=>{
  c.fillStyle='#354053';c.fillRect(0,0,1024,1024)
  for(let i=0;i<62000;i++){
   c.fillStyle=i%2?'#00081724':'#c0d9ee17'
   c.fillRect(Math.random()*1024,Math.random()*1024,2,Math.random()*6)
  }
  for(const x of [258,388,636,766]){
   const g=c.createLinearGradient(x-50,0,x+50,0)
   g.addColorStop(0,'#08122200');g.addColorStop(.5,'#08122255');g.addColorStop(1,'#08122200')
   c.fillStyle=g;c.fillRect(x-50,0,100,1024)
  }
  for(const x of [0,968]){
   c.fillStyle='#fc5515';c.fillRect(x,0,56,1024)
   c.fillStyle='#fff3dc'
   for(let y=0;y<1024;y+=256)c.fillRect(x,y,56,128)
  }
  c.fillStyle='#d5ebef';for(const x of [83,932])c.fillRect(x,0,9,1024)
  c.fillRect(506,0,12,330);c.fillRect(506,512,12,330)
  c.fillStyle='#141e2a';c.fillRect(0,0,1024,4)
 })
 surface.wrapT=T.RepeatWrapping
 const asphalt=new T.MeshStandardMaterial({map:surface,emissiveMap:surface,emissive:0x989898,side:T.DoubleSide,roughness:.8})
 const steel=new T.MeshStandardMaterial({color:0x24344e,side:T.DoubleSide})
 const orange=new T.MeshStandardMaterial({color:0xff561a,side:T.DoubleSide,emissive:0x491400})
 const light=new T.MeshBasicMaterial({color:0x64f6ff,side:T.DoubleSide})
 const white=new T.MeshBasicMaterial({color:0xfff4d9,side:T.DoubleSide})
 const cube=new T.BoxGeometry(),hoop=new T.TorusGeometry(10,.42,8,48)
 const inner=new T.TorusGeometry(9.54,.105,6,48)
 const vec=(d:number,x=0,h=0)=>new T.Vector3().copy(point(d,x,h))
 for(let start=-200;start<length+400;start+=200){
  const group=new T.Group()
  group.name=String(start+100);root.add(group)
  const boxes=new Map<T.Material,T.Matrix4[]>()
  function beam(a:T.Vector3,b:T.Vector3,size:number,mat:T.Material){
   const axis=b.clone().sub(a)
   const m=new T.Matrix4().compose(a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),axis.clone().normalize()),new T.Vector3(size,size,axis.length()))
   if(!boxes.has(mat))boxes.set(mat,[])
   boxes.get(mat)!.push(m)
  }
  function strip(x:number,y:number,u:number,v:number,material:T.Material){
   const pos=[],uv=[],indices=[]
   for(let i=0;i<=200;i++){
    const d=start+i,k=i*2
    pos.push(...vec(d,x,y).toArray(),...vec(d,u,v).toArray())
    uv.push(0,d/16,1,d/16)
    if(i)indices.push(k-2,k-1,k,k,k-1,k+1)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(indices);geo.computeVertexNormals()
   group.add(new T.Mesh(geo,material))
  }
  strip(-7,0,7,0,asphalt)
  strip(-7,-.7,7,-.7,steel)
  for(const s of [-1,1]){
   strip(s*7,-.72,s*7,.36,orange)
   strip(s*6.96,.34,s*6.96,.47,light)
   strip(s*7,.92,s*7,1.14,steel)
   strip(s*6.97,1.04,s*6.97,1.12,white)
   strip(s*5,-1.8,s*5,-.69,orange)
   for(let d=start;d<start+200;d+=5){
    beam(vec(d,s*7),vec(d,s*7,1.16),.18,steel)
    if(d%10===0)beam(vec(d,s*7,-.45),vec(d,s*4.9,-1.65),.38,steel)
    if(d%20===0)beam(vec(d,s*7,1.14),vec(d,s*7,1.85),.18,light)
   }
  }
  for(let d=start;d<start+200;d+=40){
   const q=frame(d),up=new T.Vector3(0,1,0).applyQuaternion(q)
   if(up.y>.95&&Math.abs(road.slope(d))<.22){
    const top=vec(d,0,-1.4),foot=top.clone();foot.y=-88
    beam(foot,top,3,steel)
    for(const s of [-1,1])beam(vec(d,s*5,-1),top.clone().add(new T.Vector3(0,-9,0)),1.2,orange)
   }
   if(road.notes.some(n=>n.id>=10&&d>=n.at-20&&d<n.end)){
    for(const [geo,mat] of [[hoop,orange],[inner,light]] as const){
     const ring=new T.Mesh(geo,mat)
     ring.position.copy(vec(d,0,3));ring.quaternion.copy(q);group.add(ring)
    }
   }
  }
  for(const d of [10,length])if(d>=start&&d<start+200){
   for(const s of [-1,1])beam(vec(d,s*7),vec(d,s*7,7.2),.88,orange)
   const banner=paint(1536,224,c=>{
    c.fillStyle='#101d30';c.fillRect(0,0,1536,224)
    c.fillStyle='#78ffff';c.fillRect(0,210,1536,14)
    c.fillStyle='white';c.font='italic 900 124px sans-serif';c.textAlign='center'
    c.fillText(d===length?'FINISH':'SS 07   凌空飞环',768,156)
    for(const x of [0,1312])for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)c.fillRect(x+i*56,j*56,56,56)
   })
   const gate=new T.Mesh(new T.PlaneGeometry(16,2.3),new T.MeshBasicMaterial({map:banner,side:T.DoubleSide}))
   gate.position.copy(vec(d,0,6.1));gate.quaternion.copy(frame(d));group.add(gate)
   const grid=new T.InstancedMesh(new T.PlaneGeometry(.5,.5),white,84)
   const tile=new T.Object3D()
   for(let i=0;i<28;i++)for(let j=0;j<3;j++){
    tile.position.copy(vec(d+j*.5,i*.5-6.75,.012))
    tile.quaternion.copy(frame(d));tile.rotateX(-Math.PI/2);tile.updateMatrix()
    grid.setMatrixAt(3*i+j,tile.matrix)
    grid.setColorAt(3*i+j,new T.Color((i+j)%2?0xffffff:0x101721))
   }
   group.add(grid)
  }
  for(const [mat,items] of boxes){
   const batch=new T.InstancedMesh(cube,mat,items.length)
   items.forEach((m,i)=>batch.setMatrixAt(i,m));group.add(batch)
  }
 }
 // Offshore basalt stacks give the inverted camera a fixed horizon and scale.
 const sea=new T.Mesh(new T.PlaneGeometry(5000,6000),new T.MeshStandardMaterial({color:0x27869a,roughness:.37}))
 sea.rotation.x=-Math.PI/2;sea.position.set(0,-80,-1500)
 const islands=new T.InstancedMesh(new T.CylinderGeometry(.28,1,1,7),new T.MeshStandardMaterial({flatShading:true}),320)
 for(let i=0;i<320;i++){
  const z=200-i*11,h=48+114*(.5+.5*Math.sin(i*.52))+48*Math.sin(i*6.1)
  const x=(i%2?1:-1)*(275+145*Math.sin(i*7.7)**2)
  islands.setMatrixAt(i,new T.Matrix4().makeScale(40+i%53,h,55).setPosition(x,h/2-85,z))
  islands.setColorAt(i,new T.Color().setHSL(.54,.22,.22+.11*Math.sin(i)))
 }
 root.add(sea,islands)
 return root
}
