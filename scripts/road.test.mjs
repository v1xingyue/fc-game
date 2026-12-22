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
