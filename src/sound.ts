import type {Phase} from './game'
import {weather} from './climate'
declare const __RALLY_MUSIC__:typeof import('./music.json')
const catalog=__RALLY_MUSIC__
declare global {interface Window {rallyScore?:string[];rallySfx?:Record<string,string>}}
export const songs=catalog.songs.map(song=>song.title)
const tracks=[...catalog.songs.map(song=>song.file),catalog.finish]
export const trackCredit=(index:number)=>catalog.songs[index].credit

// Blend matching phrases in the decoded playback buffer only. Preserve the original MP3.
function loopTransition(buffer:AudioBuffer,index:number){
 const entry=catalog.songs[index]
 if(!entry?.blend||!entry.loopEnd)return buffer
 const frames=Math.round(entry.blend*buffer.sampleRate)
 const start=Math.round(entry.loopStart*buffer.sampleRate),end=Math.round(entry.loopEnd*buffer.sampleRate)
 for(let channel=0;channel<buffer.numberOfChannels;channel++){
  const data=buffer.getChannelData(channel)
  for(let k=0;k<frames;k++){
   const f=(1-Math.cos(Math.PI*k/frames))/2
   data[end-frames+k]=data[end-frames+k]*(1-f)+data[start-frames+k]*f
  }
 }
 return buffer
}
type Layer={source:AudioBufferSourceNode,gain:GainNode,filter:BiquadFilterNode}
class Mixer{
 private ctx?:AudioContext
 private main!:GainNode
 private music!:GainNode
 private fx!:GainNode
 private tail!:GainNode
 private motor!:Layer
 private road!:Layer
 private skid!:Layer
 private rain!:Layer
 private wind!:Layer
 private noise!:AudioBuffer
 private score:(Promise<AudioBuffer>|undefined)[]=[]
 private samples:Record<string,Promise<AudioBuffer|undefined>|undefined>={}
 private fade?:GainNode
 private turbo!:Layer
 private recorded?:Layer
 private recordedLoad?:Promise<void>
 private player?:AudioBufferSourceNode
 private playing=-1
 private generation=0
 private muted=false
 private musicOff=false
 private thunder=0
 private previousShift=0
 private previousBrake=false
 private previousSliding=false
 private nextStone=0
 private nextRev=0
 private lastTime=-1
 private previousAir=false
 private target(node:AudioParam,value:number,s=.045){
  node.setTargetAtTime(value,this.ctx!.currentTime,s)
 }
 private sample(file:string,volume=.2,rate=1,delay=0){
  const a=this.ctx;if(!a)return
  const url=window.rallySfx?.[file]??'./sfx/'+file
  const buffer=this.samples[file]??=(fetch(url).then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b)).catch(()=>undefined))
  void buffer.then(b=>{
   if(!b||this.ctx!==a)return
   const source=a.createBufferSource(),gain=a.createGain()
   source.buffer=b;source.playbackRate.value=rate;gain.gain.value=volume
   source.connect(gain).connect(this.fx);source.start(a.currentTime+delay)
  })
 }
 private loadRecordedEngine(){
  const a=this.ctx;if(!a||this.recorded||this.recordedLoad)return
  const url=window.rallySfx?.['engine-motocross.mp3']??'./sfx/engine-motocross.mp3'
  this.recordedLoad=fetch(url).then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b)).then(buffer=>{
   if(this.ctx!==a)return
   const source=a.createBufferSource(),gain=a.createGain(),filter=a.createBiquadFilter()
   source.buffer=buffer;source.loop=true;filter.type='lowpass';filter.frequency.value=900;filter.Q.value=.7
   source.connect(filter).connect(gain).connect(this.fx);gain.gain.value=0;source.start(0)
   this.recorded={source,gain,filter}
  }).catch(()=>undefined)
 }
 unlock(){
  if(!window.AudioContext)return
  if(this.ctx){this.pause(false);return}
  const a=this.ctx=new AudioContext(),limit=a.createDynamicsCompressor()
  limit.threshold.value=-12;limit.ratio.value=5;limit.attack.value=.006;limit.release.value=.21
  this.main=a.createGain();this.main.connect(limit).connect(a.destination)
  this.main.gain.value=this.muted?0:.78
  this.music=a.createGain();this.music.connect(this.main)
  this.fx=a.createGain();this.fx.connect(this.main)
  const delay=a.createDelay(.5);delay.delayTime.value=.147
  const low=a.createBiquadFilter();low.frequency.value=1720
  this.tail=a.createGain();this.tail.gain.value=0
  this.fx.connect(delay).connect(low).connect(this.tail).connect(this.main)
  const repeat=a.createGain();repeat.gain.value=.36;low.connect(repeat).connect(delay)
  this.noise=a.createBuffer(2,4*a.sampleRate,a.sampleRate)
  for(let k=0;k<2;k++){
   const data=this.noise.getChannelData(k)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  // A loop of uneven exhaust pulses and resonating harmonics, resampled with engine speed.
  const motor=a.createBuffer(1,a.sampleRate,a.sampleRate),data=motor.getChannelData(0)
  for(let i=0;i<data.length;i++){
   const t=i/a.sampleRate,r=t*Math.PI*2,p=80*t+.015*Math.sin(r*6)+.006*Math.sin(r*31)
   const wave=Math.PI*2*p
   const hit=Math.exp(-7*(p%1))*(.68+.12*Math.cos(r*20)+.13*Math.sin(r*17))
   data[i]=Math.tanh(.48*Math.sin(wave)+.38*Math.sin(wave*.5)+.27*Math.sin(wave*2+.5)+hit*(Math.sin(wave*5)*1.2+Math.random()-.5))
  }
  this.motor=this.loop(motor,'lowpass',680,.6)
  this.road=this.loop(this.noise,'bandpass',265,.8)
  this.skid=this.loop(this.noise,'bandpass',1350,1.6)
  this.wind=this.loop(this.noise,'lowpass',310,.5)
  this.rain=this.loop(this.noise,'bandpass',3200,.48)
  this.turbo=this.loop(this.noise,'bandpass',2000,1.7)
  this.loadRecordedEngine()
  this.pause(false)
 }
 private loop(buffer:AudioBuffer,type:BiquadFilterType,hz:number,q:number){
  const a=this.ctx!,source=a.createBufferSource(),gain=a.createGain(),filter=a.createBiquadFilter()
  source.buffer=buffer;source.loop=true;filter.type=type;filter.frequency.value=hz;filter.Q.value=q
  source.connect(filter).connect(gain).connect(this.fx);gain.gain.value=0
  source.start(0,buffer===this.noise?Math.random()*2:0)
  return {source,gain,filter}
 }
 mute(on:boolean){this.muted=on;if(this.main)this.target(this.main.gain,on?0:.78,.014)}
 toggleMusic(off:boolean){this.musicOff=off;if(this.music)this.target(this.music.gain,off?0:.95,.08)}
 pause(on:boolean){if(on)void this.ctx?.suspend();else void this.ctx?.resume()}
 reset(){
  ++this.generation
  this.player?.stop();this.player=undefined;this.playing=-1;this.thunder=0;this.previousShift=0;this.previousBrake=false;this.previousSliding=false;this.nextRev=0
  if(!this.ctx)return
  this.lastTime=-1;this.previousAir=false
  for(const layer of [this.motor,this.wind,this.skid,this.road,this.rain,this.turbo]){
   layer.gain.gain.cancelScheduledValues(this.ctx.currentTime);layer.gain.gain.value=0
  }
 }
 async playScore(offset=0,finish=false,index=0){
  const a=this.ctx;if(!a)return
  const id=++this.generation,i=finish?songs.length:index
  if(finish)this.sample('car-passby.mp3',.18,.86)
  // Leave the vocal track playing under the slow-motion finish, then fade it out.
  if(finish&&catalog.songs[this.playing]?.fadeAtFinish&&this.player&&this.fade){
   this.player.loop=false
   this.target(this.fade.gain,0,1.3)
   this.player.stop(a.currentTime+7)
   return
  }
  const src=window.rallyScore?.[i]??'./'+tracks[i]
  const buffer=await (this.score[i]??=fetch(src).then(r=>r.arrayBuffer()).then(b=>a.decodeAudioData(b)).then(b=>loopTransition(b,i)))
  if(id!==this.generation)return
  if(this.player&&this.fade){
   this.target(this.fade.gain,0,.076)
   this.player.stop(a.currentTime+.46)
  }
  const player=this.player=a.createBufferSource(),fade=this.fade=a.createGain()
  this.playing=i
  player.buffer=buffer;player.loop=!finish
  if(!finish){player.loopStart=catalog.songs[i].loopStart;player.loopEnd=catalog.songs[i].loopEnd??buffer.duration}
  fade.gain.value=0
  this.target(fade.gain,catalog.songs[i]?.gain??1,.06)
  player.connect(fade).connect(this.music);player.start(0,offset)
 }
 charged(){
  for(const [i,n] of [660,990,1320].entries())this.burst(n,n,.29,.091,i*.064)
 }
 ignite(){
  this.sample('boost-rise.mp3',.2,.86)
  this.sample('race-swoosh.mp3',.13,1.08,.08)
  this.burst(169,41,.65,.44);this.burst(340,2750,.93,.6,0,true)
  this.burst(207,572,.46,.067,.09)
 }
 private burst(hz:number,end:number,d:number,volume:number,delay=0,noise=false,q=.7){
  const a=this.ctx;if(!a)return
  const t=a.currentTime+delay,g=a.createGain(),v=g.gain
  v.setValueAtTime(.0001,t);v.linearRampToValueAtTime(volume,t+Math.min(.023,d*.08));v.exponentialRampToValueAtTime(.0001,t+d)
  g.connect(this.fx)
  if(noise){
   const src=a.createBufferSource(),f=a.createBiquadFilter()
   f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(hz,t);f.frequency.exponentialRampToValueAtTime(end,t+d*.7)
   src.buffer=this.noise;src.connect(f).connect(g);src.start(t,Math.random());src.stop(t+d)
  }else{
   const o=a.createOscillator();o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+d*.58)
   o.connect(g);o.start(t);o.stop(t+d)
  }
 }
 impact(crash=false){
  this.sample('impact-low.mp3',crash?.24:.13,crash?.78:.95)
  this.burst(108,31,.56,.59);this.burst(465,93,.45,.79,0,true)
  if(crash){
   this.burst(3100,540,.71,.63,.02,true)
   for(let i=0;i<6;i++)this.burst(660+Math.random()*930,560,.34,.21,.055*i,true,7)
  }
 }
 tick(go=false){
  if(go)this.sample('engine-accel.mp3',.12,.92)
  this.burst(go?880:554,go?880:554,go?.54:.23,.19)
  this.burst(go?1320:830,go?1320:830,.28,.074,.018)
 }
 ui(kind:'move'|'confirm'|'back'|'error'='confirm'){
  if(!this.ctx)return
  if(kind==='move')this.sample('ui-hover.wav',.08,.92)
  else if(kind==='confirm')this.sample('ui-confirm.wav',.16,1)
  else if(kind==='back')this.sample('ui-click.wav',.12,.78)
  const tones={move:[520,680,.065,.045],confirm:[740,1110,.13,.085],back:[420,260,.16,.075],error:[180,120,.22,.1]} as const
  const [start,end,d,volume]=tones[kind]
  this.burst(start,end,d,volume)
 }
 weatherChange(name:string){
  if(!this.ctx)return
  const tone=name==='雷雨'?[120,52,.7,.3]:name==='风雪'?[860,260,.42,.12]:name==='夕阳'?[440,760,.32,.1]:[620,980,.2,.08]
  this.burst(tone[0],tone[1],tone[2],tone[3],0,name==='风雪',1.4)
  if(name==='雷雨')this.burst(62,38,1.15,.18,.12,true,1.2)
 }
 note(id:number){
  if(id===8){this.burst(880,1320,.28,.13);this.burst(1320,1760,.38,.11,.12);return}
  if(id===10||id===11){this.burst(260,90,.32,.13,0,true,1.8);return}
  this.burst(id===13?330:590,id===13?190:880,.16,.07)
 }
 airborne(){
  this.burst(980,1800,.28,.1,0,true,2.2)
 }
 firework(){
  if(!this.ctx)return
  this.burst(135,38,.48,.22)
  this.burst(1650,360,.36,.16,.01,true,1.4)
  for(let i=0;i<5;i++)this.burst(2200+Math.random()*2400,900,.14,.065,.08+i*.055,true,5)
 }
 landing(hard=false){
  this.sample('impact-low.mp3',hard?.28:.16,hard?.72:.9)
  this.burst(hard?92:150,hard?35:64,hard?.58:.34,hard?.48:.27)
  this.burst(hard?720:430,hard?160:90,.25,hard?.3:.18,.015,true,2)
 }
 update(phase:Phase,v:number,rpm:number,air:number,shift:number,slide:number,sliding:number,rolling:boolean,surge:number,throttle:boolean,surface:'gravel'|'asphalt'|'rail'='gravel',brake=false){
  const a=this.ctx;if(!a||a.currentTime-this.lastTime<.012)return
  const t=this.lastTime=a.currentTime,w=weather,finish=phase==='finish',aloft=air>.12
  this.target(this.music.gain,this.musicOff?0:aloft?.23:rolling?.44:finish?.83:1.08,.085)
  this.target(this.fx.gain,finish?0:1,.13)
  this.target(this.tail.gain,w.tunnel?.61:.034,.12)
  const speed=v/60
  this.target(this.turbo.gain.gain,surge*.74,.055)
  this.target(this.turbo.filter.frequency,1350+speed*1080,.09)
  this.target(this.motor.source.playbackRate,.52+rpm*1.51+Math.sin(t*27)*.013,.047)
  this.target(this.motor.filter.frequency,270+rpm*950+(throttle?650:0),.043)
  this.target(this.motor.gain.gain,(.106+rpm*.134+(throttle?.205:0))*(shift?.48:rolling?.32:1))
  if(this.recorded){
   this.target(this.recorded.source.playbackRate,.68+rpm*.58+(throttle?.08:0),.08)
   this.target(this.recorded.filter.frequency,420+rpm*2100+(throttle?520:0),.1)
   this.target(this.recorded.gain.gain,(.025+rpm*.11+(throttle?.075:0))*(rolling?.35:1),.08)
  }
  const roadTone=surface==='gravel'?420:surface==='rail'?190:275
  const roadLevel=surface==='gravel'?speed*.38:surface==='rail'?speed*.2:speed*.3
  this.target(this.road.gain.gain,aloft?0:roadLevel+slide*(surface==='gravel'?.012:.007))
  this.target(this.road.filter.frequency,roadTone+speed*(surface==='gravel'?620:360),.12)
  this.target(this.wind.gain.gain,speed*(.34+w.snow*.25)+(aloft?.4:0))
  this.target(this.wind.filter.frequency,180+360*speed+80*Math.sin(t*1.67))
  // Follow the car's continuous slide envelope so short handbrake taps blend into road noise.
  const slip=Math.min(1,slide/12)
  const scrub=sliding*(.35+.65*slip)
  this.target(this.skid.gain.gain,aloft?0:.18*slip+.68*scrub,aloft?.045:.065)
  this.target(this.skid.filter.frequency,850+650*slip+45*Math.sin(12*t),.09)
  this.target(this.rain.gain.gain,w.rain*(.13+.035*Math.sin(t*1.7)),.18)
  if(aloft&&!this.previousAir)this.airborne()
  this.previousAir=aloft
  if(sliding>.19&&!this.previousSliding)this.burst(1180,2150,.12,.12,.0,true,3)
  this.previousSliding=sliding>.19
  if(brake&&!this.previousBrake)this.burst(180,72,.2,.13)
  this.previousBrake=brake
  if(shift>0&&!this.previousShift){
   this.burst(164,55,.18,.18);this.burst(1450,300,.33,.15,.035,true)
  }
  this.previousShift=shift
  if(throttle&&rpm>.94&&t>this.nextRev){
   this.nextRev=t+.42
   this.burst(1850,1050,.09,.045,.0,true,3)
  }
  if(!aloft&&t>this.nextStone&&(v>9||w.rain>.3)){
   this.nextStone=t+.035+Math.random()*(.16-.075*scrub)
   this.burst(w.rain>.3?4200:2200,550,.06+Math.random()*.06,.066+.024*scrub,0,true,2)
  }
  if(this.thunder!==w.thunder){
   this.thunder=w.thunder;this.burst(195,42,2.68,1.4,.41,true);this.burst(63,32,1.5,.24,.61)
  }
 }
}
export const sound=new Mixer()
