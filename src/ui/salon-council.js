// Original social scene. Dialogue cards and a summary of actual agreements.
export function salonPanel(panel,game,audio,{exit,done}){
 let active=true
 function render(focus){
   if(!active)return
   const s=game.state
   panel.innerHTML='<article class="prism salonCouncil"><small>ROSE SALON / THE ARTISTS’ TABLE</small><h2>Restore the artists’ voices</h2><div class="salonPeople" role="group" aria-label="Contributors"></div><p class="salonVoice" role="status" aria-live="polite"></p><div class="salonAnswers" role="group" aria-label="Conversation responses"></div><div class="commands"></div></article>'
   panel.setAttribute('aria-label','Rose Salon conversation')
   const people=panel.querySelector('.salonPeople'),answers=panel.querySelector('.salonAnswers'),commands=panel.querySelector('.commands')
   panel.querySelector('.salonVoice').textContent=s.message
   function button(parent,id,label,fn,disabled=false){
     const b=document.createElement('button');b.type='button';b.dataset.action=id;b.textContent=label;b.disabled=disabled
     b.onclick=()=>{if(active){audio.click();fn()}};parent.append(b);return b
   }
   for(const p of s.people){
     const card=document.createElement('div');card.className='salonPerson'
     const b=button(card,'talk-'+p.id,p.name,()=>{game.speak(p.id);render(speakerFocus(p.id))})
     b.setAttribute('aria-pressed',String(s.speaker===p.id))
     const note=document.createElement('p');note.textContent=p.agreement?'✓ '+p.agreement:'Not yet agreed';card.append(note);people.append(card)
   }
   function speakerFocus(id){return 'talk-'+id}
   for(const o of s.options)button(answers,'reply-'+o.id,o.text,()=>{game.reply(o.id);render('reply-'+o.id)})
   button(commands,'finish','Confirm agreed restoration',()=>{if(game.finish()){active=false;done()}},!s.ready)
   button(commands,'exit','Leave conversation',()=>{active=false;exit()})
   ;(focus&&panel.querySelector('[data-action="'+focus+'"]:not(:disabled)')||panel.querySelector('button:not(:disabled)'))?.focus()
 }
 function key(e){
   if(!active)return
   e.preventDefault();if(e.repeat)return
   if(e.code==='Escape'){active=false;exit();return}
   const controls=[...panel.querySelectorAll('button:not(:disabled)')],i=controls.indexOf(document.activeElement)
   if(['Enter','Space','KeyE'].includes(e.code)){controls[Math.max(0,i)]?.click();return}
   if(e.code==='Tab'||e.code.startsWith('Arrow')){
     const d=['ArrowLeft','ArrowUp'].includes(e.code)||e.code==='Tab'&&e.shiftKey?-1:1
     controls[(i<0?(d<0?controls.length-1:0):(i+d+controls.length)%controls.length)]?.focus()
   }
 }
 return {show:()=>render(),key,invalidate(){active=false}}
}
