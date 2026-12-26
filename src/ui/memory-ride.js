import {gameRoot} from '../platform/viewport.js'
// Native keyboard and touch controls remain readable in reduced motion.
export function ridePanel(onFocus,onExit){
 const panel=document.createElement('section');panel.id='memoryRide';panel.hidden=true
 panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Phantom Express memory journey')
 panel.innerHTML='<div class="rideHead"><small>PHANTOM EXPRESS / MEMORY JOURNEY</small><h2></h2><p role="status" aria-live="polite"></p><progress max="100" value="0" aria-label="Memory stabilization"></progress></div><div class="rideWindows"><button type="button" data-side="left">◀ LEFT WINDOW</button><button type="button" data-side="right">RIGHT WINDOW ▶</button></div><button type="button" class="rideExit">Exit ride</button>'
 gameRoot().append(panel)
 const heading=panel.querySelector('h2'),status=panel.querySelector('p'),progress=panel.querySelector('progress'),buttons=[...panel.querySelectorAll('[data-side]')]
 buttons.forEach(b=>b.addEventListener('click',()=>onFocus(b.dataset.side)));panel.querySelector('.rideExit').addEventListener('click',onExit)
 let last=''
 return {show(){panel.hidden=false;last='';buttons[0].focus()},update(s){
   if(s.done)return
   const title='Memory '+(s.index+1)+' / '+s.count+' — '+s.name
   if(heading.textContent!==title)heading.textContent=title
   const label=s.ready?(s.selected&&s.selected!==s.side?'The memory is in the other window. Focus '+s.side+'.':'Focus '+s.side+' on the '+s.shape.toLowerCase()+' until it becomes clear.'):'The carriage is moving toward its next memory.'
   if(label!==last){status.textContent=label;last=label}
   progress.value=Math.round(s.charge*100)
   buttons.forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.side===s.selected));b.classList.toggle('memory-lit',s.ready&&b.dataset.side===s.side)})
 },key(e){
   if(panel.hidden)return false
   if(e.code==='Escape'){e.preventDefault();onExit();return true}
   if(['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(e.code)){e.preventDefault();const side=['ArrowLeft','KeyA'].includes(e.code)?'left':'right';buttons.find(b=>b.dataset.side===side).focus();onFocus(side);return true}
   return true // native Tab/Enter/Space get their default button behavior
 },hide(){panel.hidden=true},dispose(){panel.remove()}}
}
