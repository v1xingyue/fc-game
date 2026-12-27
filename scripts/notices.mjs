import {existsSync,readFileSync} from 'node:fs'
import {dirname,join} from 'node:path'

const read=file=>readFileSync(file,'utf8').trim()
function dependency(id){
 let dir=dirname(id.replace(/^\0/,'').split('?')[0])
 while(dir.includes('node_modules')){
  const manifest=join(dir,'package.json')
  if(existsSync(manifest)){
   const {name,version}=JSON.parse(read(manifest))
   if(name&&version)return {dir,name,version}
  }
  dir=dirname(dir)
 }
}

// Take notices from the exact modules Rollup includes in each distribution.
export function notices(){
 return {
  name:'rally-notices',
  apply:'build',
  generateBundle(_,bundle){
   const packages=new Map()
   for(const chunk of Object.values(bundle)){
    if(chunk.type!=='chunk')continue
    for(const id of Object.keys(chunk.modules)){
     if(!id.includes('node_modules'))continue
     const pkg=dependency(id)
     if(pkg)packages.set(pkg.name+'@'+pkg.version,pkg.dir)
    }
   }
   const entries=['APEX RALLY · https://github.com/v1xingyue/fc-game',
    read('CREDITS.md'),read('public/title-license.txt'),read('public/barlow-license.txt')]
   // Native Capacitor code is bundled by Gradle rather than Rollup.
   for(const name of ['@capacitor/core','@capacitor/android']){
    const dir=join('node_modules',name)
    const {version}=JSON.parse(read(join(dir,'package.json')))
    entries.push(`${name}@${version}\n${read(join(dir,'LICENSE'))}`)
   }
   entries.push('Android native dependencies: AndroidX (The Android Open Source Project), Kotlin (JetBrains), Apache Cordova (The Apache Software Foundation).\n'+
    read('licenses/cordova-android-NOTICE.txt')+'\n'+read('licenses/apache-2.0.txt'))
   if(existsSync('LICENSE'))entries.splice(1,0,read('LICENSE'))
   for(const [label,dir] of [...packages].sort()){
    if(label.startsWith('@fontsource/barlow-condensed@'))continue
    const file=label==='@react-three/fiber@8.18.0'?'licenses/react-three-fiber-8.18.0.txt':
     ['LICENSE','LICENSE.md','LICENSE.txt','LICENCE','COPYING'].map(f=>join(dir,f)).find(f=>existsSync(f))
    if(!file)this.error('Missing license for '+label)
    entries.push(label+'\n'+read(file))
   }
   this.emitFile({type:'asset',fileName:'NOTICES.txt',source:entries.join('\n\n')+'\n'})
  }
 }
}
