// Bundle all locally owned resources into a single, offline HTML document.
import {build} from 'vite'
import catalog from './catalog.mjs'
import fs from 'node:fs'
import path from 'node:path'
const result=await build({base:'./',build:{assetsInlineLimit:0,write:false,rollupOptions:{output:{inlineDynamicImports:true}}}})
const output=result.output
const mime={png:'image/png',ttf:'font/ttf',woff:'font/woff',woff2:'font/woff2',mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg'}
const data=(file,content)=>'data:'+mime[path.extname(file).slice(1)]+';base64,'+Buffer.from(content).toString('base64')
let css=output.find(f=>f.fileName.endsWith('.css')).source
for(const font of output.filter(f=>f.fileName.includes('.woff'))){
 css=css.replaceAll('../'+font.fileName,data(font.fileName,font.source)).replaceAll('./'+path.basename(font.fileName),data(font.fileName,font.source))
}
const local=file=>data(file,fs.readFileSync('public/'+file))
css=css.replaceAll('url(../rush.png)','var(--hero)').replaceAll('../title.ttf',local('title.ttf'))
const script=output.find(f=>f.type==='chunk').code.replaceAll('./sky.png',local('sky.png')).replaceAll('</script','<\\/script')
const score=[...catalog.songs.map(song=>song.file),catalog.finish].map(local)
const sfxFiles=['sfx/ui-hover.wav','sfx/ui-click.wav','sfx/ui-confirm.wav','sfx/boost-rise.mp3','sfx/impact-low.mp3','sfx/engine-motocross.mp3','sfx/engine-accel.mp3','sfx/car-passby.mp3','sfx/race-swoosh.mp3']
const sfx=Object.fromEntries(sfxFiles.map(file=>[path.basename(file),local(file)]))
// A data URL this large exceeds Chromium's limit on CSS custom properties.
const cover=fs.readFileSync('public/rush.png').toString('base64')
const initCover=`const coverData=Uint8Array.from(atob('${cover}'),c=>c.charCodeAt(0));
document.documentElement.style.setProperty('--hero','url('+URL.createObjectURL(new Blob([coverData],{type:'image/png'}))+')');`
const licenses=output.find(f=>f.fileName==='NOTICES.txt').source.replaceAll('&','&amp;').replaceAll('<','&lt;')
const html='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"><title>巅峰飞驰 · APEX RALLY</title><style>'+css+'</style><body style="margin:0;background:#101822"><template id="notices">'+licenses+'</template><div id="root"></div><script type="module">'+initCover+'window.rallyScore='+JSON.stringify(score)+';window.rallySfx='+JSON.stringify(sfx)+';\n'+script+'</script></body></html>'
fs.writeFileSync('dist/Apex-Rally.html',html)
