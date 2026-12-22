import {mountain} from './road.ts'
import {createRoad,type Road} from './route.ts'

type WeatherBand=readonly [start:number,peak:number,hold:number,end:number]
type CityStyle={
 kind:'beijing'|'shanghai'|'guangzhou'|'chongqing'|'shenzhen'
 ground:string
 asphalt:string
 bridge:string
 rain?:WeatherBand
}
export type Stage={
 id:string
 code:string
 city:string
 name:string
 description:string
 accent:string
 road:Road
 cityStyle?:CityStyle
}
type ControlPoint=readonly [distance:number,height:number]

// Ease between crests and valleys, leaving a level approach and finish runout.
function gradeProfile(profile:readonly ControlPoint[]){
 return (distance:number)=>{
  for(let i=1;i<profile.length;i++){
   const [from,low]=profile[i-1], [to,high]=profile[i]
   if(distance<=to){
    const t=Math.max(0,(distance-from)/(to-from))
    return low+(high-low)*t*t*(3-2*t)
   }
  }
  return profile[profile.length-1][1]
 }
}

type CityDefinition=Omit<Stage,'road'|'cityStyle'> & {
 cityStyle:CityStyle
 profile:readonly ControlPoint[]
 route:Omit<Parameters<typeof createRoad>[0],'grade'>
}
function city({profile,route,...stage}:CityDefinition):Stage{
 return {...stage,road:createRoad({...route,grade:gradeProfile(profile)})}
}

