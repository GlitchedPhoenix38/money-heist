import {gameRoot} from '../platform/viewport.js'
import './touch.css'
import {landscapeQuery} from './device-profile.js'
import {joystickVector} from './joystick.js'

export function touchControls(canvas,look,actions,signal,options={}){
 const media=matchMedia(landscapeQuery)
 const enabled=options.enabled??(()=>media.matches)
 const aimMode=options.aimMode??(()=>0)
 const panel=document.createElement('div')
 panel.id='touchPad';panel.hidden=true;panel.setAttribute('role','group');panel.setAttribute('aria-label','Touch controls')
 gameRoot().append(panel)
 const held=new Map()
 const latchOwner='touch:toggle-aim'
 let mode='',drag=null,stickId=null,stick=null,thumb=null
 let latched=false,toggle=aimMode()===1
 let actionGroups=null,primary=null,secondary=null,more=null,expanded=false,pendingFocus=null,morePointer=null
 const movement={x:0,z:0}
 function resetStick(){
   movement.x=0;movement.z=0;stickId=null
   if(thumb)thumb.style.transform='translate(-50%,-50%)'
   if(stick)stick.dataset.held='false'
 }
 function updateStick(e){
   const r=stick.getBoundingClientRect(),radius=Math.max(1,(Math.min(r.width,r.height)-thumb.offsetWidth)/2)
   const v=joystickVector(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,radius)
   movement.x=v.x;movement.z=v.z
   thumb.style.transform='translate(calc(-50% + '+v.thumbX+'px), calc(-50% + '+v.thumbZ+'px))'
 }
 function releaseCapture(el,id){
   if(el?.hasPointerCapture(id))el.releasePointerCapture(id)
 }
 function joystick(){
   const cluster=document.createElement('div');cluster.className='joystickCluster'
   stick=document.createElement('div');stick.className='virtualJoystick';stick.dataset.control='move';stick.dataset.held='false';stick.setAttribute('role','group');stick.setAttribute('aria-label','Movement joystick')
   thumb=document.createElement('span');thumb.className='joystickThumb';thumb.setAttribute('aria-hidden','true')
   stick.append(thumb);cluster.append(stick)
   const current=stick
   current.onpointerdown=e=>{
     if(!enabled()||current!==stick||stickId!==null||held.has(e.pointerId)||drag?.pointerId===e.pointerId)return
     e.preventDefault();current.setPointerCapture(e.pointerId);stickId=e.pointerId;current.dataset.held='true';updateStick(e)
   }
   current.onpointermove=e=>{if(current===stick&&e.pointerId===stickId){e.preventDefault();updateStick(e)}}
   current.onpointerup=current.onpointercancel=current.onlostpointercapture=e=>{if(current===stick&&e.pointerId===stickId)resetStick()}
   const movementActions=document.createElement('div');movementActions.className='movementActions'
   button(movementActions,'Run','ShiftLeft');button(movementActions,'Jump','Space')
   cluster.append(movementActions);panel.append(cluster)
 }
 function setLatch(on){
   if(latched!==on){
     latched=on
     if(on)actions.press(latchOwner,'aim')
     else actions.release(latchOwner,true)
   }
   const el=panel.querySelector('[data-control=aim]')
   if(toggle&&el)el.setAttribute('aria-pressed',String(latched))
 }
 function release(id,cancelled=false,expected){
   const contact=held.get(id)
   if(!contact||expected&&expected!==contact.button)return
   held.delete(id)
   if(contact.toggle){
     // A toggle is deliberate only on a completed contact. Cancellation
     // cannot latch aim, and an interrupted aim tap resets its own latch
     // without disturbing other fingers or the physical mouse's aim owner.
     setLatch(cancelled||!enabled()?false:!latched)
   }else actions.release('touch:'+id,cancelled)
   releaseCapture(contact.button,id)
 }
 function setSheet(open,restoreFocus=true){
   open=!!(open&&secondary&&more&&!more.hidden&&enabled()&&mode)
   if(!secondary||!more)return
   if(!open){
     // Only the secondary row owns cancelled contacts; keep held primary
     // fire/aim, joystick and view drag valid throughout expand/collapse.
     for(const [id,contact] of held)if(secondary.contains(contact.button))release(id,true)
     if(restoreFocus&&secondary.contains(document.activeElement))more.focus({preventScroll:true})
   }
   expanded=open
   secondary.hidden=!open;more.setAttribute('aria-expanded',String(open))
 }
 function clear(){
   if(morePointer!==null){const id=morePointer;morePointer=null;releaseCapture(more,id)}
   setSheet(false)
   for(const id of held.keys())release(id,true)
   setLatch(false)
   if(drag){const id=drag.pointerId;drag=null;releaseCapture(canvas,id)}
   if(stickId!==null){const id=stickId;resetStick();releaseCapture(stick,id)}
   else resetStick()
 }
 function button(parent,label,code){
   const b=document.createElement('button')
   b.type='button';b.textContent=label;b.dataset.control=code
   if(code==='aim'&&toggle){b.setAttribute('aria-pressed',String(latched));b.title='Tap to toggle aim'}
   b.onpointerdown=e=>{
     if(!enabled()||!panel.contains(b)||b.closest('[hidden]')||(e.pointerType==='mouse'&&e.button!==0)||held.has(e.pointerId)||stickId===e.pointerId||drag?.pointerId===e.pointerId)return
     e.preventDefault();b.setPointerCapture(e.pointerId)
     const toggleAim=code==='aim'&&toggle
     held.set(e.pointerId,{code,button:b,toggle:toggleAim})
     if(!toggleAim)actions.press('touch:'+e.pointerId,code)
   }
   b.onpointerup=e=>release(e.pointerId,false,b)
   b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId,true,b)
   // Keyboard/assistive activation uses the native click, not a second
   // compatibility click after a physical pointer owner.
   for(const name of ['keydown','keyup'])b.addEventListener(name,e=>{
     if(e.code==='Enter'||e.code==='Space'){e.stopPropagation();if(e.repeat)e.preventDefault()}
   })
   b.onclick=e=>{
     if(e.detail!==0||!enabled()||!panel.contains(b)||b.closest('[hidden]'))return
     if(code==='aim'&&toggle){setLatch(!latched);return}
     const owner='touch:keyboard:'+code
     actions.press(owner,code);actions.release(owner)
   }
   parent.append(b);return b
 }
 function rows(primaryItems,secondaryItems=[]){
   actionGroups=document.createElement('div');actionGroups.className='actionGroups'
   primary=document.createElement('div');primary.className='primaryActions'
   primary.setAttribute('role','group');primary.setAttribute('aria-label','Primary actions')
   for(const item of primaryItems)button(primary,...item)
   actionGroups.append(primary)
   if(secondaryItems.length){
     secondary=document.createElement('div');secondary.className='secondaryActions'
     secondary.id='h08SecondaryActions';secondary.hidden=true
     secondary.setAttribute('role','group');secondary.setAttribute('aria-label','More actions')
     for(const item of secondaryItems)button(secondary,...item)
     more=document.createElement('button');more.type='button';more.textContent='More';more.dataset.h08More=''
     more.setAttribute('aria-controls',secondary.id);more.setAttribute('aria-expanded','false')
     for(const name of ['keydown','keyup'])more.addEventListener(name,e=>{
       if(e.code==='Enter'||e.code==='Space'){e.stopPropagation();if(e.repeat)e.preventDefault()}
     })
     const toggleButton=more
     const current=()=>enabled()&&more===toggleButton&&panel.contains(toggleButton)&&!toggleButton.closest('[hidden]')
     more.onpointerdown=e=>{
       if(!current()||morePointer!==null||held.has(e.pointerId)||stickId===e.pointerId||drag?.pointerId===e.pointerId||(e.pointerType==='mouse'&&e.button!==0))return
       e.preventDefault();toggleButton.setPointerCapture(e.pointerId);morePointer=e.pointerId
     }
     more.onpointerup=e=>{
       if(more!==toggleButton||morePointer!==e.pointerId)return
       morePointer=null
       if(current())setSheet(!expanded)
       releaseCapture(toggleButton,e.pointerId)
     }
     more.onpointercancel=more.onlostpointercapture=e=>{
       if(more===toggleButton&&morePointer===e.pointerId)morePointer=null
     }
     more.onclick=e=>{if(e.detail===0&&current()&&morePointer===null)setSheet(!expanded)}
     actionGroups.addEventListener('keydown',e=>{
       if(e.code==='Escape'&&expanded){e.stopPropagation();e.preventDefault();setSheet(false);more.focus({preventScroll:true})}
     })
     primary.append(more);actionGroups.append(secondary)
   }
   panel.append(actionGroups)
 }
 function focusedControl(){
   const active=document.activeElement
   return panel.contains(active)?active.dataset?.control??(active.hasAttribute('data-h08-more')?'more':null):null
 }
 function restoreFocus(){
   if(!pendingFocus||!mode)return
   const active=document.activeElement
   if(active!==document.body&&active!==canvas&&!panel.contains(active)){pendingFocus=null;return}
   const el=pendingFocus==='more'?more:panel.querySelector('[data-control='+pendingFocus+']')
   const target=el&&!el.closest('[hidden]')?el:more??primary?.querySelector('button')
   target?.focus({preventScroll:true});pendingFocus=null
 }
 canvas.addEventListener('pointerdown',e=>{
   if(enabled()&&mode&&mode!=='film'&&e.pointerType==='touch'&&!drag&&stickId!==e.pointerId&&!held.has(e.pointerId)){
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
   if(!available){
     for(const [id,contact] of held)if(contact.code===code)release(id,true)
     if(document.activeElement===button)more?.focus({preventScroll:true})
   }
   button.hidden=!available
 }
 function update(next,escort=false,crew=false,insight=false,hub=false,link=false){
   if(!enabled())next=''
   const newToggle=aimMode()===1
   const changeAim=newToggle!==toggle&&(!held.size&&!drag&&stickId===null&&morePointer===null||!next)
   if(changeAim){setLatch(false);toggle=newToggle}
   if(mode===next&&!changeAim){
     if(mode==='mission'){availableButton('KeyV',escort);availableButton('KeyX',crew);availableButton('KeyT',link)}
     if(mode==='tour'){availableButton('KeyX',crew);availableButton('KeyG',insight);availableButton('KeyB',hub)}
     return
   }
   // Movement and look stay owned while the action row changes in play.
   // Only restore a previously focused HUD control if no actual new menu
   // or modal has claimed focus; secondary sheets always reopen collapsed.
   pendingFocus=focusedControl()??pendingFocus
   const keepMovement=stick&&next&&next!=='film'
   if(keepMovement){
     if(morePointer!==null){const id=morePointer;morePointer=null;releaseCapture(more,id)}
     setSheet(false,false)
     for(const [id,contact] of held)if(actionGroups?.contains(contact.button))release(id,true)
     setLatch(false)
     actionGroups?.remove()
   }else{
     clear();stick=thumb=null;panel.replaceChildren()
   }
   actionGroups=primary=secondary=more=null;expanded=false
   mode=next;panel.dataset.mode=mode;panel.hidden=!mode
   if(!mode)return
   if(mode==='film'){rows([['Skip','Enter'],['Pause','Escape']]);restoreFocus();return}
   if(!keepMovement)joystick()
   const combat=mode==='combat'||mode==='mission-combat'
   const first=combat?[['Aim','aim'],['Pulse','fire'],['Load','KeyR'],['Pause','Escape']]:[['Use','KeyE'],['Duck','KeyC'],['Pause','Escape']]
   const extra=mode==='tutorial'?[]:combat?
     [['1','Digit1'],['2','Digit2'],['3','Digit3'],...(mode==='mission-combat'?[['Focus','KeyF'],['Radio','KeyH']]:[])]:
     mode==='tour'?[['Book','KeyJ'],['Crew','KeyX'],['Role','KeyG'],['Hub','KeyB']]:[['Radio','KeyH'],['Vale','KeyV'],['Crew','KeyX'],['Link','KeyT']]
   rows(first,extra)
   if(mode==='mission'){availableButton('KeyV',escort);availableButton('KeyX',crew);availableButton('KeyT',link)}
   if(mode==='tour'){availableButton('KeyX',crew);availableButton('KeyG',insight);availableButton('KeyB',hub)}
   restoreFocus()
 }
 update.movement=movement
 update.clear=clear
 return update
}
