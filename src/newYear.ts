import {createRoad} from './route.ts'

type ControlPoint=readonly [distance:number,height:number]
function gradeProfile(profile:readonly ControlPoint[]){
 return (distance:number)=>{
  for(let i=1;i<profile.length;i++){
   const [from,low]=profile[i-1],[to,high]=profile[i]
   if(distance<=to){
    const t=Math.max(0,(distance-from)/(to-from))
    return low+(high-low)*t*t*(3-2*t)
   }
  }
  return profile[profile.length-1][1]
 }
}

const length=15000
// Four seasons of 2026 agent logs: authz/security -> 67ohm/MCP -> fullstack climb -> 2027 sprint.
const sectors=[
 {at:0,name:'春·权限与海象'},
 {at:3750,name:'夏·67Ω折返'},
 {at:7500,name:'秋·全端爬升'},
 {at:11250,name:'冬·星火跨年'}
]
const bridges=[[1680,2064],[8416,8864]] as const
const tunnels=[[4320,4640],[9680,10040],[12460,12800]] as const
const jumps=[2840,6220,10620,13820] as const

const profile:readonly ControlPoint[]=[
 [0,0],[420,8],[960,34],[1520,18],[2150,64],[2780,38],[3420,96],[3980,72],
 [4720,132],[5320,98],[5960,168],[6580,124],[7220,192],[7880,164],
 [8420,218],[9120,286],[9780,248],[10460,312],[11180,264],[11840,188],
 [12480,142],[13140,86],[13780,118],[14420,42],[15000,24]
]

// Turn entry, arc length, outgoing bearing in radians. Negative is left.
const turns=[
 // Q1-Q2: authz, flame-os, walrus-saver & ssl gateway
 [160,155,.68],[440,165,-.76],[730,145,.14],[1020,175,.92],[1310,185,-.88],
 [2140,175,.79],[2440,165,-.94],[2700,120,.08],[2960,170,.85],[3250,180,-.78],[3540,150,.04],
 // Q3: Vercel MCP font fix & 67-ohm resistor series-parallel switchbacks
 [3820,175,-.98],[4080,165,.22],[4720,190,1.08],[5010,205,-1.14],[5300,195,1.12],
 [5580,185,-1.06],[5860,175,.32],[6320,180,-.92],[6610,195,1.02],[6910,185,-.84],[7190,160,.11],
 // Q4: /goal, Daily Digest & Flutter multi-platform climb
 [7580,185,-1.04],[7870,195,.96],[8150,175,-.16],[8940,190,.98],[9230,200,-1.08],[9500,145,.06],
 [10120,185,.88],[10390,165,-.34],[10740,195,1.04],[11020,170,-.62],
 // 12-31: magpie, Apex Rally & sprint into 2027
 [11340,180,.92],[11630,195,-1.02],[11920,175,.74],[12190,165,-.12],
 [12880,185,-1.04],[13170,195,.94],[13470,165,-.22],[13940,180,.78],[14230,175,-.68],[14520,155,0]
] as const

export const newYear2027=createRoad({
 length,sectors,turns,
 jumps:[...jumps],
 tunnels:tunnels.map(([a,b])=>[a,b]),
 bridges:bridges.map(([a,b])=>[a,b]),
 grade:gradeProfile(profile)
})
