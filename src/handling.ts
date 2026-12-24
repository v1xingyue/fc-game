import {mountain} from './road'
import type {Road} from './route'
import {weather} from './climate'
import {sound} from './sound'
import type {car} from './game'

type Vehicle=typeof car
export const boostDuration=3
const clamp=(v:number,min=0,max=1)=>Math.max(min,Math.min(max,v))
const follow=(from:number,to:number,rate:number,dt:number)=>from+(to-from)*(1-Math.exp(-rate*dt))
export const boostState=()=>({charge:0,boost:0,surge:0,pending:0,boosts:0,canFire:false,pitch:0,shock:0,compression:0,totalDrift:0})

export function cancelBoost(c:Vehicle){
 c.boost=0;c.pending=0;c.canFire=false
}
export function drive(c:Vehicle,dt:number,keys:ReadonlySet<string>,{heading,slope}:Road=mountain){
 const gas=keys.has('up'),hand=keys.has('hand'),brake=keys.has('down')
 const input=Number(keys.has('right'))-Number(keys.has('left'))
 // The outside tyres reach the 5.4 m road edge before the car centre does.
 const tyreSpan=Math.cos(c.drift)+1.45*Math.abs(Math.sin(c.drift))
 const grounded=c.air<.05,gravel=Math.abs(c.x)+tyreSpan>5.4
 const grip=1-weather.wet*.18-weather.snow*.13
 const speed=clamp(c.v/60)
 const curvature=(heading(c.d+5)-heading(c.d-5))/10
 const turnAhead=(heading(c.d+21)-heading(c.d))/21
 const counter=input*c.side<-.6
 c.brake=hand||brake
 // Filter short keyboard taps more at speed. Releasing and countersteering stay responsive.
 c.steer=follow(c.steer,input,counter?15:input===0?12:10.6-speed*5,dt)
 const initiating=hand&&Math.abs(c.steer)>.22&&c.v>11&&grounded
 c.sliding=follow(c.sliding,Number(initiating),initiating?9:counter?6:3.6,dt)
 const sliding=c.sliding>.19
 const drifting=sliding&&Math.abs(c.drift)>.125&&c.v>11&&grounded&&!gravel&&c.hit<=0
 c.driftHold=Math.max(0,c.driftHold-dt)
 if(drifting){
  if(!c.driftHold)c.driftM=0
  const distance=c.v*dt
  c.driftM+=distance;c.totalDrift+=distance;c.driftHold=.76
  if(!c.boost&&c.charge<1){
   c.charge=Math.min(1,c.charge+distance*(.58+clamp(Math.abs(c.drift)*1.6)*.62)/30)
   if(c.charge===1)sound.charged()
  }
 }
 c.canFire=c.charge===1&&c.v>=10&&grounded&&!gravel&&!c.brake&&c.hit===0&&!sliding&&
  Math.abs(c.side)<4&&Math.abs(c.drift)<.19&&Math.abs(curvature)<.0048&&Math.abs(turnAhead)<.005
 if(c.pending>0){
  if(c.canFire){
   c.boost=boostDuration;c.charge=0;c.boosts++;c.pending=0;c.canFire=false
   sound.ignite()
  }else c.pending=Math.max(0,c.pending-dt)
 }
 if(c.boost>0){
  c.boost=Math.max(0,c.boost-dt)
  if(brake||hand||gravel)c.boost=0
 }
 c.surge=follow(c.surge,c.boost?1:0,c.boost?8:5,dt)
 const throttle=c.boost?1:gas&&!brake?1:0
 const driveForce=throttle*(12.8+(c.boost?16.5:0))
 const stopping=brake?24*grip:hand?12:0
 const drag=1.4+.0033*c.v*c.v+(gravel?c.v*.48:0)+Math.sin(slope(c.d))*8
 const accel=grounded?driveForce-stopping-drag:-.84
 c.v=clamp(c.v+accel*dt,0,79)
 // Body weight transfer, with a damped suspension after hard landings.
 c.pitch=follow(c.pitch,clamp(accel*.002,-.056,.042),8,dt)
 c.shock+=(-c.compression*182-c.shock*15)*dt
 c.compression+=c.shock*dt
 // Tight corners reward slowing down. Easing the handbrake allows the rear to settle.
 const slip=curvature*c.v*c.v*.38/grip
 const response=11.8-2.7*speed+Math.min(4,Math.abs(slip)*.34)
 const target=(c.steer*(response+c.sliding*2.15)-slip)*clamp(c.v/15)
 const sideRate=!grounded?.34:counter?11:sliding?3.4*grip:input?7.5*grip:10*grip
 c.side=follow(c.side,clamp(target,-19,19),sideRate,dt)
 c.x+=dt*c.side
 const yaw=clamp(c.side*.017+c.steer*(.052+.58*c.sliding),-.75,.75)*clamp(c.v/9)
 c.drift=follow(c.drift,yaw,counter?9:6,dt)
 c.tilt=follow(c.tilt,-(.039*c.steer+.003*c.side)*speed,6,dt)
}
