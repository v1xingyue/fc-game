import test from 'node:test'
import assert from 'node:assert/strict'
import {length,sectors,sectorAt,bridges,tunnels,jumps,notes,point,heading,slope} from '../src/road.ts'

test('sector labels match the lookup on both sides of each boundary',()=>{
 assert.equal(sectors[0].at,0)
 for(const [index,{at,name}] of sectors.entries()){
  assert(name.trim()&&at<length)
  assert.equal(sectorAt(at),index,name)
  if(index){
   assert(at>sectors[index-1].at)
   assert.equal(sectorAt(at-.01),index-1,name)
  }
 }
 assert.equal(sectorAt(length),sectors.length-1)
})

test('pace notes are ordered and cover the landmarks and finish',()=>{
 for(const [index,note] of notes.entries()){
  const location=note.label+' @ '+note.at+' m'
  assert(note.at>=0&&note.at<note.end&&note.end<=length,location)
  if(index)assert(notes[index-1].at<note.at,location)
 }
 for(const [id,landmarks] of [[9,bridges],[6,tunnels],[5,jumps.map(at=>[at,at+40])]]){
  assert.deepEqual(notes.filter(n=>n.id===id).map(n=>[n.at,n.end]),landmarks)
 }
 assert.equal(notes.at(-1).id,8)
 assert.equal(notes.at(-1).end,length)
})

test('centreline samples stay continuous through the finish camera runout',()=>{
 let previous=point(0)
 for(let d=1;d<=length+100;d++){
  const p=point(d)
  assert([p.x,p.y,p.z,heading(d),slope(d)].every(Number.isFinite),'invalid coordinates at '+d)
  assert(Math.abs(Math.hypot(p.x-previous.x,p.z-previous.z)-1)<1e-6,'gap at '+d)
  previous=p
 }
})

test('city stages have independent records, continuous geometry and usable road grades',async()=>{
 const {stages,recordKey,stageById}=await import('../src/stages.ts')
 assert.deepEqual(stages.slice(1).map(stage=>stage.city),['北京','上海','广州','重庆','深圳'])
 assert.equal(new Set(stages.map(recordKey)).size,stages.length)
 assert.equal(recordKey(stages[0]),'apex-ss01-15800')
 assert.equal(stageById('missing'),stages[0])
 for(const stage of stages.slice(1)){
  const {road}=stage
  assert.equal(stageById(stage.id),stage)
  assert.equal(road.length,15000,stage.name)
  assert.notEqual(recordKey(stage),'apex-stage-'+stage.id,'keep legacy sprint records separate')
  assert.equal(road.sectors.length,4)
  assert(road.turns.length>=35,stage.name)
  for(const [index,sector] of road.sectors.entries()){
   assert.equal(road.sectorAt(sector.at),index)
   if(index)assert.equal(road.sectorAt(sector.at-.01),index-1)
  }
  let prior=road.point(0), min=prior.y,max=prior.y,maxGrade=0
  for(let d=1;d<=road.length+100;d++){
   const next=road.point(d)
   assert(Math.abs(Math.hypot(next.x-prior.x,next.z-prior.z)-1)<1e-6,stage.name+' @ '+d)
   assert(next.z<prior.z,stage.name+' @ '+d)
   assert(road.sectors[road.sectorAt(d)].at<=d)
   min=Math.min(min,next.y);max=Math.max(max,next.y)
   maxGrade=Math.max(maxGrade,Math.abs(Math.tan(road.slope(d))))
   prior=next
  }
  assert(max-min>65&&maxGrade>.12&&maxGrade<.26,stage.name)
  for(const [index,note] of road.notes.entries()){
   assert(note.at<note.end&&note.end<=road.length,stage.name)
   if(index)assert(road.notes[index-1].end<=note.at,stage.name)
  }
  assert.equal(road.notes.at(-1).end,road.length)
 }
})
