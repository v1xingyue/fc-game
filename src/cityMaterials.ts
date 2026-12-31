import * as T from 'three'
import type {Stage} from './stages'

export type CityStyle=NonNullable<Stage['cityStyle']>
export type PanoramaStyle=CityStyle|{kind:'newyear',ground:string,asphalt:string,bridge:string}
export const newYearStyle:PanoramaStyle={kind:'newyear',ground:'#1d2233',asphalt:'#262b3c',bridge:'#4a9eff'}
export type Paint=(w:number,h:number,draw:(context:CanvasRenderingContext2D)=>void)=>T.CanvasTexture

// The skyline sits at the same horizon sampled by makeSky and the distance fog.
// Reuse the upper cloud band of the mountain sky for reflections and sky light.
export function cityPanorama(style:PanoramaStyle,clouds:HTMLImageElement,paint:Paint){
 const {kind}=style
 const [glow,ridge,water]={
  beijing:['#ffae63','#553c43','#776359'],
  shanghai:['#f4988f','#393958','#453c69'],
  guangzhou:['#ffcc79','#355550','#466961'],
  chongqing:['#ff8c52','#573646','#51404e'],
  shenzhen:['#ffcb97','#255674','#316984'],
  newyear:['#4a63a8','#141932','#162447']
 }[kind]
 let seed=43
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 return paint(3072,1024,c=>{
  const w=c.canvas.width,h=c.canvas.height,horizon=Math.round(.588*h)
  c.drawImage(clouds,0,0,clouds.width,clouds.height*.275,0,0,w,horizon)
  const sky=c.createLinearGradient(0,0,0,horizon)
  sky.addColorStop(0,ridge+'39')
  sky.addColorStop(.56,glow+'13')
  sky.addColorStop(.82,glow+'45')
  sky.addColorStop(1,glow)
  c.fillStyle=sky;c.fillRect(0,0,w,horizon)
  const xSun=w*(kind==='shanghai'||kind==='chongqing'?.45:.64)
  const ySun=horizon-110
  if(kind!=='newyear'){
   const sun=c.createRadialGradient(xSun,ySun,2,xSun,ySun,310)
   sun.addColorStop(0,'#fffbd4');sun.addColorStop(.12,'#ffda87ad');sun.addColorStop(1,glow+'00')
   c.globalCompositeOperation='screen'
   c.fillStyle=sun;c.fillRect(0,0,w,horizon)
   c.fillStyle='#fffad9';c.beginPath();c.arc(xSun,ySun,15,0,Math.PI*2);c.fill()
   c.globalCompositeOperation='source-over'
  }else{
   c.fillStyle='#0b1024';c.globalAlpha=.72;c.fillRect(0,0,w,horizon);c.globalAlpha=1
   for(let i=0;i<220;i++){
    c.fillStyle=rand()<.35?'#ffd166':'#cfe7ff'
    c.globalAlpha=.35+rand()*.65
    c.fillRect(rand()*w,rand()*(horizon-40),1.5,1.5)
   }
   c.globalAlpha=1
  }
  c.fillStyle=glow;c.fillRect(0,horizon,w,h-horizon)
  const mountain=kind==='chongqing'||kind==='beijing'
  for(let row=0;row<5;row++){
   c.fillStyle=ridge
   c.globalAlpha=.22+row*.085
   const amplitude=(mountain?164:kind==='shanghai'?18:68)*(1-row*.14)
   c.beginPath();c.moveTo(0,horizon+38)
   for(let x=0;x<=w;x+=2){
    let peak=0
    for(let octave=1;octave<=64;octave*=2){
     peak+=Math.sin((x*.007+row*3.28)*octave+row+octave*.73)/octave**.87
    }
    c.lineTo(x,horizon-30+row*11-amplitude*(.6+.34*peak)-rand()*3)
   }
   c.lineTo(w,horizon+38);c.fill()
  }
  c.globalAlpha=1
  for(let row=0;row<3;row++){
   const base=horizon+row*11
   for(let x=0;x<w;){
    const width=6+Math.floor(rand()*(12+row*7))
    const cluster=.55+.36*Math.sin(x*.015+row)+.19*Math.sin(x*.043)
    const height=12+rand()**1.7*(kind==='beijing'?43:148)*cluster
    const y=Math.floor(base-height)
    c.globalAlpha=.46+row*.22
    c.fillStyle=ridge;c.fillRect(x,y,width,base-y)
    c.fillRect(x+width*.25,y-4,width*.55,6)
    c.fillStyle=glow+'49';c.fillRect(x,y,width*.22,base-y)
    if(height>68)c.fillRect(x+width/2,y-17,1,15)
    c.fillStyle='#ffdf9d'
    for(let j=y+4;j<base;j+=4)for(let k=x+2;k<x+width-1;k+=4){
     if(rand()<.24)c.fillRect(k,j,1.6,1)
    }
    x+=width+1+Math.floor(rand()*4)
   }
  }
  c.globalAlpha=1
  const river=c.createLinearGradient(0,horizon+21,0,h)
  river.addColorStop(0,water);river.addColorStop(1,'#12283a')
  c.fillStyle=river;c.fillRect(0,horizon+21,w,h)
  for(let i=0;i<16000;i++){
   const x=rand()*w,y=rand()**2*(h-horizon-21)
   c.globalAlpha=rand()*.24+(Math.abs(x-xSun)<y*.31+25?.32:0)
   c.fillStyle=rand()<.6?glow:'#b3d1dd'
   c.fillRect(x,y+horizon+21,2+rand()*23,.5+rand()*1.5)
  }
  c.globalAlpha=1
 })
}

