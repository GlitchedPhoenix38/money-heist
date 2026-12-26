import {gameRoot} from '../platform/viewport.js'
import {tiles,prismGame} from '../interactions/prism.js'
import {clock} from '../ui/training.js'
import {latticeGame} from '../interactions/lattice.js'
import {latticePanel} from '../ui/lattice.js'
import {missionChoicePanel} from '../ui/mission-choice.js'
import {pairedLogicGame} from '../interactions/paired-logic.js'
import {pairedLogicPanel} from '../ui/paired-logic.js'
import {investigationGame} from '../interactions/investigation.js'
import {investigationPanel} from '../ui/investigation.js'
import {salonCouncil} from '../interactions/salon-council.js'
import {salonPanel} from '../ui/salon-council.js'

export function challenge(audio,done){
 const panel=document.createElement('section')
 panel.id='challenge';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');gameRoot().append(panel)
 let rings,game,energy,cursor,timed,latticeUI=null,choiceUI=null,pairUI=null,caseUI=null
 function close(){caseUI?.invalidate();caseUI=null;pairUI?.invalidate();pairUI=null;choiceUI?.invalidate();choiceUI=null;latticeUI=null;panel.hidden=true;panel.replaceChildren()}
 function pick(i){
   if(energy){
     if(i>=rings.length)return
     rings[i]=(rings[i]+1)%4
   }else game.pick(i)
   const solved=energy?rings.every(n=>!n):game.status==='solved'
   audio.chime(i,solved?'solved':energy?'playing':game.status)
   cursor=i
   if(solved){close();done(true)}
   else draw()
 }
 function draw(){
   const miss=!energy&&game.status==='miss'
   panel.innerHTML='<div class="prism"><small>MERIDIAN &nbsp; / &nbsp; RESONANCE</small><h2>'+
     (energy?'LIGHT ENGINE':'PRISM')+'</h2><p>'+
     (energy?'Turn each dial clockwise until all arrows point up.':miss?'Broken chord. Press R for a new pattern.':'Repeat the shapes from left to right.')+
     '</p><div class="sequence"></div><div class="tiles"></div><div class="commands"></div><strong></strong></div>'
   const get=q=>panel.querySelector(q)
   if(!energy)game.target.forEach((v,i)=>{
     const a=document.createElement('span')
     a.textContent=tiles[v][0];a.style.color=tiles[v][2];a.setAttribute('role','img');a.setAttribute('aria-label',tiles[v][1])
     a.className=i<game.input.length?(game.input[i]===v?'hit':'wrong'):i===game.input.length?'current':''
     get('.sequence').append(a)
   })
   for(let i=0;i<(energy?rings.length:4);i++){
     const a=document.createElement('button')
     a.dataset.key=i+1;a.textContent=energy?'↑→↓←'[rings[i]]:tiles[i][0]
     a.style.color=energy?(rings[i]?'#ffd289':'#80ffcf'):tiles[i][2]
     a.disabled=miss;a.onclick=()=>pick(i)
     a.setAttribute('aria-label',energy?'Dial '+(i+1)+': '+['up','right','down','left'][rings[i]]:tiles[i][1])
     if(energy)a.className='dial'
     get('.tiles').append(a)
   }
   for(const [text,fn] of [['R   Reset',reset],['Exit',()=>{close();done(false)}]]){
     const a=document.createElement('button')
     a.textContent=text;a.onclick=fn;get('.commands').append(a)
   }
   ;(miss?get('.commands').firstChild:get('.tiles').children[cursor]).focus()
 }
 function reset(){
   cursor=0
   if(energy)rings=rings.map(()=>1+Math.floor(Math.random()*3))
   else game.reset()
   draw()
 }
 return {close,get open(){return !panel.hidden},
   show(kind,level,ringCount,hasTimer,context={}){
     caseUI?.invalidate();caseUI=null;pairUI?.invalidate();pairUI=null;choiceUI?.invalidate();choiceUI=null;latticeUI=null
     if(kind==='salon-council'){
       panel.hidden=false;caseUI=salonPanel(panel,salonCouncil(context.record,context.approach,!!context.hasRecordClue),audio,{exit:()=>{close();done(false)},done:()=>{close();done(true)}});caseUI.show();return
     }
     if(kind==='investigation'){
       panel.hidden=false;caseUI=investigationPanel(panel,investigationGame(level,!!context.hasTicket),audio,{exit:()=>{close();done(false)},done:()=>{close();done(true)}});caseUI.show();return
     }
     if(kind==='paired'){
       panel.hidden=false;pairUI=pairedLogicPanel(panel,pairedLogicGame(level),audio,{exit:()=>{close();done(false)},done:()=>{close();done(true)}});pairUI.show();return
     }
     if(kind==='lattice'){
       panel.hidden=false;latticeUI=latticePanel(panel,latticeGame(level),audio,{exit:()=>{close();done(false)},done:()=>{close();done(true)}});latticeUI.show();return
     }
     energy=kind==='rings';timed=hasTimer;rings=Array(ringCount).fill(0);game=prismGame(level)
     panel.setAttribute('aria-label',energy?'Light engine':'Prism');panel.hidden=false;reset()
   },
   showChoice(objective,finish){
     close();panel.hidden=false;choiceUI=missionChoicePanel(panel,objective,audio,value=>{close();finish(value)});choiceUI.show()
   },
   time(n){
     if(!choiceUI&&!latticeUI&&!pairUI&&!caseUI&&energy&&timed)panel.querySelector('strong').textContent=n>0?'BONUS   /   '+clock(Math.ceil(n)):'Bonus expired  •  Continue at your own pace'
   },
   key(e){
     if(choiceUI){choiceUI.key(e);return}
     if(latticeUI){latticeUI.key(e);return}
     if(pairUI){pairUI.key(e);return}
     if(caseUI){caseUI.key(e);return}
     const k=e.code
     e.preventDefault()
     if(k==='Escape'){close();done(false);return}
     if(k==='KeyR'){reset();return}
     if(/^Digit[1-4]$/.test(k)){panel.querySelectorAll('.tiles button')[+k[5]-1]?.click();return}
     const buttons=[...panel.querySelectorAll('button:not(:disabled)')]
     const i=buttons.indexOf(document.activeElement)
     if(['Enter','Space','KeyE'].includes(k)){buttons[Math.max(0,i)]?.click();return}
     if(k==='Tab'||k.startsWith('Arrow')){
       const backwards=k==='ArrowLeft'||k==='ArrowUp'||k==='Tab'&&e.shiftKey
       const next=i<0?(backwards?buttons.length-1:0):(i+(backwards?-1:1)+buttons.length)%buttons.length
       buttons[next]?.focus()
     }
   }}
}
