import {car,useGame} from './game'
export function Interior({cab}:{cab:boolean}){
 const {color,paint,number,kind}=useGame(s=>s.vehicle)
 const tilt=car.steer*61
 if(!cab)return <svg className="interior hood-view" viewBox="0 0 1200 700" preserveAspectRatio="none">
  <defs>
   <linearGradient id="hood" x2="0.12" y2="1"><stop stopColor={color}/><stop offset=".15" stopColor={paint}/><stop offset="1" stopColor="#5e5e67"/></linearGradient>
   <linearGradient id="hoodSide" x2="0" y2="1"><stop stopColor="#ffffff38"/><stop offset=".28" stopColor="#ffffff08"/><stop offset="1" stopColor="#05070b99"/></linearGradient>
   <linearGradient id="hoodGlass" x2="0" y2="1"><stop stopColor="#d7f4ff28"/><stop offset="1" stopColor="#152432b8"/></linearGradient>
  </defs>
  <path d="M0 616 Q200 571 600 577 Q1000 571 1200 616V700H0" fill="url(#hood)"/>
  <path d="M0 616 Q205 576 600 582 Q995 576 1200 616L1200 637Q995 599 600 605Q205 599 0 637Z" fill="url(#hoodSide)"/>
  <path d="M268 593Q600 568 932 593L864 606Q600 590 336 606Z" fill="url(#hoodGlass)" opacity=".72"/>
  <path d="M54 630Q238 598 423 603M777 603Q962 598 1146 630" fill="none" stroke="#ffffff45" strokeWidth="3"/>
  <path d="M600 584V700M590 584 490 700M610 584 710 700" fill="none" stroke="#10131880" strokeWidth="4"/>
  {kind==='sedan'?<>
   <path d="M0 660 187 588 289 584 102 700H0 M405 580 445 579 416 700H325Z" fill="#18191b"/>
   <path d="M125 700 299 584 392 580 297 700" fill={color} opacity=".9"/>
   <path d="M137 694 300 591 361 588 281 694Z" fill="url(#hoodSide)"/>
   <path d="M463 662 499 595 Q600 579 701 595 L737 662Z" fill="url(#hood)" stroke="#5f534c" strokeWidth="2"/>
   <rect x="456" y="647" rx="12" width="288" height="32" fill="#191a1e"/>
  </>:kind==='pickup'?
   <path d="M245 586L339 583 220 700H92Z M955 586L861 583 980 700H1108Z" fill={color} opacity=".9"/>:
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
   <linearGradient id="dashTop" x2="0" y2="1"><stop stopColor="#56515a"/><stop offset=".18" stopColor="#24252b"/><stop offset="1" stopColor="#0a0c10"/></linearGradient>
   <linearGradient id="metal"><stop stopColor="#19191d"/><stop offset=".45" stopColor="#555258"/><stop offset="1" stopColor="#101013"/></linearGradient>
   <linearGradient id="pillar" x2="1"><stop stopColor="#080a0e"/><stop offset=".46" stopColor="#31343a"/><stop offset="1" stopColor="#080a0e"/></linearGradient>
   <linearGradient id="glass" x2="0" y2="1"><stop stopColor="#07152218"/><stop offset=".52" stopColor="#87c9dc08"/><stop offset="1" stopColor="#07131f42"/></linearGradient>
   <pattern id="vents" width="125" height="7" patternUnits="userSpaceOnUse"><rect width="125" height="5" fill="#08090a"/></pattern>
   <filter id="softShadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>
  <path d="M0 0H1200V560L1047 35Q600 9 153 35L0 560Z" fill="#090b10"/>
  <path d="M153 35Q600 9 1047 35L1033 63Q600 34 167 63Z" fill="url(#pillar)"/>
  <path d="M0 0H112L183 500 0 566ZM1088 0H1200V566L1017 500Z" fill="url(#pillar)"/>
  <path d="M177 72Q600 42 1023 72L1006 497Q600 466 194 497Z" fill="url(#glass)"/>
  <path d="M236 90 460 74 348 394M781 74 1002 92 852 390" fill="none" stroke="#d9fbff14" strokeWidth="14"/>
  <path d="M271 118 411 106M790 106 930 118" fill="none" stroke="#fff8" strokeWidth="3" opacity=".48"/>
  <path d="M0 566 Q150 519 580 526 T1200 566 V700H0Z" fill="url(#dash)"/>
  <path d="M0 566Q150 519 580 526T1200 566L1200 592Q700 557 0 594Z" fill="url(#dashTop)"/>
  <path d="M32 536 305 521 319 524 573 527 M617 527 811 523 1120 539" fill="none" stroke="#0f1014" strokeWidth="8"/>
  <path d="M0 591Q600 559 1200 591" fill="none" stroke={color} strokeWidth="3"/>
  <path d="M25 604Q300 555 600 569T1175 604" fill="none" stroke="#ffffff18" strokeWidth="12" filter="url(#softShadow)"/>
  {[139,836,991].map(x=><g key={x}><rect x={x} y="596" rx="9" width="125" height="54" fill="url(#vents)" stroke="#575455" strokeWidth="3"/><path d={'M'+(x+10)+' 607h105'} stroke="#a9adb444" strokeWidth="2"/></g>)}
  <path d="M329 700 355 572 Q375 517 464 516 H624 Q725 519 732 572 L766 700" fill="#0c0e11" stroke="#37333a" strokeWidth="6"/>
  <path d="M389 700 405 576Q420 538 477 535H611Q671 538 690 576L711 700" fill="none" stroke="#8d858040" strokeWidth="5"/>
 </svg>
 <div className="telemetry">
  <div>{Array.from({length:14},(_,i)=><i key={i} style={{background:i/14>car.rpm?'#313036':i<8?'#7df0a9':i<11?'#ffd654':'#ff4810'}}/>)}</div>
  <strong>{car.gear}</strong>　{Math.round(car.v*3.6)} KM/H
 </div>
 <svg className="wheel" viewBox="-220 -220 440 440" style={{transform:'perspective(700px) rotateX(13deg) rotate('+tilt+'deg)'}}>
  <defs><linearGradient id="leather" x2=".04" y2="1"><stop stopColor="#524c4a"/><stop offset=".13" stopColor="#262528"/><stop offset=".5" stopColor="#101117"/><stop offset="1" stopColor="#26252a"/></linearGradient></defs>
  <ellipse cy="17" rx="184" ry="177" fill="#000" opacity=".52"/>
  <circle r="183" fill="none" stroke="#090a0d" strokeWidth="59"/>
  <circle r="183" fill="none" stroke="url(#leather)" strokeWidth="46"/>
  <path d="M-146-112Q0-206 146-112" fill="none" stroke="#ffffff25" strokeWidth="5"/>
  <circle r="159" fill="none" stroke="#e67751" strokeDasharray="6 7" strokeWidth="2"/>
  <path d="M-11-209H11V-157H-11Z" fill={color}/>
  <path d="M-187-45 -80-38 0-62 80-38 187-45 180 29 60 49 30 179H-30L-60 49-180 29Z" fill="url(#leather)" stroke="#111114" strokeWidth="6"/>
  <circle r="64" stroke="#47474b" strokeWidth="6" fill="#15161b"/>
  <text y="9" textAnchor="middle" fill="white" fontSize="24" fontStyle="italic" fontWeight="900">#{number}</text>
  <circle cx="-113" cy="-6" r="15" fill="#e34925"/><circle cx="113" cy="-6" r="15" fill="#dba035"/>
 </svg>
 </>
}
