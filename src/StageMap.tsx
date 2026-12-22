import {useId} from 'react'
import type {Stage} from './stages'
import {useGame} from './game'

type Position={x:number,y:number,z:number}
const scale=.185
const nearby=(p:Position)=>[p.x*scale,p.z*scale]
const cache=new WeakMap<Stage,ReturnType<typeof mapData>>()
function mapData(stage:Stage){
 const {road}=stage
 const distances=Array.from({length:Math.ceil(road.length/10)+1},(_,i)=>Math.min(road.length,i*10))
 const project=road.mapPoint??road.point
 const samples=distances.map(d=>project(d))
 const bounds=(axis:keyof Position)=>{
  const values=samples.map(p=>p[axis])
  return [Math.min(...values),Math.max(...values)]
 }
 const [left,right]=bounds('x'),[top,bottom]=bounds('z')
 const heights=distances.map(road.elevation)
 const low=Math.min(...heights),high=Math.max(...heights)
 const width=right-left, height=bottom-top
 const sideScale=Math.min(142/Math.max(1,width),118/height*4)
 const overview=(p:Position)=>[100+(p.x-(right+left)/2)*sideScale,132-(bottom-p.z)*118/height]
 const path=(project:(p:Position)=>number[])=>samples.map((p,i)=>
  (i?'L':'M')+project(p).map(n=>n.toFixed(2)).join(' ')).join('')
 const localLength=samples.reduce((sum,p,i)=>i?sum+Math.hypot(p.x-samples[i-1].x,p.z-samples[i-1].z)*scale:0,0)
 const progress=[0]
 for(let i=1;i<samples.length;i++){
  const [x,y]=overview(samples[i]),[previousX,previousY]=overview(samples[i-1])
  progress.push(progress[i-1]+Math.hypot(x-previousX,y-previousY))
 }
 return {
  overview,localPath:path(nearby),fullPath:path(overview),localLength,overviewLength:progress.at(-1)!,progress,distances,
  splits:road.sectors.slice(1).map(s=>overview(project(s.at))),
  finish:samples[samples.length-1],climb:Math.round(high-low),
  elevationPath:samples.map((p,i)=>(i?'L':'M')+(distances[i]/road.length*200).toFixed(2)+' '+(48-(heights[i]-low)*42/Math.max(1,high-low)).toFixed(2)).join('')
 }
}
function mapFor(stage:Stage){
 let result=cache.get(stage)
 if(!result){result=mapData(stage);cache.set(stage,result)}
 return result
}
export function StagePreview({stage}:{stage:Stage}){
 const data=mapFor(stage)
 return <div className="course-diagrams">
  <svg viewBox="0 0 200 146" role="img" aria-label={stage.name+'路线图'}>
   <path d={data.fullPath} fill="none" stroke="#ffffff39" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round"/>
   <path d={data.fullPath} fill="none" stroke={stage.accent} strokeWidth="3.3" strokeLinejoin="round" strokeLinecap="round"/>
   <circle cx={data.overview(data.finish)[0]} cy={data.overview(data.finish)[1]} r="4.5" fill="#f5fbff"/>
   {data.splits.map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3.3" fill="#101c26" stroke="#f4fbff" strokeWidth="1.4"/>)}
  </svg>
  <div className="course-elevation">
   <div>高程剖面 <b>{data.climb} M 高差</b></div>
   <svg viewBox="0 0 200 51" role="img" aria-label={stage.name+'高程剖面'}>
    <path d="M0 50h200M0 25h200M0 0h200" fill="none" stroke="#ffffff2b"/>
    <path d={data.elevationPath+' L200 50H0Z'} fill={stage.accent} opacity=".17"/>
    <path d={data.elevationPath} fill="none" stroke={stage.accent} strokeWidth="2"/>
   </svg>
  </div>
 </div>
}
export function toggleMap(){
 useGame.setState(s=>({fullMap:!s.fullMap}))
}
export function StageMap({distance,offset,drift}:{distance:number,offset:number,drift:number}){
 const full=useGame(s=>s.fullMap), stage=useGame(s=>s.stage)
 const {road}=stage, data=mapFor(stage), checks=useId()
 const d=Math.min(road.length,Math.max(0,distance)),pos=(road.mapPoint??road.point)(d,offset)
 const project=full?data.overview:nearby
 const [x,y]=project(pos),[fx,fy]=project(data.finish)
 const route=full?data.fullPath:data.localPath
 const cx=full?x:100,cy=full?y:105
 const a=road.heading(d)+drift
 const angle=a*180/Math.PI
 const km=(d/1000).toFixed(2)
 const cursor=Math.min(Math.floor(d/10),data.progress.length-2)
 const fraction=(d-data.distances[cursor])/(data.distances[cursor+1]-data.distances[cursor])
 const progress=full?data.progress[cursor]+(data.progress[cursor+1]-data.progress[cursor])*fraction:d*scale
 const total=full?data.overviewLength:data.localLength
 return <button className="stage-map" onClick={toggleMap} aria-pressed={full}
  aria-label={`赛道地图，当前位置 ${km} 公里，切换到${full?'附近':'全程'}路线`} title="切换附近 / 全程路线 (G)">
  <svg viewBox="0 0 200 146" aria-hidden="true">
   <defs>
    <pattern id={checks} width="8" height="8" patternUnits="userSpaceOnUse">
     <rect width="8" height="8" fill="white"/><path d="M0 0h4v4H0zM4 4h4v4H4z" fill="#17212c"/>
    </pattern>
   </defs>
   <g transform={`translate(${cx-x} ${cy-y})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={route} stroke="#06101e" strokeWidth={full?6:11}/>
    <path d={route} stroke="#f4f8ff" strokeWidth={full?3:6}/>
    {progress>0&&<path d={route} stroke="#ff6527" strokeWidth={full?3:6} strokeDasharray={`${progress} ${total+1}`}/>}
    {full&&data.splits.map(([sx,sy],i)=><circle key={i} cx={sx} cy={sy} r="3.7" fill="#142437" stroke="white" strokeWidth="2"/>)}
    <g transform={`translate(${fx} ${fy})`}>
     <path d="M0 0V-13" stroke="white" strokeWidth="2"/>
     <rect x="1" y="-13" width="16" height="10" fill={`url(#${checks})`}/>
    </g>
   </g>
   <g transform={`translate(${cx} ${cy})`} className="map-position">
    <circle r={full?10:17} fill="#ff611f55"/>
    {full?<circle r="5" fill="#ff5518" stroke="white" strokeWidth="2"/>:
     <path transform={`rotate(${angle})`} d="M0 -15L10 11 0 6 -10 11Z" fill="#ff5218" stroke="white" strokeWidth="2.5" strokeLinejoin="round"/>}
   </g>
  </svg>
  <span><b>{full?'全程':'附近'}</b><em>{km} KM</em></span>
 </button>
}
