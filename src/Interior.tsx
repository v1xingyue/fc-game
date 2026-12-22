import {car,useGame} from './game'
export function Interior({cab}:{cab:boolean}){
 const {color,paint,number,kind}=useGame(s=>s.vehicle)
 const tilt=car.steer*61
 if(!cab)return <svg className="interior" viewBox="0 0 1200 700" preserveAspectRatio="none">
  <defs><linearGradient id="hood" x2="0.12" y2="1"><stop stopColor={color}/><stop offset=".15" stopColor={paint}/><stop offset="1" stopColor="#5e5e67"/></linearGradient></defs>
  <path d="M0 616 Q200 571 600 577 Q1000 571 1200 616V700H0" fill="url(#hood)"/>
  {kind==='sedan'?<>
   <path d="M0 660 187 588 289 584 102 700H0 M405 580 445 579 416 700H325Z" fill="#18191b"/>
   <path d="M125 700 299 584 392 580 297 700" fill={color}/>
   <path d="M463 662 499 595 Q600 579 701 595 L737 662Z" fill="url(#hood)" stroke="#5f534c" strokeWidth="2"/>
   <rect x="456" y="647" rx="12" width="288" height="32" fill="#191a1e"/>
  </>:kind==='pickup'?
   <path d="M245 586L339 583 220 700H92Z M955 586L861 583 980 700H1108Z" fill={color}/>:
   kind!=='hatch'&&<path d="M451 578H580L571 700H376Z M749 578H620L629 700H824Z" fill={kind==='gt'?'#fff1d0':color}/>}
  {kind!=='pickup'&&kind!=='hatch'&&[0,1,2,3].map(i=><g key={i}>
   <path id={'vent'+i} d={'M'+(840+i*6)+' '+(602+i*15)+'l109 4 17 8h-119Z'} fill="#262528"/>
   <use href={'#vent'+i} transform="translate(1200 0) scale(-1 1)"/>
  </g>)}
 </svg>
 return <>
 <svg className="interior" viewBox="0 0 1200 700" preserveAspectRatio="none">
  <defs>
   <linearGradient id="dash" x2=".09" y2="1"><stop stopColor="#73594b"/><stop offset=".2" stopColor="#302e31"/><stop offset=".45" stopColor="#13161c"/><stop offset="1" stopColor="#08080a"/></linearGradient>
   <linearGradient id="metal"><stop stopColor="#19191d"/><stop offset=".45" stopColor="#555258"/><stop offset="1" stopColor="#101013"/></linearGradient>
   <pattern id="vents" width="125" height="7" patternUnits="userSpaceOnUse"><rect width="125" height="5" fill="#08090a"/></pattern>
  </defs>
  <path d="M0 0H1200V560L1047 35Q600 9 153 35L0 560Z" fill="#090b10"/>
  <path d="M0 500 145 0M1055 0 1200 500" stroke="url(#metal)" strokeWidth="32"/>
  <path d="M0 566 Q150 519 580 526 T1200 566 V700H0Z" fill="url(#dash)"/>
  <path d="M32 536 305 521 319 524 573 527 M617 527 811 523 1120 539" fill="none" stroke="#0f1014" strokeWidth="8"/>
  <path d="M0 591Q600 559 1200 591" fill="none" stroke={color} strokeWidth="3"/>
  {[139,836,991].map(x=><rect key={x} x={x} y="596" rx="9" width="125" height="54" fill="url(#vents)" stroke="#575455" strokeWidth="3"/>)}
  <path d="M329 700 355 572 Q375 517 464 516 H624 Q725 519 732 572 L766 700" fill="#0c0e11" stroke="#37333a" strokeWidth="6"/>
 </svg>
 <div className="telemetry">
  <div>{Array.from({length:14},(_,i)=><i key={i} style={{background:i/14>car.rpm?'#313036':i<8?'#7df0a9':i<11?'#ffd654':'#ff4810'}}/>)}</div>
  <strong>{car.gear}</strong>　{Math.round(car.v*3.6)} KM/H
 </div>
 <svg className="wheel" viewBox="-220 -220 440 440" style={{transform:'rotate('+tilt+'deg)'}}>
  <defs><linearGradient id="leather" x2=".04" y2="1"><stop stopColor="#524c4a"/><stop offset=".13" stopColor="#262528"/><stop offset=".5" stopColor="#101117"/><stop offset="1" stopColor="#26252a"/></linearGradient></defs>
  <circle r="183" fill="none" stroke="#090a0d" strokeWidth="53"/>
  <circle r="183" fill="none" stroke="url(#leather)" strokeWidth="46"/>
  <circle r="159" fill="none" stroke="#e67751" strokeDasharray="6 7" strokeWidth="2"/>
  <path d="M-11-209H11V-157H-11Z" fill={color}/>
  <path d="M-187-45 -80-38 0-62 80-38 187-45 180 29 60 49 30 179H-30L-60 49-180 29Z" fill="url(#leather)" stroke="#111114" strokeWidth="6"/>
  <circle r="64" stroke="#47474b" strokeWidth="6" fill="#15161b"/>
  <text y="9" textAnchor="middle" fill="white" fontSize="24" fontStyle="italic" fontWeight="900">#{number}</text>
  <circle cx="-113" cy="-6" r="15" fill="#e34925"/><circle cx="113" cy="-6" r="15" fill="#dba035"/>
 </svg>
 </>
}
