export const length = 15800
export const sectors=[
 {at:0,name:'雪岭天路'},
 {at:4200,name:'赤峡林海'},
 {at:8200,name:'云端冰脊'},
 {at:12100,name:'落日长坡'}
]
export const jumps=[810,2480,3640,5530,7950,10060,11610,13400,15010]
export const tunnels=[[1820,2020],[6660,7090],[10480,10820],[13960,14260]]
export const bridges=[[4256,4704],[8784,9200],[12544,12960]]
export const inTunnel=(s:number)=>tunnels.some(([a,b])=>s>=a&&s<b)
export const onBridge=(s:number)=>bridges.some(([a,b])=>s>=a&&s<b)
export const sectorAt=(s:number)=>s>=12100?3:s>=8200?2:s>=4200?1:0
// Turn entry, arc length, outgoing bearing in radians. Negative is left.
const turns=[
 [130,168,.73],[390,195,-.49],[665,90,-.12],[931,157,.94],
 [1180,192,-.96],[1480,204,.56],[1710,106,0],[2070,184,-1.02],
 [2300,131,-.23],[2590,180,1.05],[2810,170,-.91],[3080,139,.05],
 [3290,162,-.84],[3510,95,-.25],[3760,185,.68],[3960,110,.16],
 // Cross the gorge and descend through the pines.
 [4800,205,-1.12],[5090,224,1.03],[5380,115,.38],[5690,240,-.94],
 [6040,185,.79],[6380,184,.03],[7170,214,-1.1],[7470,196,.82],[7740,142,-.29],
 // Wind-exposed ridge, blue steel bridge and a tightening S-bend.
 [8170,152,-1.06],[8400,212,.32],[9280,206,1.14],[9520,220,-1.14],
 [9810,142,-.31],[10220,190,.13],[10900,231,.99],[11200,209,-.95],
 [11440,123,-.18],[11780,180,.84],
 // One last technical descent before the sprint to the line.
 [12120,224,-.12],[13060,215,-1.06],[13490,214,.91],[13750,145,.11],
 [14340,176,-.98],[14580,221,.96],[14830,121,.4],[15130,194,-.74],[15374,150,.06]
]
export const notes=turns.map(([at,span,angle],i)=>{
 const diff=angle-(turns[i-1]?.[2]||0), hard=Math.abs(diff)>1.36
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
export function heading(s:number){
 if(s<0)return 0
 const k=Math.min(Math.floor(s),bearings.length-2)
 return bearings[k]+(bearings[k+1]-bearings[k])*(s-k)
}
export function elevation(s:number){
 let y=9*Math.sin(s/153)-4*Math.sin(s/74)+2*Math.sin(s/46)
 if(s>4200)y+=23*(Math.cos((s-4200)/383)-1)+32*(1-Math.cos((s-4200)/872))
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
export function point(s:number,offset=0,h=0){
 const k=Math.max(0,Math.floor(s)),p=points[k],a=heading(s)
 return {x:p.x+Math.sin(a)*(s-k)+offset*Math.cos(a),y:elevation(s)+h,z:p.z-Math.cos(a)*(s-k)+offset*Math.sin(a)}
}
export const slope=(s:number)=>Math.atan((elevation(s+1.3)-elevation(s-1.3))/2.6)
