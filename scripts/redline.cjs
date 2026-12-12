// 《红线脉冲》 • 168 BPM, E minor. 7 bar run-up, 80 bar loop.
// Render in stereo, with a programmed breakbeat, detuned synth ensemble and side-chained bass.
const {spawnSync}=require('node:child_process')
const sr=44100,quarter=60/168,len=Math.round(87*4*quarter*sr)
const mix=new Float32Array(len*2), tau=2*Math.PI
let seed=40282
const rnd=()=>((seed=seed*16807%2147483647)/2147483647-.5)
const freq=n=>440*2**((n-69)/12)
const saw=x=>2*(x-Math.floor(x+.5))
const sin=x=>Math.sin(tau*x)
const tri=x=>Math.abs(saw(x))*2-1
const clip=Math.tanh
function voice(bar,start,beats,note,vol,kind,pan=0){
 const first=Math.round(((bar+7)*4+start)*quarter*sr)
 const dur=beats*quarter,hz=freq(note)
 const left=vol*Math.sqrt(1-pan),right=vol*Math.sqrt(1+pan)
 let lo=0,mid=0
 for(let i=0;i<dur*sr&&i+first<len;i++){
  const t=i/sr,pos=(first+i)*2,x=t/dur
  const noise=rnd()*2
  lo+=.36*(noise-lo);mid+=.081*(lo-mid)
  const duck=.39+.61*Math.min(1,(((first+i)/sr/quarter)%1)*4.6)
  let v=0
  switch(kind){
   case 'kick':
    v=(sin(47*t+2.3*(1-Math.exp(-68*t)))*Math.exp(-10*t)+.31*noise*Math.exp(-380*t))
    break
   case 'snare':
    v=sin(178*t+.27*(1-Math.exp(-70*t)))*Math.exp(-25*t)*.57+((lo-mid)*2.6+noise*.18)*Math.exp(-17*t)
    break
   case 'hat':v=(noise-lo)*Math.exp(-5*x);break
   case 'wash':v=(noise-lo*.8)*Math.exp(-4*x)*(.72+sin(6*t)*.17);break
   case 'riser':v=lo*x*x*(1+sin(t*(2+3*x))*.41);break
   case 'bass':v=clip(1.82*sin(hz*t)+.48*saw(hz*t*2)+.31*sin(3*hz*t))*duck;break
   case 'lead':{
    const ph=hz*t+.047*sin(t*5.6)
    v=(.62*tri(ph)+.48*tri(ph*1.006)+.29*saw(ph*.994)+.2*sin(ph*2))*duck
    break
   }
   case 'chord':v=(saw(hz*t)*.36+tri(hz*t*1.003)*.46+sin(hz*t*.998)*.38)*duck;break
   case 'pluck':v=(sin(hz*t+.54*sin(hz*2*t))+.38*tri(hz*t*.995))*Math.exp(-4*x);break
   case 'riff':v=clip(2.1*sin(hz*t)+1.6*sin(hz*1.5*t)+saw(hz*t*2)*.55)*(.56+.44*Math.exp(-9*x))*duck
  }
  v*=Math.min(1,t*420,(dur-t)*56)
  mix[pos]+=v*left;mix[pos+1]+=v*right
 }
}
const harmony=[[40,55,59,64],[36,55,60,64],[43,55,59,62],[38,54,57,62],[33,52,57,60],[35,54,59,63]]
const hook=[
 [[0,76,1.46],[1.5,79,.43],[2,83,.95],[3,81,.41],[3.5,79,.38]],
 [[0,76,.93],[1,72,.44],[1.5,76,1.39],[3,79,.84]],
 [[0,83,1.32],[1.5,81,.43],[2,79,.95],[3,74,.41],[3.5,79,.38]],
 [[0,78,2.39],[2.5,74,.42],[3,76,.42],[3.5,78,.42]],
 [[0,79,1.41],[1.5,83,.4],[2,88,1.4],[3.5,86,.39]],
 [[0,84,.95],[1,83,.43],[1.5,79,1.45],[3,76,.89]],
 [[0,81,1.34],[1.5,79,.41],[2,76,.83],[3,72,.88]],
 [[0,74,1.32],[1.5,78,.39],[2,81,1.44],[3.5,83,.36]]
]
for(let b=-7;b<80;b++){
 const k=(b+8)%8,breakdown=b<0||b>=32&&b<40,chorus=b>=8&&b<32||b>=48
 const [root,...h]=harmony[[0,1,2,3,0,1,4,3][k]]
 const hit=(pos,d,n,amp,kind,pan=0)=>voice(b,pos,d,n,amp,kind,pan)
 for(const [i,n] of h.entries())hit(0,3.99,n,breakdown?.075:.052,'chord',(i-1)*.71)
 for(let j=0;j<16;j++){
  const t=j/4,arp=h[[0,1,2,1,2,1,0,2][j%8]]+12
  if((j%2===0||k%4===3)&&(!chorus||j%2===0))hit(t,.7,arp,breakdown?.144:.075,'pluck',j%4?.53:-.53)
  if(!breakdown){
   hit(t,j===14?.42:.18,0,j%2?.044:j%4?.11:.07,'hat',j%2?.33:-.2)
   if([0,2,3,6,8,10,12,14,15].includes(j))hit(t,[0,6,8,10,12].includes(j)?.47:.22,root+(j===15?12:0),.268,'bass')
  }
 }
 if(chorus||breakdown){
  for(const [pos,n,d] of hook[k]){
   hit(pos,d,n,breakdown?.21:.168,breakdown?'pluck':'lead',-.18)
   if(chorus)hit(pos,d,n-12,.129,'lead',.33)
   hit(pos+.75,d,n,.047,'pluck',.72)
  }
 }
 if(!breakdown){
  for(const t of (k%2?[0,1.5,2.75]:[0,.75,2,2.5]))hit(t,.92,0,.76,'kick')
  for(const t of [1,3]){hit(t,.83,0,.52,'snare');hit(t+.053,.53,0,.18,'snare',.44)}
  if(b<64||b>=72)for(const t of [0,1.5,2,3.5])hit(t,t%1?.35:1.1,root+12,.097,'riff',-.55)
 }else{
  hit(0,3.6,root,.213,'bass')
  hit(0,.88,0,.48,'kick');hit(2,.88,0,.37,'kick')
 }
 if(k===0)hit(0,4,0,.23,'wash',.23)
 if(k===7){
  hit(0,3.96,0,.24,'riser')
  for(let m=0;m<6;m++)hit(2.5+m*.25,.34,0,.13+.04*m,'snare',.25-m*.1)
 }
}
const result=spawnSync('ffmpeg',['-y','-loglevel','error','-f','f32le','-ar',String(sr),'-ac','2','-i','pipe:0','-af','highpass=f=32,lowpass=f=15200,acompressor=threshold=0.29:ratio=3:attack=9:release=102,loudnorm=I=-14:LRA=6:TP=-1.6','-ar','44100','-b:a','160k','-metadata','title=红线脉冲','public/redline.mp3'],{input:Buffer.from(mix.buffer),stdio:['pipe','inherit','inherit']})
if(result.status!==0)throw Error('Could not render redline.mp3')
