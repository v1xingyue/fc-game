import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {paint} from './terrain'

// Batch static trim while preserving separate wheel, lamp and exhaust transforms.
function batch(group:T.Group){
 const parts=new Map<T.Material,T.Mesh[]>()
 for(const m of group.children){
  if(!(m instanceof T.Mesh)||m.material.transparent)continue
  if(!parts.has(m.material))parts.set(m.material,[])
  parts.get(m.material)!.push(m)
 }
 for(const [material,items] of parts){
  if(items.length<2)continue
  const geometries=items.map(m=>{
   m.updateMatrix()
   const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
   return g.applyMatrix4(m.matrix)
  })
  const merged=mergeGeometries(geometries)
  group.remove(...items);group.add(new T.Mesh(merged,material))
  for(const g of geometries)g.dispose()
 }
}
function wrap(coupe:boolean){
 return paint(1024,512,c=>{
  if(coupe){
   const blue=c.createLinearGradient(0,0,0,512)
   blue.addColorStop(0,'#050824');blue.addColorStop(.55,'#1339b7');blue.addColorStop(1,'#217cff')
   c.fillStyle=blue;c.fillRect(0,0,1024,512)
   c.transform(1,0,.72,1,0,0)
   for(const x of [-240,510]){
    c.fillStyle='#080f32';c.fillRect(x,0,194,512)
    c.fillStyle='#31ffdf';c.fillRect(x,0,68,512);c.fillRect(x+84,0,12,512)
    c.fillStyle='#b8faff';c.fillRect(x+167,0,8,512)
   }
   return
  }
  const g=c.createLinearGradient(0,0,0,512)
  g.addColorStop(0,'#fffcf2');g.addColorStop(.45,'#d2ccc9');g.addColorStop(.53,'#817672');g.addColorStop(.58,'#ece3db');g.addColorStop(1,'#877465')
  c.fillStyle=g;c.fillRect(0,0,1024,512)
  c.transform(1,0,-.73,1,0,0)
  c.fillStyle='#15191c';c.fillRect(578,0,160,512);c.fillRect(896,0,26,512)
  c.fillStyle='#ff4107';c.fillRect(741,0,145,512)
  c.resetTransform()
  for(let i=0;i<12000;i++){
   const x=Math.random()*1024,y=Math.sqrt(Math.random())*512,s=Math.random()**6*4
   if(y<380&&Math.abs(x-512)<350&&Math.random()<.85)continue
   c.fillStyle=Math.random()>.5?'#482e19aa':'#7c512990';c.fillRect(x,y,s,s*1.35)
  }
 })
}
export function buildCar(env:T.Texture,coupe=false){
 const number=coupe?'23':'07',accent=coupe?'#39ffe1':'#ff500e'
 const body=new T.Group()
 const mat=(color:string,reflectivity=.15)=>new T.MeshPhongMaterial({color,envMap:env,reflectivity,combine:T.MixOperation,shininess:58,specular:0x655953})
 const white=mat(coupe?'#1647de':'#fffaf2',.22),black=mat('#131519',.09),glass=mat('#081325',.175),orange=mat(accent),steel=mat('#766f69',.44),rubber=mat('#141416',.02)
 const carbon=mat('#191b1c',.125)
 carbon.map=paint(256,128,c=>{
  c.fillStyle='#828282';c.fillRect(0,0,256,128);c.fillStyle='#fff'
  for(let y=0;y<128;y+=4)for(let x=0;x<256;x+=8)c.fillRect(x+(y%8),y,4,4)
 })
 const brake=mat('#ee3309',.09),alloy=mat(coupe?'#e3ae52':'#c1b6a3',.28)
 const sidewall=mat('#ede7dd',.035)
 sidewall.map=paint(256,256,c=>{
  c.fillStyle='#191a1c';c.fillRect(0,0,256,256)
  c.translate(128,128)
  for(let i=0;i<64;i++){
   c.rotate(Math.PI/32);c.fillStyle='#383735';c.fillRect(-3,120,5,8)
   if(i%8===0)c.fillRect(-7,102,4,11)
  }
  for(const text of ['APEX','GRAVEL']){
   c.rotate(Math.PI-.32)
   for(const ch of text){
    c.fillStyle='#d8cdad';c.font='bold italic 17px sans-serif';c.fillText(ch,-5,-99);c.rotate(.124)
   }
   c.rotate(.32-text.length*.124)
  }
 })
 const door=new T.MeshBasicMaterial({map:paint(512,256,c=>{
  c.fillStyle='#11161d';c.fillRect(0,0,512,256)
  c.fillStyle=accent;c.fillRect(0,0,512,48)
  c.fillStyle='#fff';c.font='italic 900 38px sans-serif';c.fillText('APEX   /   RALLY',68,39)
  c.font='italic 1000 239px sans-serif';c.fillText(number,95,241)
 })})
 const wingPrint=new T.MeshBasicMaterial({map:paint(1024,64,c=>{
  c.fillStyle='#11151a';c.fillRect(0,0,1024,64)
  c.fillStyle='#f2eee8';c.textAlign='center';c.font='italic 900 54px sans-serif'
  c.fillText('A  P  E  X    /    R  A  L  L  Y',512,53)
  c.fillStyle='#ff5213'
  for(const x of [24,52,80,893,921,949]){c.beginPath();c.moveTo(x,64);c.lineTo(x+38,0);c.lineTo(x+55,0);c.lineTo(x+17,64);c.fill()}
 })})
 const red=new T.MeshBasicMaterial({color:'#ff1808'}),hot=new T.MeshBasicMaterial({color:'#ff7452'})
 const paintwork=new T.MeshPhongMaterial({map:wrap(coupe),envMap:env,reflectivity:.11,combine:T.MixOperation,side:T.DoubleSide})
 function add(geo:T.BufferGeometry,m:T.Material,x:number,y:number,z:number,parent=body){
  const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 function block(x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material,r=.02,parent=body){
  return add(new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z,parent)
 }
 // Horizontal octagonal body sections, ordered bottom to top.
 function hull(rows:number[][],m:T.Material){
  const pos:number[]=[],uv:number[]=[],indices:number[]=[]
  for(const [i,[y,w,front,rear,cut]] of rows.entries()){
   const section=[[-w+cut,rear],[w-cut,rear],[w,rear-cut],[w,front+cut],[w-cut,front],[-w+cut,front],[-w,front+cut],[-w,rear-cut],[-w+cut,rear]]
   for(const [j,[x,z]] of section.entries()){
    pos.push(x,y,z)
    uv.push(j<2?(x+1.06)/2.12:j<4?(z+2.23)/4.46:j<6?(x+1.06)/2.12:(2.23-z)/4.46,i/(rows.length-1))
    const k=pos.length/3-1
    if(i&&j)indices.push(k-10,k-9,k,k,k-1,k-10)
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
  add(g,m,0,0,0)
 }
 if(coupe){
  // Low fastback with a long nose, flared shoulders and a glass canopy.
  hull([[.21,.96,-2.21,2.09,.16],[.42,1.04,-2.26,2.19,.18],[.68,1.035,-2.22,2.16,.12],[.81,1.02,-2.14,2.14,.13],[.95,.96,-1.88,2.07,.2]],paintwork)
  block(0,.25,0,1.99,.19,4.2,black)
  block(0,.925,.08,1.86,.069,3.91,white)
  hull([[.94,.92,-1.3,1.91,.16],[1.34,.733,-.32,.79,.12],[1.37,.7,-.27,.74,.12]],glass)
  block(0,1.363,.237,1.442,.065,1.13,black,.032)
  block(0,.41,-2.235,1.22,.26,.077,carbon)
  block(0,.24,-2.223,2.11,.055,.204,black)
  block(0,.235,-2.329,1.72,.02,.013,orange)
  for(const sign of [-1,1]){
   block(sign*.16,.964,-1.59,.13,.01,.58,orange)
   block(sign*.16,1.397,.24,.13,.008,1.07,orange)
   for(let j=0;j<4;j++)block(sign*.58,.972,-1.8+j*.11,.38,.026,.072,carbon)
   block(sign*.812,1.15,-.79,.082,.072,1.12,white).rotation.set(-.397,-sign*.18,0,'YXZ')
   block(sign*.81,1.15,1.29,.104,.086,1.26,white).rotation.set(.36,sign*.15,0,'YXZ')
   block(sign*.819,1.15,.54,.074,.47,.08,black).rotation.z=sign*.42
  }
 }else{
  hull([[.23,.92,-2.13,2.1,.12],[.39,1.01,-2.21,2.19,.14],[.61,1,-2.18,2.17,.1],[.68,.98,-2.12,2.1,.13],[.94,.97,-2.04,2.1,.17],[1.01,.906,-1.91,2.03,.18]],paintwork)
  block(0,.26,0,1.94,.21,4.17,black,.07)
  block(0,.988,.1,1.79,.07,3.91,white,.035)
  hull([[.99,.91,-1.24,1.63,.17],[1.07,.86,-1.08,1.52,.15],[1.44,.715,-.48,.89,.1],[1.48,.68,-.43,.84,.12]],glass)
  block(0,1.472,.19,1.42,.094,1.38,white,.046)
  block(0,1.542,-.19,.51,.103,.47,black,.049)
  block(0,1.588,-.18,.54,.044,.47,white)
  block(0,1.057,-1.61,.51,.08,.37,black)
  block(0,1.075,-1.65,.54,.055,.33,white)
  block(0,.622,-2.177,.94,.492,.111,black,.045)
  for(let j=0;j<6;j++)block(0,.446+j*.068,-2.238,.872,.016,.016,steel)
  block(0,.26,-2.164,2.04,.083,.224,black)
  block(0,.944,-2.087,1.4,.081,.052,black)
 }
 const wheels:T.Group[]=[]
 if(coupe){
  for(let i=0;i<5;i++)block(0,1.318-i*.064,.932+i*.178,1.48+i*.045,.026,.088,carbon)
  block(0,1.339,.837,.66,.027,.04,hot)
 }else{
  // Roof markings and radio aerial.
  block(0,1.525,.647,.09,.047,.106,black)
  add(new T.CylinderGeometry(.004,.009,.45,7),black,0,1.747,.76).rotation.x=.47
  block(-.36,1.521,.17,.176,.009,1.291,orange)
  block(-.18,1.521,.17,.126,.009,1.291,black)
  block(0,1.452,.858,1.378,.043,.07,black)
  block(0,1.435,.901,.475,.03,.016,hot)
  for(const x of [-.54,.54]){
   for(let i=0;i<4;i++)block(x,1.032,-1.82+i*.093,.32,.022,.056,carbon)
  }
  for(let i=0;i<4;i++)block(0,1.535+i*.016,-.432,.44,.008,.03,steel)
 }
 const lamp=mat('#740815',.2)
 const headlight=new T.MeshBasicMaterial({color:'#ffedd1'})
 const diffuser=mat('#19191b',.02)
 const digits=new T.MeshBasicMaterial({map:paint(256,128,c=>{
  c.fillStyle='white';c.font='italic 900 120px sans-serif';c.fillText(number,32,110)
 }),transparent:true,side:T.DoubleSide})
 const halo=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ff3604');g.addColorStop(.35,'#ff19046b');g.addColorStop(1,'#ff280000');c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const glow=new T.SpriteMaterial({map:halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.6})
 for(const sign of [-1,1]){
  const side=(n:number)=>sign*n
  if(!coupe){
   const pillar=block(side(.744),1.258,1.205,.14,.102,.86,white)
   pillar.rotation.x=.557;pillar.rotation.y=sign*.14
   block(side(.767),1.266,.1,.092,.5,.1,black).rotation.z=sign*.32
   block(side(.739),1.27,-.778,.083,.084,.81,white).rotation.x=-.59
  }
  block(side(.958),1.079,-.74,.29,.08,.09,black)
  block(side(1.076),1.105,-.72,.22,.13,.184,orange,.05)
  if(!coupe){
   const num=add(new T.PlaneGeometry(.52,.293),digits,side(.815),1.24,.678)
   num.rotation.set(0,sign*Math.PI/2,sign*.3,'ZXY')
  }
  block(side(.995),.29,0,.087,.13,2.38,black)
  block(side(1.021),.239,0,.116,.086,2.31,carbon)
  block(side(1.076),.265,0,.019,.025,2.1,orange)
  // Recessed door lines, handles and number panels.
  for(const z of coupe?[-.88,.57]:[-.873,.08,.93]){
   block(side(.997),.56,z,.014,.499,.014,black).rotation.z=sign*.046
   block(side(.975),.873,z,.011,.207,.014,black).rotation.z=sign*.052
  }
  for(const z of coupe?[.39]:[-.048,.772])block(side(.977),.89,z,.048,.038,.192,steel,.015)
  const badge=add(new T.PlaneGeometry(.746,.372),door,side(coupe?1.046:1.008),.666,coupe?-.16:-.395)
  badge.rotation.set(0,sign*Math.PI/2,sign*.08,'ZXY')
  if(!coupe)block(side(.926),1.014,.047,.032,.042,2.42,black)
  if(!coupe)block(side(.701),1.424,.196,.044,.031,1.36,black)
  for(const z of [-1.4,1.4]){
   const arch=add(new T.TorusGeometry(.42,.068,6,28,Math.PI),black,side(coupe?1.035:.989),.375,z)
   arch.rotation.y=sign*Math.PI/2
   const wheel=new T.Group();wheels.push(wheel);body.add(wheel);wheel.position.set(side(.945),.38,z)
   add(new T.CylinderGeometry(.377,.377,.318,40),rubber,0,0,0,wheel).rotation.z=Math.PI/2
   add(new T.RingGeometry(.263,.377,48),sidewall,side(.16),0,0,wheel).rotation.y=sign*Math.PI/2
   add(new T.CylinderGeometry(.266,.266,.337,32),black,0,0,0,wheel).rotation.z=Math.PI/2
   add(new T.TorusGeometry(.26,.015,6,32),steel,side(.174),0,0,wheel).rotation.y=Math.PI/2
   add(new T.CircleGeometry(.208,32),steel,side(.171),0,0,wheel).rotation.y=sign*Math.PI/2
   block(side(1.122),.38,z+.152,.028,.203,.078,brake)
   for(let i=0;i<5;i++){
    const theta=i*Math.PI*.4
    for(const da of [-.07,.07])add(new T.BoxGeometry(.034,.25,.022),alloy,side(.197),Math.cos(theta+da)*.137,Math.sin(theta+da)*.137,wheel).rotation.x=theta+da*2
    add(new T.CylinderGeometry(.011,.011,.016,6),alloy,side(.212),.054*Math.cos(theta),.054*Math.sin(theta),wheel).rotation.z=Math.PI/2
   }
   add(new T.CylinderGeometry(.076,.076,.39,16),black,0,0,0,wheel).rotation.z=Math.PI/2
   block(side(.934),.283,z+.409,.336,.386,.052,rubber)
   block(side(.934),.126,z+.437,.306,.049,.012,orange)
   batch(wheel)
  }
  if(coupe){
   for(let i=0;i<3;i++){
    block(side(.64+i*.104),.768,2.205,.048,.163,.027,hot).rotation.z=-sign*.34
    block(side(.59+i*.13),.696,-2.225,.098,.052,.042,headlight)
   }
   block(side(.725),.745,-2.22,.487,.022,.043,headlight)
   block(side(.796),.464,-2.236,.241,.219,.054,black)
   block(side(.885),.466,-2.27,.031,.177,.034,orange)
   block(side(.91),.536,2.19,.107,.21,.043,carbon)
   block(side(.692),1.026,2.028,.094,.16,.126,black)
  }else{
   block(side(.72),.826,2.086,.492,.221,.105,black,.051)
   block(side(.72),.826,2.144,.451,.174,.03,lamp)
   block(side(.722),.798,2.166,.42,.044,.019,red)
   block(side(.722),.798,2.177,.39,.013,.008,hot)
   block(side(.902),.847,2.165,.041,.123,.018,red)
   block(side(.772),.905,2.166,.269,.015,.018,red)
   block(side(.535),.847,2.166,.029,.101,.016,red)
   for(let j=0;j<5;j++)block(side(.609+j*.053),.859,2.165,.03,.025,.014,red)
   block(side(.72),.742,2.165,.398,.021,.015,steel)
   block(side(.883),.837,1.989,.15,.15,.25,lamp)
   block(side(.963),.827,1.976,.02,.041,.226,red)
   block(side(.747),.809,-2.135,.445,.19,.11,black,.05)
   block(side(.747),.83,-2.197,.394,.071,.021,headlight)
   block(side(.745),.533,-2.187,.32,.205,.086,black)
   block(side(.703),.541,-2.24,.16,.151,.021,headlight,.01)
   block(side(.512),1.202,1.952,.061,.433,.154,black).rotation.x=.27
   block(side(.985),1.407,1.998,.047,.25,.41,black).rotation.x=-.175
   block(side(.788),.481,2.188,.262,.041,.021,red)
   block(side(.992),1.419,2.077,.055,.054,.187,orange).rotation.x=-.175
   for(let j=0;j<3;j++)block(side(.833),.555+j*.048,2.194,.179,.023,.021,carbon)
  }
  const flare=new T.Sprite(glow);flare.position.set(side(.73),.811,2.202);flare.scale.set(.95,.39,1);body.add(flare)
  block(side(.736),.245,2.201,.375,.247,.081,diffuser)
  add(new T.CylinderGeometry(.111,.121,.283,32),steel,side(.694),.25,2.207).rotation.x=Math.PI/2
  add(new T.CircleGeometry(.093,32),rubber,side(.694),.25,2.35)
  add(new T.TorusGeometry(.104,.009,6,36),alloy,side(.694),.25,2.35)
 }
 if(coupe){
  block(0,.773,2.158,1.974,.207,.081,black)
  block(0,.775,2.201,1.896,.032,.021,red)
  block(0,.85,2.201,1.89,.014,.019,red)
  block(0,1.111,2.038,2.13,.058,.245,carbon).rotation.x=-.13
  block(0,1.133,2.163,2.09,.021,.02,orange)
 }else{
  block(0,1.425,1.997,2.01,.073,.32,carbon).rotation.x=-.16
  block(0,1.474,2.134,1.978,.048,.046,black)
 }
 block(0,.329,2.16,1.89,.223,.125,black,.065)
 for(let x=-.54;x<.55;x+=.18)block(x,.225,2.17,.025,.14,.166,rubber)
 if(!coupe)add(new T.PlaneGeometry(1.83,.106),wingPrint,0,1.456,2.166)
 block(0,.665,2.142,1.333,.016,.029,black)
 block(0,.555,2.197,.699,.204,.036,carbon)
 block(0,.189,2.175,1.136,.044,.213,carbon)
 block(0,.176,2.279,1.058,.022,.024,orange)
 block(-.39,.344,2.235,.063,.078,.047,red)
 add(new T.TorusGeometry(.055,.012,6,16),brake,-.39,.298,2.276)
 add(new T.CircleGeometry(.067,24),black,0,.809,2.115)
 block(-.015,.812,2.124,.021,.081,.019,orange).rotation.z=-.52
 block(.018,.812,2.124,.021,.081,.019,alloy).rotation.z=-.52
 const plate=new T.MeshBasicMaterial({map:paint(512,128,c=>{
  c.fillStyle='#15191e';c.fillRect(0,0,512,128);c.fillStyle='white';c.font='italic 1000 92px sans-serif';c.fillText('APEX',26,98);c.fillStyle=accent;c.fillText(number,350,98)
 })})
 add(new T.PlaneGeometry(.596,.155),plate,0,.558,2.221)
 if(!coupe)block(0,.912,2.12,.265,.021,.034,red)
 batch(body)
 const jets=new T.Group()
 const plasma=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  uniforms:{clock:{value:0}},
  vertexShader:`varying vec2 tx;
   void main(){tx=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 tx;uniform float clock;
   void main(){
    float streak=sin(tx.x*37.7+tx.y*9.-clock*24.)*.08+sin(tx.x*113.-clock*19.)*.07;
    float flame=1.-tx.y;
    vec3 col=mix(vec3(.08,.27,1.),vec3(.3,1.,1.),flame);
    col=mix(col,vec3(1.),pow(flame,4.));
    gl_FragColor=vec4(col,clamp(flame+streak,0.,1.)*.84);
   }`
 })
 const glowMap=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,64)
  g.addColorStop(0,'#e8ffff');g.addColorStop(.25,'#3debffce');g.addColorStop(1,'#145cff00')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const plume=new T.SpriteMaterial({map:glowMap,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 for(const x of [-.694,.694]){
  const jet=new T.Group()
  jet.position.set(x,.249,2.354);jets.add(jet)
  const nozzle=add(new T.ConeGeometry(.099,1,32,5,true),plasma,0,0,.5,jet)
  nozzle.rotation.x=Math.PI/2
  const flare=new T.Sprite(plume);flare.position.z=.14;flare.scale.set(.78,.57,1);jet.add(flare)
 }
 jets.visible=false
 body.add(jets)
 function exhaust(amount:number,t:number){
  jets.visible=amount>.03
  if(!jets.visible)return
  plasma.uniforms.clock.value=t
  plume.opacity=amount
  jets.scale.set(1,1,amount*(1.32+.22*Math.sin(53*t)+.14*Math.sin(87*t)))
  jets.position.z=2.354*(1-jets.scale.z)
 }
 return {body,wheels,glow,hot,exhaust}
}
export function makeShadow(){
 const map=paint(256,256,c=>{
  c.filter='blur(12px)';c.fillStyle='#100900';c.fillRect(27,25,203,206)
 })
 const shadow=new T.Mesh(new T.PlaneGeometry(3.18,5.85),new T.MeshBasicMaterial({map,transparent:true,opacity:.88,depthWrite:false}))
 shadow.geometry.rotateX(-Math.PI/2)
 return shadow
}
