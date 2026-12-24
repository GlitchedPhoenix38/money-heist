import {tiles,prismGame} from '../interactions/prism.js'
import {clock} from '../ui/training.js'

export function challenge(audio,done){
 const panel=document.createElement('section')
 panel.id='challenge';panel.hidden=true;document.body.append(panel)
 let rings,game,energy,cursor,timed
 function close(){panel.hidden=true;panel.replaceChildren()}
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
     a.textContent=tiles[v][0];a.style.color=tiles[v][2]
     a.className=i<game.input.length?(game.input[i]===v?'hit':'wrong'):i===game.input.length?'current':''
     get('.sequence').append(a)
   })
   for(let i=0;i<(energy?rings.length:4);i++){
     const a=document.createElement('button')
     a.dataset.key=i+1;a.textContent=energy?'↑→↓←'[rings[i]]:tiles[i][0]
     a.style.color=energy?(rings[i]?'#ffd289':'#80ffcf'):tiles[i][2]
     a.disabled=miss;a.onclick=()=>pick(i)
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
   show(kind,level,ringCount,hasTimer){
     energy=kind==='rings';timed=hasTimer;rings=Array(ringCount).fill(0);game=prismGame(level)
     panel.hidden=false;reset()
   },
   time(n){
     if(energy&&timed)panel.querySelector('strong').textContent=n>0?'BONUS   /   '+clock(Math.ceil(n)):'Bonus expired  •  Continue at your own pace'
   },
   key(e){
     if(e.code==='Tab'||e.code==='Enter'||e.code==='Space')return
     e.preventDefault()
     if(e.code==='Escape'){close();done(false)}
     if(e.code==='KeyR')reset()
     if(/^Digit[1-4]$/.test(e.code))panel.querySelectorAll('.tiles button')[+e.code[5]-1]?.click()
   }}
}
