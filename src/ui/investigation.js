// Accessible keyboard/touch casebook. Only a supported conclusion can
// complete the objective; abandoning the panel never changes game progress.
export function investigationPanel(panel,game,audio,{exit,done}){
 let active=true
 function render(focus){
   if(!active)return
   const s=game.state
   panel.innerHTML='<article class="prism investigation"><small>MERIDIAN / CASEBOOK</small><h2>The missing printer</h2><p>Open the records. Pin two that support one conclusion. Other records may be unrelated.</p><div class="investigationRecords" role="group" aria-label="Evidence records"></div><h3>What happened?</h3><div class="investigationTheories" role="group" aria-label="Possible conclusions"></div><p class="investigationMessage" role="status" aria-live="polite"></p><div class="commands"></div></article>'
   panel.setAttribute('aria-label','Night register investigation')
   const records=panel.querySelector('.investigationRecords'),options=panel.querySelector('.investigationTheories'),commands=panel.querySelector('.commands')
   panel.querySelector('.investigationMessage').textContent=s.message
   function button(container,key,label,action,pressed){
     const b=document.createElement('button');b.type='button';b.dataset.action=key;b.textContent=label
     if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed))
     b.onclick=()=>{if(active){audio.click();action()}};container.append(b);return b
   }
   for(const c of s.cards){
     const entry=document.createElement('section');entry.className='evidenceRecord'
     const heading=document.createElement('h3');heading.textContent=c.title;entry.append(heading)
     const open=s.inspected.includes(c.id)
     if(open){
       const p=document.createElement('p');p.textContent=c.text;entry.append(p)
       const pinned=s.selected.includes(c.id)
       button(entry,'pin-'+c.id,pinned?'Unpin evidence':'Pin evidence',()=>{game.pin(c.id);render('pin-'+c.id)},pinned)
     }else button(entry,'read-'+c.id,'Read record',()=>{game.inspect(c.id);render('pin-'+c.id)})
     records.append(entry)
   }
   for(const o of s.options)button(options,'conclusion-'+o.id,o.text,()=>{game.conclude(o.id);render('conclusion-'+o.id)},s.theory===o.id)
   button(commands,'check','Check conclusion',()=>{if(game.check()){active=false;done()}else render('check')})
   button(commands,'reset','Reset casebook',()=>{game.reset();render()})
   button(commands,'exit','Exit',()=>{active=false;exit()})
   ;(focus&&panel.querySelector('[data-action="'+focus+'"]')||panel.querySelector('button'))?.focus()
 }
 function key(e){
   if(!active)return
   e.preventDefault();if(e.repeat)return
   if(e.code==='Escape'){active=false;exit();return}
   if(e.code==='KeyR'){game.reset();render();return}
   const controls=[...panel.querySelectorAll('button:not(:disabled)')],i=controls.indexOf(document.activeElement)
   if(['Enter','Space','KeyE'].includes(e.code)){controls[Math.max(0,i)]?.click();return}
   if(e.code==='Tab'||e.code.startsWith('Arrow')){
     const delta=['ArrowLeft','ArrowUp'].includes(e.code)||e.code==='Tab'&&e.shiftKey?-1:1
     controls[(i<0?(delta<0?controls.length-1:0):(i+delta+controls.length)%controls.length)]?.focus()
   }
 }
 return {show:()=>render(),key,invalidate(){active=false}}
}
