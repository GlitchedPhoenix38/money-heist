import {gameRoot} from '../platform/viewport.js'
import {tiles,prismGame} from './prism.js'
import {prism} from '../cast/roster.js'
import {preparations} from './safehouse.js'
import {civilianEncounters,hasCivilianScene} from './civilian.js'
import {latticePanel} from '../ui/lattice.js'
import {studyPanel} from '../ui/study.js'

export function social(crowd,audio,onMode,study,canCivilian=()=>true){
 const panel=document.createElement('section')
 panel.id='social';panel.hidden=true;panel.setAttribute('role','dialog');gameRoot().append(panel)
 const puzzle=prismGame(),civilian=civilianEncounters()
 let target=null,opened=false,latticeUI=null
 const studyUI=study?studyPanel(panel,study,audio,close):null
 function scan(p,hud,yaw){
  const person=crowd.nearest(p,yaw)
  const r=Math.hypot(p.x-prism.x,p.z-prism.z,p.y)
  target=r<1.85&&(!person||person.p.distanceTo(p)>r)?'prism':person
  if(!target)return
  const mood={curious:'Curious',alert:'Startled',returning:'Settling down'}
  hud.prompt.hidden=false
  hud.prompt.textContent='[ E ]    '+(target==='prism'?'Play Prism':target.d.name+'    /    '+(mood[target.state]||target.d.role))
 }
 function close(paused=false){
   civilian.cancel();latticeUI=null;opened=false;panel.hidden=true;panel.replaceChildren();panel.removeAttribute('aria-label');panel.removeAttribute('aria-modal')
   document.body.classList.remove('conversation');target=null;onMode(false,paused)
 }
 function control(parent,text,action,cls=''){
   const b=document.createElement('button');b.textContent=text;b.className=cls
   b.onclick=()=>{audio.click();action()}
   parent.append(b);return b
 }
 function talk(d,response){
   audio.line();crowd.speak(d.id,response||d.line)
   panel.innerHTML='<div class="speech"><img alt=""><article><small></small><h2></h2><p></p><div class="answers"></div></article></div>'
   panel.querySelector('img').src=crowd.photo(d)
   panel.querySelector('small').textContent=(d.crew?'CREW     /     ':'MERIDIAN     /     ')+d.role
   panel.querySelector('h2').textContent=d.name
   panel.querySelector('p').textContent=response||d.line
   const list=panel.querySelector('.answers')
   const choices=d.choices||[['What’s nearby?',d.y<0?'The big medallion at the end of the gallery is worth a closer look.':'Look for the Lantern on the east side of the square. They’ve got a new tile game.']]
   if(response)control(list,'Continue',()=>talk(d))
   else{
     choices.forEach(([q,a],i)=>control(list,(i+1)+'   '+q,()=>talk(d,a)))
     if(hasCivilianScene(d.id)&&canCivilian())control(list,'Ask how they are doing',()=>{civilian.begin(d.id);showCivilian(d)})
   }
   control(list,'Leave',()=>close(),'leave')
   list.querySelector('button:not(:disabled)').focus()
 }
 function showCivilian(d){
   const scene=civilian.current();if(!scene){talk(d);return}
   crowd.speak(d.id,scene.line)
   panel.innerHTML='<article class="fieldBook"><small>MERIDIAN / CIVILIAN STORY</small><h2></h2><p role="status" aria-live="polite"></p><p class="civilianLine"></p><div class="answers"></div></article>'
   panel.querySelector('h2').textContent=d.name
   panel.querySelector('[role=status]').textContent=scene.state+(scene.outcome?' · '+scene.outcome:'')
   panel.querySelector('.civilianLine').textContent=scene.line
   const list=panel.querySelector('.answers')
   for(const choice of scene.choices)control(list,choice.text,()=>{if(civilian.choose(scene.node,choice.id))showCivilian(d)})
   control(list,scene.outcome?'Return to conversation':'Leave conversation',()=>{civilian.cancel();talk(d)},'leave')
   control(list,'Close',()=>close(),'leave');list.querySelector('button').focus()
 }
 function draw(focus=0){
   panel.innerHTML='<div class="prism"><small>THE LANTERN   /   TABLE GAME</small><h2>PRISM</h2><div class="levels"></div><p aria-live="polite"></p><div class="sequence"></div><div class="tiles"></div><div class="commands"></div></div>'
   const get=s=>panel.querySelector('.'+s)
   for(const [i,name] of ['Trio','Quintet','Octave'].entries()){
     control(get('levels'),name,()=>{puzzle.reset(i);draw()},i===puzzle.level?'selected':'')
   }
   const label=panel.querySelector('p')
   label.textContent={playing:'Repeat the pattern from left to right.',miss:'That tile broke the pattern. Reset to try another.',solved:'Perfect match. The pattern is complete.'}[puzzle.status]
   label.className=puzzle.status
   puzzle.target.forEach((v,i)=>{
     const el=document.createElement('span');el.textContent=tiles[v][0]
     el.style.color=tiles[v][2];el.title=tiles[v][1]
     el.className=i<puzzle.input.length?(puzzle.input[i]===v?'hit':'wrong'):i===puzzle.input.length?'current':''
     get('sequence').append(el)
   })
   tiles.forEach(([symbol,name,color],i)=>{
     const key=control(get('tiles'),symbol,()=>{
       puzzle.pick(i);audio.chime(i,puzzle.status);draw(i)
     })
     key.style.color=color;key.setAttribute('aria-label',name);key.disabled=puzzle.status!=='playing'
     key.dataset.key=i+1
   })
   const reset=control(get('commands'),'R   Reset',()=>{puzzle.reset();draw()})
   control(get('commands'),'Exit',()=>close(),'leave')
   ;(puzzle.status==='playing'?get('tiles').children[focus]:reset).focus()
 }
 function open(){
  if(!target)return false
  opened=true;onMode(true);audio.chime(1,'talk')
  document.body.classList.add('conversation');panel.hidden=false
  if(target==='prism')draw();else talk(target.d)
  return true
 }
 function journal(book){
   if(opened)return
   target='journal';opened=true;onMode(true)
   document.body.classList.add('conversation');panel.hidden=false
   panel.setAttribute('aria-label','Field assignments')
   panel.innerHTML='<article class="fieldBook"><small>MERIDIAN ARCHIVE</small><h2>Field assignments</h2><div class="answers"></div></article>'
   const list=panel.querySelector('.answers')
   for(const r of book.routes){
     if(!book.unlocked(r)){
       control(list,r.title+' · Locked',()=>{}).disabled=true
       continue
     }
     const n=book.count(r)
     control(list,r.title+' · '+(n===r.steps.length?'Replay':n+'/'+r.steps.length),()=>{book.choose(r);close()})
   }
   control(list,(book.racing?'Restart relay':'Meridian relay')+book.record(),()=>{book.trial();close()})
   const earned=book.rewards()
   if(earned.length){
     const toolLabel=()=>'Crew tools · '+(book.tools?'On':'Off')
     const toggle=control(list,toolLabel(),()=>{
       book.toggleTools()
       toggle.textContent=toolLabel()
       toggle.setAttribute('aria-pressed',String(book.tools))
     })
     toggle.setAttribute('aria-pressed',String(book.tools))
     control(list,'Archive stamps · '+earned.length+'/'+book.routes.length,()=>{
       const page=panel.querySelector('article')
       page.querySelector('h2').textContent='Archive stamps'
       list.replaceChildren()
       for(const [title,detail] of earned){
         const paragraph=document.createElement('p')
         paragraph.textContent=title+' · '+detail
         list.append(paragraph)
       }
       if(earned.length===book.routes.length){
         const end=document.createElement('p')
         end.textContent=book.routes.at(-1).ending
         list.append(end)
       }
       control(list,'Close',()=>close()).focus()
     })
   }
   control(list,'Return to free tour',()=>{book.choose(null);close()})
   control(list,'Close',()=>close())
   list.firstChild.focus()
 }
 function openSafehouse(model,launch){
   if(opened)return false
   target='safehouse';opened=true;onMode(true);audio.click()
   document.body.classList.add('conversation');panel.hidden=false
   panel.setAttribute('aria-label','Lantern safehouse');panel.setAttribute('aria-modal','true')
   function render(){
     panel.setAttribute('aria-label','Lantern safehouse')
     panel.innerHTML='<article class="fieldBook"><small>MERIDIAN CITY / THE LANTERN</small><h2>Safehouse</h2><p role="status" aria-live="polite"></p><div class="answers"></div></article>'
     const message=panel.querySelector('p'),list=panel.querySelector('.answers')
     message.textContent=model.choice?.text||'Choose a briefing focus, talk to the crew, or review an available operation.'
     if(model.story?.ending){const note=document.createElement('p');note.textContent=model.story.ending;message.after(note)}
     const outcomes=civilian.outcomes();if(outcomes.length){const note=document.createElement('p');note.textContent='Square check-ins · '+outcomes.map(o=>o.outcome).join(' / ');message.after(note)}
     for(const item of preparations){
       const b=control(list,item.title,()=>{model.choose(item.id);render();panel.querySelector('[data-prep="'+item.id+'"]').focus()})
       b.dataset.prep=item.id;b.setAttribute('aria-pressed',String(model.choice?.id===item.id))
     }
     if(model.story)control(list,'Crew conversation',()=>showStory(false))
     if(model.trail)control(list,'Echo trails',showTrails)
     if(model.rewards)control(list,'Archive rewards',()=>showRewards())
     if(model.lattice)control(list,'Archive lattice'+(model.lattice.state.solved?' · Restored':''),showLattice)
     control(list,'Review operations',()=>{close();launch()},'selected')
     control(list,'Return to Lantern',()=>close(),'leave')
   }
   function showLattice(){
     target='lattice';latticeUI=latticePanel(panel,model.lattice,audio,{exit:()=>{target='safehouse';latticeUI=null;render();panel.querySelector('button').focus()}})
     latticeUI.show()
   }
   function showRewards(focus=null){
     const rewards=model.rewards
     panel.innerHTML='<article class="fieldBook"><small>THE LANTERN / ARCHIVE REWARDS</small><h2>Archive seals</h2><p role="status" aria-live="polite"></p><div class="answers"></div></article>'
     panel.querySelector('p').textContent=rewards.tokens+' seals · Fresh mission: '+rewards.selected.name+'. First completion of each operation earns 3; replays do not earn more. Existing equipment remains usable.'+(rewards.mode!=='persistent'?' Rewards are session-only; existing saved data is protected.':'')
     const list=panel.querySelector('.answers')
     for(const item of rewards.loadouts){
       const owned=rewards.owned(item.id),selected=rewards.selected.id===item.id
       const b=control(list,owned?(selected?'Selected · ':'Select · ')+item.name:'Unlock '+item.name+' loadout · '+item.cost+' seals',()=>{
         if(owned)rewards.select(item.id);else rewards.buy(item.id)
         showRewards(item.id)
       })
       b.dataset.loadout=item.id;b.disabled=!owned&&rewards.tokens<item.cost
       if(owned)b.setAttribute('aria-pressed',String(selected))
     }
     control(list,'Return to safehouse',()=>{render();panel.querySelector('button').focus()},'leave')
     const target=focus&&list.querySelector('[data-loadout="'+focus+'"]:not(:disabled)')
     ;(target||list.querySelector('button:not(:disabled)'))?.focus()
   }
   function showTrails(){
     const trail=model.trail
     panel.innerHTML='<article class="fieldBook"><small>MERIDIAN / ARCHIVE LIGHT</small><h2>Echo trails</h2><p></p><div class="answers"></div></article>'
     panel.querySelector('p').textContent=trail.goal()||'Choose one optional public-art route. An unsettled echo fades on its own; no score or story progress is at risk.'
     const list=panel.querySelector('.answers')
     for(const route of trail.routes)control(list,route.title,()=>{if(trail.start(route.id))close()})
     if(trail.goal())control(list,'Leave current trail',()=>{trail.cancel();showTrails()})
     control(list,'Return to safehouse',()=>{render();panel.querySelector('button').focus()},'leave')
     list.querySelector('button')?.focus()
   }
   function showStory(historyOnly){
     const story=model.story,current=story.current(),history=story.history()
     panel.innerHTML='<article class="fieldBook"><small>THE LANTERN / CREW STORIES</small><h2></h2><div class="storyLines" aria-live="polite"></div><div class="answers"></div></article>'
     panel.querySelector('h2').textContent=historyOnly?'Conversation history':current?.speaker||'Crew promise recorded'
     const lines=panel.querySelector('.storyLines'),list=panel.querySelector('.answers')
     const line=text=>{const p=document.createElement('p');p.textContent=text;lines.append(p)}
     if(historyOnly){
       if(!history.length)line('No decisions recorded yet.')
       for(const row of history){line(row.speaker+' · '+row.line);line('You · '+row.text);line(row.speaker+' · '+row.reply)}
       control(list,'Back to conversation',()=>showStory(false))
     }else{
       if(history.length)line(history.at(-1).speaker+' · '+history.at(-1).reply)
       if(current){line(current.speaker+' · '+current.line);for(const choice of current.choices)control(list,choice.text,()=>{story.choose(current.id,choice.id);showStory(false)})}
       else if(story.ending)line(story.ending)
       if(story.mode!=='persistent')line('Story storage is unavailable or protected. Decisions are session-only; existing saved data is untouched.')
       control(list,'Conversation history',()=>showStory(true))
     }
     control(list,'Return to safehouse',()=>{render();panel.querySelector('button').focus()},'leave')
     list.querySelector('button')?.focus()
   }
   render();panel.querySelector('button').focus();return true
 }
 function openStudy(){
   if(!studyUI||!study.available||opened)return false
   target='study';opened=true;onMode(true);audio.click()
   document.body.classList.add('conversation');panel.hidden=false;studyUI.show()
   return true
 }
 function key(e){
   if(target==='study'){studyUI.key(e);return}
   if(target==='lattice'&&latticeUI){latticeUI.key(e);return}
   e.preventDefault()
   if(e.repeat)return
   const buttons=[...panel.querySelectorAll('button:not(:disabled)')]
   const i=buttons.indexOf(document.activeElement),k=e.code
   if(k==='Escape'){close();return}
   if(['KeyE','Enter','Space'].includes(k)){buttons[Math.max(i,0)]?.click();return}
   if(k==='KeyR'&&target==='prism'){puzzle.reset();draw();return}
   if(target==='journal'&&/^Digit[1-9]$/.test(k)){panel.querySelectorAll('button')[Number(k.at(-1))-1]?.click();return}
   if(k.startsWith('Digit')){panel.querySelectorAll(target==='prism'?'.tiles button':'.answers button')[Number(k.slice(-1))-1]?.click();return}
   const dir=['ArrowUp','ArrowLeft','KeyW','KeyA'].includes(k)||k==='Tab'&&e.shiftKey?-1:1
   if(k.startsWith('Arrow')||['Tab','KeyW','KeyS','KeyA','KeyD'].includes(k))buttons[(i+dir+buttons.length)%buttons.length].focus()
 }
 return {journal,scan,open,openStudy,openSafehouse,key,puzzle,get opened(){return opened},get speaker(){return opened&&target&&typeof target!=='string'?target:null},invalidate(){if(!opened)target=null},reset(){target=null;civilian.reset();puzzle.reset(0)},blur(){if(opened)close(true)}}
}
