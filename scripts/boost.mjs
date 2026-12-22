import {selectSnowRidge} from './select-stage.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1140,height:712},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'})
 await selectSnowRidge(p)
 await p.getByText('跳过开场').click()
 await p.evaluate(async()=>{
  const load=async f=>import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/'+f+'.ts')).name)
  window.g=await load('game');window.s=await load('sound')
 })
 const count=await p.evaluate(()=>s.songs.length)
 assert(count>=2)
 for(let index=0;index<=count;index++){
  if(index)await p.keyboard.press('n')
  await p.waitForFunction(i=>s.sound.playing===i&&s.sound.player?.buffer.duration>110,index%count)
 }
 for(const key of ['ShiftLeft','ShiftRight']){
  await p.keyboard.down(key)
  assert(await p.evaluate(()=>g.keys.has('hand')))
  await p.keyboard.up(key)
  assert(await p.evaluate(()=>!g.keys.has('hand')))
 }
 const full=await p.evaluate(()=>{
  const {useGame,step,car,keys,requestBoost}=g
  useGame.setState({phase:'race'})
  Object.assign(car,{elapsed:5,d:4300,v:45})
  keys.add('up')
  requestBoost()
  step(.01)
  if(car.boost>0)throw Error('Boost without drift')
  for(let i=0;i<170;i++){
   if(i===0){keys.add('hand');keys.add('right')}
   if(i===34){keys.delete('hand');keys.delete('right');keys.add('left')}
   if(i===69)keys.add('hand')
   if(i===100){keys.delete('hand');keys.delete('left');keys.add('right')}
   if(i===137)keys.delete('right')
   step(.01)
  }
  return {charge:car.charge,drift:car.totalDrift,collisions:car.collisions}
 })
 console.log(full);assert.equal(full.charge,1);assert.equal(full.collisions,0)
 await p.keyboard.press('Space')
 await p.waitForFunction(()=>g.car.boost>0)
 await p.waitForTimeout(340)
 await p.screenshot({path:'/tmp/apex-turbo.jpg',quality:89})
 await p.waitForFunction(()=>g.car.boost<=0)
 const peak=await p.evaluate(()=>[g.car.peak*3.6,g.car.boosts,g.car.charge])
 console.log(peak)
 assert(peak[0]>255&&peak[1]===1&&peak[2]===0)
 await p.evaluate(()=>{
  const {car,keys,step}=g
  Object.assign(car,{d:12455,x:0,side:0,v:51,charge:1,hit:0,rolling:0})
  keys.clear();keys.add('up')
  step(.01)
 })
 await p.setViewportSize({width:844,height:390})
 const map=p.locator('.stage-map')
 await map.tap()
 assert.equal(await map.getAttribute('aria-pressed'),'true')
 await p.locator('.boost-meter.ready').tap()
 await p.waitForFunction(()=>g.car.boosts===2)
 await p.keyboard.down('s')
 await p.waitForFunction(()=>!g.car.boost)
 await p.keyboard.up('s')
 await p.keyboard.press('r')
 assert(await p.evaluate(()=>!g.car.charge&&!g.car.boost&&!g.car.boosts))
 assert.deepEqual(errors,[])
 console.log('PASS')
}finally{await browser.close()}
