import {gameRoot} from '../platform/viewport.js'
import './touch.css'
import {landscapeQuery} from './device-profile.js'
import {joystickVector} from './joystick.js'

export function touchControls(canvas,look,actions,signal){
 const media=matchMedia(landscapeQuery)
 const panel=document.createElement('div')
 panel.id='touchPad';panel.hidden=true
 gameRoot().append(panel)
 const held=new Map()
 let mode='',drag=null,stickId=null,stick=null,thumb=null
 const movement={x:0,z:0}
 function resetStick(){
   movement.x=movement.z=0;stickId=null
   if(thumb)thumb.style.transform='translate(-50%, -50%)'
   if(stick)stick.dataset.held='false'
 }
 function updateStick(e){
   const r=stick.getBoundingClientRect(),radius=Math.max(1,(Math.min(r.width,r.height)-thumb.offsetWidth)/2)
   const v=joystickVector(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,radius)
   movement.x=v.x;movement.z=v.z
   thumb.style.transform='translate(calc(-50% + '+v.thumbX+'px), calc(-50% + '+v.thumbZ+'px))'
 }
 function joystick(){
   const cluster=document.createElement('div');cluster.className='joystickCluster'
   stick=document.createElement('div');stick.className='virtualJoystick';stick.dataset.control='move';stick.dataset.held='false';stick.setAttribute('role','group');stick.setAttribute('aria-label','Movement joystick')
   thumb=document.createElement('span');thumb.className='joystickThumb';thumb.setAttribute('aria-hidden','true')
   stick.append(thumb);cluster.append(stick)
   const current=stick
   current.onpointerdown=e=>{
     if(stickId!==null)return
     e.preventDefault();current.setPointerCapture(e.pointerId);stickId=e.pointerId;current.dataset.held='true';updateStick(e)
   }
   current.onpointermove=e=>{if(e.pointerId===stickId){e.preventDefault();updateStick(e)}}
   current.onpointerup=current.onpointercancel=current.onlostpointercapture=e=>{if(e.pointerId===stickId)resetStick()}
   const movementActions=document.createElement('div');movementActions.className='movementActions'
   button(movementActions,'Run','ShiftLeft');button(movementActions,'Jump','Space')
   cluster.append(movementActions);panel.append(cluster)
 }
 function release(id){
   const contact=held.get(id)
   if(!contact)return
   held.delete(id)
   actions.release('touch:'+id)
   if(contact.button.hasPointerCapture(id))contact.button.releasePointerCapture(id)
 }
 function clear(){
   for(const id of held.keys())release(id)
   if(drag&&canvas.hasPointerCapture(drag.pointerId))canvas.releasePointerCapture(drag.pointerId)
   if(stickId!==null&&stick?.hasPointerCapture(stickId))stick.releasePointerCapture(stickId)
   drag=null;resetStick()
 }
 function button(parent,label,code){
   const b=document.createElement('button')
   b.textContent=label;b.dataset.control=code
   b.onpointerdown=e=>{
     e.preventDefault()
     if(held.has(e.pointerId))return
     b.setPointerCapture(e.pointerId)
     held.set(e.pointerId,{code,button:b})
     actions.press('touch:'+e.pointerId,code)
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
 },{signal})
 canvas.addEventListener('pointermove',e=>{
   if(drag?.pointerId===e.pointerId){
     look(e.clientX-drag.clientX,e.clientY-drag.clientY)
     drag=e
   }
 },{signal})
 for(const event of ['pointerup','pointercancel','lostpointercapture']){
   canvas.addEventListener(event,e=>{if(e.pointerId===drag?.pointerId)drag=null},{signal})
 }
 window.addEventListener('blur',clear,{signal})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()},{signal})
 signal?.addEventListener('abort',clear,{once:true})
 function availableButton(code,available){
   const button=panel.querySelector('[data-control='+code+']')
   if(!button||button.hidden===!available)return
   if(!available)for(const [id,contact] of held)if(contact.code===code)release(id)
   button.hidden=!available
 }
 function update(next,escort=false,crew=false,insight=false,hub=false,link=false){
   if(!media.matches)next=''
   if(mode===next){
     if(mode==='mission'){availableButton('KeyV',escort);availableButton('KeyX',crew);availableButton('KeyT',link)}
     if(mode==='tour'){availableButton('KeyX',crew);availableButton('KeyG',insight);availableButton('KeyB',hub)}
     return
   }
   // Movement and look stay owned while the action row changes in play.
   const keepMovement=stick&&next&&next!=='film'
   if(keepMovement){
     const row=panel.lastElementChild
     for(const [id,contact] of held)if(row.contains(contact.button))release(id)
     row.remove()
   }else{
     clear();stick=thumb=null;panel.replaceChildren()
   }
   mode=next;panel.dataset.mode=mode;panel.hidden=!mode
   if(!mode)return
   if(mode==='film'){row([['Skip','Enter']]);return}
   if(!keepMovement)joystick()
   const combat=mode==='combat'||mode==='mission-combat'
   const actions=mode==='tutorial'?[['Use','KeyE'],['Duck','KeyC']]:combat?
     [['Aim','aim'],['Pulse','fire'],['Load','KeyR'],['1','Digit1'],['2','Digit2'],['3','Digit3'],...(mode==='mission-combat'?[['Focus','KeyF'],['Radio','KeyH']]:[])]:
     [['Use','KeyE'],['Duck','KeyC'],...(mode==='tour'?[['Book','KeyJ'],['Crew','KeyX'],['Role','KeyG'],['Hub','KeyB']]:[['Radio','KeyH'],['Vale','KeyV'],['Crew','KeyX'],['Link','KeyT']])]
   row([...actions,['Pause','Escape']])
   if(mode==='mission'){availableButton('KeyV',escort);availableButton('KeyX',crew);availableButton('KeyT',link)}
   if(mode==='tour'){availableButton('KeyX',crew);availableButton('KeyG',insight);availableButton('KeyB',hub)}
 }
 update.movement=movement
 return update
}
