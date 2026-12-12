// 《越过风口》 in D minor, 144 BPM. Usage: node scripts/score.cjs path/to/GeneralUser-GS.sf2
const fs=require('node:fs'),{spawnSync}=require('node:child_process')
const lib=require('js-synthesizer/libfluidsynth'),synth=require('js-synthesizer')
synth.Synthesizer.initializeWithFluidSynthModule(lib)
const beat=60/144,sr=44100
let seed=1325
const jitter=()=>((seed=seed*16807%2147483647)/2147483647-.5)
async function render(ending){
 const engine=new synth.Synthesizer()
 engine.init(sr,{reverbLevel:.74,reverbRoomSize:.61,reverbDamp:.58,reverbWidth:4,initialGain:.58})
 const sf=await engine.loadSFont(Uint8Array.from(fs.readFileSync(process.argv[2])).buffer)
 // piano, strings, horns, clean guitar, distorted guitars, bass, cello, lead, drums, orchestral timpani
 const parts=[[0,118,58],[48,94,76],[60,83,52],[27,98,42],[30,82,20],[30,76,107],[34,111,64],[42,94,80],[29,97,74],[0,116,64],[47,95,61],[49,96,63]]
 parts.forEach(([program,level,pan],i)=>{
  engine.midiProgramSelect(i,sf,i===9?128:0,program)
  engine.midiControl(i,7,level);engine.midiControl(i,10,pan);engine.midiControl(i,91,i===9?23:i===0?80:47)
 })
 const events=[]
 function note(ch,start,n,len,vel){
  const t=Math.max(0,start*beat+.012*jitter())
  events.push([t,ch,n,Math.min(127,Math.round(vel+jitter()*9))],[t+len*beat,ch,n,0])
 }
 const harmony={D:[38,53,57,62,65],B:[34,53,58,62,65],F:[41,53,57,60,65],C:[36,52,55,60,64],G:[31,50,55,58,62],A:[33,52,57,61,64]}
 const theme=[
  [[0,69,1.5],[1.5,72,.5],[2,74,1.5],[3.5,76,.5]],
  [[0,77,2.5],[2.5,76,.5],[3,74,.95]],
  [[0,72,1.5],[1.5,69,1],[2.5,65,.5],[3,69,.95]],
  [[0,67,2.85],[3,64,.43],[3.5,67,.43]],
  [[0,69,1],[1,72,.45],[1.5,74,1.35],[3,81,.95]],
  [[0,79,.94],[1,77,1.94],[3,74,.94]],
  [[0,70,1.48],[1.5,69,.42],[2,67,1.46],[3.5,65,.45]],
  [[0,64,1.45],[1.5,67,.44],[2,69,1.88]]
 ]
 const seq=ending?'DBFD':'DBFCGA'+'DBFCDBGC'+'DBFCDBGA'+'BFCDGBCA'+'DBFCDBGC'+'GBFCD BGA'.replace(' ','')+'DBFCDBGC'+'DBFCDBGA'+'DBFCDBGC'
 for(let i=0;i<seq.length;i++){
  const bar=ending?i:i-6,t=i*4,[root,...h]=harmony[seq[i]]
  const intro=bar<0,breakdown=bar>=24&&bar<32
  const hard=!intro&&!ending&&!breakdown
  const lift=bar>=8&&!breakdown&&!ending
  h.forEach((n,j)=>{
   note(11,t+j*.026,n,3.95,intro?62:72)
   if(lift||ending)note(1,t+.02*j,n+12,3.89,bar>=40?82:66)
   if(!hard)note(0,t+j*.06,n,3.68,74+j*3)
  })
  note(7,t,root,3.85,81)
  if(!ending||i===0){
   const motif=theme[(bar+8)%8]
   for(const [pos,n,d] of motif){
    note(0,t+pos,n,d*.98,95)
    if(lift||ending)note(8,t+pos,n-12,d*.95,98)
    if(bar>=32||ending)note(2,t+pos,n-12,d*.92,92)
   }
  }
  if(!ending){
   for(let j=0;j<8;j++){
    const n=h[[0,1,2,3,1,2,3,2][j]]
    note(3,t+j*.5,n+12,.42,j%2?61:78)
    if(hard)note(7,t+j*.5,n-12,.276,j%2?65:90)
   }
  }
  if(hard){
   for(const k of [0,.5,1,1.5,2,2.5,3,3.5]){
    note(6,t+k,root+(k===3.5&&bar%2?12:0),.46,k%1?86:109)
    note(9,t+k,(bar>=40&&k%1===0)?51:k===3.5?46:42,.26,k%1?55:81)
   }
   for(const k of bar%2?[0,1.5,2,2.75]:[0,.75,2,2.5])note(9,t+k,36,.38,121)
   for(const k of [1,3]){note(9,t+k,38,.32,119);note(9,t+k+.018,40,.38,75)}
   if(bar%4===0)note(9,t,49,3.9,108)
   for(const k of (lift?[0,1.5,2,3.5]:[0,2])){
    for(const j of [0,7])for(const ch of [4,5])
     note(ch,t+k+(ch===5?.041:0),root+j,k%1?.36:1.35,lift?95:71)
   }
  }else if(!ending){
   for(const k of [0,2])note(10,t+k,root+12,1.4,82)
  }else{
   if(!i)note(9,t,49,4,110)
   note(0,t,root,3.9,96);note(0,t+.35,h[3]+12,3,90)
  }
  if(bar%8===7||bar===-1){
   for(let j=0;j<6;j++)note(9,t+2.5+j/4,[47,47,45,45,43,41][j],.22,84+j*7)
  }
 }
 events.sort((a,b)=>a[0]-b[0])
 const frames=Math.round(sr*(seq.length*4*beat+(ending?3:0)))
 const pcm=new Float32Array(frames*2)
 let off=0
 const advance=to=>{
  to=Math.min(to,frames)
  if(to<=off)return
  const l=new Float32Array(to-off),r=new Float32Array(to-off)
  engine.render([l,r])
  for(let j=0;j<l.length;j++){pcm[2*(off+j)]=l[j];pcm[2*(off+j)+1]=r[j]}
  off=to
 }
 for(const [time,ch,key,vel] of events){
  advance(Math.round(time*sr))
  if(vel)engine.midiNoteOn(ch,key,vel);else engine.midiNoteOff(ch,key)
 }
 advance(frames);engine.close()
 const output=ending?'public/arrival.mp3':'public/over-the-pass.mp3'
 const cmd=spawnSync('ffmpeg',['-y','-loglevel','error','-f','f32le','-ar',String(sr),'-ac','2','-i','pipe:0','-af','highpass=f=32,acompressor=threshold=0.17:ratio=2.2:attack=24:release=220,loudnorm=I=-15:LRA=8:TP=-1.8','-ar','44100','-b:a','160k','-metadata','title='+(ending?'冲线':'越过风口'),output],{input:Buffer.from(pcm.buffer),stdio:['pipe','inherit','inherit']})
 if(cmd.status!==0)throw Error('Failed to encode score')
 console.log(output,frames/sr)
}
synth.waitForReady().then(async()=>{await render(false);await render(true)})
