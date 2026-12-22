import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import MarkdownIt from 'markdown-it'

const md=new MarkdownIt({html:false})
const escape=md.utils.escapeHtml
// Stacked rows on small screens repeat the column headings beside each value.
md.core.ruler.after('inline','columnLabels',({tokens})=>{
 let headings=[],column=0
 for(const [i,t] of tokens.entries()){
  if(t.type==='table_open')headings=[]
  if(t.type==='th_open')headings.push(tokens[i+1].content)
  if(t.type==='tr_open')column=0
  if(t.type==='td_open')t.attrSet('data-label',headings[column++])
 }
})
const source=readFileSync('ROADMAP.md','utf8').trim().replaceAll('\r\n','\n')
const [preface,...parts]=source.split(/^## /m)
const [heading,...lead]=preface.split(/\n\n+/)
const title=escape(heading.replace(/^# /,''))
const sections=parts.map(part=>{
 const [label,...lines]=part.split('\n')
 const m=label.match(/^(\d{2})\s+(.+)$/)
 if(!m)throw Error('Expected a numbered roadmap section: '+label)
 return {id:m[1],name:escape(m[2]),content:md.render(lines.join('\n'))}
})
if(!sections.length||new Set(sections.map(s=>s.id)).size!==sections.length)throw Error('Invalid roadmap navigation')
const intro=lead.map(block=>md.render(block))
const css=readFileSync('scripts/roadmap.css','utf8')
const html=`<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="巅峰飞驰的游戏定位、首发范围、代表性赛段、制作里程碑与社区任务。">
<style>${css}</style></head>
<body id="top">
<header><div class="wrap">
<div class="mast"><a href="../" lang="en">APEX <i>RALLY</i></a><span>PRODUCTION &nbsp; / &nbsp; ROADMAP</span></div>
<h1>${title}</h1>${intro[0]}
</div></header>
<div class="wrap layout">
<nav aria-label="章节"><b>制作路线</b>${sections.map(s=>`<a href="#s${s.id}"><span>${s.id}</span>${s.name}</a>`).join('')}</nav>
<main><div class="lead">${intro.slice(1).join('')}</div>
${sections.map(s=>`<section id="s${s.id}"><h2><span>${s.id}</span>${s.name}</h2>${s.content}</section>`).join('')}
<footer><a href="../">返回游戏</a><a href="#top">返回顶部 ↑</a></footer>
</main></div></body></html>`
mkdirSync('dist/roadmap',{recursive:true})
writeFileSync('dist/roadmap/index.html',html)
console.log('Roadmap built:',sections.length,'sections')
