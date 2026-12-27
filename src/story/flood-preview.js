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
import {floodGraph,beatPresentation,storyTarget,hasEffect,endingForPledge,floodSpawn,activeFloodActor,endingForSpeaker,occupancyCount,endingForBoard,clinicCount} from './flood-dividend.js'
import {migrateFloodPreview} from './flood-migration.js'
import {floodPreviewGraph} from './flood-preview-v1.js'
import {floodPreviewGraphV3} from './flood-preview-v3.js'
import {floodPreviewGraphV2} from './flood-preview-v2.js'
import {clinicRoster,shelterGroups,assignmentCorrect,makeClinicConvoy,convoySample,convoyCapacity} from './flood-clinic.js'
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
 const actor=factory.make(profile(6)),tamsinActor=factory.make(profile(2)),ivoActor=factory.make(profile(1,'maintenance')),adaActor=factory.make(profile(8,'desk'));const hero=player(v.scene,actor,phys,{blob:new T.MeshBasicMaterial({color:0x151a1f,transparent:true,opacity:.22,depthWrite:false})})
 const camera=follow(v.camera,phys),audio=own(sound(cfg))
 const cast=[]
 function npc(name,pos,style,kind='public',seated=false){
  const a=factory.make(profile(style,kind)),g=new T.Group()
  g.add(a.root);g.position.fromArray(pos);g.rotation.y=Math.PI*.12;v.scene.add(g)
  const collider=phys.addNPC(g.position,seated)
  const member={name,a,g,collider,seated,home:g.position.clone(),speed:0};cast.push(member);return member
 }
 const clubIvo=npc('Ivo Pell',[5.5,.03,-5.0],1,'maintenance')
 const clubTamsin=npc('Tamsin Breck',[-4.0,.03,-11.5],2)
 npc('Injured volunteer',[-6.5,.75,-11.24],5,'public',true)
 npc('Union delegate',[5.2,.03,-11.0],8,'desk')
 const omi=npc('Omi Rell',[.9,.03,-39.75],4)
 const sena=npc('Sena Moss',[-5.7,.03,-43.6],3,'desk')
 const cal=npc('Cal Dey',[5.9,.03,-53.7],1,'guard')
 const nellWaiting=npc('Nell Oris',[4.2,.03,-57.1],6)
 // 18 named/grouped occupants including Omi, Sena and Cal. Crew are
 // deliberately separate from the public count. Clear central aisle.
 npc('Maelin Rell',[6.8,.03,-104.6],5)
 npc('Rusk',[6.4,.03,-122.6],3,'desk')
 npc('Receiving worker',[2.8,.03,-125.4],1,'maintenance')
 const occupants=[omi,sena,cal]
 for(let group=0;group<3;group++)for(let i=0;i<5;i++){
  const side=i%2===0?-1:1,z=-48-group*5.7-Math.floor(i/2)*1.05
  occupants.push(npc(clinicRoster[occupants.length].name,[side*(6.25+(i%3)*.27),.03,z],i+group*5+2,group===1?'maintenance':'public'))
 }
 if(occupants.length!==18||occupants.some((m,i)=>m.name!==clinicRoster[i].name))throw Error('Occupancy roster mismatch')
 const delegation=[omi,sena],assemblyPositions=[[-3,.03,-49.6],[-4.2,.03,-49.6]]
 function setMember(member,at){
  member.speed=0;member.g.position.fromArray(at)
  member.collider.setTranslation({x:at[0],y:at[1]+.85,z:at[2]})
 }
 function settleDelegation(){delegation.forEach((m,i)=>setMember(m,assemblyPositions[i]))}
 const member=id=>occupants[clinicRoster.findIndex(p=>p.id===id)]
 function prepareClinicCast(state){
  if(!['c03-clinic','c04-dispatch'].includes(state.chapterId))return
  setMember(clubIvo,[5.8,1.03,-79.85])
  if(clinicCount(state)===18){occupants.forEach((m,i)=>setMember(m,clinicRoster[i].destination));return}
  setMember(sena,[-3.8,.03,-63.35])
  setMember(member('lute'),[5.4,.03,-62.9])
  setMember(member('birn'),[-5.1,.03,-60.65])
  setMember(member('mara'),[4.3,.03,-55.9])
  setMember(member('eli'),[5.1,.03,-56.3])
 }
 own({dispose(){
  for(const {a,g,collider} of cast){phys.removeNPC(collider);g.removeFromParent();a.root.traverse(o=>o.skeleton?.dispose())}
  for(const a of [actor,tamsinActor,ivoActor,adaActor])a.root.traverse(o=>o.skeleton?.dispose());template.root.traverse(o=>o.skeleton?.dispose())
  v.renderer.domElement.remove()
 }})
 const store=await openStorySaves(floodGraph);own({dispose:()=>store.close()})
 let loaded=store.available?await store.load('story'):null
 let revision=loaded?.ok?loaded.revision:null
 let state=loaded?.ok&&loaded.state?loaded.state:createStorySession(floodGraph,{runId:id()})
 let persist=store.available&&loaded?.ok&&loaded.kind!=='previous',migrated=false
 // Only when the new namespace is empty. Never write or replace the old
 // preview slot, including a prior-generation recovery.
 if(loaded?.ok&&loaded.kind==='empty'){
  // Prefer the newest protected generation. Fall back only if empty.
  for(const priorGraph of [floodPreviewGraphV3,floodPreviewGraphV2,floodPreviewGraph]){
   const old=await openStorySaves(priorGraph)
   try{
    const prior=old.available?await old.load('story'):null
    if(prior?.ok&&prior.kind==='empty')continue
    const next=prior?.ok&&prior.state?migrateFloodPreview(prior.state):null
    if(next){state=next;migrated=true;if(prior.kind==='previous')persist=false}
    break
   }finally{old.close()}
  }
 }
 let saveNotice=persist?'':'Save unavailable or protected • session only'
 let busy=false,modal=false,paused=false,started=false,t=0,last=performance.now(),drillTime=0,dialogKind='',dialogSpeaker='',wasLocked=false,graphicsLost=false,braceTime=0,braceHeld=false,braceToggle=false,convoy=null,convoyTime=0,convoyArrived=0,convoyBlocked=false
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
 let playingActor='nell'
 nellWaiting.collider.setEnabled(false)
 function syncActor(){
  const next=activeFloodActor(state)
  if(next===playingActor)return
  hero.transfer(next==='tamsin'?tamsinActor:next==='ivo'?ivoActor:next==='ada'?adaActor:actor,next==='ada'?new T.Vector3(...floodSpawn(state)):hero.p.clone(),hero.rig.rotation.y)
  if(next==='ada')camera.reset()
  playingActor=next;clubTamsin.collider.setEnabled(next!=='tamsin');nellWaiting.collider.setEnabled(next!=='nell');clubIvo.collider.setEnabled(next!=='ivo')
  if(next==='nell'&&hasEffect(state,'nell-returned'))setMember(clubTamsin,[3.85,.03,-57.15])
  if(next==='ivo')setMember(nellWaiting,[3.7,1.03,-79.7])
 }
 syncActor()
 if(hasEffect(state,'nell-returned'))setMember(clubTamsin,[3.85,.03,-57.15])
 if(hasEffect(state,'delegation-in-hall'))settleDelegation()
 prepareClinicCast(state)
 if(clinicCount(state)===18)convoyArrived=18
 if(state.beatId==='clinic-arrival')startConvoy()
 function startConvoy(){
  convoy=makeClinicConvoy(occupants.map(m=>m.g.position.toArray()),hasEffect(state,'cal-floor'))
  convoyTime=convoyArrived=0;convoyBlocked=false
 }
 function tickConvoy(dt){
  if(!convoy)return
  const next=Math.min(convoy.duration,convoyTime+dt),sample=convoySample(convoy,next)
  convoyBlocked=sample.some((p,i)=>p.moving&&Math.hypot(p.position[0]-hero.p.x,p.position[2]-hero.p.z)<.58&&Math.abs(p.position[1]-hero.p.y)<.8)
  if(convoyBlocked){for(const m of occupants)m.speed=0;return}
  convoyTime=next;convoyArrived=sample.filter(p=>p.arrived).length
  for(let i=0;i<sample.length;i++){
   const p=sample[i],m=occupants[i],before=m.g.position
   const dist=Math.hypot(before.x-p.position[0],before.y-p.position[1],before.z-p.position[2])
   if(dist>.002){before.fromArray(p.position);m.collider.setTranslation({x:before.x,y:before.y+.85,z:before.z})}
   m.speed=p.moving?dist/Math.max(dt,.001):0
   if(p.moving)m.g.rotation.y=p.yaw
  }
 }
 venue.restoreSupply(hasEffect(state,'helped-volunteer'))
 const root=gameRoot(),ui=el('div','flood-ui'),head=el('header','flood-head'),kicker=el('span','flood-kicker'),heading=el('h2','', 'THE FLOOD DIVIDEND'),goal=el('p','flood-goal'),status=el('small','flood-save')
 goal.setAttribute('aria-live','polite');status.setAttribute('role','status');head.append(kicker,heading,goal,status)
 const actorLabel=el('span','flood-actor'),roster=el('span','flood-roster');head.append(actorLabel,roster)
 const footer=el('div','flood-interact'),prompt=el('p','', ''),use=button('E  Interact',()=>interact());footer.append(prompt,use)
 const control=el('div','flood-controls','WASD Move  ·  Click world to look  ·  Shift Run  ·  C Crouch  ·  E Interact  ·  Esc Pause  ·  I Roster  ·  G Assign  ·  L Transcript')
 const dialog=el('section','flood-dialog');dialog.hidden=true;dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true')
 const bar=el('div','flood-stamina'),fill=el('div','');bar.append(fill)
 const braceBar=el('div','flood-brace'),braceFill=el('div','');braceBar.append(braceFill);braceBar.hidden=true
 ui.append(head,footer,control,bar,braceBar,dialog);root.append(ui);own({dispose:()=>ui.remove()})
 const gameMain=document.querySelector('main'),oldHud=document.querySelector('#hud')
 gameMain.hidden=true;oldHud.hidden=true;document.body.className='play flood'
 const screen=document.querySelector('#screenActions');screen.dataset.visible='false'
 v.renderer.domElement.tabIndex=0;v.renderer.domElement.setAttribute('aria-label','The Flood Dividend game world')
 const keys=new Set()
 function unlock(){if(document.pointerLockElement===v.renderer.domElement)document.exitPointerLock?.()}
 function lock(){if(!started||modal||paused)return;try{v.renderer.domElement.requestPointerLock()?.catch(()=>{})}catch{}}
 function halt(){keys.clear();hero.interrupt();braceHeld=braceToggle=false;braceTime=0}
 function closeDialog(){dialog.hidden=true;modal=false;dialogKind='';dialogSpeaker='';halt();v.renderer.domElement.focus({preventScroll:true})}
 function showDialog(speaker,line,options,kind='system'){
  modal=true;dialogKind=kind;dialogSpeaker=speaker;halt();unlock();dialog.hidden=false;dialog.setAttribute('aria-label',speaker);dialog.replaceChildren(el('small','flood-kicker',speaker),el('h3','',line))
  const actions=el('div','flood-choices')
  for(const [label,fn] of options)actions.append(button(label,fn))
  dialog.append(actions);actions.firstElementChild?.focus()
 }
 function setText(node,value){if(node.textContent!==value)node.textContent=value}
 function nearTarget(point){return Boolean(point&&Math.abs(hero.p.y-point.y)<1.2&&distance(hero.p,point)<1.85)}
 function escortReady(){return delegation.every(m=>distance(m.g.position,hero.p)<3.1)}
 function updateUI(){
  setText(kicker,state.chapterId==='c01'?'01 / A ROOM ABOVE THE TIDE':state.chapterId==='c02-opening'?'02 / CLOSING BELL':state.chapterId==='c04-dispatch'?'04 / AN OPEN LINE':'03 / SOMEONE ELSE’S KEYS')
  setText(goal,state.status==='playing'?beatPresentation[state.beatId].goal:'Medical agreement signed. The crossing remains a future chapter.')
  setText(actorLabel,'PLAYING AS '+(playingActor==='nell'?'NELL ORIS':playingActor==='tamsin'?'TAMSIN BRECK':playingActor==='ada'?'ADA VENN':'IVO PELL'));setText(roster,state.chapterId==='c04-dispatch'?'PUBLIC ACCOUNT / L TRANSCRIPT':state.chapterId==='c03-clinic'?(clinicCount(state)?'18 / 18 IN SHELTER':state.beatId==='clinic-arrival'?convoyArrived+' / 18 ARRIVED · '+(convoy?.capacity===2?'TWO ESCORT TEAMS':'ONE ESCORT TEAM'):'18 / 18 PEOPLE ACCOUNTED FOR · I ROSTER'):state.chapterId==='c01'?'':occupancyCount(state)?'18 / 18 PEOPLE ACCOUNTED FOR':'DELEGATION '+(hasEffect(state,'delegation-in-hall')?'TOGETHER':'CHECK IN'))
  setText(status,saveNotice)
  fill.style.width=Math.round(hero.stamina*100)+'%'
  ui.dataset.beat=state.beatId??'ended'
  ui.dataset.chapter=state.chapterId;ui.dataset.busy=String(busy)
  if(import.meta.env.DEV){ui.dataset.x=hero.p.x.toFixed(3);ui.dataset.z=hero.p.z.toFixed(3);ui.dataset.supply=venue.box.position.toArray().map(x=>x.toFixed(2)).join(',');ui.dataset.actor=playingActor;ui.dataset.occupants=String(occupancyCount(state));ui.dataset.brace=braceTime.toFixed(2);ui.dataset.tamsin=clubTamsin.g.position.toArray().map(x=>x.toFixed(2)).join(',');ui.dataset.clinic=String(clinicCount(state));ui.dataset.arrived=String(convoyArrived);ui.dataset.capacity=String(convoy?.capacity??convoyCapacity(hasEffect(state,'cal-floor')));ui.dataset.y=hero.p.y.toFixed(3);ui.dataset.convoyTime=convoyTime.toFixed(2);ui.dataset.convoyDuration=String(convoy?.duration??0);ui.dataset.convoyBlocked=String(convoyBlocked)}
  if(import.meta.env.DEV&&clinicCount(state)===18&&!ui.dataset.shelterRoster)ui.dataset.shelterRoster=JSON.stringify(occupants.map((m,i)=>({id:clinicRoster[i].id,position:m.g.position.toArray()})))
  const target=storyTarget(state),point=venue.point(target),near=nearTarget(point)
  const wait=state.beatId==='drill-stop'&&drillTime<2.1
  const escortWait=state.beatId==='escort'&&!escortReady()
  const bracing=state.beatId==='brace',clinicWait=state.beatId==='clinic-arrival'&&convoyArrived!==18
  const enabled=started&&state.status==='playing'&&!modal&&!paused&&!busy&&near&&!wait&&!escortWait&&!clinicWait
  use.disabled=!enabled;setText(use,bracing?(braceToggle?'Stop brace':'Hold E / click to brace'):'E  Interact')
  braceBar.hidden=!bracing||modal||paused||!started
  braceFill.style.width=Math.min(100,braceTime/2.4*100)+'%'
  footer.hidden=!started||modal||paused||state.status!=='playing'
  setText(prompt,wait?'Tamsin: wait for my call…':near?'Ready: '+target.replaceAll('-',' '):point?Math.max(1,Math.round(distance(hero.p,point)))+' m to objective':'')
  if(escortWait&&near)setText(prompt,'Wait for Omi and Sena to catch up.')
  if(clinicWait&&convoyBlocked)setText(prompt,'Make room for the group to pass. Step out of the marked aisle.')
  else if(clinicWait&&near)setText(prompt,'Wait for the shelter groups: '+convoyArrived+' / 18.')
  if(bracing&&near)setText(prompt,braceTime>0?'Hold steady...':'Stay beside the panel and brace.')
  if(state.beatId==='drill-stop'&&!wait)setText(prompt,'TAMSIN: STOP! • E')
 }
 function completedLine(){
  if(state.chapterId==='c04-dispatch')return (hasEffect(state,'ada-disclosed')?'Ada disclosed her role; the longer medical pause is recorded.':'An independent observer will attend the next hearing.')+' '+(hasEffect(state,'nell-account')?'Nell’s frank earlier statement corroborated the account.':'Cal’s earlier hearing established the danger; Ada heard the family directly.')+' '+(hasEffect(state,'sena-board')?'Sena independently verified the shelter record.':'Nell remains responsible for the shelter record.')+' '+(hasEffect(state,'public-first')?'Public-first pledge retained.':'Crew-first pledge retained.')+' All eighteen remain sheltered; no crossing has been claimed.'

  return (state.ending==='sena-shelter'?'Sena holds the verified roster.':'Nell retains responsibility for the verified roster.')+' '+(hasEffect(state,'cal-floor')?'Cal supported a second escort team.':'A staff volunteer helped the single escort team.')+' '+(hasEffect(state,'public-first')?'Your public-first pledge remains on record.':'Your crew-first pledge remains on record.')+' All eighteen people are sheltered. Ivo has recorded the directors’ mark.'
 }
 function showRoster(){
  const owner=hasEffect(state,'sena-board')?'Sena':hasEffect(state,'nell-board')?'Nell':'Not assigned'
  const arrived=clinicCount(state)||convoyArrived
  showDialog('OCCUPANCY ROSTER','18 unique occupants. Roster holder: '+owner+'. Shelter arrivals: '+arrived+' / 18. Escort teams: '+convoyCapacity(hasEffect(state,'cal-floor'))+'.',[['Close roster',()=>{closeDialog();updateUI()}]],'story')
  const list=el('div','flood-roster-list')
  for(const group of shelterGroups){
   const card=el('section','flood-roster-card'),title=el('h4','',group.label+' / 6'),names=el('p','',clinicRoster.filter(p=>p.group===group.id).map(p=>p.name).join(' · '))
   card.append(title,names);list.append(card)
  }
  dialog.insertBefore(list,dialog.querySelector('.flood-choices'))
 }
 function showTranscript(){
  const lines=['Family: direct voice message, not an arrival.','Notice: plan drafted before the bell, not an observation.','Receiving desk: no signed arrivals, no claim about other locations.']
  const known=['family-heard','false-report-seen','dispatch-order-seen'].map((id,i)=>hasEffect(state,id)?lines[i]:null).filter(Boolean)
  showDialog('TRANSCRIPT',known.length?known.join(' / '):'No evidence recorded yet.',[['Close transcript',()=>{closeDialog();updateUI()}]],'story')
 }
 function reviewAccount(index=0){
  const questions=[
   ['What can Maelin personally verify?',['Omi spoke to her from inside.','Everyone has already departed.','The directors deliberately lied.']],
   ['What does the notice actually establish?',['The building is proven empty.','A planned departure was printed before the bell.','All eighteen are outside.']],
   ['What is a supportable public statement?',['The desk proves no one remains inside.','The families should ignore all records.','The shelter record confirms eighteen; no reception arrivals are signed.']]
  ],answers=[0,1,2]
  if(index===questions.length){void advance('verified');return}
  const [question,choices]=questions[index]
  showDialog('TRANSCRIPT REVIEW '+(index+1)+' / 3',question,choices.map((label,i)=>[label,()=>i===answers[index]?reviewAccount(index+1):showDialog('UNSUPPORTED CLAIM','That conclusion is not supported by the recorded evidence.',[['Review this statement',()=>reviewAccount(index)]],'story')]),'story')
 }
 function routeGroup(index){
  const group=shelterGroups[index]
  if(!group){void advance('approved');return}
  showDialog('SHELTER ASSIGNMENT '+(index+1)+' / 3',group.label+': '+group.need+(index===0&&hasEffect(state,'sena-board')?' Sena will confirm the first group.':''),shelterGroups.map(choice=>[choice.bayLabel,()=>{
   if(assignmentCorrect(group.id,choice.bay))routeGroup(index+1)
   else showDialog('CONSENT CHECK','That space does not match the group’s request. Ask them again.',[['Review their request',()=>routeGroup(index)]],'story')
  }]),'story')
 }
 async function advance(outcome){
  if(busy||state.status!=='playing')return
  busy=true
  const beat=state.beatId,r=completeStoryBeat(floodGraph,state,completionEvent(state,playingActor,outcome))
  if(!r.applied){busy=false;return}
  closeDialog();state=r.state
  if(beat==='escort')settleDelegation()
  if(beat==='routing')startConvoy()
  if(state.status==='playing')syncActor()
  if(beat==='rescue-delivery')venue.restoreSupply(true)
  if(beat==='drill-start')drillTime=0
  await save()
  if(state.status==='result'){
   const transition=consumeStoryResult(floodGraph,state,state.pending.key)
   if(transition.applied){state=transition.state;syncActor();prepareClinicCast(state);await save()}
  }
  busy=false
  if(state.status==='ended'){
   started=false
   showDialog('DISPATCH CHAPTER COMPLETE',completedLine(),[['Return to legacy Meridian',leave]])
  }else if(['public-reply','crew-reply','cal-reply','nell-reply','sena-board-reply','nell-board-reply'].includes(state.beatId))interact()
  updateUI()
 }
 function interact(){
  if(busy||paused||modal||!started||state.status!=='playing')return
  const x=beatPresentation[state.beatId],p=venue.point(x.target)
  if(!nearTarget(p)||(state.beatId==='drill-stop'&&drillTime<2.1))return
  if(state.beatId==='escort'&&!escortReady())return
  if(state.beatId==='clinic-arrival'&&convoyArrived!==18)return
  if(state.beatId==='brace'){braceToggle=!braceToggle;if(!braceToggle)braceTime=0;return}
  if(x.direct){void advance(x.direct);return}
  if(state.beatId==='headcount'){
   showDialog(x.speaker,x.line,[
    ['12 people',()=>showDialog(x.speaker,'Check all three groups: six claimants, six workers, six visitors and staff.',[['Confirm the full count',()=>{closeDialog();interact()}]],'story')],
    ['18 people accounted for',()=>void advance('eighteen')],
    ['24 people',()=>showDialog(x.speaker,'The board lists three groups, not four. Check it again.',[['Confirm the full count',()=>{closeDialog();interact()}]],'story')]
   ],'story')
   return
  }
  if(state.beatId==='reconcile'){
   showDialog(x.speaker,x.line,[
    ['The flood is proven to have caused the omission.',()=>showDialog(x.speaker,'Neither account proves that. Keep both statements distinct.',[['Review both accounts',()=>{closeDialog();interact()}]],'story')],
    [x.choices[0][0],()=>void advance('compare')],
    ['Both people described the same timeline.',()=>showDialog(x.speaker,'The timelines disagree. Review the worker’s earlier observation.',[['Review both accounts',()=>{closeDialog();interact()}]],'story')]
   ],'story');return
  }
  if(state.beatId==='pair'){
   showDialog(x.speaker,x.line,[
    ['Ask them to move separately',()=>showDialog(x.speaker,'No. We will wait until we can go together.',[['Listen to their request',()=>{closeDialog();interact()}]],'story')],
    [x.choices[0][0],()=>void advance('together')]
   ],'story');return
  }
  if(state.beatId==='routing'){routeGroup(0);return}
  if(state.beatId==='transcript-review'){reviewAccount();return}
  const choices=state.beatId==='ferry-arrival'?[['Continue into Orra',endingForPledge(state)]]:
   state.beatId==='hall-stabilized'?[['Continue to the clinic',endingForSpeaker(state)]]:
   state.beatId==='discovery'?[['Open the outside line',endingForBoard(state)]]:state.beatId==='medical-agreement'?[['Confirm the medical agreement',hasEffect(state,'ada-disclosed')?'disclose':'observer']]:x.choices
  const line=state.beatId==='speaker-choice'?x.line+' '+(hasEffect(state,'public-first')?'The neighborhood comes first, as you promised.':'The crew expects you to keep their promised share.'):state.beatId==='rusk'?x.line+' '+(hasEffect(state,'nell-account')?'Nell’s frank statement was already on record.':'Cal described the immediate danger; Maelin supplies the direct testimony.')+' '+(hasEffect(state,'sena-board')?'Sena independently confirmed the shelter record.':'Nell personally confirmed the shelter record.'):x.line
  showDialog(x.speaker,line,choices.map(([label,outcome])=>[label,()=>void advance(outcome)]),'story')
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
 if(state.status==='ended')showDialog('DISPATCH CHAPTER COMPLETE',completedLine(),[['Return to legacy Meridian',leave]])
 else if(loaded?.kind==='previous')showDialog('CHECKPOINT RECOVERY','A prior valid generation was found. Continue in this session without changing the protected save, or return to the old campaign.',[['Continue session only',start],['Return to legacy Meridian',leave]])
 else showDialog('THE FLOOD DIVIDEND • CAMPAIGN PREVIEW',loaded?.state||migrated?'Continue your saved story in Orra.':'Orra, the last evening before the Reserve closes. Help the crew, make your promise, catch the ferry and reach the public hearing. This preview continues through Closing Bell, the raised clinic and the dispatch office.',[[loaded?.state||migrated?'Continue story':'Begin story',start],['Return to legacy Meridian',leave]])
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
  if(e.code==='KeyL'&&state.chapterId==='c04-dispatch'){e.preventDefault();if(!e.repeat)showTranscript();return}
  if(e.code==='KeyI'&&['c03-clinic','c04-dispatch'].includes(state.chapterId)){e.preventDefault();if(!e.repeat)showRoster();return}
  if(e.code==='KeyG'&&state.beatId==='routing'){e.preventDefault();if(!e.repeat)interact();return}
  if(e.code==='KeyE'){e.preventDefault();if(state.beatId==='brace'){if(!e.repeat)braceHeld=true}else if(!e.repeat)interact();return}
  if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyC','Space','ControlLeft','ControlRight'].includes(e.code)){e.preventDefault();keys.add(e.code)}
 })
 on(window,'keyup',e=>{keys.delete(e.code);if(e.code==='KeyE'){braceHeld=false;if(!braceToggle)braceTime=0}})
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
  if(started&&!modal&&!paused&&!busy&&state.beatId==='escort'){
   for(let i=0;i<delegation.length;i++){
    const m=delegation[i],p=m.g.position,dx=hero.p.x-p.x,dz=hero.p.z-p.z,d=Math.hypot(dx,dz)
    m.speed=0
    if(d>1.9+i*.65){
     const step=Math.min(d-1.9-i*.65,dt*3.65),x=p.x+dx/d*step,z=p.z+dz/d*step
     if(!phys.blocked(x,p.y,z)){p.set(x,p.y,z);m.collider.setTranslation({x,y:p.y+.85,z});m.g.rotation.y=Math.atan2(dx,dz);m.speed=step/Math.max(dt,.001)}
    }
   }
  }
  if(state.beatId==='brace'&&started&&!modal&&!paused&&!busy&&(braceHeld||braceToggle)&&nearTarget(venue.point('partition'))){
   braceTime+=dt;if(braceTime>=2.4)void advance('braced')
  }else if(state.beatId==='brace'&&(!braceHeld&&!braceToggle||!nearTarget(venue.point('partition'))))braceTime=0
  if(started&&!modal&&!paused&&!busy&&state.beatId==='clinic-arrival')tickConvoy(dt)
  camera.update(dt,hero,null,cfg)
  for(const {a,seated,name,g,speed} of cast){
   const visible=distance(g.position,hero.p)<25&&!(name==='Nell Oris'&&playingActor==='nell')&&!(name==='Tamsin Breck'&&playingActor==='tamsin')&&!(name==='Ivo Pell'&&playingActor==='ivo')
   g.visible=visible
   if(!visible)continue
   const speaking=modal&&dialogSpeaker===name.toUpperCase()
   a.animate(dt,speed, false,true,0,0,false,seated?'sit':speaking?'talk':null);a.face?.update(dt,speaking?'speaking':'idle')
  }
  venue.update(storyTarget(state),t,carry,hero,state.beatId==='drill-stop',drillTime,drillTime>=2.1,hasEffect(state,'safe-stop'),Math.min(1,braceTime/2.4),hasEffect(state,'partition-safe'),hasEffect(state,'partition-safe'))
  const hidden=!started||modal||paused
  v.renderStory(dt,hero.p.z<-22&&hero.p.z>-46,hidden)
  if(!hidden)v.frameTime(dt*1000,true)
  updateUI()
 }
}
