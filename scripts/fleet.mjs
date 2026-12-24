import {selectSnowRidge} from './select-stage.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {vehicles,vehicleByNumber} from '../src/vehicles.ts'

assert.equal(new Set(vehicles.map(v=>v.number)).size,vehicles.length)
for(const v of vehicles)assert.equal(vehicleByNumber(v.number),v)
assert.equal(vehicleByNumber('unknown').number,'07')
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1000,height:670},hasTouch:true})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const offline=process.argv.includes('offline')
 if(offline)await page.context().setOffline(true)
 await page.goto(offline?new URL('../dist/Apex-Rally.html',import.meta.url).href:'http://127.0.0.1:5173',{waitUntil:'networkidle'})
 const press=async(...keys)=>{for(const key of keys)await page.keyboard.press(key)}
 const snap=async label=>{
  if(!process.argv.includes('snap'))return
  await page.waitForTimeout(700)
  await page.screenshot({path:'/tmp/fc-'+label+'.jpg',quality:90})
 }
 const buttons=page.locator('.picker button')
 const openGarage=async()=>{
  await page.getByRole('button',{name:'车库',exact:true}).click()
  const garage=page.getByRole('dialog',{name:'车库'})
  await garage.waitFor()
  await garage.locator('.studio canvas').waitFor()
 }
 await openGarage()
 assert.equal(await buttons.count(),vehicles.length)
 for(const v of vehicles){
  assert.match(await page.locator('.spec').innerText(),new RegExp(v.name))
  await snap('car-'+v.number)
  await press('ArrowRight')
 }
 for(const width of [320,375,812,1024]){
  await page.setViewportSize({width,height:width===812?375:710})
  assert(await buttons.evaluateAll(list=>list.every(b=>{
   const r=b.getBoundingClientRect()
   return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&b.scrollWidth<=b.clientWidth+1
  })), 'picker overflow at '+width)
  if(width===320)await snap('picker')
 }
 await press('Escape')
 for(const v of vehicles){
  await openGarage()
  await buttons.filter({hasText:v.name}).tap()
  assert.equal(await page.evaluate(()=>localStorage.getItem('apex-vehicle')),v.number)
  await selectSnowRidge(page)
  await page.getByText('跳过开场').click()
  await page.locator('.stage-map').waitFor()
  await snap('race-'+v.number)
  await press('c')
  assert.equal(await page.locator('#hood stop').nth(1).getAttribute('stop-color'),v.paint)
  await press('c')
  assert.equal(await page.locator('.wheel text').textContent(),'#'+v.number)
  await press('c','Escape','ArrowDown','ArrowDown','ArrowDown','Enter')
  console.log('PASS',v.number,v.name)
 }
 await page.reload({waitUntil:'networkidle'})
 assert.match(await page.locator('.menu-help').textContent(),new RegExp(vehicles.at(-1).name))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
