import {useEffect,useRef} from 'react'
import {car,useGame} from './game'
import {weather} from './climate'
// PixelFX is a JavaScript-only MIT package; keep the small adapter typed locally.
// @ts-expect-error PixelFX 0.3 ships runtime modules without declaration files.
import {createFrame,clearFrame,createFx,composite} from 'pixelfx'
// @ts-expect-error PixelFX 0.3 ships runtime modules without declaration files.
import * as rainFx from 'pixelfx/fx/weather/rain'
// @ts-expect-error PixelFX 0.3 ships runtime modules without declaration files.
import * as blizzardFx from 'pixelfx/fx/weather/blizzard'
// @ts-expect-error PixelFX 0.3 ships runtime modules without declaration files.
import * as groundSlamFx from 'pixelfx/fx/impacts/ground-slam'
// @ts-expect-error PixelFX 0.3 ships runtime modules without declaration files.
import * as impactFrameFx from 'pixelfx/fx/impacts/impact-frame'
// @ts-expect-error PixelFX 0.3 ships runtime modules without declaration files.
import * as empBlastFx from 'pixelfx/fx/scifi/emp-blast'
// @ts-expect-error PixelFX 0.3 ships runtime modules without declaration files.
import * as confettiFx from 'pixelfx/fx/ui/confetti'

type LiveFx={update:(dt:number)=>void;draw:(frame:unknown)=>void;done:()=>boolean;stop:()=>void}
const width=320,height=180

export function PixelFx(){
 const canvas=useRef<HTMLCanvasElement>(null)
 const phase=useGame(s=>s.phase)
 useEffect(()=>{
  const element=canvas.current
  if(!element)return
  const ctx=element.getContext('2d')
  if(!ctx)return
  element.width=width;element.height=height
  const frame=createFrame(width,height),rgba=new Uint8ClampedArray(width*height*4)
  const image=new ImageData(rgba,width,height)
  const active:LiveFx[]=[]
  let ambient:LiveFx|undefined,weatherKey='',previousCollision=car.collisions
  let previousAir=car.air,previousBoost=car.boost,previousPhase=phase,last=performance.now()
  let raf=0
  const add=(module:unknown,options:Record<string,unknown>={})=>active.push(createFx(module,options))
  const setAmbient=(key:string)=>{
   if(key===weatherKey)return
   ambient?.stop();ambient=undefined;weatherKey=key
   if(key==='rain')ambient=createFx(rainFx,{x:160,y:170,density:.8,seed:27})
   if(key==='snow')ambient=createFx(blizzardFx,{x:160,y:170,seed:31})
  }
  const loop=(now:number)=>{
   const dt=Math.min(.05,(now-last)/1000);last=now
   const playing=phase==='count'||phase==='race'||phase==='finish'
   if(playing){
    const key=weather.rain>.18?'rain':weather.snow>.18?'snow':''
    setAmbient(key)
    if(ambient){ambient.update(dt);ambient.draw(frame)}
    if(car.collisions>previousCollision){
     previousCollision=car.collisions
     add(impactFrameFx,{x:160,y:90,seed:car.collisions+40})
    }
    if(previousAir>.12&&car.air<=.01)add(groundSlamFx,{x:160,y:170,seed:car.collisions+70,reach:78})
    if(previousBoost<=0&&car.boost>0)add(empBlastFx,{x:160,y:130,seed:car.boosts+12})
    if(previousPhase!=='finish'&&phase==='finish')add(confettiFx,{x:160,y:145,seed:car.collisions+90})
    previousAir=car.air;previousBoost=car.boost;previousPhase=phase
    for(let i=active.length-1;i>=0;i--){const fx=active[i];fx.update(dt);fx.draw(frame);if(fx.done())active.splice(i,1)}
   }else{
    ambient?.stop();ambient=undefined;weatherKey='';active.length=0;previousAir=car.air;previousBoost=car.boost;previousPhase=phase;previousCollision=car.collisions
   }
   clearFrame(frame)
   if(ambient){ambient.draw(frame)}
   for(const fx of active)fx.draw(frame)
   composite(frame,rgba,null,.9);ctx.putImageData(image,0,0)
   raf=requestAnimationFrame(loop)
  }
  raf=requestAnimationFrame(loop)
  return ()=>cancelAnimationFrame(raf)
 },[phase])
 return <canvas ref={canvas} className="pixelfx" aria-hidden="true"/>
}
