import {stages,type Stage} from './stages'
export const forecasts=['动态天气','夕阳','雷雨','风雪'] as const
export type Forecast=typeof forecasts[number]
export const weather={rain:0,snow:0,fog:0,wet:0,flash:0,tunnel:false,thunder:0,clock:0}
const ramp=(a:number,b:number,x:number)=>{
 const k=Math.max(0,Math.min(1,(x-a)/(b-a)))
 return k*k*(3-2*k)
}
let nextFlash=0
export function resetWeather(){
 Object.assign(weather,{rain:0,snow:0,fog:0,wet:0,flash:0,tunnel:false,clock:0,thunder:0})
 nextFlash=2.5
}
export function climate(d:number,dt:number,mode:Forecast,stage:Stage=stages[0]){
 const w=weather
 w.clock+=dt
 w.tunnel=stage.road.inTunnel(d)
 const dynamic=mode==='动态天气'
 const band=(from:number,peak:number,last:number,end:number)=>ramp(from,peak,d)*(1-ramp(last,end,d))
 let rain=Number(mode==='雷雨'),snow=Number(mode==='风雪'),cloud=rain+snow
 if(dynamic){
  const city=stage.cityStyle
  if(stage.road.frame){
   cloud=rain=band(2460,2750,2960,3220)
  }else if(stage.id==='new-year-2027'){
   rain=band(4850,5550,6750,7450)
   snow=band(8880,9550,11120,11900)
   cloud=band(4650,5350,7000,7650)+band(8700,9400,11350,12200)
  }else if(city){
   rain=city.rain?band(...city.rain):0
   cloud=rain
  }else{
   rain=band(230,780,1710,1890)+band(5060,5800,6550,6900)+band(13000,13580,13920,14100)
   snow=band(1940,2370,2920,3500)+band(8270,9150,10550,11430)
   cloud=band(110,630,3010,3560)+band(4850,5620,6720,7240)+band(7980,8620,10760,11670)+band(12870,13440,14160,14680)
  }
 }
 w.wet=w.tunnel?0:rain+snow*.35
 w.rain=w.tunnel?0:rain
 w.snow=w.tunnel?0:snow
 w.fog=cloud
 w.flash=Math.max(0,w.flash-dt*2.85)
 if(w.rain>.66&&w.clock>nextFlash){
  w.flash=1;w.thunder++;nextFlash=w.clock+7.6+Math.random()*5
 }
}
