// Each horizontal group is one row. Standalone controls form a vertical list.
type MenuControl=HTMLButtonElement|HTMLAnchorElement
function reveal(target:MenuControl){
 target.focus({preventScroll:true})
 target.scrollIntoView({block:'nearest',inline:'nearest'})
}
function controls(){
 const scope=document.querySelector('[role="dialog"]')??document.querySelector('[data-menu]')
 return Array.from(scope?.querySelectorAll<MenuControl>('button:enabled,a[href]')??[])
  .filter(button=>button.tabIndex>=0&&button.getClientRects().length)
}
export function focusMenu(preferred?:HTMLElement|null){
 const buttons=controls()
 const target=buttons.find(b=>b===preferred)??buttons.find(b=>b.hasAttribute('data-default'))??buttons[0]
 if(target)reveal(target)
}
export function navigate(e:KeyboardEvent){
 const key=e.code
 const confirm=['Enter','NumpadEnter','Space'].includes(key)
 if(!confirm&&!key.startsWith('Arrow')&&key!=='Tab')return false
 e.preventDefault()
 if(e.repeat&&confirm)return true
 const buttons=controls()
 if(!buttons.length)return true
 if(!buttons.some(b=>b===document.activeElement))focusMenu()
 const active=buttons.find(b=>b===document.activeElement)
 if(!active)return true
 if(confirm){active.click();return true}
 const dialog=active.closest('section[role="dialog"]')
 if(dialog&&(key==='ArrowDown'||key==='ArrowUp')){
  const forward=key==='ArrowDown'
  const remaining=dialog.scrollHeight-dialog.clientHeight-dialog.scrollTop
  if((forward?remaining:dialog.scrollTop)>dialog.clientHeight*.8){
   dialog.scrollTop+=(forward?1:-1)*dialog.clientHeight*.75
   return true
  }
 }
 const rows=new Map<Element,MenuControl[]>()
 for(const b of buttons){
  const row=b.closest('[data-row]')??b
  if(!rows.has(row))rows.set(row,[])
  rows.get(row)!.push(b)
 }
 const groups=[...rows.values()]
 const line=groups.findIndex(row=>row.includes(active))
 const row=groups[line]
 const index=row.indexOf(active)
 const delta=key==='ArrowLeft'||key==='ArrowUp'||(key==='Tab'&&e.shiftKey)?-1:1
 const cycle=(i:number,n:number)=>(i+delta+n)%n
 let target
 if(key==='Tab')target=buttons[cycle(buttons.indexOf(active),buttons.length)]
 else if(row.length>1&&(key==='ArrowLeft'||key==='ArrowRight'))target=row[cycle(index,row.length)]
 else{
  const next=groups[cycle(line,groups.length)]
  target=next[Math.min(index,next.length-1)]
 }
 reveal(target)
 return true
}
