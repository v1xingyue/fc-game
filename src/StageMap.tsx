import {heading,length,point,sectors} from './road'
import {useGame} from './game'

// Sample the same centreline as the 3D scene once. Forward is negative Z.
const samples:ReturnType<typeof point>[]=[]
for(let d=0;d<length;d+=10)samples.push(point(d))
const finish=point(length)
samples.push(finish)
const left=Math.min(...samples.map(p=>p.x))
const right=Math.max(...samples.map(p=>p.x))
const path=(project:(p:typeof finish)=>number[])=>samples.map((p,i)=>
 (i?'L':'M')+project(p).map(n=>n.toFixed(2)).join(' ')).join('')
const scale=.185
const nearby=(p:typeof finish)=>[p.x*scale,p.z*scale]
// Stretch the narrow mountain stage sideways in the overview to separate bends.
const overview=(p:typeof finish)=>[50+100*(p.x-left)/(right-left),130-114*p.z/finish.z]
const localPath=path(nearby),fullPath=path(overview)
const splits=sectors.slice(1).map(s=>overview(point(s.at)))
export function toggleMap(){
 useGame.setState(s=>({fullMap:!s.fullMap}))
}
export function StageMap({distance,offset,drift}:{distance:number,offset:number,drift:number}){
 const full=useGame(s=>s.fullMap)
 const d=Math.min(length,Math.max(0,distance))
 const pos=point(d,offset)
 const [x,y]=full?overview(pos):nearby(pos)
 const [fx,fy]=full?overview(finish):nearby(finish)
 const route=full?fullPath:localPath
 const cx=full?x:100,cy=full?y:105
 const angle=(heading(d)+drift)*180/Math.PI
 const km=(d/1000).toFixed(2)
 return <button className="stage-map" onClick={toggleMap} aria-pressed={full}
  aria-label={`赛道地图，当前位置 ${km} 公里，切换到${full?'附近':'全程'}路线`} title="切换附近 / 全程路线 (G)">
  <svg viewBox="0 0 200 146" aria-hidden="true">
   <defs>
    <clipPath id="driven"><rect x="0" y={cy} width="200" height="146"/></clipPath>
    <pattern id="checks" width="8" height="8" patternUnits="userSpaceOnUse">
     <rect width="8" height="8" fill="white"/><path d="M0 0h4v4H0zM4 4h4v4H4z" fill="#17212c"/>
    </pattern>
   </defs>
   <g transform={`translate(${cx-x} ${cy-y})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={route} stroke="#06101e" strokeWidth={full?6:11}/>
    <path d={route} stroke="#f4f8ff" strokeWidth={full?3:6}/>
    {full&&splits.map(([sx,sy])=><circle key={sy} cx={sx} cy={sy} r="3.7" fill="#142437" stroke="white" strokeWidth="2"/>)}
    <g transform={`translate(${fx} ${fy})`}>
     <path d="M0 0V-13" stroke="white" strokeWidth="2"/>
     <rect x="1" y="-13" width="16" height="10" fill="url(#checks)"/>
    </g>
   </g>
   <g clipPath="url(#driven)">
    <path d={route} transform={`translate(${cx-x} ${cy-y})`} fill="none" stroke="#ff6527" strokeWidth={full?3:6} strokeLinejoin="round"/>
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
