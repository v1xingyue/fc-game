import * as T from 'three'
import type {Road} from './route'
import {facade,type PanoramaStyle,type Paint} from './cityMaterials'

type Add=(p:ReturnType<Road['point']>,a:number,w:number,h:number,d:number,color:string,
 geometry?:T.BufferGeometry,material?:T.Material,roll?:number,pitch?:number)=>void

const sites={
 beijing:[120,2330,4100,6040,7150,10080,12960,14740],
 shanghai:[154,2760,4350,7590,9680,11840,14230],
 guangzhou:[150,3300,4170,5840,10810,12860,14600],
 chongqing:[110,1570,3460,5290,8500,11010,12300,14280],
 shenzhen:[160,2010,3920,7270,11720,13920,14760],
 newyear:[110,2180,4120,6280,8620,11380,14840]
}

export function cityscape(style:PanoramaStyle,road:Road,add:Add,random:()=>number,paint:Paint,rock:T.Material){
 const {kind}=style
 const round=new T.CylinderGeometry(1,1,1,12)
 const spire=new T.CylinderGeometry(.16,1,1,8)
 const sphere=new T.SphereGeometry(1,16,10)
 const stone=new T.DodecahedronGeometry(1,0)
 const roof=new T.CylinderGeometry(.55,1,1,4,1,false,Math.PI/4)
 const blade=new T.ConeGeometry(1,1,5)
 const glass=facade(paint,random,true),masonry=facade(paint,random,false)
 const lamps=new T.MeshBasicMaterial()
 const leaf=paint(256,256,c=>{
  for(let i=0;i<135;i++){
   const angle=random()*Math.PI*2,r=Math.sqrt(random())*94
   const x=128+r*Math.cos(angle),y=130+r*Math.sin(angle)
   const light=88+Math.floor(90*(1-y/256)+random()*55)
   c.fillStyle='rgb('+light+','+light+','+light+')'
   for(let j=0;j<42;j++){
    c.beginPath()
    c.ellipse(x+random()*44-22,y+random()*38-19,1+random()*6,1+random()*4,random()*3,0,Math.PI*2)
    c.fill()
   }
  }
 })
 const leaves=new T.MeshLambertMaterial({map:leaf,side:T.DoubleSide,alphaTest:.42})
 // Curved leaf blades radiate from the crown, with drooping tips.
 const frond=new T.PlaneGeometry(1,1,2,10)
 const vertices=frond.attributes.position
 for(let i=0;i<vertices.count;i++){
  const u=vertices.getY(i)+.5
  const width=Math.sin(Math.PI*u)**.7
  const x=vertices.getX(i)
  vertices.setXYZ(i,x*width,1.65*u-2.15*u*u-Math.abs(x)*.33*width,u)
 }
 frond.computeVertexNormals()
 const palmLeaves=new T.MeshLambertMaterial({side:T.DoubleSide})
 const plane=new T.PlaneGeometry()
 const southern=kind==='guangzhou'||kind==='shenzhen'
 const facades={
  beijing:['#b9856d','#ddd1bb','#a4978b'],
  shanghai:['#abc7e1','#ece1d0','#96adce'],
  guangzhou:['#ffe1b0','#f5ccab','#ece8c0'],
  chongqing:['#d49b78','#d4a790','#b6988f'],
  shenzhen:['#93d7d2','#badfe8','#82c2ce'],
  newyear:['#5b73a8','#7d92c4','#4b5a86']
 }[kind]
 const siteDistances=sites[kind]
 const {point,heading,sectorAt}=road
 function isHill(zone:number){
  if(kind==='beijing')return zone>0
  if(kind==='guangzhou')return zone>=2
  if(kind==='shenzhen')return zone===1||zone===2
  return kind==='chongqing'&&zone>=2
 }
 function bank(s:number,d:number){
  const offset=Math.max(0,Math.abs(d)-7)
  const zone=sectorAt(s)
  const hill=isHill(zone)
  const scale=hill?1.18:kind==='chongqing'?.74:.085
  const aspect=Math.tanh(2.4*(Math.sin(s/138)+.63*Math.cos(s/258))*Math.sign(d))
  const relief=aspect*(.83+Math.sin(s/23+d/17)*.14+Math.sin(s*.153+d)*.063)
  const natural=offset*scale*relief-.2
  for(const [from,to] of road.bridges){
   const approach=Math.max(0,from-s,s-to)
   if(approach<40){
    const blend=1-approach/40
    return natural+(-offset*3.8-natural)*blend*blend*(3-2*blend)
   }
  }
  return natural
 }

 function decorate(s:number,sign:number){
  const zone=sectorAt(s),a=heading(s),hill=isHill(zone)
  const at=(d:number,y:number)=>point(s,d*sign,y)
  if(road.onBridge(s)){
   if(s%32===0){
    add(at(4.5,-33),a,1.6,64,3,'#737c79')
    if(kind==='chongqing')add(at(4.4,-7),a,9,.8,32,style.bridge)
   }
   return
  }
  const baseColor=kind==='beijing'?'#a9784e':southern?'#699442':'#8f8258'
  for(let j=0;j<3;j++){
   const d=5.47+random()*1.66,r=.04+random()**3*.19
   add(point(s+random()*2,sign*d,-.11),a+random(),r*1.42,r,r,random()<.48?'#796451':'#a49781',stone)
   if(hill||southern){
    const height=.1+random()**2*.58
    add(point(s+random()*2,sign*d,height*.4-.13),a,.066,height,.06,baseColor,blade,undefined,random()-.5)
   }
  }
  if(s<0||s>road.length)return
  if(!hill&&s%32===0&&s>16){
   const y=bank(s,7.8*sign)
   add(at(7.8,4.3+y),a,.16,8.8,.16,'#465360')
   add(at(6.67,8.58+y),a,2.48,.13,.25,'#58626b')
   add(at(5.75,8.49+y),a,.84,.12,.29,'#ffe2b1',undefined,lamps)
   if(kind==='beijing'||kind==='chongqing'){
    add(at(7.4,5.56+y),a,.51,.65,.51,'#ed3320',sphere)
    add(at(7.4,4.82+y),a,.07,.46,.07,'#ffab39')
    add(at(7.4,6.2+y),a,.28,.13,.28,'#ffae52',round)
   }
  }
  if(hill&&s%4===0&&bank(s,sign*14)>2){
   const r=1.4+random()*4.4
   add(at(8.1+r,bank(s,sign*(8+r))+.25),a+random(),r,r*(1+random()*.75),r*1.18,
    kind==='beijing'?'#e1c1a0':'#bbc0b0',stone,rock,random()*.6)
  }
  const nearSite=siteDistances.some(d=>Math.abs(s-d)<32)
  if(!hill&&s%6===0&&s>18){
   // The crosswise hedge card spans 6.3 m; keep its inner tip behind the rail.
   const d=9.95+random()*.48
   const h=.55+random()*.7
   const y=bank(s,d*sign)
   add(at(d,y+h*.42),a,4.7,h*1.32,1,southern?'#80a951':'#9a9752',plane,leaves)
   add(at(d,y+h*.42),a+Math.PI*.5,6.3,h*1.32,1,southern?'#759747':'#a7a059',plane,leaves)
  }
  if(!nearSite&&s>24&&s%(hill?8:16)===0){
   const d=hill?10+random()*14:9.8+random()*2.2
   const base=bank(s,sign*d)
   const height=hill?4+random()*7:4+random()*3
   const palm=southern&&!hill&&s%48===0
   add(at(d,base+height*.38),a,.31,height*1.3,.31,'#4c3930')
   if(palm){
    for(let j=0;j<13;j++){
     const angle=j*2.4
     add(at(d,base+height),angle,1.22,1.75,2.6+random(),j%2?'#627e31':'#416238',frond,palmLeaves,0,j%2?.15:-.23)
    }
   }else{
    const color=kind==='beijing'?(random()<.53?'#f9a33f':'#ad4e2a'):southern?'#6a9d47':'#8c9d53'
    for(let j=0;j<3;j++){
     add(at(d,base+height),a+j*Math.PI/3,Math.min(height*1.12,d*2-13),height*.96,1,color,plane,leaves)
    }
   }
  }
  if(s%24!==0||nearSite)return
  if(hill&&kind!=='chongqing'){
   if(kind==='beijing'&&zone===1&&sign===1){
    const height=bank(s,20)
    add(at(20,height-.2),a,3.7,8,25,'#b09d82',undefined,rock)
    for(let j=-2;j<=2;j++)add(point(s+j*4,20,height+4.2),a,3.7,1.25,2.6,'#a79880')
   }
   return
  }
  // Leave the river side open along the embankments and the bay.
  if(sign===-1&&((kind==='shanghai'&&zone===3)||(kind==='guangzhou'&&zone===1)||
    (kind==='shenzhen'&&zone===3)||(kind==='chongqing'&&zone===1)))return
  const d=16+random()*9
  const base=bank(s,d*sign)
  const oldTown=kind==='beijing'||kind==='guangzhou'||(kind==='shanghai'&&zone===0)
  const w=8+random()*5,depth=12+random()*6
  const height=oldTown?6+random()*6:14+random()**1.55*(kind==='chongqing'?38:63)
  const color=facades[Math.floor(random()*facades.length)]
  const foundation=kind==='chongqing'?13:hill?12:3
  add(at(d,base+(height-foundation)/2),a,w,height+foundation,depth,color,undefined,oldTown?masonry:glass)
  add(at(d,base+height),a,w+.48,.5,depth+.56,oldTown?'#ead5b7':'#9bafb7')
  if(oldTown){
   if(kind==='beijing'){
    add(at(d,base+height+1.1),a,w*.87,2.4,depth*.81,'#464849',roof)
    add(at(d,base+height+2.28),a,.36,.27,depth*.75,'#807664')
   }else{
    add(at(d-w*.5,base+3.3),a,4,.5,depth+.1,kind==='guangzhou'?'#f3e2b6':'#9f4935')
    for(const end of [-1,0,1]){
     add(point(s+end*depth*.42,(d-w*.5-1.64)*sign,base+.7),a,.48,5,.48,'#eed3ae')
    }
   }
  }else{
   add(at(d,base+height+1.35),a,w*.64,2.6,depth*.63,'#647581')
   add(at(d-w*.5,base+height*.5),a,.18,height,.14,kind==='shenzhen'?'#70fce6':kind==='newyear'?(s%24===0?'#ff3b30':'#ffd166'):'#ffd599',undefined,lamps)
   if(kind==='newyear'){
    // Large festive red-gold light bands on skyscraper facades.
    add(at(d-w*.52,base+height*.62),a,.25,height*.22,depth*.72,s%48===0?'#e02424':'#ffd166',undefined,lamps)
    add(at(d-w*.52,base+height*.34),a,.25,2.2,depth*.85,'#ffd166',undefined,lamps)
    if(s%64===0)add(at(d,base+height+32),a,.65,64,.65,sign>0?'#48e9ff':'#ffd166',spire,lamps,sign*.26)
   }
   if(s%48===0){
    const h=26+random()*54
    add(at(34,base+h*.5-6),a+.1,14,h+12,17,color,undefined,glass)
   }
  }
 }

 function landmark(s:number){
  const index=siteDistances.indexOf(s)
  if(index<0)return
  const a=heading(s),sign=index%2===0?1:-1
  const offset=kind==='beijing'?18:25
  const base=road.onBridge(s)?-25:bank(s,sign*offset)
  const at=(d:number,y:number,t=s)=>point(t,(offset+d)*sign,base+y)
  if(kind==='beijing'||kind==='chongqing'){
   const tiers=kind==='beijing'?2:5
   add(at(0,-1),a,16,12,16,'#bda58c',undefined,rock)
   for(let tier=0;tier<tiers;tier++){
    const size=17-tier*1.75,y=5+tier*4.8
    add(at(0,y+1.63),a,size,3.8,size,'#e28355',undefined,masonry)
    add(at(0,y+4),a,size*.9,2.15,size*.9,kind==='beijing'?'#464c45':'#643129',roof)
    add(at(0,y+3.4),a,size+3,.32,size+3,'#ffae4d',undefined,lamps)
    for(let i=-2;i<=2;i++){
     add(at(i*size*.21,y+1.67,s-size*.51),a,.41,3.64,.48,'#a63621')
    }
   }
  }else if(kind==='shanghai'){
   add(at(0,16),a,2.25,97,2.25,'#ddc7c6',round)
   for(const [y,r] of [[19,8.6],[47,5.6],[63,2.2]]){
    add(at(0,y),a,r,r,r,'#ca577e',sphere)
    add(at(0,y),a,r+.14,1.01,r+.14,'#ffdc9b',round,lamps)
   }
   add(at(0,70),a,.81,20,.81,'#f7c7bb',spire)
   for(const side of [-1,1])add(at(side*4,5),a,1.1,26,1.1,'#e1d5ce',round,undefined,side*.34)
  }else if(kind==='guangzhou'){
   add(at(0,27),a,1.65,76,1.65,'#d1dace',round)
   for(let j=0;j<=18;j++){
    const y=j*3.3,r=2.7+8*(j/18-.54)**2*2
    add(at(0,y),a,r,.35,r,'#f1d9bf',round,lamps)
    for(let k=0;k<8;k++){
     const theta=k*Math.PI/4+j*.16
     add(at(Math.cos(theta)*r,y+1.5,s+Math.sin(theta)*r),a,.36,4,.36,'#e1ded1',undefined,undefined,Math.sin(theta)*.23)
    }
   }
   add(at(0,70),a,.44,19,.44,'#efd7cb',round)
  }else if(kind==='newyear'){
   add(at(0,25),a,9.6,54,9.6,'#8d7c6a',undefined,masonry)
   add(at(0,52),a,10.6,1.1,10.6,'#ffd166',undefined,lamps)
   add(at(0,58),a,7.6,12,7.6,'#1f2638',roof)
   add(at(0,68),a,.55,14,.55,'#ffd166',spire,lamps)
   // Illuminated New Year clock face near the top of the tower.
   add(at(0,44,s-4.88),a,5.6,5.6,.3,'#fff7d4',round,lamps,0,Math.PI/2)
   add(at(0,44.9,s-5.08),a,.28,2.1,.16,'#192030')
   add(at(.75,44,s-5.08),a,1.7,.24,.16,'#192030')
  }else if(s>11400){
   // Port cranes on the run back to Yantian.
   for(const side of [-1,1]){
    add(at(side*5,10),a,1.45,26,2,'#d55327')
    add(at(side*5,24),a,.68,10,.82,'#eb7d41')
   }
   add(at(0,22),a,27,1.85,3,'#df6134')
   add(at(-10,17),a,.1,9,.1,'#272d33')
   add(at(-10,12),a,3,2,5,'#3f8894')
  }else{
   for(const side of [-1,1]){
    const height=side===1?65:49
    add(at(side*6,height*.5-4),a,9,height+8,13,'#87c7db',undefined,glass)
    add(at(side*6,height+.48),a,9.3,.96,13.1,'#83fff6',undefined,lamps)
   }
   add(at(0,37),a,15,2.5,5,'#9daeb8')
   add(at(6,72),a,3.2,15,3.2,'#9abccd',spire)
  }
 }
 return {bank,decorate,landmark}
}
