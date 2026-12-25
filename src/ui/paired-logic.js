import {pairedSymbols} from '../interactions/paired-logic.js'
const glyphs=['☼','◐','✦']
export function pairedLogicPanel(panel,game,audio,{exit,done}){
 let active=true
 function render(focus){
   if(!active)return
   const s=game.state
   panel.innerHTML='<article class="fieldBook lattice"><small>MERIDIAN / PAIRED PERSPECTIVES</small><h2>Research constellation</h2><p>Ask both crew members, then arrange the three symbols in the correct order.</p><div class="pairClues"></div><div class="latticeBoard" role="group" aria-label="Three constellation positions"></div><p class="latticeMessage" role="status" aria-live="polite"></p><div class="answers latticeCommands"></div></article>'
   panel.setAttribute('aria-label','Research constellation')
   const clues=panel.querySelector('.pairClues'),board=panel.querySelector('.latticeBoard'),commands=panel.querySelector('.latticeCommands')
   panel.querySelector('.latticeMessage').textContent=s.message
   for(const id of ['lumen','sable']){
     const line=document.createElement('p');line.textContent=s.clues[id]??'Ask '+(id==='lumen'?'Lumen':'Sable')+' for their perspective.';clues.append(line)
   }
   for(let i=0;i<3;i++){
     const b=document.createElement('button'),v=s.board[i]
     b.type='button';b.dataset.key=i+1;b.textContent=v<0?'– Empty':glyphs[v]+' '+pairedSymbols[v]
     b.setAttribute('aria-label','Position '+(i+1)+': '+(v<0?'Empty':pairedSymbols[v]))
     b.onclick=()=>{if(active&&game.cycle(i)){audio.click();render('[data-key="'+(i+1)+'"]')}};board.append(b)
   }
   function command(id,label,action){
     const b=document.createElement('button');b.type='button';b.dataset.command=id;b.textContent=label
     b.onclick=()=>{if(active){audio.click();action()}};commands.append(b)
   }
   for(const [id,name] of [['lumen','Lumen'],['sable','Sable']])command(id,'Ask '+name,()=>{game.reveal(id);render('[data-command='+id+']')})
   command('check','Check constellation',()=>{if(game.check()){active=false;done();return}render('[data-command=check]')})
   command('reset','R · Reset',()=>{game.reset();render()})
   command('exit','Exit',()=>{active=false;exit()})
   const chosen=focus&&panel.querySelector(focus+':not(:disabled)')
   ;(chosen||panel.querySelector('button:not(:disabled)'))?.focus()
 }
 function key(e){
   if(!active)return
   const k=e.code;e.preventDefault();if(e.repeat)return
   if(k==='Escape'){active=false;exit();return}
   if(k==='KeyR'){game.reset();audio.click();render();return}
   if(/^Digit[1-3]$/.test(k)){panel.querySelector('[data-key="'+k[5]+'"]:not(:disabled)')?.click();return}
   const controls=[...panel.querySelectorAll('button:not(:disabled)')],i=controls.indexOf(document.activeElement)
   if(['Enter','Space','KeyE'].includes(k)){controls[Math.max(0,i)]?.click();return}
   if(k==='Tab'||k.startsWith('Arrow')){const d=k==='ArrowLeft'||k==='ArrowUp'||k==='Tab'&&e.shiftKey?-1:1;controls[(i<0?(d<0?controls.length-1:0):(i+d+controls.length)%controls.length)]?.focus()}
 }
 return {show:()=>render(),key,invalidate(){active=false}}
}
