import * as T from 'three'
import {view} from '../rendering/view.js'
import {crew} from '../player/crew.js'
import {wardrobe} from '../cast/wardrobe.js'
import {player} from '../player/controller.js'
import {follow} from '../camera/follow.js'
import {sound} from '../audio/sound.js'
import {loadSettings,applyUISettings} from '../settings.js'
import {gameRoot} from '../platform/viewport.js'
import {platform} from '../platform/index.js'
import {openStorySaves} from './saves.js'
import {createStorySession,completionEvent,completeStoryBeat,consumeStoryResult} from './session.js'
import {floodGraph,beatPresentation,storyTarget,hasEffect,endingForPledge,floodSpawn} from './flood-dividend.js'
import {floodVenue} from './flood-venue.js'
import './flood-preview.css'

import {leaveFloodPreview as leave} from './flood-route.js'

const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n}
const button=(title,fn)=>{const b=el('button','',title);b.type='button';b.addEventListener('click',fn);return b}
const profile=(style,kind='public')=>({style,kind,seed:style+2,height:1,width:1,crew:false})
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function id(){return 'run-'+globalThis.crypto.randomUUID().replaceAll('-','').slice(0,24)}
export async function bootFlood({own,signal,viewport,progress}){
 await progress(12,'Preparing Orra • The Flood Dividend')
 const v=own(view(viewport)),cfg=loadSettings(v.quality)
 cfg.music=0;v.configure(cfg);applyUISettings(cfg)
 const {physics}=await import('../physics/world.js')
 const phys=own(await physics())
 const venue=own(floodVenue(v.district,phys));v.setGroups(venue.groups)
 await progress(45,'Opening the printworkers’ club')
 const template=await crew(),factory=own(await wardrobe(template.root))
 const actor=factory.make(profile(6));const hero=player(v.scene,actor,phys,{blob:new T.MeshBasicMaterial({color:0x151a1f,transparent:true,opacity:.22,depthWrite:false})})
 const camera=follow(v.camera,phys),audio=own(sound(cfg))
 const cast=[]
 function npc(name,pos,style,kind='public',seated=false){
  const a=factory.make(profile(style,kind)),g=new T.Group()
  g.add(a.root);g.position.fromArray(pos);g.rotation.y=Math.PI*.12;v.scene.add(g)
  const collider=phys.addNPC(g.position,seated)
  cast.push({name,a,g,collider,seated})
 }
 npc('Ivo Pell',[5.5,.03,-5.0],1,'maintenance')
 npc('Tamsin Breck',[-4.0,.03,-11.5],2)
 npc('Injured volunteer',[-6.5,.75,-11.24],5,'public',true)
 npc('Union delegate',[5.2,.03,-11.0],8,'desk')
 own({dispose(){
  for(const {a,g,collider} of cast){phys.removeNPC(collider);g.removeFromParent();a.root.traverse(o=>o.skeleton?.dispose())}
  actor.root.traverse(o=>o.skeleton?.dispose());template.root.traverse(o=>o.skeleton?.dispose())
  v.renderer.domElement.remove()
 }})
 const store=await openStorySaves(floodGraph);own({dispose:()=>store.close()})
 const loaded=store.available?await store.load('story'):null
 let revision=loaded?.ok?loaded.revision:null
 let state=loaded?.ok&&loaded.state?loaded.state:createStorySession(floodGraph,{runId:id()})
 let persist=store.available&&loaded?.ok&&loaded.kind!=='previous'
 let saveNotice=persist?'':'Save unavailable or protected • session only'
 let busy=false,modal=false,paused=false,started=false,t=0,last=performance.now(),drillTime=0,dialogKind='',dialogSpeaker='',wasLocked=false,graphicsLost=false
 // Explicit recovery does not overwrite unknown generations. A fresh preview never mutates legacy saves.
 async function save(){
  if(!persist)return
  saveNotice='Saving checkpoint...'
  const r=await store.save('story',state,revision)
  if(r.ok){revision=r.revision;saveNotice='Checkpoint saved'}
  else{persist=false;saveNotice='Checkpoint could not be saved • session only'}
 }
 if(!loaded?.state&&persist)await save()
 if(state.status==='result'){
  const r=consumeStoryResult(floodGraph,state,state.pending.key)
  if(r.applied){state=r.state;await save()}
 }
 hero.place(floodSpawn(state));camera.reset()
 venue.restoreSupply(hasEffect(state,'helped-volunteer'))
 const root=gameRoot(),ui=el('div','flood-ui'),head=el('header','flood-head'),kicker=el('span','flood-kicker'),heading=el('h2','', 'THE FLOOD DIVIDEND'),goal=el('p','flood-goal'),status=el('small','flood-save')
 goal.setAttribute('aria-live','polite');status.setAttribute('role','status');head.append(kicker,heading,goal,status)
 const footer=el('div','flood-interact'),prompt=el('p','', ''),use=button('E  Interact',()=>interact());footer.append(prompt,use)
 const control=el('div','flood-controls','WASD Move  ·  Click world to look  ·  Shift Run  ·  C Crouch  ·  E Interact  ·  Esc Pause')
 const dialog=el('section','flood-dialog');dialog.hidden=true;dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true')
 const bar=el('div','flood-stamina'),fill=el('div','');bar.append(fill)
 ui.append(head,footer,control,bar,dialog);root.append(ui);own({dispose:()=>ui.remove()})
 const gameMain=document.querySelector('main'),oldHud=document.querySelector('#hud')
 gameMain.hidden=true;oldHud.hidden=true;document.body.className='play flood'
 const screen=document.querySelector('#screenActions');screen.dataset.visible='false'
 v.renderer.domElement.tabIndex=0;v.renderer.domElement.setAttribute('aria-label','The Flood Dividend game world')
 const keys=new Set()
 function unlock(){if(document.pointerLockElement===v.renderer.domElement)document.exitPointerLock?.()}
 function lock(){if(!started||modal||paused)return;try{v.renderer.domElement.requestPointerLock()?.catch(()=>{})}catch{}}
 function halt(){keys.clear();hero.interrupt()}
 function closeDialog(){dialog.hidden=true;modal=false;dialogKind='';dialogSpeaker='';halt();v.renderer.domElement.focus({preventScroll:true})}
 function showDialog(speaker,line,options,kind='system'){
  modal=true;dialogKind=kind;dialogSpeaker=speaker;halt();unlock();dialog.hidden=false;dialog.setAttribute('aria-label',speaker);dialog.replaceChildren(el('small','flood-kicker',speaker),el('h3','',line))
  const actions=el('div','flood-choices')
  for(const [label,fn] of options)actions.append(button(label,fn))
  dialog.append(actions);actions.firstElementChild?.focus()
 }
 function setText(node,value){if(node.textContent!==value)node.textContent=value}
 function nearTarget(point){return Boolean(point&&Math.abs(hero.p.y-point.y)<1.2&&distance(hero.p,point)<1.85)}
 function updateUI(){
  setText(kicker,state.chapterId==='c01'?'01 / A ROOM ABOVE THE TIDE':'02 / CLOSING BELL')
  setText(goal,state.status==='playing'?beatPresentation[state.beatId].goal:'Preview reached its authored stopping point.')
  setText(status,saveNotice)
  fill.style.width=Math.round(hero.stamina*100)+'%'
  ui.dataset.beat=state.beatId??'ended'
  ui.dataset.chapter=state.chapterId;ui.dataset.busy=String(busy)
  if(import.meta.env.DEV){ui.dataset.x=hero.p.x.toFixed(3);ui.dataset.z=hero.p.z.toFixed(3);ui.dataset.supply=venue.box.position.toArray().map(x=>x.toFixed(2)).join(',')}
  const target=storyTarget(state),point=venue.point(target),near=nearTarget(point)
  const wait=state.beatId==='drill-stop'&&drillTime<2.1
  const enabled=started&&state.status==='playing'&&!modal&&!paused&&!busy&&near&&!wait
  use.disabled=!enabled;footer.hidden=!started||modal||paused||state.status!=='playing'
  setText(prompt,wait?'Tamsin: wait for my call…':near?'Ready: '+target.replaceAll('-',' '):point?Math.max(1,Math.round(distance(hero.p,point)))+' m to objective':'')
  if(state.beatId==='drill-stop'&&!wait)setText(prompt,'TAMSIN: STOP! • E')
 }
 async function advance(outcome){
  if(busy||state.status!=='playing')return
  busy=true
  const beat=state.beatId,r=completeStoryBeat(floodGraph,state,completionEvent(state,'nell',outcome))
  if(!r.applied){busy=false;return}
  closeDialog();state=r.state
  if(beat==='rescue-delivery')venue.restoreSupply(true)
  if(beat==='drill-start')drillTime=0
  await save()
  if(state.status==='result'){
   const transition=consumeStoryResult(floodGraph,state,state.pending.key)
   if(transition.applied){state=transition.state;await save()}
  }
  busy=false
  if(state.status==='ended'){
   started=false
   showDialog('END OF FIRST PLAYABLE SLICE',state.ending==='public-promise'?'The crew knows your public-first promise. The Reserve awaits.':'The crew knows your crew-first promise. The Reserve awaits.',[['Return to legacy Meridian',leave]])
  }else if(state.beatId==='public-reply'||state.beatId==='crew-reply')interact()
  updateUI()
 }
 function interact(){
  if(busy||paused||modal||!started||state.status!=='playing')return
  const x=beatPresentation[state.beatId],p=venue.point(x.target)
  if(!nearTarget(p)||(state.beatId==='drill-stop'&&drillTime<2.1))return
  if(x.direct){void advance(x.direct);return}
  const choices=state.beatId==='ferry-arrival'?[['End preview',endingForPledge(state)]]:x.choices
  showDialog(x.speaker,x.line,choices.map(([label,outcome])=>[label,()=>void advance(outcome)]),'story')
 }
 function start(){
  started=true;closeDialog();audio.start();platform.playing(true);updateUI()
 }
 function resume(){paused=false;closeDialog();audio.start();platform.playing(true);updateUI()}
 function pause(){
  if(!started||busy)return
  paused=true;halt();audio.pause();platform.playing(false)
  showDialog('PAUSED','The active checkpoint and story choices remain intact.',[
   ['Resume',resume],
   ['Return to legacy Meridian',leave],
   ...(globalThis.grandHeistDesktop?[['Quit game',()=>globalThis.grandHeistDesktop.quit()]]:[])
  ],'pause')
 }
 if(state.status==='ended')showDialog('PREVIEW COMPLETE','The first playable story sequence has already been completed. Your pledge is saved.',[['Return to legacy Meridian',leave]])
 else if(loaded?.kind==='previous')showDialog('CHECKPOINT RECOVERY','A prior valid generation was found. Continue in this session without changing the protected save, or return to the old campaign.',[['Continue session only',start],['Return to legacy Meridian',leave]])
 else showDialog('THE FLOOD DIVIDEND • FIRST PLAYABLE SLICE',loaded?.state?'Continue your saved story in Orra.':'Orra, the last evening before the Reserve closes. Move through the club, help the crew, make your promise and catch the ferry. This is the opening sequence, not the complete new campaign.',[[loaded?.state?'Continue story':'Begin story',start],['Return to legacy Meridian',leave]])
 const on=(target,event,fn)=>target.addEventListener(event,fn,{signal})
 on(window,'keydown',e=>{
  if(e.code==='Escape'){
   e.preventDefault()
   if(dialogKind==='story'&&!busy){closeDialog();updateUI()}
   else if(dialogKind==='pause')resume()
   else if(!modal&&!paused)pause()
   return
  }
  if(modal&&e.code==='Tab'){
   const buttons=[...dialog.querySelectorAll('button:not(:disabled)')],first=buttons[0],last=buttons.at(-1)
   if(first&&(e.shiftKey&&document.activeElement===first||!e.shiftKey&&document.activeElement===last)){
    e.preventDefault();(e.shiftKey?last:first).focus()
   }
   return
  }
  if(modal||paused||!started||busy)return
  if(e.code==='KeyE'){e.preventDefault();if(!e.repeat)interact();return}
  if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyC','Space','ControlLeft','ControlRight'].includes(e.code)){e.preventDefault();keys.add(e.code)}
 })
 on(window,'keyup',e=>keys.delete(e.code))
 on(window,'blur',()=>{halt();if(started&&!modal&&!paused)pause()})
 on(document,'pointerlockchange',()=>{
  const locked=document.pointerLockElement===v.renderer.domElement
  if(wasLocked&&!locked&&started&&!modal&&!paused)pause()
  wasLocked=locked
 })
 on(v.renderer.domElement,'webglcontextlost',e=>{
  e.preventDefault();graphicsLost=true;started=false;paused=true;halt();audio.pause();platform.playing(false)
  showDialog('GRAPHICS CONTEXT LOST','Your saved checkpoint remains on disk. Return to Meridian or restart the game.',[['Return to legacy Meridian',leave],...(globalThis.grandHeistDesktop?[['Quit game',()=>globalThis.grandHeistDesktop.quit()]]:[])])
 })
 on(document,'visibilitychange',()=>{halt();if(document.hidden&&started&&!modal&&!paused)pause()})
 on(v.renderer.domElement,'click',()=>{lock();audio.start()})
 on(window,'mousemove',e=>{if(started&&!modal&&!paused&&(document.pointerLockElement===v.renderer.domElement||e.buttons&3))camera.look(e.movementX,e.movementY,cfg.mouse)})
 await progress(100,'The club is ready')
 updateUI()
 return now=>{
  const dt=Math.min(.06,Math.max(0,(now-last)/1000));last=now;t+=dt
  if(graphicsLost){updateUI();return}
  const carry=state.beatId==='rescue-delivery'
  hero.setCarry(carry)
  if(state.beatId==='drill-stop'&&started&&!modal&&!paused&&!busy)drillTime+=dt
  if(started&&!modal&&!paused&&!busy){
   hero.update(dt,keys,camera.yaw,audio,null)
   if(hero.p.y<-2){halt();hero.place(floodSpawn(state));camera.reset()}
  }
  camera.update(dt,hero,null,cfg)
  for(const {a,seated,name} of cast){
   const speaking=modal&&dialogSpeaker===name.toUpperCase()
   a.animate(dt,0,false,true,0,0,false,seated?'sit':speaking?'talk':null);a.face?.update(dt,speaking?'speaking':'idle')
  }
  venue.update(storyTarget(state),t,carry,hero,state.beatId==='drill-stop',drillTime,drillTime>=2.1,hasEffect(state,'safe-stop'))
  const hidden=!started||modal||paused
  v.renderStory(dt,hero.p.z<-22,hidden)
  if(!hidden)v.frameTime(dt*1000,true)
  updateUI()
 }
}
