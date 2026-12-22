type Sector={at:number,name:string}
type RoadDefinition={
 length:number
 sectors:readonly Sector[]
 turns:readonly (readonly [number,number,number])[]
 grade:(distance:number)=>number
 jumps?:readonly number[]
 tunnels?:readonly (readonly [number,number])[]
 bridges?:readonly (readonly [number,number])[]
}
export type Road=ReturnType<typeof createRoad> & {
 frame?:(d:number)=>import('three').Quaternion
 mapPoint?:ReturnType<typeof createRoad>['point']
}

export function createRoad({
 length,sectors,turns,grade,jumps=[],tunnels=[],bridges=[]
}:RoadDefinition){
 const inTunnel=(s:number)=>tunnels.some(([a,b])=>s>=a&&s<b)
 const onBridge=(s:number)=>bridges.some(([a,b])=>s>=a&&s<b)
 const sectorAt=(s:number)=>{
  for(let i=sectors.length-1;i>0;i--)if(s>=sectors[i].at)return i
  return 0
 }
 const notes=turns.map(([at,span,angle],i)=>{
  const diff=angle-(turns[i-1]?.[2]||0), hard=Math.abs(diff)>1.36||Math.abs(diff)/span>.012
  const id=(diff>0?1:2)+(hard?2:0)
  return {at,end:at+span,id:i===turns.length-1?7:id,dir:Math.sign(diff),label:(diff>0?'右':'左')+(hard?' 2':' 3')}
 }).concat(jumps.map(at=>({at,end:at+40,id:5,dir:0,label:'飞跃'})),[
  ...tunnels.map(([at,end])=>({at,end,id:6,dir:0,label:'隧道'})),
  ...bridges.map(([at,end])=>({at,end,id:9,dir:0,label:'长桥'})),
  {at:length-165,end:length,id:8,dir:0,label:'冲线'}]).sort((a,b)=>a.at-b.at)
 function angleAt(s:number){
  let start=0
  for(const [at,span,next] of turns){
   if(s<=at)break
   if(s<at+span)return start+(next-start)*(.5-.5*Math.cos(Math.PI*(s-at)/span))
   start=next
  }
  return start
 }
 // Sample bearings once per metre. This bounds the cost of steering and mesh generation.
 const bearings=Float64Array.from({length:length+641},(_,i)=>angleAt(i))
 function heading(s:number){
  if(s<0)return 0
  s=Math.min(s,bearings.length-1)
  const k=Math.min(Math.floor(s),bearings.length-2)
  return bearings[k]+(bearings[k+1]-bearings[k])*(s-k)
 }
 function elevation(s:number){
  let y=grade(s)
  for(const at of jumps){
   const d=s-at
   if(d>=-26&&d<0)y+=2.6*(1-Math.cos((d+26)/52*Math.PI))
   else if(d>=0&&d<36)y+=1.3*(1+Math.cos(d/36*Math.PI))
  }
  return y
 }
 const points=[{x:0,z:0}]
 for(let i=1;i<=length+640;i++){
  const a=heading(i-.5),p=points[i-1]
  points.push({x:p.x+Math.sin(a),z:p.z-Math.cos(a)})
 }
 function point(s:number,offset=0,h=0){
  const k=Math.max(0,Math.min(points.length-1,Math.floor(s))),p=points[k],a=heading(s)
  return {x:p.x+Math.sin(a)*(s-k)+offset*Math.cos(a),y:elevation(s)+h,z:p.z-Math.cos(a)*(s-k)+offset*Math.sin(a)}
 }
 const slope=(s:number)=>Math.atan((elevation(s+1.3)-elevation(s-1.3))/2.6)
 return {length,sectors,turns,notes,jumps,tunnels,bridges,inTunnel,onBridge,sectorAt,heading,elevation,point,slope}
}
