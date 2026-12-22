import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'

for(const name of ['apex-rally-dev','apex-rally-views','threejs-game-dev','ui-ux-pro-max','apex-rally-test','apex-rally-pages']){
 const dir=join('.agents','skills',name)
 const skill=readFileSync(join(dir,'SKILL.md'),'utf8').replaceAll('\r\n','\n')
 const ui=readFileSync(join(dir,'agents','openai.yaml'),'utf8')
 assert(skill.startsWith('---\nname: '+name+'\ndescription: '),name)
 assert(ui.includes('$'+name),name)
 const links=[...skill.matchAll(/\]\(([^)]+)\)/g)].map(m=>m[1])
 for(const link of links){
  if(!link.startsWith('https://'))assert(existsSync(join(dir,link)),name+' missing '+link)
 }
 if(name==='threejs-game-dev'){
  for(let i=0;i<=12;i++){
   const prefix='references/'+String(i).padStart(2,'0')+'-'
   assert(links.some(link=>link.startsWith(prefix)),prefix)
  }
 }
 console.log('OK',name)
}
const search='.agents/skills/ui-ux-pro-max/scripts/search.py'
for(const options of [['keyboard focus','--domain','ux'],['gaming','--domain','color'],['state hooks','--stack','react']]){
 const output=execFileSync('python3',['-B',search,...options,'--json'],{encoding:'utf8'})
 assert(JSON.parse(output).count>0,options.join(' '))
}
console.log('OK local UI searches')
