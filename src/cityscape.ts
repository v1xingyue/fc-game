import * as T from 'three'
import type {Road} from './route'
import type {Stage} from './stages'

type CityStyle=NonNullable<Stage['cityStyle']>
type Add=(p:ReturnType<Road['point']>,a:number,w:number,h:number,d:number,color:string,
 geometry?:T.BufferGeometry,material?:T.Material,roll?:number,pitch?:number)=>void

export function cityscape(style:CityStyle,road:Road,add:Add,random:()=>number){
 const round=new T.CylinderGeometry(1,1,1,12)
 const sphere=new T.SphereGeometry(1,12,8)
 const roof=new T.CylinderGeometry(.5,1,1,4,1,false,Math.PI/4)
 const {kind}=style
 const green=kind==='guangzhou'||kind==='shenzhen'
 const skyline=kind==='shanghai'||kind==='shenzhen'
 const palettes={
  beijing:['#b78a66','#a99b86','#7b6a59'],
  shanghai:['#738c9c','#a5a6a1','#466077'],
  guangzhou:['#d2ba92','#c8976f','#adb498'],
  chongqing:['#a89a89','#765e55','#95877c'],
  shenzhen:['#638b98','#85a8ad','#496782']
 }
 function bank(s:number,d:number){
  const offset=Math.max(0,Math.abs(d)-7)
  const urbanFactor=kind==='beijing'?Math.min(1,Math.max(.18,(s-220)/550)):
   kind==='shanghai'?.48:kind==='chongqing'?1:Math.min(1,Math.max(.28,(s-490)/710))
  const steepness=kind==='chongqing'?1.28:kind==='beijing'?.92:green?.73:.28
  const aspect=Math.tanh(2.1*(Math.sin(s/108)+.7*Math.cos(s/231))*Math.sign(d))
  const natural=(Math.min(19,offset)*steepness*aspect+Math.min(13,offset)*.16*Math.sin(s/17+d/21))*urbanFactor-.2
  for(const [from,to] of road.bridges){
   const approach=Math.max(0,from-s,s-to)
   if(approach<36){
    const blend=1-approach/36
    return natural+(Math.max(-64,-offset*3.6)-natural)*blend*blend*(3-2*blend)
   }
  }
  return natural
 }
 function decorate(s:number,sign:number){
  const zone=road.sectorAt(s), a=road.heading(s), point=road.point
  const at=(d:number,y:number,t=s)=>point(t,d*sign,y)
  if(s%24===0){
   add(at(7.7,4.1),a,.19,8.2,.19,'#68737c')
   add(at(6.65,8.12),a,2.3,.16,.28,'#4a5962')
   add(at(5.68,7.95),a,.57,.16,.42,'#f8d8a7')
  }

  const distance=kind==='chongqing'?19:22
  const offset=distance+random()*7
  const base=bank(s,offset*sign)
  const block=(w:number,h:number,d:number,y:number,col:string)=>{
   add(at(offset,y),a,w,h,d,col)
  }
  if(road.onBridge(s)){
   if(s%32===0){
    add(at(4.5,-19),a,1.6,38,3,'#737c79')
    if(kind==='chongqing')add(at(4.4,-7),a,9,.8,32,style.bridge)
   }
   return
  }
  if(s%24!==0)return
  const urban=(skyline&&!(kind==='shenzhen'&&zone===2))||
   (kind==='chongqing'&&zone<3)||zone===0
  if(urban){
   const width=7+random()*4,depth=9+random()*6
   const height=skyline?15+Math.pow(random(),1.5)*54:kind==='chongqing'?15+random()*30:4+random()*5
   const color=palettes[kind][Math.floor(random()*3)]
   block(width,height+3,depth,base+(height-3)/2,color)
   if(kind==='beijing'&&zone===0){
    add(at(offset,base+height+1),a,6.3,2.5,depth*.9,'#565552',roof)
    block(width+1,.5,depth+.8,base+height,'#464748')
    for(let y=0;y<3;y++)add(at(offset-width*.5-.08,base+y+2),a,.19,.46,depth*.62,'#634333')
   }else{
    if(kind==='guangzhou'){
     add(at(offset-3,base+2.3),a,9,1,depth+.8,'#d6c49d')
     for(const end of [-1,1]){
      add(at(offset-7,base+1.35,s+end*depth*.39),a,.65,3.9,.65,'#d6bb8b')
     }
    }
    const spacing=skyline?3.7:3
    for(let y=3;y<height-1;y+=spacing){
     add(at(offset-width*.502,base+y),a,.12,.65,depth*.83,skyline?'#b5d8dd':'#374754')
     add(at(offset,base+y,s-depth*.505),a,width*.8,.64,.1,skyline?'#a7c7d2':'#35444b')
    }
    block(width*.62,1.9,depth*.58,base+height+.85,color)
    if(skyline&&s%48===0&&Math.abs(road.heading(s+10)-road.heading(s-10))<.1){
     const backHeight=19+random()*55
     add(at(offset+20,base+backHeight*.5),a+.1,12,backHeight,14,palettes[kind][(s/48)%3])
     for(let y=6;y<backHeight;y+=4.2)add(at(offset+13.9,base+y),a+.1,.15,.5,12,'#85a4ad')
    }
   }
  }else{
   const treeHeight=5+random()*8
   add(at(offset,base+treeHeight*.42),a,.38,treeHeight,.38,'#554338',round)
   for(let j=-1;j<=1;j++){
    add(at(offset+j*1.8,base+treeHeight+j*.28,s+j*1.9),a,2.7,2.2,2.45,green?'#3e6847':'#56634b',sphere)
   }
   if(kind==='beijing'&&zone===1){
    const wall=offset-6, foundation=bank(s,wall*sign)
    add(at(wall,foundation+1.35),a,2.4,4,22,'#a39b86')
    for(let j=-2;j<=2;j++)add(at(wall,foundation+3.75,s+j*4),a,2.4,.85,2.4,'#9c9482')
   }
  }
 }

 function landmark(s:number){
  const sites:Record<CityStyle['kind'],number[]>={
   beijing:[72,1100],shanghai:[72,2470],guangzhou:[64,1086],chongqing:[100,3260],shenzhen:[100,1036]
  }
  const index=sites[kind].indexOf(s)
  if(index<0)return
  const a=road.heading(s),sign=index===0?1:-1
  const offset=kind==='beijing'?18:34,base=bank(s,sign*offset)
  const at=(d:number,y:number,t=s)=>road.point(t,(offset+d)*sign,base+y)
  if(kind==='beijing'){
   add(at(0,1.9),a,15,8.6,15.5,'#a89a83')
   add(at(0,8),a,11,5,11,'#a33e2b')
   add(at(0,11.7),a,11,3.5,11,'#454d47',roof)
   add(at(0,10.2),a,13,.8,13,'#433d32')
   for(let i=-2;i<=2;i++)add(at(i*1.85,8,s-5.51),a,.92,2.2,.12,'#e4ad63')
  }else if(kind==='shanghai'){
   add(at(0,29),a,2.5,62,2.5,'#ecdedf',round)
   add(at(0,23),a,8.2,8.2,8.2,'#c55a89',sphere)
   add(at(0,46),a,5.2,5.2,5.2,'#d56a96',sphere)
   add(at(0,65),a,.58,13,.58,'#f0d5e1',round)
   for(const side of [-1,1])add(at(side*3.5,8),a,.96,18,1,'#d8cbd0',round,undefined,side*.37)
  }else if(kind==='guangzhou'){
   add(at(0,30),a,2.1,65,2.1,'#dce4de',round)
   for(let i=0;i<14;i++){
    const y=i*4.2,r=3.1+4.4*Math.abs(i/13-.56)
    add(at(0,y),a,r,.32,r,'#e9dbc9',round)
    for(const side of [-1,1]){
     const twist=i*.49
     add(at(side*Math.cos(twist)*r,y+2,s+side*Math.sin(twist)*r),a,.36,5.6,.36,'#aec3c0',round,undefined,side*.28)
    }
   }
   add(at(0,65),a,.42,13,.42,'#ebc9bb',round)
  }else if(kind==='chongqing'){
   for(let tier=0;tier<5;tier++){
    const size=20-tier*2.2
    add(at(3-tier,3+tier*4.5),a,size,6,16-tier*1.4,'#794b39')
    add(at(3-tier,6+tier*4.5),a,size+2,.94,16-tier*1.4,'#d88e43')
    add(at(3-tier,4+tier*4.5,s-8+tier*.7),a,size*.8,.5,.12,'#f5d18b')
   }
  }else{
   for(const side of [-1,1]){
    add(at(side*6,25),a+side*.12,8,54,8,'#568d9d')
    add(at(side*6,53),a+side*.12,8,2,8,'#afddd9')
    for(let y=4;y<50;y+=3.6)add(at(side*6,y,s-4.1),a+side*.12,7.8,.54,.25,'#c6e1df')
   }
   add(at(0,36),a,15,2.2,4,'#b0dbd8')
  }
 }
 return {bank,decorate,landmark}
}
