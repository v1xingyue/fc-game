import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {stages,recordKey} from '../src/stages.ts'

const offline=process.argv.includes('offline')
const snap=process.argv.includes('snap')
const compare=process.argv.includes('--compare')&&!offline
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1100,height:680}})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
 const press=async(...keys)=>{for(const key of keys)await page.keyboard.press(key)}
 const url=offline?new URL('../dist/Apex-Rally.html',import.meta.url).href:'http://127.0.0.1:5173'
 if(offline)await page.context().setOffline(true)
 await page.goto(url,{waitUntil:'networkidle'})
 const picker=page.getByRole('dialog',{name:'选择地图'})
 const stageChoice=page.getByRole('button',{name:'选择地图',exact:true})
 const lastStage=page.locator('.stage-name')
 const best=page.locator('.best strong')
 await page.evaluate(()=>localStorage.setItem('apex-stage-beijing','87'))
 const cityViews=[4060,3840,4140,3900,13880,2180,4390,1680]
 const courses=stages.slice(1)
 if(compare)courses.push(stages[0])
 for(const [i,stage] of courses.entries()){
  await press('ArrowRight','Enter')
  await picker.waitFor()
  await press('ArrowRight')
  assert.match(await page.locator('button:focus').textContent(),new RegExp(stage.city))
  await picker.getByRole('img',{name:stage.name+'路线图'}).waitFor()
  await picker.getByRole('img',{name:stage.name+'高程剖面'}).waitFor()
  if(i===0){
   await press('Escape')
   assert.equal(await stageChoice.evaluate(el=>el===document.activeElement),true)
   await press('Enter','ArrowRight')
  }
  for(const [width,height] of [[320,568],[568,320],[1100,680]]){
   await page.setViewportSize({width,height})
   assert(await picker.locator('.course-tabs button').evaluateAll(buttons=>buttons.every(button=>{
    const r=button.getBoundingClientRect()
    return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&button.scrollWidth<=button.clientWidth+1
   })), 'stage buttons at '+width+'x'+height)
  }
  if(snap&&i===3)await page.screenshot({path:'/tmp/apex-cities-picker.jpg',animations:'disabled'})
  await press(i%2?'Space':'Enter')
  await page.getByRole('button',{name:'跳过开场'}).waitFor()
  await page.getByRole('heading',{name:stage.name}).waitFor()
  await press('Enter')
  const map=page.locator('.stage-map')
  await map.waitFor()
  const beforeMap=await map.getAttribute('aria-pressed')
  await press('g')
  assert.notEqual(await map.getAttribute('aria-pressed'),beforeMap)
  if(!offline){
   if(snap){
    await page.evaluate(async d=>{
     const {car}=await import(performance.getEntriesByType('resource').find(entry=>entry.name.includes('/src/game.ts')).name)
     car.d=d;car.elapsed=0;car.v=0
    },cityViews[i])
    await page.getByText((cityViews[i]/1000).toFixed(2)+' KM',{exact:true}).waitFor()
    await page.screenshot({path:'/tmp/apex-'+stage.id+'.jpg',quality:88})
   }
   const finish=await page.evaluate(async()=>{
    const {car,keys,useGame,step}=await import(performance.getEntriesByType('resource').find(entry=>entry.name.includes('/src/game.ts')).name)
    const {road}=useGame.getState().stage
    car.d=0;car.elapsed=0;car.v=9
    useGame.setState({phase:'race'})
    let count=0
    while(useGame.getState().phase==='race'&&count++<60000){
     keys.clear();keys.add('up')
     const turn=(road.heading(car.d+12)-road.heading(car.d+4))/8
     const correction=turn*car.v**2*.43-car.x*3-car.side*.93
     if(Math.abs(correction)>1)keys.add(correction>0?'right':'left')
     if(Math.abs(turn)>.013&&car.v>36)keys.add('down')
     else if(Math.abs(turn)>.01&&car.v>41)keys.delete('up')
     step(.01)
    }
    keys.clear()
    for(let i=0;i<465;i++)step(.01)
    return {stage:useGame.getState().stage.id,elapsed:car.time,distance:car.d,phase:useGame.getState().phase}
   })
   console.log(stage.name,finish.elapsed.toFixed(2)+' s')
   assert.equal(finish.stage,stage.id)
   assert.equal(finish.phase,'results',JSON.stringify(finish))
   assert(finish.elapsed>0&&finish.distance>=stage.road.length)
   await page.getByText('个人新纪录').waitFor()
   const stored=await page.evaluate(key=>Number(localStorage.getItem(key)),recordKey(stage))
   assert.equal(stored,finish.elapsed)
   await press('ArrowDown','Enter')
   assert.notEqual(await best.textContent(),'--:--.---')
  }else{
   await press('Escape','ArrowDown','ArrowDown','ArrowDown','Enter')
  }
  await stageChoice.waitFor()
  assert.match(await lastStage.textContent(),new RegExp(stage.name))
  if(stage.cityStyle)assert.equal(await page.evaluate(()=>localStorage.getItem('apex-ss01-15800')),null)
  console.log('PASS',stage.city,stage.name)
 }
 assert.equal(await page.evaluate(()=>localStorage.getItem('apex-stage-beijing')),'87')
 await page.reload({waitUntil:'networkidle'})
 assert.match(await lastStage.textContent(),new RegExp(courses.at(-1).name))
 if(!offline)assert.notEqual(await best.textContent(),'--:--.---')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
