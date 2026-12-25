import './touch.css'

export function touchControls(canvas,look,fire,aim){
 const media=matchMedia('(any-pointer: coarse) and (orientation: landscape)')
 const panel=document.createElement('div')
 panel.id='touchPad';panel.hidden=true
 document.body.append(panel)
 const held=new Map()
 let mode='',drag=null
 function release(id){
   const code=held.get(id)
   if(!code)return
   held.delete(id)
   if(code==='fire')fire(false)
   else if(code==='aim')aim(false)
   else window.dispatchEvent(new KeyboardEvent('keyup',{code}))
 }
 function clear(){
   for(const id of held.keys())release(id)
   drag=null
 }
 function button(parent,label,code){
   const b=document.createElement('button')
   b.textContent=label;b.dataset.control=code
   b.onpointerdown=e=>{
     e.preventDefault()
     if([...held.values()].includes(code))return
     b.setPointerCapture(e.pointerId)
     held.set(e.pointerId,code)
     if(code==='fire')fire(true)
     else if(code==='aim')aim(true)
     else window.dispatchEvent(new KeyboardEvent('keydown',{code,cancelable:true}))
   }
   b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>release(e.pointerId)
   parent.append(b)
 }
 function row(items){
   const group=document.createElement('div')
   for(const item of items)button(group,...item)
   panel.append(group)
 }
 canvas.addEventListener('pointerdown',e=>{
   if(mode&&mode!=='film'&&e.pointerType==='touch'&&!drag){
     // A view gesture is look-only; suppress compatibility mouse button events.
     e.preventDefault()
     canvas.setPointerCapture(e.pointerId)
     drag=e
   }
 })
 canvas.addEventListener('pointermove',e=>{
   if(drag?.pointerId===e.pointerId){
     look(e.clientX-drag.clientX,e.clientY-drag.clientY)
     drag=e
   }
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture']){
   canvas.addEventListener(event,e=>{if(e.pointerId===drag?.pointerId)drag=null})
 }
 window.addEventListener('blur',clear)
 function availableButton(code,available){
   const button=panel.querySelector('[data-control='+code+']')
   if(!button||button.hidden===!available)return
   if(!available)for(const [id,heldCode] of held)if(heldCode===code)release(id)
   button.hidden=!available
 }
 return function update(next,escort=false,crew=false,insight=false,hub=false,link=false){
   if(!media.matches)next=''
   if(mode===next){
     if(mode==='mission'){availableButton('KeyV',escort);availableButton('KeyX',crew);availableButton('KeyT',link)}
     if(mode==='tour'){availableButton('KeyX',crew);availableButton('KeyG',insight);availableButton('KeyB',hub)}
     return
   }
   clear();mode=next;panel.dataset.mode=mode;panel.replaceChildren();panel.hidden=!mode
   if(!mode)return
   if(mode==='film'){row([['Skip','Enter']]);return}
   row([['Run','ShiftLeft'],['↑','KeyW'],['Jump','Space'],['←','KeyA'],['↓','KeyS'],['→','KeyD']])
   const combat=mode==='combat'||mode==='mission-combat'
   const actions=mode==='tutorial'?[['Use','KeyE'],['Duck','KeyC']]:combat?
     [['Aim','aim'],['Pulse','fire'],['Load','KeyR'],['1','Digit1'],['2','Digit2'],['3','Digit3'],...(mode==='mission-combat'?[['Focus','KeyF'],['Radio','KeyH']]:[])]:
     [['Use','KeyE'],['Duck','KeyC'],...(mode==='tour'?[['Book','KeyJ'],['Crew','KeyX'],['Role','KeyG'],['Hub','KeyB']]:[['Radio','KeyH'],['Vale','KeyV'],['Crew','KeyX'],['Link','KeyT']])]
   row([...actions,['Pause','Escape']])
   if(mode==='mission'){availableButton('KeyV',escort);availableButton('KeyX',crew);availableButton('KeyT',link)}
   if(mode==='tour'){availableButton('KeyX',crew);availableButton('KeyG',insight);availableButton('KeyB',hub)}
 }
}
