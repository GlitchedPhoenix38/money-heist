// Explicitly authored in-world story decision. The panel returns only an
// allowed choice ID and never writes progression or storage itself.
export function missionChoicePanel(panel,objective,audio,finish){
 let active=true,buttons=[]
 function focus(button){button?.focus({preventScroll:true});button?.scrollIntoView?.({block:'nearest',inline:'nearest'})}
 function resolve(value){if(!active)return false;active=false;finish(value);return true}
 function show(){
   panel.innerHTML='<article class="prism missionChoice"><small>MERIDIAN / STORY DECISION</small><h2>Choose your next step</h2><p id="missionChoicePrompt"></p><div class="answers" role="group" aria-label="Available decisions"></div></article>'
   panel.setAttribute('aria-label','Story decision');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-describedby','missionChoicePrompt')
   panel.querySelector('p').textContent=objective.choicePrompt||objective.text
   const list=panel.querySelector('.answers');buttons=[]
   for(const id of objective.options){const b=document.createElement('button');b.type='button';b.textContent=objective.choiceLabels?.[id]||id.replaceAll('-',' ');b.onclick=()=>{if(active){audio.click();resolve(id)}};list.append(b);buttons.push(b)}
   const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Decide later';cancel.className='missionChoiceExit';cancel.onclick=()=>{if(active){audio.click();resolve(null)}};list.append(cancel);buttons.push(cancel);focus(buttons[0])
 }
 function key(e){
   if(!active||e.ctrlKey||e.metaKey||e.altKey)return
   const k=e.code,i=buttons.indexOf(document.activeElement)
   if(!['Escape','Enter','Space','KeyE','Tab','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k)&&!/^Digit[1-8]$/.test(k))return
   e.preventDefault();if(e.repeat)return
   if(k==='Escape'){resolve(null);return}
   if(/^Digit[1-8]$/.test(k)){const n=+k[5]-1;if(n<objective.options.length)buttons[n]?.click();return}
   if(['Enter','Space','KeyE'].includes(k)){buttons[Math.max(i,0)]?.click();return}
   if(k==='Tab'||k.startsWith('Arrow')){const d=k==='ArrowLeft'||k==='ArrowUp'||k==='Tab'&&e.shiftKey?-1:1;focus(buttons[(i<0?(d<0?buttons.length-1:0):(i+d+buttons.length)%buttons.length)])}
 }
 return {show,key,invalidate(){active=false;panel.removeAttribute?.('aria-describedby')}}
}
