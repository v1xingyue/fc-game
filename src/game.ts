import {vehicleByNumber,type Vehicle} from './vehicles'
import {create} from 'zustand'
import {boostState,drive,cancelBoost} from './handling'
import {stageById,recordKey,type Stage} from './stages'
import {climate,resetWeather,weather,forecasts,type Forecast} from './climate'
import {sound,songs} from './sound'
export type Phase='menu'|'intro'|'count'|'race'|'finish'|'results'
const getBest=(stage:Stage)=>{try{return Number(localStorage.getItem(recordKey(stage)))||0}catch{return 0}}
const stageKey='apex-stage'
function savedStage(){
 try{return stageById(localStorage.getItem(stageKey))}catch{return stageById(null)}
}
export function chooseStage(stage:Stage){
 try{localStorage.setItem(stageKey,stage.id)}catch{/* Session only */}
 const previous=useGame.getState()
 useGame.setState({stage,best:getBest(stage),stagePicker:false,ready:previous.stage===stage&&previous.ready})
}
const vehicleKey='apex-vehicle'
function savedVehicle():Vehicle{
 try{return vehicleByNumber(localStorage.getItem(vehicleKey))}catch{return vehicleByNumber(null)}
}
export function chooseVehicle(vehicle:Vehicle){
 try{localStorage.setItem(vehicleKey,vehicle.number)}catch{/* Session only */}
 useGame.setState({vehicle,garage:false})
}
export const useGame=create(()=>{const stage=savedStage();return {stage,stagePicker:false,vehicle:savedVehicle(),fullMap:false,garage:false,phase:'menu' as Phase,paused:false,guide:false,muted:false,musicOff:false,track:0,forecast:forecasts[0] as Forecast,view:0,best:getBest(stage),record:false,ready:false}})
export const keys=new Set<string>()
const initial=()=>({...boostState(),time:0,d:0,x:0,v:0,peak:0,side:0,steer:0,tilt:0,shake:0,air:0,vy:0,drift:0,elapsed:0,gear:1,rpm:0,call:-1,hit:0,brake:false,shift:0,sliding:0,driftM:0,driftHold:0,rolling:0,rollDir:1,rollStart:0,collisions:0,rolls:0})
export const car=initial()
export const pad=(v:number)=>String(v).padStart(2,'0')
export const clock=(s:number)=>pad(Math.floor(s/60))+':'+pad(Math.floor(s)%60)+'.'+String(Math.floor(s*1000)%1000).padStart(3,'0')
export const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x))
const set=useGame.setState
export function start(skip=false){
 sound.unlock()
 sound.reset();resetWeather()
 Object.assign(car,initial())
 if(useGame.getState().phase!=='intro')keys.clear()
 set({phase:skip?'count':'intro',guide:false,paused:false,record:false})
 void sound.playScore(skip?5:0,false,useGame.getState().track)
 if(skip)sound.tick()
}
export function menu(){
 sound.reset();keys.clear();set({phase:'menu',guide:false,paused:false})
}
export function pause(value:boolean){
 keys.clear();set({paused:value});sound.pause(value)
}
export function cameraMode(){set({view:(useGame.getState().view+1)%3})}
export function changeWeather(){
 const next=forecasts[(forecasts.indexOf(useGame.getState().forecast)+1)%forecasts.length]
 set({forecast:next});sound.weatherChange(next)
}
export function requestBoost(){
 const s=useGame.getState()
 if(s.phase==='race'&&!s.paused&&!car.rolling&&car.charge===1)car.pending=1.75
}
export function nextSong(){
 const {track,phase}=useGame.getState()
 const next=(track+1)%songs.length
 set({track:next})
 if(phase==='race'||phase==='count'||phase==='intro')void sound.playScore(phase==='race'?10:phase==='count'?5+car.elapsed:car.elapsed,false,next)
}
export function previousSong(){
 const {track,phase}=useGame.getState()
 const previous=(track+songs.length-1)%songs.length
 set({track:previous})
 if(phase==='race'||phase==='count'||phase==='intro')void sound.playScore(phase==='race'?10:phase==='count'?5+car.elapsed:car.elapsed,false,previous)
}
export function music(){
 const musicOff=!useGame.getState().musicOff
 set({musicOff});sound.toggleMusic(musicOff)
}
export function mute(){
 const muted=!useGame.getState().muted
 set({muted});sound.mute(muted)
}
export function step(dt:number){
 const {phase,paused,best,forecast,stage}=useGame.getState(),c=car
 const {length,notes,jumps,elevation}=stage.road
 if(paused||phase==='menu'||phase==='results')return
 climate(c.d,dt,forecast,stage)
 c.elapsed+=dt
 c.shake*=Math.exp(-7*dt)
 if(phase==='intro'){
  if(c.elapsed>=5.4){c.elapsed=0;set({phase:'count'});sound.tick()}
 }else if(phase==='count'){
  c.rpm=.36+Math.sin(c.elapsed*12)*.16
  if(c.elapsed>=5){
   c.elapsed=0;c.v=keys.has('up')?11:6;set({phase:'race'});sound.tick(true)
  }else if(Math.floor(c.elapsed)>Math.floor(c.elapsed-dt))sound.tick()
 }else if(phase==='finish'){
  c.d+=dt*c.v*.23;c.v*=Math.exp(-.41*dt)
  if(c.elapsed>=4.6)set({phase:'results'})
 }else if(c.rolling>0){
  c.time+=dt
  c.surge*=Math.exp(-dt*7);c.pitch=0
  const prev=c.rolling
  c.rolling=Math.max(0,c.rolling-dt/1.55)
  const u=1-c.rolling
  c.x=c.rollStart*(1-u)**2
  c.d+=c.v*dt*.54
  c.v*=Math.exp(-dt*.82)
  c.drift*=Math.exp(-dt*3)
  c.tilt=0;c.steer=0;c.side=0;c.rpm*=Math.exp(-dt*2)
  if((prev>.56&&c.rolling<=.56)||!c.rolling){
   sound.impact(!c.rolling);c.shake=.18
  }
  if(!c.rolling){c.hit=.42;c.gear=1}
 }else{
  c.time+=dt
  drive(c,dt,keys,stage.road)
  c.hit=Math.max(0,c.hit-dt)
  // Project the fleet's body envelope (including mirrors and bumpers)
  // onto the road normal. A drifting car reaches the rail tail-first.
  const halfSpan=1.2*Math.cos(c.drift)+2.5*Math.abs(Math.sin(c.drift))
  // The narrowest roadside gate face is at 5.94 m; the stunt deck rail is at 6.96 m.
  const lateralLimit=(stage.road.frame?6.9:5.9)-halfSpan
  if(Math.abs(c.x)>lateralLimit){
   if(c.hit===0){
    const flip=c.v>30&&Math.abs(c.side)>8&&c.d<length-60&&c.air<.1
    cancelBoost(c);c.collisions++;c.shake=.24;c.hit=.72;sound.impact(true)
    if(flip){
     c.rollDir=Math.sign(c.x);c.rolling=1;c.rollStart=c.rollDir*(lateralLimit-.35)
     c.rolls++;c.v*=.71;c.sliding=0;c.driftHold=0
    }else c.v*=.58
   }
   c.x=c.rolling?c.rollStart:Math.sign(c.x)*(lateralLimit-.01)
   c.side=-Math.sign(c.x)*4
  }
  c.d+=Math.max(c.v*.74, c.v-Math.abs(c.side)*.18)*dt
  c.peak=Math.max(c.peak,c.v)
  const gear=Math.min(6,1+Math.floor(c.v/10))
  if(gear!==c.gear)c.shift=.13
  c.gear=gear;c.shift=Math.max(0,c.shift-dt)
  c.rpm=clamp(.12+clamp((c.v-(gear-1)*10)/10)*.47+(gear>1?.36:0)+(keys.has('up')||c.boost?.09:0))
  const floor=elevation(c.d)
  if(c.air>0||c.vy>0){
   c.vy-=dt*10.8;c.air+=c.vy*dt+elevation(c.d-c.v*dt)-floor
   if(c.air<=0){c.air=0;c.shock=-1.55;c.vy=0;c.shake=.13;sound.landing()}
  }else if(c.v>20&&jumps.some(s=>s<=c.d&&c.d-c.v*dt<s)){
   c.vy=c.v*.11;c.air=.02
  }
  const note=notes[c.call+1]
  if(note&&c.d>note.at-105){c.call++;sound.note(note.id)}
  if(c.d>=length){
   const record=!best||c.time<best
   if(record)try{localStorage.setItem(recordKey(stage),String(c.time))}catch{}
   cancelBoost(c);c.surge=0;c.elapsed=0;set({phase:'finish',record,best:record?c.time:best});void sound.playScore(0,true)
  }
 }
 const throttle=phase==='race'&&!c.rolling&&(c.boost>0||(keys.has('up')&&!keys.has('down')))
 const surface=stage.road.frame?'rail':stage.cityStyle?'asphalt':'gravel'
 sound.update(phase,c.v,c.rpm,c.air,c.shift,Math.abs(c.side),c.sliding,c.rolling>0,c.surge,throttle,surface,c.brake)
}
