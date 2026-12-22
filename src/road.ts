import {createRoad} from './route.ts'

const length = 15800
const sectors=[
 {at:0,name:'雪岭天路'},
 {at:4200,name:'赤峡林海'},
 {at:8200,name:'云端冰脊'},
 {at:12100,name:'落日长坡'}
]
const jumps=[810,2480,3640,5530,7950,10060,11610,13400,15010]
const tunnels=[[1820,2020],[6660,7090],[10480,10820],[13960,14260]]
const bridges=[[4256,4704],[8784,9200],[12544,12960]]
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
] as const

export const mountain=createRoad({
 length,sectors,turns,jumps,
 tunnels:tunnels.map(([a,b])=>[a,b]),
 bridges:bridges.map(([a,b])=>[a,b]),
 grade(s){
  const base=9*Math.sin(s/153)-4*Math.sin(s/74)+2*Math.sin(s/46)
  return s>4200?base+23*(Math.cos((s-4200)/383)-1)+32*(1-Math.cos((s-4200)/872)):base
 }
})
export const {length:distance,sectors:zones,jumps:crests,tunnels:passes,bridges:spans,
 inTunnel,onBridge,sectorAt,notes,heading,elevation,point,slope}=mountain
export {distance as length,zones as sectors,crests as jumps,passes as tunnels,spans as bridges}
