import assert from 'node:assert/strict'
import {chromium} from 'playwright'

const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']})
try{
 const page=await browser.newPage()
 await page.goto('http://127.0.0.1:5173')
 const levels=await page.evaluate(async()=>{
  const {sound}=await import('/src/sound.ts')
  sound.unlock()
  await sound.playScore(30)
  const player=sound.player,ctx=player.context
  // Measure the rendered signal after filtering, before the shared master compressor.
  function meter(node){
   const analyser=ctx.createAnalyser()
   analyser.fftSize=8192
   node.connect(analyser)
   const data=new Float32Array(analyser.fftSize)
   return ()=>{
    analyser.getFloatTimeDomainData(data)
    return Math.sqrt(data.reduce((sum,x)=>sum+x*x,0)/data.length)
   }
  }
  const motor=meter(sound.motor.gain),tires=meter(sound.skid.gain),turbo=meter(sound.turbo.gain),score=meter(sound.music)
  const samples=[]
  for(const [side,sliding,gas,boost] of [[0,0,false,0],[0,0,true,0],[4,.19,true,0],[4,.21,true,0],[10,1,true,0],[0,0,true,1],[0,0,false,0]]){
   sound.update('race',40,.7,0,0,side,sliding,false,boost,gas)
   const start=ctx.currentTime
   while(ctx.currentTime-start<.5)await new Promise(resolve=>setTimeout(resolve,20))
   samples.push({motor:motor(),tires:tires(),turbo:turbo(),score:score(),skid:sound.skid.gain.gain.value,music:sound.music.gain.value,same:sound.player===player&&player.loop})
  }
  sound.reset()
  return samples
 })
 console.table(levels)
 const [coast,gas,light,entry,drift,boost,exit]=levels
 assert(levels.every(s=>s.same&&Math.abs(s.music-coast.music)<.001&&s.score>0))
 assert(light.skid>0&&entry.skid>light.skid&&entry.skid-light.skid<.01)
 assert(gas.motor>coast.motor*1.7)
 assert(drift.tires>.06&&exit.tires<.002)
 assert(boost.turbo>.06&&exit.turbo<.002)
}finally{await browser.close()}
