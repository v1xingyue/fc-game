import {Euler,Quaternion,Vector3} from 'three'
import {createRoad,type Road} from './route.ts'

const tau=Math.PI*2
const loops=[[180,580],[1900,2460],[4500,4900]]
const rolls=[[2630,2940,1],[3860,4200,-1]]
const hills=[[780,1230,1.08],[1290,1740,-1.08],[3220,3780,1.24],[3800,4360,-1.24]]

export function skyRail():Road{
 const base=createRoad({length:5200,grade:()=>0,sectors:[
  {at:0,name:'凌空回环'},{at:780,name:'云梯俯冲'},{at:1900,name:'双轴翻转'},{at:3220,name:'天际坠落'}
 ],turns:[[665,110,.65],[910,180,-.36],[1450,165,.28],[2540,90,-.53],[3010,150,.73],[3340,210,-.32],[4950,80,0]]})
 const notes=[...base.notes]
 function event(at:number,end:number,label:string,id:number){
  notes.push({at,end,label,id,dir:0})
 }
 for(const [a,b] of loops)event(a,b,'大回环',10)
 for(const [a,b] of rolls)event(a,b,'螺旋',11)
 for(const [a,b,angle] of hills)event(a,b,angle>0?'陡升':'俯冲',angle>0?12:13)
 notes.sort((a,b)=>a.at-b.at)
 for(let i=1;i<notes.length;i++)notes[i-1].end=Math.min(notes[i-1].end,notes[i].at)

 // Local axes are right, up and backwards. Offset each loop sideways so
 // the returning deck clears the entry, including both guardrails.
 function frame(d:number){
  let pitch=0,yaw=0,roll=0
  for(const [a,b,angle] of hills)if(d>a&&d<b)pitch=angle*Math.sin(Math.PI*(d-a)/(b-a))
  for(const [a,b] of loops)if(d>a&&d<b){
   const u=(d-a)/(b-a)
   pitch=tau*u
   yaw=60/(b-a)*Math.sin(Math.PI*u)**2
  }
  for(const [a,b,sign] of rolls)if(d>a&&d<b){
   const u=(d-a)/(b-a)
   roll=sign*tau*u*u*(3-2*u)
  }
  const q=new Quaternion().setFromEuler(new Euler(pitch,-base.heading(d),0,'YXZ'))
  if(yaw)q.multiply(new Quaternion().setFromAxisAngle(new Vector3(0,1,0),-yaw))
  if(roll)q.multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),roll))
  return q
 }
 // Integrate the unit tangent in metres, including vertical and inverted sections.
 const path=[new Vector3()]
 for(let i=0;i<base.length+640;i++)path.push(new Vector3(0,0,-1).applyQuaternion(frame(i+.5)).add(path[i]))
 function point(d:number,x=0,h=0){
  const i=Math.max(0,Math.min(path.length-2,Math.floor(d)))
  return new Vector3(x,h,0).applyQuaternion(frame(d)).add(path[i].clone().lerp(path[i+1],d-i))
 }
 const elevation=(d:number)=>point(d).y
 const slope=(d:number)=>Math.asin(Math.max(-1,Math.min(1,elevation(d+.5)-elevation(d-.5))))
 return {...base,point,frame,elevation,slope,notes,mapPoint:base.point}
}
