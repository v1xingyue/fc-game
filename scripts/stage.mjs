import {selectSnowRidge} from './select-stage.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try {
const page=await b.newPage({viewport:{width:1140,height:712}})
const errors=[]
page.on('pageerror',e=>{console.log(e);errors.push(e)})
page.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,900));errors.push(m.text())}})
page.setDefaultTimeout(12000)
await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'})
const snap=async n=>{await page.waitForTimeout(450);await page.screenshot({path:'/tmp/apex-'+n+'.jpg',quality:88})}
await page.getByText('操作指南').click()
await page.getByText('知道了').click()
await selectSnowRidge(page)
await page.getByText('跳过开场').waitFor()
await snap('intro')
await page.getByText('跳过开场').click()
await snap('grid')
await page.keyboard.press('Escape')
await page.getByText('继续比赛').click()
await page.keyboard.down('w')
await page.waitForSelector('.note')
await snap('race')
await page.keyboard.press('c')
await snap('dash')
await page.keyboard.press('c')
await snap('wheel')
await page.keyboard.press('c')
await page.keyboard.up('w')
const run=async(distance)=>{
 const output=await page.evaluate(async (distance)=>{
  const {step,car,keys,useGame}=await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/game.ts')).name)
  const {heading}=await import('/src/road.ts')
  let count=0
  while(car.d<distance&&useGame.getState().phase==='race'&&count++<22000){
   keys.clear();keys.add('up')
   const turn=(heading(car.d+12)-heading(car.d+4))/8
   const correction=turn*car.v**2*.43-car.x*3-car.side*.93
   if(Math.abs(correction)>1)keys.add(correction>0?'right':'left')
   if(Math.abs(turn)>.011&&car.v>40)keys.delete('up')
   step(.01)
  }
  keys.clear()
  return [car.d,car.x,car.time,car.v,car.air,useGame.getState().phase]
 },distance)
 console.log(output)
}
for(const [d,n] of [[423,'turn'],[811,'jump'],[1905,'tunnel'],[4390,'bridge'],[5210,'pines'],[6880,'tunnel2'],[8900,'bridge2'],[11150,'ridge'],[12660,'bridge3'],[14100,'tunnel4'],[15710,'final'],[15800,'finish']]){
 await run(d)
 await snap(n)
}
await page.getByText('个人新纪录').waitFor()
await snap('results')
await page.getByText('重新发车').click()
await page.getByText('按住油门准备发车').waitFor()
await page.keyboard.press('Escape')
await page.getByText('返回主菜单').click()
await page.reload({waitUntil:'networkidle'})
assert.notEqual(await page.locator('.best strong').textContent(),'--:--.---')
assert.equal(errors.length,0)
console.log('PASS')
} finally {await b.close()}