export function roadSurface(color:string,paint:Paint,random:()=>number){
 const tex=paint(1024,1024,c=>{
  c.fillStyle=color;c.fillRect(0,0,1024,1024)
  for(const x of [8,1016]){
   const fade=c.createLinearGradient(x,0,x+(x===8?1:-1)*115,0)
   fade.addColorStop(0,'#2c2527b5');fade.addColorStop(1,'#322a2600')
   c.fillStyle=fade;c.fillRect(0,0,1024,1024)
  }
  for(const x of [150,336,418,604,696,876]){
   for(let j=0;j<310;j++){
    c.fillStyle=random()>.4?'#16192008':'#fff0d608'
    c.fillRect(x+(random()+random()-1)*72,0,random()*7,1024)
   }
  }
  for(let i=0;i<14;i++){
   c.strokeStyle='#100f182e';c.lineWidth=random()*3
   const start=random()*1024
   c.beginPath()
   for(let j=0;j<15;j++)c.lineTo(start+j*7+random()*16,i*78+j*6+random()*10)
   c.stroke()
  }
  c.fillStyle='#ece3cf';c.fillRect(42,0,13,1024);c.fillRect(969,0,13,1024)
  c.fillStyle='#ffc160';c.fillRect(504,150,16,402)
  const pixels=c.getImageData(0,0,1024,1024)
  for(let i=0;i<pixels.data.length;i+=4){
   const grain=(random()+random()-1)*49-(random()>.98?48:0)
   for(let k=0;k<3;k++)pixels.data[i+k]+=grain
  }
  c.putImageData(pixels,0,0)
  for(let i=0;i<13500;i++){
   const x=random()**3*99
   c.fillStyle=random()<.5?'#c4a8846e':'#2422236e'
   c.fillRect(random()<.5?x:1024-x,random()*1024,random()*4,random()*3)
  }
 })
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 return tex
}

// The bands are baked once per map. One instanced box carries a whole façade.
export function facade(paint:Paint,random:()=>number,glass:boolean){
 const map=paint(512,1024,c=>{
  const tint=c.createLinearGradient(0,0,0,1024)
  tint.addColorStop(0,glass?'#cce7ff':'#fff8e1')
  tint.addColorStop(.4,glass?'#879cb8':'#d5c5b0')
  tint.addColorStop(.62,glass?'#eeba98':'#ead6be')
  tint.addColorStop(1,glass?'#394453':'#96857b')
  c.fillStyle=tint;c.fillRect(0,0,512,1024)
  const rows=glass?22:5,cols=glass?12:6
  const w=512/cols,h=1024/rows
  if(!glass){
   for(let y=0;y<1024;y+=10)for(let x=-12;x<512;x+=24){
    c.fillStyle=random()<.5?'#3c302325':'#fff7d425'
    c.fillRect(x+(y%20?12:0),y,23,9)
   }
  }
  for(let i=0;i<rows;i++){
   const y=i*h
   c.fillStyle=glass?'#182232b3':'#fff1d3'
   c.fillRect(0,y,512,glass?6:13)
   for(let j=0;j<cols;j++){
    const x=j*w
    c.fillStyle=glass?'#121f30a0':'#674635'
    c.fillRect(x,y,glass?3:4,h)
    const lit=random()<(glass?.17:.48)
    c.fillStyle=lit?'#ffdc93':glass?'rgba(18,38,63,'+(.09+random()*.48)+')':'#283445'
    if(glass)c.fillRect(x+3,y+7,w-4,h-10)
    else{
     c.fillStyle='#493633';c.fillRect(x+13,y+27,w-26,h*.72)
     c.fillStyle=lit?'#ffd18d':'#384454';c.fillRect(x+19,y+32,w-38,h*.65)
     c.fillStyle='#433734';c.fillRect(x+w*.5,y+30,4,h*.67);c.fillRect(x+17,y+h*.34,w-34,6)
     c.fillStyle='#f2d7af';c.fillRect(x+9,y+h*.86,w-18,7)
    }
   }
  }
 })
 return new T.MeshLambertMaterial({map})
}
