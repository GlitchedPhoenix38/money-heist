import {gameRoot} from '../platform/viewport.js'
import {landscapeQuery} from '../ui/device-profile.js'
import {openingHint} from './onboarding.js'
import {Vector3} from 'three'
import {clock} from '../ui/training.js'
import {rewardFX,effectSettings} from '../rendering/film-effects.js'
const $=q=>document.querySelector(q)
function label(el,value){if(el.textContent!==value)el.textContent=value}
export function missionHUD(cfg,cast,audio,getRun,touchEnabled){
 $('#hud').insertAdjacentHTML('beforeend','<aside id="operation" hidden><div id="bonus"></div><div id="markers"><div></div><div></div></div><div id="notice"></div><div id="reserve"></div></aside>')
 gameRoot().insertAdjacentHTML('beforeend','<div id="radio" hidden><img alt=""><div><small></small><span role="status" aria-live="polite"></span></div></div>')
 $('#objective')?.insertAdjacentHTML('beforeend','<div id="storyHint" hidden role="status" aria-live="polite"></div>')
 const storyHint=$('#storyHint'),coarse=globalThis.window?.matchMedia?.(landscapeQuery)??{matches:false}
 const usingTouch=touchEnabled??(()=>coarse.matches)
 const radio=$('#radio'),notice=$('#notice'),point=new Vector3(),optional=$('#bonus'),markers=$('#markers')
 const title=$('#objective small'),goal=$('#goal'),health=$('#bars meter'),place=$('#place'),reserve=$('#reserve'),prompt=$('#prompt')
 let line=0,toast=0,lastLoot=-1,formatted='',reward=null
 const motion=globalThis.window?.matchMedia?.('(prefers-reduced-motion: reduce)')??{matches:false}
 // Escort permission comes from the operation's explicit escort contract,
 // not its door-unlock objective (Lantern Echo opens doors without an escort).
 function follows(){
   const run=getRun(),{escort,doorAfter}=run.def.runtime
   return !!(escort&&run.data?.done.includes(doorAfter)&&run.current()?.id===escort.objective)
 }
 function say(id,text,duration){
   const member=cast.active.get(id)
   if(!member)return
   const d=member.d
   cast.cue(id,follows())
   audio.line();line=Number.isFinite(duration)?Math.max(2,Math.min(duration,30)):4.7
   radio.hidden=!cfg.subtitles
   radio.firstChild.hidden=false;radio.classList?.remove('remote')
   if(!radio.hidden){
     radio.firstChild.src=cast.photo(d)
     label(radio.querySelector('small'),d.name+'    /    '+d.role)
     label(radio.querySelector('span'),text)
   }
 }
 function sayRemote(report){
   if(!report||line>0||typeof report.text!=='string'||typeof report.name!=='string'||typeof report.role!=='string')return false
   // Explicitly requested written link is not an automatic subtitle; don't
   // play dialog audio or ask the cast/escort to change behavior.
   line=4.7;radio.hidden=false;radio.firstChild.hidden=true;radio.classList?.add('remote')
   label(radio.querySelector('small'),report.name+'    /    '+report.role)
   label(radio.querySelector('span'),report.text)
   return true
 }
 function notify(text,earned=false){
   toast=2.1;label(notice,text);notice.hidden=false
   reward?.clear()
   if(earned&&effectSettings(cfg,motion.matches)){reward??=rewardFX(notice.parentElement);reward?.start()}
 }
 function mark(el,obj,cam,p){
   el.hidden=!obj||!cfg.guides
   if(el.hidden)return
   point.fromArray(obj.at)
   const d=Math.ceil(point.distanceTo(p))
   point.y+=obj.model?1.93:2.1;point.project(cam)
   const behind=point.z>1
   const side=behind?-Math.sign(point.x||1):point.x
   el.style.left=Math.max(6,Math.min(94,50+50*side))+'%'
   el.style.top=Math.max(25,Math.min(70,behind?50:50-50*point.y))+'%'
   const icon=behind||Math.abs(side)>.9?side<0?'◀':'▶':obj.optional?'☆':'◆'
   label(el,icon+'  '+d+' m')
 }
 function update(dt,cam,p,sim,near,linkAvailable=false,objectiveOverride=null){
   const campaign=getRun(),def=campaign.def
   const data=campaign.data,obj=objectiveOverride??campaign.current(),stats=campaign.stats()
   const availableOptional=def.objectives.filter(o=>o.optional&&campaign.available(o))
   const opt=availableOptional.find(o=>o.at)??availableOptional[0],timed=availableOptional.find(o=>o.id===def.runtime.timer?.bonus)
   label(title,'0'+(data.phase+1)+'  /  '+def.phases[data.phase]+'    •    '+stats.count+' / '+stats.required)
   label(goal,obj.text+(sim.active?'   /   '+sim.remaining+' left':''))
   if(storyHint){
     const touch=usingTouch()
     let hint=openingHint(def.id,obj.id,touch,!!cfg.guides)
     if(hint&&touch&&obj.id==='atrium')hint='Follow Vale · More → Vale asks them to wait'
     if(hint&&touch&&obj.id==='echo')hint='Aim, Pulse and Load · More → Focus'
     storyHint.hidden=!hint;label(storyHint,hint)
   }
   if(lastLoot!==stats.loot){lastLoot=stats.loot;formatted=lastLoot.toLocaleString('en-US')}
   label(place,def.tension[data.phase]+'    /    '+formatted+' PTS')
   health.value=sim.active?sim.hp/sim.max:data.hp/def.levels[data.level].tolerance
   reserve.hidden=sim.active
   label(reserve,(objectiveOverride?.crewName??'WREN')+'    /    '+(Object.keys(def.runtime.encounters??{}).length?['Halo','Ripple','Eclipse'][data.slot]+'    '+data.ammo[data.slot]:'No combat')+(cfg.guides?(usingTouch()?'    More → Radio'+(linkAvailable?' · Link':''):'    [H] Crew'+(linkAvailable?'    [T] Link':'')):''))
   optional.hidden=!opt
   if(opt){const lines=[];if(opt!==timed)lines.push('☆  '+opt.text);if(timed)lines.push(data.remaining===0?'Bonus expired   /   No time limit':'☆  '+timed.text+'    '+clock(Math.ceil(data.remaining)));label(optional,lines.join('   ·   '))}
   prompt.hidden=!near
   if(near)label(prompt,(usingTouch()?'[ USE ]    ':'[ E ]    ')+(near.prompt||near.text)+(near.value?'   +'+near.value+' PTS':''))
   if(cfg.guides&&(obj.at||opt?.at))cam.updateMatrixWorld()
   mark(markers.children[0],obj.at?obj:null,cam,p)
   mark(markers.children[1],opt?.at?opt:null,cam,p)
   if((toast-=dt)<=0){notice.hidden=true;reward?.clear()}
 }
 function clearLine(){line=0;radio.hidden=true;cast.cue('',follows())}
 function tick(dt){
   if(!effectSettings(cfg,motion.matches))reward?.clear();else reward?.tick(dt)
   if((line-=dt)<=0)clearLine()
 }
 function toggle(on){
   reward?.clear()
   $('#operation').hidden=!on;radio.hidden=notice.hidden=prompt.hidden=true
   $('#crewHint').hidden=true;if(storyHint)storyHint.hidden=true;line=toast=0;radio.firstChild.hidden=false;radio.classList?.remove('remote')
   cast.cue('',false)
 }
 return {say,sayRemote,clearLine,notify,update,tick,toggle,get speaking(){return line>0}}
}
