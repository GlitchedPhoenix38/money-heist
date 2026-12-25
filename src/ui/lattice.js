import {latticeSymbols} from '../interactions/lattice.js'
const glyphs=['☼','◐','✦']
export function latticePanel(panel,game,audio,{exit,done}={}){
 function render(focus){
   const s=game.state
   panel.innerHTML='<article class="fieldBook lattice"><small>MERIDIAN / CONSTELLATION</small><h2>Archive lattice</h2><p>Each row and column must contain Sun, Moon and Star exactly once. Fixed clues cannot be changed.</p><div class="latticeBoard" role="group" aria-label="Three by three constellation puzzle"></div><p class="latticeMessage" role="status" aria-live="polite"></p><div class="answers latticeCommands"></div></article>'
   panel.setAttribute('aria-label','Archive lattice');panel.setAttribute('aria-modal','true')
   const board=panel.querySelector('.latticeBoard'),commands=panel.querySelector('.latticeCommands')
   panel.querySelector('.latticeMessage').textContent=s.message
   for(let i=0;i<9;i++){
     const b=document.createElement('button'),v=s.board[i],fixed=s.fixed[i]>=0
     b.type='button';b.dataset.key=i+1;b.className=fixed?'fixed':'';b.disabled=fixed||s.solved
     b.textContent=v<0?'– Empty':glyphs[v]+' '+latticeSymbols[v]
     b.setAttribute('aria-label',`Row ${Math.floor(i/3)+1}, column ${i%3+1}: ${v<0?'Empty':latticeSymbols[v]}${fixed?', fixed clue':''}`)
     b.onclick=()=>{if(game.cycle(i)){audio.click();render('[data-key="'+(i+1)+'"]')}};board.append(b)
   }
   function command(id,label,action,disabled=false){const b=document.createElement('button');b.type='button';b.dataset.command=id;b.textContent=label;b.disabled=disabled;b.onclick=()=>{audio.click();action()};commands.append(b)}
   command('check','Check mosaic',()=>{if(game.check()&&done){done();return}render('[data-command=check]')},s.solved)
   command('hint','Ask Sable for a hint',()=>{game.hint();render('[data-command=hint]')},s.solved)
   command('reset','R · Reset',()=>{game.reset();render()})
   command('exit','Exit',()=>exit?.())
   const chosen=focus&&panel.querySelector(focus+':not(:disabled)')
   ;(chosen||panel.querySelector('button:not(:disabled)'))?.focus()
 }
 function key(e){
   const k=e.code;e.preventDefault();if(e.repeat)return
   if(k==='Escape'){exit?.();return}
   if(k==='KeyR'){game.reset();audio.click();render();return}
   if(/^Digit[1-9]$/.test(k)){panel.querySelector('[data-key="'+k[5]+'"]:not(:disabled)')?.click();return}
   const controls=[...panel.querySelectorAll('button:not(:disabled)')],i=controls.indexOf(document.activeElement)
   if(['Enter','Space','KeyE'].includes(k)){controls[Math.max(0,i)]?.click();return}
   if(k==='Tab'||k.startsWith('Arrow')){const d=k==='ArrowLeft'||k==='ArrowUp'||k==='Tab'&&e.shiftKey?-1:1;controls[(i<0?(d<0?controls.length-1:0):(i+d+controls.length)%controls.length)]?.focus()}
 }
 return {show:()=>render(),key}
}
