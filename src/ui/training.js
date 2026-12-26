import {Vector3} from 'three'
import {levels,kits} from '../training/config.js'
import {recordTime} from '../training/records.js'
const $=q=>document.querySelector(q)
function label(node,value){if(node.textContent!==value)node.textContent=value}
export function clock(time){
 return Math.floor(time/60).toString().padStart(2,'0')+':'+Math.floor(time%60).toString().padStart(2,'0')
}
export function dashboard(s,physics,touchEnabled=()=>false){
 const overlay=document.createElement('div')
 overlay.id='combat'
 overlay.innerHTML=`<div id="vignette"></div>
   <div id="sight"><span></span><b></b></div>
   <div id="readout"><small></small><strong></strong><span></span><div></div></div>
   <div id="hint"></div>`
 $('#hud').append(overlay)
 const plates=s.bots.pool.map(a=>{
   const node=document.createElement('div');node.className='tag'
   node.innerHTML=a.spec.name+'<div></div>'
   node.style.setProperty('--tone','#'+a.spec.color.toString(16).padStart(6,'0'))
   overlay.append(node);return node
 })
 const health=$('#bars meter'),mode=$('#objective small'),sight=$('#sight'),hint=$('#hint')
 const panel=$('#readout'),name=panel.children[0],energy=panel.children[1],cap=panel.children[2],bar=panel.children[3]
 const hurt=$('#vignette'),point=new Vector3(),dir=new Vector3(),place=$('#place'),goal=$('#goal')
 function toggle(on){
   overlay.hidden=!on;health.value=1
   mode.textContent=on?'FOUNDRY   /   '+(s.remix?'REMIX · ':'')+s.level.name:'EXPLORATION'
   $('#prompt').hidden=$('#crewHint').hidden=true
 }
 const xs=new Float32Array(8),ys=new Float32Array(8)
 function update(camera){
   let used=0
   health.value=s.hp/s.max
   const remix=s.remix?.view()
   label(goal,(s.survivalWave?'Wave '+s.survivalWave+'/3   /   ':'Clear the drones   /   ')+s.remaining+' left'+(remix?' · '+remix.label+(remix.goal?' ✓':' (optional)'):''))
   label(place,clock(s.time)+'    •    '+String(s.score).padStart(5,'0')+' PTS')
   const k=s.kit,n=s.ammo[s.slot]
   panel.style.setProperty('--tone','#'+k.color.toString(16).padStart(6,'0'))
   label(name,'0'+(s.slot+1)+'    /    '+k.name)
   label(energy,n.toString().padStart(2,'0'))
   label(cap,' / '+k.capacity)
   bar.style.transform='scaleX('+(s.charge?1-s.charge/k.charge:n/k.capacity)+')'
   label(hint,s.charge?'RECHARGING':s.swap?'SYNCING':!n?(touchEnabled()?'EMPTY · LOAD':'EMPTY    /    R   RECHARGE'):s.time<5?(touchEnabled()?'AIM · PULSE · MORE → 1–3':'RMB   AIM       LMB   ATTACK       1–3   SWITCH'):'')
   hint.classList.toggle('alert',s.empty>0)
   hurt.style.opacity=Math.min(1,s.hurt*2.5+(s.hp<s.max*.25?.23:0))
   sight.style.setProperty('--gap',((s.aim?5:10)+s.kick*12)+'px')
   sight.classList.toggle('hit',s.hit>0)
   camera.updateMatrixWorld()
   for(const a of s.bots.pool){
     const el=plates[a.i]
     el.hidden=true
     if(!a.active||!a.hp)continue
     point.copy(a.p);point.y+=a.spec.size+.26
     point.project(camera)
     if(point.z>1||point.z<0||Math.abs(point.x)>1||Math.abs(point.y)>1)continue
     if(s.aim&&point.x*s.sideSign<-.26&&point.x*s.sideSign>-.77&&point.y<.59)continue
     const d=dir.subVectors(a.p,camera.position).length()
     if(physics.range(camera.position,dir.normalize(),d)<d-.1)continue
     // Leave breathing room between nearby nameplates.
     for(let j=0;j<used;j++){
       if(Math.abs(xs[j]-point.x)<.21/camera.aspect&&Math.abs(ys[j]-point.y)<.084){
         point.y=ys[j]+.086;j=-1
       }
     }
     xs[used]=point.x;ys[used++]=point.y
     el.hidden=false
     el.style.left=(50+point.x*50)+'%';el.style.top=(50-point.y*50)+'%'
     el.firstElementChild.style.transform='scaleX('+a.hp/a.max+')'
     el.classList.toggle('alert',a.state==='Engaging')
   }
 }
 toggle(false)
 return {toggle,update}
}
export function briefing(nav,cfg,apply,records){
 nav.innerHTML='<small>FOUNDRY &nbsp; / &nbsp; 03</small><p>Clear the training drones. Move to dodge red orbs. Switch devices at any time, or press R to recharge.</p>'
 const line=document.createElement('div');line.className='loadout'
 for(const [i,k] of kits.entries())line.innerHTML+='<div><small style="color:#'+k.color.toString(16).padStart(6,'0')+'">0'+(i+1)+' / '+k.name+'</small>'+k.type+'</div>'
 nav.append(line)
 for(const [key,text,items] of [['difficulty','Difficulty',levels.map(l=>l.name)],['count','Drones',['Preset',1,2,3,4,5,6,7,8]]]){
   const label=document.createElement('label'),el=document.createElement('select')
   label.textContent=text
   items.forEach((v,i)=>el.add(new Option(v,i)))
   el.value=cfg[key]
   el.onchange=()=>{cfg[key]=+el.value;apply();refresh()}
   label.append(el);nav.append(label)
 }
 const personal=document.createElement('section');personal.className='foundryRecords';personal.setAttribute('aria-label','Personal records');personal.setAttribute('aria-live','polite');nav.append(personal)
 function refresh(){
   const l=levels[cfg.difficulty]
   nav.querySelectorAll('select')[1].options[0].text='Preset · '+l.count
   personal.replaceChildren()
   for(const [mode,title] of [['training','Training best'],['survival','Survival best']]){
     const row=document.createElement('p'),entry=records.get(mode,cfg.difficulty,cfg.count)
     const caption=document.createElement('span'),value=document.createElement('b')
     caption.textContent=title
     value.textContent=entry?entry.bestScore.toLocaleString('en-US')+' pts · fastest '+recordTime(entry.fastest):'No completed run'
     row.append(caption,value);personal.append(row)
   }
 }
 refresh()
}
