import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {stages} from '../src/stages.ts'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1080,height:680}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const press=async(...keys)=>{for(const key of keys)await p.keyboard.press(key)}
 const selected=async text=>assert.match(await p.locator('button:focus').innerText(),new RegExp(text))
 const snap=async name=>{
  if(!process.argv.includes('snap'))return
  await p.waitForTimeout(800)
  await p.screenshot({path:'/tmp/fc-'+name+'.jpg',quality:88})
 }
 const offline=process.argv.includes('offline')
 if(offline)await p.context().setOffline(true)
 await p.goto(offline?new URL('../dist/Apex-Rally.html',import.meta.url).href:'http://127.0.0.1:5173',{waitUntil:'networkidle'})
 await selected('快速开始')
 const download=p.getByRole('link',{name:'下载 Android APK'})
 assert.equal(await download.getAttribute('href'),'https://v1xingyue.github.io/fc-game/downloads/Apex-Rally.apk')
 const checkDownloadFits=async()=>{
  assert(await download.evaluate(link=>{
   const r=link.getBoundingClientRect()
   return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&
    [...document.querySelectorAll('.home button')].every(button=>{
     const b=button.getBoundingClientRect()
     return !b.width||!b.height||r.right<=b.left||r.left>=b.right||r.bottom<=b.top||r.top>=b.bottom
    })
  }), 'APK download is a visible 44 px target without overlapping menu controls')
 }
 await checkDownloadFits()
 await press('ArrowUp','ArrowLeft')
 assert(await download.evaluate(link=>link===document.activeElement),'APK download is reachable using arrow keys')
 await download.evaluate(link=>link.addEventListener('click',event=>{
  event.preventDefault()
  link.setAttribute('data-download-activated',String(Number(link.getAttribute('data-download-activated')??0)+1))
 }))
 await press('Space')
 assert.equal(await download.getAttribute('data-download-activated'),'1')
 const touch=await p.context().newCDPSession(p)
 await touch.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1})
 const box=await download.boundingBox()
 assert(box)
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]})
 await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await p.waitForFunction(()=>document.querySelector('.apk-download')?.getAttribute('data-download-activated')==='2')
 await touch.send('Emulation.setTouchEmulationEnabled',{enabled:false})
 await touch.detach()
 await press('ArrowDown','ArrowRight')
 await selected('快速开始')
 await snap('home')
 await press('ArrowUp','ArrowRight','ArrowRight','Enter')
 assert.equal(await p.locator('button:focus').getAttribute('aria-label'),'开启声音')
 await press('Space','ArrowDown','ArrowDown')
 const weather=await p.locator('button:focus').innerText()
 await press('Enter')
 assert.notEqual(await p.locator('button:focus').innerText(),weather)
 await press('ArrowUp')
 await selected('快速开始')
 await press('ArrowRight','ArrowRight','Enter')
 await selected('赤峰')
 await p.locator('.studio canvas').waitFor()
 await snap('07')
 await press('ArrowRight')
 await selected('极光')
 await snap('23')
 await press('Escape')
 await selected('车库')
 await press('Space')
 await selected('赤峰')
 await press('ArrowRight','Space')
 await selected('车库')
 await p.reload({waitUntil:'networkidle'})
 assert.match(await p.locator('.menu-help').innerText(),/极光/)
 await p.setViewportSize({width:320,height:568})
 await checkDownloadFits()
 assert(await p.locator('.actions button').evaluateAll(buttons=>buttons.every(button=>{
  const {left,right}=button.getBoundingClientRect()
  return left>=0&&right<=innerWidth
 })), 'home actions fit on a 320 px screen')
 await p.setViewportSize({width:375,height:812})
 await checkDownloadFits()
 await snap('mobile')
 await p.setViewportSize({width:812,height:375})
 await checkDownloadFits()
 await snap('home-landscape')
 await p.setViewportSize({width:375,height:812})
 await press('ArrowRight','ArrowRight','Enter')
 await selected('极光')
 await snap('phonecar')
 await press('Escape','ArrowRight','Space')
 await p.getByRole('dialog').waitFor()
 await p.setViewportSize({width:812,height:375})
 for(let i=0;i<6&&!await p.getByText('知道了').evaluate(el=>el===document.activeElement);i++)await press('ArrowDown')
 await selected('知道了')
 await press('Enter')
 await selected('操作指南')
 await p.setViewportSize({width:1080,height:680})
 await press('ArrowRight','ArrowRight','Space')
 await selected('山地')
 await press('Space')
 await p.getByText('跳过开场').waitFor()
 await press('Enter')
 await p.locator('.race').waitFor()
 const map=p.locator('.stage-map')
 assert.equal(await map.getAttribute('aria-pressed'),'false')
 assert.match(await map.innerText(),/0\.00 KM/)
 await snap('grid')
 await press('g')
 assert.equal(await map.getAttribute('aria-pressed'),'true')
 const marker=map.locator('.map-position')
 const startMarker=await marker.getAttribute('transform')
 if(!offline){
  await p.evaluate(async()=>{
   const game=await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/game.ts')).name)
   game.car.d=9510
  })
  await p.getByText('9.51 KM',{exact:true}).waitFor()
  assert.notEqual(await marker.getAttribute('transform'),startMarker)
 }
 await snap('fullmap')
 await press('g')
 assert.equal(await map.getAttribute('aria-pressed'),'false')
 if(process.argv.includes('snap')){
  for(const [width,height] of [[375,812],[812,375],[320,568],[568,320]]){
   await p.setViewportSize({width,height})
   await snap('map-'+width)
   assert(await p.evaluate(()=>{
    const map=document.querySelector('.stage-map').getBoundingClientRect()
    return [...document.querySelectorAll('.race .tools,.note,.speed')].every(node=>{
     const b=node.getBoundingClientRect()
     return map.top>=b.bottom||map.bottom<=b.top||map.left>=b.right||map.right<=b.left
    })
   }), 'Map overlaps the HUD at '+width)
  }
  await p.setViewportSize({width:1080,height:680})
 }
 await press('r')
 await p.getByText('0.00 KM',{exact:true}).waitFor()
 await press('Escape')
 await selected('继续比赛')
 await press('ArrowDown','ArrowDown','Enter','Escape')
 await selected('操作指南')
 await press('ArrowUp','ArrowUp','Space')
 await p.locator('.race').waitFor()
 await press('Escape','ArrowDown','ArrowDown','ArrowDown','Enter')
 await selected('快速开始')
 if(!offline){
  await p.evaluate(async()=>{
   const game=await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/src/game.ts')).name)
   game.useGame.setState({phase:'results'})
  })
  await selected('重新发车')
  await press('ArrowDown','Space')
  await selected('快速开始')
 }
 // Force the last random slot to prove Quick Start takes a different map.
 await p.evaluate(()=>{
  const random=Math.random
  Math.random=()=>{
   Math.random=random
   return .9999
  }
 })
 await press('Enter')
 await p.getByText('按住油门准备发车').waitFor()
 assert.match(await p.locator('.chrono').textContent(),new RegExp(stages.at(-1).road.sectors[0].name))
 assert.equal(await p.getByText('跳过开场').count(),0)
 assert.deepEqual(errors,[])
 console.log('PASS keyboard navigation and garage')
}finally{await browser.close()}
