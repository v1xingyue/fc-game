import {selectSnowRidge} from './select-stage.mjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import catalog from './catalog.mjs'
const seconds={'music/race-night-drive-full.mp3':120,'music/gravel-rally-tension-full.mp3':120,'music/mountain-pulse-rally.mp3':120,'never-look-back.mp3':307,'redline.mp3':124,'over-the-pass.mp3':116}
const [first,...rest]=catalog.songs
const b=await chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:393,height:852},hasTouch:true})
 const errors=[],external=[]
 p.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
 p.on('request',req=>{if(/^https?:/.test(req.url()))external.push(req.url().slice(0,80))})
 await p.context().setOffline(true)
 await p.addInitScript(()=>{
  window.streams=[]
  const original=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer?.duration>100)window.streams.push(this)
   return original.apply(this,args)
  }
 })
 await p.goto(new URL('../dist/Apex-Rally.html',import.meta.url).href)
 const notices=await p.locator('#notices').evaluate(el=>el.content.textContent)
 for(const credit of ['APEX RALLY','@react-three/fiber@','three@','react-dom@','SIL OPEN FONT LICENSE'])assert(notices.includes(credit),credit)
 await p.getByText(first.title,{exact:true}).waitFor()
 await p.screenshot({path:'/tmp/apex-classic.jpg',quality:85})
 await selectSnowRidge(p,'tap')
 const checkPlayback=async(song,previousCount)=>{
  await p.waitForFunction(count=>window.streams.length>count,previousCount)
  const duration=await p.evaluate(()=>window.streams.at(-1).buffer.duration)
  console.log(song.title,duration)
  assert(Math.abs(duration-seconds[song.file])<1,`${song.title}: decoded ${duration}s`)
 }
 await checkPlayback(first,0)
 await p.getByText('跳过开场').waitFor()
 const info=await p.evaluate(()=>{
  const source=window.streams[0]
  return [source.buffer.duration,source.loopStart,source.loopEnd,source.context.state]
 })
 console.log('Default song, repeat points and state',info)
 assert.equal(info[3],'running');assert.equal(info[1],first.loopStart);assert.equal(info[2],first.loopEnd??info[0])
 await p.getByText('跳过开场').tap()
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>window.streams.at(-1).context.state==='suspended')
 await p.getByText('继续比赛').tap()
 await p.waitForFunction(()=>window.streams.at(-1).context.state==='running')
 for(const song of [...rest,first]){
  const count=await p.evaluate(()=>window.streams.length)
  await p.keyboard.press('n')
  await p.locator('.race-music').getByText(song.title,{exact:true}).waitFor({state:'attached'})
  await checkPlayback(song,count)
 }
 assert.deepEqual(external,[])
 assert.deepEqual(errors,[])
 console.log('PASS: file://, offline, pause/resume, all songs, no network requests')
}finally{await b.close()}
