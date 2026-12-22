import {useLayoutEffect,useRef,useState,useEffect,Suspense,lazy,type ReactNode} from 'react'
import {createRoot} from 'react-dom/client'
import {Warehouse,Zap,SkipForward,Volume2,VolumeX,Maximize,Minimize,Trophy,FlagTriangleRight,Gamepad2,X,Camera,Pause,Sunset,CloudLightning,CloudSun,Snowflake,Music2,Music4,MountainSnow,ArrowUp,ArrowDown,ChevronLeft,ChevronRight,ArrowUpRight,ArrowUpLeft,RotateCcw,House,Play,Route,ChevronsRight} from 'lucide-react'
import {songs,trackCredit} from './sound'
import {boostDuration} from './handling'
import {focusMenu,navigate} from './navigation'
import {vehicles,chooseVehicle,nextSong,requestBoost,useGame,car,start,menu,pause,cameraMode,mute,music,changeWeather,clock,keys} from './game'
import {length,notes,sectors,sectorAt} from './road'
import '@fontsource/barlow-condensed/latin-600.css'
import '@fontsource/barlow-condensed/latin-800-italic.css'
import {StageMap,toggleMap} from './StageMap'
import {Interior} from './Interior'
import './style.css'
const Preview=lazy(()=>import('./Preview'))
const toggleFull=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
const World=lazy(()=>import('./World'))
const bind:Record<string,string>={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',ShiftLeft:'hand',ShiftRight:'hand'}
function listen(){
 const down=(e:KeyboardEvent)=>{
  if(e.metaKey||e.altKey||e.ctrlKey)return
  const {guide,garage,phase,paused}=useGame.getState()
  const inMenu=guide||garage||paused||phase==='menu'||phase==='results'||phase==='intro'
  if(phase==='intro'&&!paused&&!useGame.getState().ready&&['Space','Enter','NumpadEnter'].includes(e.code)){
   e.preventDefault()
   if(!e.repeat)start(true)
   return
  }
  if(inMenu&&navigate(e))return
  if(e.code==='KeyF'&&!e.repeat&&document.fullscreenEnabled)void toggleFull()
  if(guide||garage){
   if(e.code==='Escape'&&!e.repeat)useGame.setState({guide:false,garage:false})
   return
  }
  if(bind[e.code]&&!paused&&['count','race','intro'].includes(phase)){
   e.preventDefault();keys.add(bind[e.code])
  }
  if(e.code==='Space')e.preventDefault()
  if(e.repeat)return
  switch(e.code){
   case 'Escape':case 'KeyP':
    if(['count','intro','race'].includes(phase))pause(!paused)
    else if(phase==='results')menu()
    break
   case 'KeyG':if(!paused&&(phase==='count'||phase==='race'))toggleMap();break
   case 'KeyC':cameraMode();break
   case 'KeyM':mute();break
   case 'KeyB':music();break
   case 'KeyN':nextSong();break
   case 'Space':requestBoost();break
   case 'KeyT':changeWeather();break
   case 'KeyR':if(phase!=='menu')start(true)
  }
 }
 const up=(e:KeyboardEvent)=>keys.delete(bind[e.code])
 const blur=()=>{keys.clear();if(['race','count','intro'].includes(useGame.getState().phase))pause(true)}
 window.addEventListener('keydown',down)
 window.addEventListener('keyup',up)
 window.addEventListener('blur',blur)
 return ()=>{window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur)}
}
function Icon({label,children,action}:{label:string,children:ReactNode,action:()=>void}){
 return <button className="icon" aria-label={label} title={label} onClick={action}>{children}</button>
}
function Display(){
 const {muted,musicOff}=useGame()
 const [full,setFull]=useState(false)
 useEffect(()=>{
  const sync=()=>setFull(!!document.fullscreenElement)
  document.addEventListener('fullscreenchange',sync)
  return ()=>document.removeEventListener('fullscreenchange',sync)
 },[])
 return <>
 <Icon action={music} label={musicOff?'开启配乐':'关闭配乐'}>{musicOff?<Music4 style={{opacity:.42}}/>:<Music2/>}</Icon>
 <Icon action={mute} label={muted?'开启声音':'关闭声音'}>{muted?<VolumeX/>:<Volume2/>}</Icon>
 {document.fullscreenEnabled&&<Icon action={toggleFull} label={full?'退出全屏':'全屏'}>{full?<Minimize/>:<Maximize/>}</Icon>}
 </>
}
function Logo(){
 return <div className="logo"><svg viewBox="0 0 66 38" aria-hidden><path fill="currentColor" d="M0 34 26 2h12L13 34zm20 0L45 2h8l12 32H51l-5-16-12 16z"/></svg>APEX<span>RALLY</span></div>
}
function Flag(){
 return <svg width="25" height="25" viewBox="0 0 26 26" fill="currentColor" aria-hidden><path d="M2 24 6.5 2H9L4.5 24zM10 3h5l-1 5H9zm10 0h5l-1 5h-5zM14 8h5l-1 5h-5zM8 13h5l-1 5H7zm10 0h5l-1 5h-5z"/></svg>
}
function WeatherSwitch(){
 const forecast=useGame(s=>s.forecast)
 const Symbol=forecast==='雷雨'?CloudLightning:forecast==='风雪'?Snowflake:forecast==='夕阳'?Sunset:CloudSun
 return <button onClick={changeWeather} className="forecast" aria-label={'切换天气 · '+forecast} title="切换天气 (T)"><Symbol/>{forecast}<ChevronRight/></button>
}
function TrackSwitch(){
 const track=useGame(s=>s.track)
 return <button className="track" onClick={nextSong} aria-label={'切换配乐 · '+songs[track]} title="下一首 (N)">
  <span className="wave" aria-hidden>{[6,14,9,19,12,7].map((height,i)=><i key={i} style={{height}}/>)}</span>
  <span>{songs[track]}</span><SkipForward size={15} fill="currentColor"/>
 </button>
}
function MainMenu(){
 const {best,vehicle}=useGame()
 return <div className="home" data-menu>
 <header><Logo/><div className="tools" data-row><TrackSwitch/><Display/></div></header>
 <main>
  <div className="title">
   <h1>巅峰飞驰</h1>
   <svg viewBox="0 0 600 49" preserveAspectRatio="none" aria-hidden><path fill="#ff5017" d="M6 33 69 22 40 23 210 11 172 11 422 5 364 7 595 9 541 11 600 14 299 24 380 24 78 39 135 32 13 45 41 36 0 39ZM27 25 203 7 74 21zM184 38 370 27 289 34z"/></svg>
  </div>
  <div className="actions" data-row>
   <button data-default className="primary" onClick={()=>start()}><Flag/>开始比赛<ChevronsRight/></button>
   <button className="secondary" onClick={()=>useGame.setState({garage:true})}><Warehouse/>车库</button>
   <button className="secondary" onClick={()=>useGame.setState({guide:true})}><Gamepad2/>操作指南</button>
  </div>
  <div className="menu-help"><b>#{vehicles[vehicle].number}　{vehicles[vehicle].name}</b>　 ↑ ↓ ← → 选择　 Enter / 空格 确认</div>
 </main>
 <footer><div className="stage">
 <div className="stage-name"><b>SS 01</b>雪岭天路</div>
 <div className="info"><span><Route/>{(length/1000).toFixed(2)} KM</span><i/><span><MountainSnow/>砂石路面</span><i/><WeatherSwitch/></div>
 </div><div className="best"><span><Trophy/>个人最佳</span><strong>{best?clock(best):'--:--.---'}</strong></div></footer>
 </div>
}
function Garage(){
 const vehicle=useGame(s=>s.vehicle)
 const [preview,setPreview]=useState(vehicle)
 const model=vehicles[preview]
 return <div className="garage" role="dialog" aria-label="车库">
  <header><Logo/><Icon label="返回主菜单" action={()=>useGame.setState({garage:false})}><X/></Icon></header>
  <div className="spec" aria-live="polite"><b>车库　 /　 {model.style}</b><h2><em style={{color:model.color}}>#{model.number}</em> {model.name}</h2></div>
  <div className="studio"><Suspense fallback={<p>正在载入赛车…</p>}><Preview vehicle={preview}/></Suspense></div>
  <div className="picker">
   <div data-row>{vehicles.map((v,i)=><button key={v.number} data-default={i===vehicle?'':undefined}
    aria-pressed={vehicle===i} onFocus={()=>setPreview(i)} onClick={()=>chooseVehicle(i)}>
    <strong style={{color:v.color}}>{v.number}</strong>{v.name}<small>{vehicle===i?'已选用':'选用'}</small>
   </button>)}</div>
   <span>← → 预览　 Enter / 空格 选用　 Esc 返回</span>
  </div>
 </div>
}
const closeGuide=()=>useGame.setState({guide:false})
function Guide(){
 return <div className="shade" onClick={closeGuide}><section onClick={e=>e.stopPropagation()} role="dialog" aria-label="操作指南">
 <div className="row"><h2>操作指南</h2><Icon label="关闭" action={closeGuide}><X/></Icon></div>
 {['菜单选择|↑ ↓ ← →','确认|Enter|Space','返回|Esc','全屏|F','加速|W|↑','刹车|S|↓','左右转向|A D|← →','手刹漂移|Shift','释放超增压|Space','切换配乐|N','切换视角|C','附近 / 全程地图|G','暂停 / 继续|Esc','重新发车|R','切换天气|T','配乐 / 全部声音|B|M'].map(t=>{
 const [label,...bindings]=t.split('|')
 return <div className="line" key={t}>{label}<div>{bindings.map(b=><kbd key={b}>{b}</kbd>)}</div></div>})}
 <p>转向时短按手刹起漂，松开后反打回正。漂移积攒超增压，满格后在直道按空格或点能量条，持续 3 秒。刹车、碰撞和驶入路肩会中断加速。</p>
 <button className="primary" onClick={closeGuide}>知道了</button>
 </section></div>
}
function Touch({id,children}:{id:string,children:ReactNode}){
 return <button aria-label={id} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.add(id)}} onLostPointerCapture={()=>keys.delete(id)} onPointerCancel={()=>keys.delete(id)} onPointerUp={()=>keys.delete(id)}>{children}</button>
}
function BoostMeter(){
 const c=car
 const active=c.boost>0,full=c.charge===1
 const state=active?'active':full?'ready':''
 const status=active?c.boost.toFixed(1)+' s':c.pending>0?'等待直道':full?(c.canFire?'就绪':'回正车身'):Math.floor(c.charge*100)+'%'
 return <button className={'boost-meter '+state} aria-label="释放超增压" disabled={!full} onPointerDown={e=>{e.preventDefault();requestBoost()}} onClick={e=>{if(e.detail===0)requestBoost();e.currentTarget.blur()}}>
  <span><Zap size={16} fill="currentColor"/>超增压 <b>{status}</b></span>
  <i><i style={{width:100*(active?c.boost/boostDuration:c.charge)+'%'}}/></i>
 </button>
}
function Driving(){
 const {phase,view,track}=useGame()
 const [,redraw]=useState(0)
 useEffect(()=>{const h=setInterval(()=>redraw(n=>n+1),33);return ()=>clearInterval(h)},[])
 const c=car,n=notes[c.call],remaining=length-c.d,sector=sectorAt(c.d)
 if(phase==='intro')return <div className="cinema" data-menu><div className="intro"><b>SS 01　/　{(length/1000).toFixed(2)} KM</b><h2>雪岭天路</h2></div><button onClick={()=>start(true)}>跳过开场 <ChevronsRight/></button><p>♫　{songs[track]}　 /　 {trackCredit(track)}</p></div>
 if(phase==='finish')return <div className="cinema end"><p>有些路，一生只为跑一次。</p></div>
 return <div className="race">
 {c.surge>.01&&<div className="rush" style={{opacity:c.surge}}/>}
 {view!==0&&!c.rolling&&<Interior cab={view===2}/>}
 <div className="chrono"><span>0{sector+1} / 04　{sectors[sector].name}</span><strong>{clock(c.time)}</strong><div className="progress"><i style={{width:c.d/length*100+'%'}}/>{sectors.slice(1).map(sec=><b key={sec.at} style={{left:sec.at/length*100+'%'}}/>)}</div><small>剩余　{(remaining/1000).toFixed(2)} KM</small></div>
 <div className="tools"><Icon label={'视角 · '+['追尾','引擎盖','驾驶舱'][view]} action={cameraMode}><Camera/></Icon><Display/><Icon label="暂停" action={()=>pause(true)}><Pause/></Icon></div>
 <StageMap distance={c.d} offset={c.x} drift={c.drift}/>
 {phase==='count'?<div className="center"><strong key={Math.ceil(5-c.elapsed)}>{Math.ceil(5-c.elapsed)}</strong><span>按住油门准备发车</span></div>:c.elapsed<.8?<div className="center"><strong>GO!</strong></div>:n&&c.d<n.end&&<div className={'note '+(n.label.endsWith('2')?'warning':'')}>
 {n.dir?(n.dir===1?<ArrowUpRight/>:<ArrowUpLeft/>):n.id===8?<FlagTriangleRight/>:<ArrowUp/>}
 <b>{n.label}</b><span>{n.at>c.d?Math.ceil(n.at-c.d)+' M':n.label.endsWith('2')?'减速':'通过'}</span></div>}
 <div className="effect-label">{c.rolling>0?'翻滚':c.air>.2?'飞跃':c.hit>.45?'碰撞':c.boost>0?'超增压':c.driftHold>0&&c.driftM>=2?'漂移　'+Math.round(c.driftM)+' M':c.charge===1&&c.canFire?'超增压就绪':''}</div>
 <div className="speed"><BoostMeter/><div><em>{c.gear}</em><strong>{String(Math.round(c.v*3.6)).padStart(3,'0')}</strong><span>KM/H</span></div><div className="rev"><i style={{width:c.rpm*100+'%'}}/></div></div>
 <div className="hints"><kbd>W A S D</kbd>驾驶　 <kbd>Shift</kbd>手刹　 <kbd>Space</kbd>超增压　 <kbd>C</kbd>视角　 <kbd>G</kbd>地图</div>
 <div className="touch"><div><Touch id="left"><ChevronLeft/></Touch><Touch id="right"><ChevronRight/></Touch></div><div><Touch id="hand">手刹</Touch><Touch id="down"><ArrowDown/></Touch><Touch id="up"><ArrowUp/></Touch></div></div>
 </div>
}
function Panel(){
 const {paused,record,best}=useGame()
 return <div className="shade"><section className="panel" data-menu><b>SS 01　/　雪岭天路</b>
 <h2>{paused?'比赛暂停':record?'个人新纪录':'赛段完成'}</h2>
 {!paused&&<><strong>{clock(car.time)}</strong><p>个人最佳　{clock(best)}　 ·　 极速　{Math.round(car.peak*3.6)} KM/H<br/>漂移　{Math.round(car.totalDrift)} M　　 超增压　{car.boosts} 次</p></>}
 {paused&&<><div className="options" data-row><WeatherSwitch/><Display/></div><TrackSwitch/></>}
 {paused&&<button data-default className="primary" onClick={()=>pause(false)}><Play/>继续比赛</button>}
 <button className={paused?'secondary':'primary'} onClick={()=>start(true)}><RotateCcw/>重新发车</button>
 {paused&&<button className="secondary" onClick={()=>useGame.setState({guide:true})}><Gamepad2/>操作指南</button>}
 <button className="secondary" onClick={menu}><House/>返回主菜单</button></section></div>
}
function App(){
 const {phase,paused,guide,garage,ready}=useGame()
 const previous=useRef<HTMLElement|null>(null)
 useLayoutEffect(()=>{
  if(guide||garage){
   previous.current=document.activeElement as HTMLElement
   focusMenu()
  }else{
   focusMenu(previous.current)
   previous.current=null
  }
 },[phase,paused,guide,garage,ready])
 const [mounted,load]=useState(false)
 useEffect(listen,[])
 useEffect(()=>{if(phase!=='menu')load(true)},[phase])
 return <>
 {mounted&&<Suspense fallback={null}><World/></Suspense>}
 {phase==='menu'?<MainMenu/>:!ready?<div className="loading"><Logo/><p>正在载入雪岭天路…</p></div>:paused||phase==='results'?<Panel/>:<Driving/>}
 {garage&&<Garage/>}
 {guide&&<Guide/>}
 </>
}
createRoot(document.getElementById('root')!).render(<App/>)
