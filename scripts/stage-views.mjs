import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {stages} from '../src/stages.ts'

const args=process.argv.slice(2)
const selected=args.filter(arg=>!arg.startsWith('--'))
const courses=selected.length?stages.filter(stage=>selected.includes(stage.id)):stages
assert(courses.length&&selected.every(id=>courses.some(stage=>stage.id===id)),'Unknown stage ID')
const output=join(tmpdir(),'apex-stage-views')
mkdirSync(output,{recursive:true})
console.log(output)
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1080,height:675},deviceScaleFactor:1})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
 await page.addInitScript(()=>localStorage.setItem('apex-vehicle','23'))
 await page.goto('http://127.0.0.1:5173',{waitUntil:'networkidle'})
 for(const {id,code,road} of courses){
  await page.getByRole('button',{name:'选择地图'}).click()
  await page.locator('.course-tabs button').filter({hasText:code}).click()
  await page.getByText('跳过开场').click()
  await page.locator('.stage-map').waitFor()
  const capture=async(label,d,view=0,forecast='夕阳')=>{
   await page.evaluate(async({d,view,forecast})=>{
    const resource=performance.getEntriesByType('resource').find(entry=>entry.name.includes('/src/game.ts'))
    const {car,useGame,keys}=await import(resource.name)
    keys.clear()
    const {road}=useGame.getState().stage
    const call=road.notes.findLastIndex(note=>d>=note.at-105)
    Object.assign(car,{d,x:0,v:0,elapsed:d?12:1.01,call,time:0})
    useGame.setState({phase:d?'race':'count',view,forecast,fullMap:false})
    for(let i=0;i<3;i++)await new Promise(resolve=>requestAnimationFrame(resolve))
   },{d,view,forecast})
   const km=(d/1000).toFixed(2)
   await page.locator('.stage-map em').filter({hasText:km+' KM'}).waitFor()
   await page.screenshot({path:join(output,id+'-'+label+'.jpg'),quality:91,animations:'disabled'})
  }
  await capture('grid',0)
  if(!args.includes('--grid')&&road.frame){
   await capture('loop',130)
   await capture('vertical',280)
   await capture('inverted',380)
   await capture('hood',2180,1)
   await capture('roll',2785,2,'雷雨')
   await capture('drop',4030)
   await capture('finish',road.length-80)
  }else if(!args.includes('--grid')){
   const corner=road.notes.find(n=>n.at>road.sectors[2].at&&n.dir&&n.label.endsWith('2'))
   await capture('street',55)
   await capture('bend',corner.at-60)
   await capture('bridge',road.bridges[0][0]+10)
   await capture('tunnel',road.tunnels[0][1]-58,1)
   await capture('cab',road.sectors[3].at+40,2,'雷雨')
   await capture('finish',road.length-80)
  }
  await page.keyboard.press('Escape')
  await page.getByText('返回主菜单').click()
  console.log('PASS',code,id)
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