export const stages:readonly Stage[]=[
 {
  id:'snow-ridge',code:'SS 01',city:'山地',name:'雪岭天路',accent:'#ff7936',
  description:'峡谷长桥、雪线隧道与连续反向弯。',road:mountain
 },
 city({
  id:'beijing',code:'SS 02',city:'北京',name:'京北城关',accent:'#ffad63',
  description:'穿过老城门，沿燕山防线爬升。乱石山口之后是连续下坡折返。',
  cityStyle:{kind:'beijing',ground:'#8b7257',asphalt:'#68615b',bridge:'#954431'},
  profile:[[0,0],[330,10],[760,65],[1340,120],[1810,165],[2290,105],[2610,128],[3210,53],[3650,22],[4200,9]],
  route:{length:4200,sectors:[
   {at:0,name:'京城门楼'},{at:1000,name:'燕山烽台'},{at:2190,name:'盘山折返'},{at:3420,name:'北关下坡'}
  ],turns:[
   [168,130,.44],[408,154,-.72],[671,156,.94],[960,156,-.88],[1232,158,.98],
   [1490,180,-1.15],[1758,154,.92],[2250,155,-1.16],[2490,170,1.1],
   [2750,172,-1.12],[3026,142,.91],[3260,165,-.48],[3630,132,.48],[3840,135,0]
  ],tunnels:[[1970,2170]]}
 }),
 city({
  id:'shanghai',code:'SS 03',city:'上海',name:'浦江高架',accent:'#74dfff',
  description:'石库门街巷接上高架，在玻璃楼群间连过两座跨江桥，再俯冲到滨江大道。',
  cityStyle:{kind:'shanghai',ground:'#697e81',asphalt:'#505966',bridge:'#3e748b',rain:[1260,1730,2860,3560]},
  profile:[[0,0],[600,3],[1010,10],[1450,61],[1890,69],[2220,28],[2650,49],[3130,84],[3580,41],[4020,7],[4600,2]],
  route:{length:4600,sectors:[
   {at:0,name:'里弄街区'},{at:1080,name:'浦江一桥'},{at:2300,name:'陆家嘴高架'},{at:3610,name:'滨江下匝道'}
  ],turns:[
   [182,125,.69],[401,147,-.79],[654,151,.78],[915,155,.03],[1420,150,-.52],
   [1665,146,.74],[1940,170,-.94],[2180,170,.94],[2418,169,-1.05],[2645,154,-.22],
   [3280,140,.68],[3490,170,-.87],[3765,150,.51],[4100,146,-.63],[4270,133,.11]
  ],bridges:[[1110,1400],[2910,3250]],tunnels:[[2830,2890]]}
 }),
 city({
  id:'guangzhou',code:'SS 04',city:'广州',name:'珠江云山',accent:'#a1eb83',
  description:'骑楼和行道树连接珠江堤岸，跨桥后驶入白云山湿滑的林间上坡与盲弯。',
  cityStyle:{kind:'guangzhou',ground:'#56724b',asphalt:'#5b6056',bridge:'#778347',rain:[1300,1680,3110,4080]},
  profile:[[0,0],[440,10],[950,36],[1450,18],[1980,77],[2490,153],[2900,187],[3450,110],[3830,149],[4400,78]],
  route:{length:4400,sectors:[
   {at:0,name:'西关骑楼'},{at:820,name:'珠江堤岸'},{at:1700,name:'白云上山'},{at:3070,name:'雨林下坡'}
  ],turns:[
   [174,130,-.73],[382,147,.85],[622,141,-.27],[1040,146,.92],[1270,153,-.87],
   [1516,150,.46],[1752,168,-1.06],[2020,171,1.09],[2280,156,-.95],
   [2710,180,1.1],[2960,159,-1.04],[3220,180,.99],[3510,170,-1.14],[3750,162,.8],[4020,145,-.34]
  ],bridges:[[820,1020]],tunnels:[[2480,2670]]}
 }),
 city({
  id:'chongqing',code:'SS 05',city:'重庆',name:'两江立交',accent:'#ff876d',
  description:'从层叠山城爬上双层桥，出隧道后连续折返下坠，再冲上嘉陵山脊。',
  cityStyle:{kind:'chongqing',ground:'#645950',asphalt:'#575864',bridge:'#b34c32',rain:[470,1160,2130,2680]},
  profile:[[0,0],[360,52],[760,99],[1160,158],[1560,217],[1960,245],[2380,182],[2820,116],[3210,64],[3670,139],[4070,205],[4520,150],[5000,72]],
  route:{length:5000,sectors:[
   {at:0,name:'渝中梯城'},{at:1150,name:'峡江双层桥'},{at:2140,name:'山城折返'},{at:3590,name:'嘉陵再爬升'}
  ],turns:[
   [166,141,.87],[378,154,-1.17],[612,154,1.14],[856,164,-1.18],[1060,90,-.27],
   [1518,152,.91],[1740,124,-.58],[2180,172,1.22],[2410,173,-1.23],
   [2670,177,1.24],[2910,183,-1.17],[3150,154,.95],[3396,158,-.87],
   [3900,173,1.09],[4145,168,-1.08],[4400,159,.94],[4670,153,-.13]
  ],bridges:[[1170,1480]],tunnels:[[1880,2140],[3610,3860]]}
 }),
 city({
  id:'shenzhen',code:'SS 06',city:'深圳',name:'深湾梧桐',accent:'#58e6c6',
  description:'从滨海科技区驶向梧桐山，长坡收窄成连续山口，最后沿湾岸俯冲。',
  cityStyle:{kind:'shenzhen',ground:'#526d5d',asphalt:'#4d6166',bridge:'#26877c',rain:[2420,2870,3300,3850]},
  profile:[[0,0],[530,6],[1060,31],[1630,103],[2200,194],[2700,252],[3190,197],[3500,162],[3870,101],[4330,29],[4800,10],[4900,9]],
  route:{length:4900,sectors:[
   {at:0,name:'深圳湾科技区'},{at:1130,name:'梧桐长坡'},{at:2470,name:'山口盲弯'},{at:3900,name:'盐田回湾'}
  ],turns:[
   [170,146,.68],[408,155,-.78],[660,146,.24],[1072,156,-.81],[1320,158,1.03],
   [1560,174,-1.09],[1805,166,1.06],[2040,171,-1.13],[2280,150,.81],[2500,169,-1.09],
   [2760,175,1.11],[3000,169,-1.15],[3240,168,.98],[3660,167,-.75],[3910,145,.28],[4420,158,-.78],[4610,125,.10]
  ],bridges:[[830,1030],[4090,4370]],tunnels:[[3440,3630]]}
 })
]
export const stageById=(id:string|null)=>stages.find(stage=>stage.id===id)??stages[0]
export const recordKey=(stage:Stage)=>stage.road===mountain?'apex-ss01-'+mountain.length:'apex-stage-'+stage.id
