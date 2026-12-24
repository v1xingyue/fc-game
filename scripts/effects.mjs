import {selectSnowRidge} from './select-stage.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1152,height:720}})
 const errors=[]
 p.on('pageerror',err=>{errors.push(err);console.log(String(err).slice(0,500))})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,1000))}})
 const shot=async name=>p.screenshot({path:'/tmp/apex-'+name+'.jpg',quality:88})
 await p.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'})
 await shot('home2')
 await p.getByText('动态天气').click()
 await p.getByText('夕阳').click()
 await selectSnowRidge(p)
 await p.getByText('跳过开场').click()
 await p.waitForTimeout(950)
 await shot('wxgrid')
 await p.evaluate(async()=>{
  const load=async file=>import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/'+file+'.ts')).name)
  window.g=await load('game');window.wx=await load('climate');window.s=await load('sound')
  g.useGame.setState({phase:'race',forecast:'动态天气'})
  Object.assign(g.car,{elapsed:8,time:8,d:950,v:36,call:3})
  g.keys.add('up')
 })
 await p.waitForTimeout(650)
 await shot('rain')
 const audio=await p.evaluate(()=>[s.sound.ctx.state,s.sound.player.buffer.duration,s.sound.rain.gain.gain.value,wx.weather.rain])
 console.log('audio',audio)
 assert.equal(audio[0],'running');assert(audio[1]>110&&audio[2]>0&&audio[3]>.9)
 await p.keyboard.press('b')
 await p.waitForTimeout(425)
 assert(await p.evaluate(()=>s.sound.music.gain.value<.04))
 await p.keyboard.press('b')
 const scrapes=await p.evaluate(()=>{
  const contacts=[]
  for(const sign of [-1,1]){
   Object.assign(g.car,{d:600,x:sign*4.6,v:18,side:sign*5,drift:sign*.45,hit:0})
   const before=g.car.collisions
   g.step(.01)
   contacts.push({hits:g.car.collisions-before,outer:Math.abs(g.car.x)+
    1.2*Math.cos(g.car.drift)+2.5*Math.abs(Math.sin(g.car.drift)),side:g.car.side*sign})
  }
  return contacts
 })
 for(const contact of scrapes){
  assert.equal(contact.hits,1)
  assert(contact.outer<=5.9&&contact.side<0,'drifting body stays inside the roadside barrier')
 }
 await p.evaluate(()=>Object.assign(g.car,{hit:0,drift:0}))
 await p.evaluate(()=>Object.assign(g.car,{d:2220,v:33,x:0,side:0,call:10}))
 await p.waitForTimeout(500);await shot('snow')
 await p.evaluate(()=>{
  g.useGame.setState({forecast:'夕阳'})
  Object.assign(g.car,{d:600,x:-1.4,v:29,side:0,call:1})
  g.keys.add('hand');g.keys.add('right')
 })
 await p.waitForTimeout(330);await shot('drift')
 console.log('drift',await p.evaluate(()=>g.car.driftM))
 assert(await p.evaluate(()=>g.car.driftM>0))
 await p.evaluate(()=>{
  Object.assign(g.car,{d:610,x:5.89,v:45,side:12,hit:0})
  g.step(.01)
  g.keys.clear()
 })
 await p.waitForTimeout(365);await shot('roll')
 assert(await p.evaluate(()=>g.car.rolls>0))
 await p.waitForFunction(()=>g.car.rolling===0)
 console.log('roll',await p.evaluate(()=>[g.car.rolls,g.car.x,g.car.d]))
 assert(await p.evaluate(()=>Math.abs(g.car.x)<1))
 await p.evaluate(()=>Object.assign(g.car,{d:15799,v:55}))
 await p.waitForTimeout(450);await shot('confetti')
 assert.equal(errors.length,0)
 console.log('PASS')
}finally{await b.close()}
