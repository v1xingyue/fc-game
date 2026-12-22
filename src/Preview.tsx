import {Canvas,useFrame,useLoader} from '@react-three/fiber'
import {useMemo,useRef} from 'react'
import * as T from 'three'
import type {Vehicle} from './vehicles'
import {createFleet,makeShadow} from './car'

function Showroom({vehicle}:{vehicle:Vehicle}){
 const map=useLoader(T.TextureLoader,'./sky.png')
 const turntable=useRef<T.Group>(null)
 const {cars,shadow}=useMemo(()=>{
  const env=map.clone()
  env.colorSpace=T.SRGBColorSpace
  env.mapping=T.EquirectangularReflectionMapping
  env.needsUpdate=true
  return {cars:createFleet(env),shadow:makeShadow()}
 },[map])
 useFrame(({camera,size},dt)=>{
  const distance=Math.max(7.7,11.7*size.height/size.width)
  camera.position.set(0,.79+distance*.29,distance)
  camera.lookAt(0,.79,0)
  if(turntable.current)turntable.current.rotation.y+=Math.min(dt,.05)*.23
 })
 return <>
  <hemisphereLight intensity={1.9} color="#effaff" groundColor="#8d92a5"/>
  <directionalLight position={[5,8,4]} intensity={2.1}/>
  <directionalLight position={[-4,3,-4]} intensity={3} color="#81dfff"/>
  <group ref={turntable} rotation-y={1.08}>
   <primitive object={shadow}/>
   <primitive object={cars(vehicle).body}/>
  </group>
 </>
}
export default function Preview({vehicle}:{vehicle:Vehicle}){
 return <Canvas dpr={[1,1.5]} camera={{fov:29}}><Showroom vehicle={vehicle}/></Canvas>
}
