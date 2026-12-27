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
import {floodPreviewGraphV9} from './flood-preview-v9.js'
import {floodPreviewGraphV8} from './flood-preview-v8.js'
import {createGuide,pauseGuide,toggleGuide,stepGuide,guideComplete,guidePosition,guideReason,guideMessages,guideLane} from './flood-crossing.js'
import {waterLedger,waterOutcomeAllowed,waterLead,waterRemainingIds,waterBuddyPairs,waterName} from './flood-water.js'
import {floodPreviewGraphV7} from './flood-preview-v7.js'
import {sixCards,sixGroup,sixPhase,sixPrivacy,sixStatement,sixSymbols,createSeatBoard,stepSeatBoard} from './flood-six.js'
import {floodPreviewGraphV6} from './flood-preview-v6.js'
import {signatureRoute,witnessLines,witnessDuration,witnessStep,signatureOutcome} from './flood-signature.js'
import {floodPreviewGraphV5} from './flood-preview-v5.js'
import {issueSymbols,createIssueMosaic,stepIssueMosaic,issueResult} from './flood-issue.js'
import {floodPreviewGraphV4} from './flood-preview-v4.js'
import {releaseList,releasePhase,occupantPositions,insideCount,releasedCount} from './flood-release.js'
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
 const maelin=npc('Maelin Rell',[6.8,.03,-104.6],5)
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
  if(!['c03-clinic','c04-dispatch','c05-issue','c06-signature','c07-six-seats','c08-water','c09-crossing'].includes(state.chapterId))return
  setMember(clubIvo,[5.8,1.03,-79.85])
  if(clinicCount(state)===18){
   occupants.forEach((m,i)=>setMember(m,occupantPositions(state)[i].position))
   if(releasePhase(state)!=='shelter')setMember(maelin,[6.4,.03,-137.7])
   if(state.effects.some(e=>e.id==='release-consent-ids')||state.beatId==='release-intake')setMember(clubTamsin,[3.2,1.03,-82.5])
   if(['c08-water','c09-crossing'].includes(state.chapterId)){
    setMember(clubIvo,[-15.65,1.03,-102.5]);setMember(nellWaiting,[-17.65,1.03,-100.9])
    if(state.beatId==='water-terrace'||state.status==='ended'&&state.chapterId==='c08-water'){
     const support=waterLedger(state).support==='ivo'?clubIvo:clubTamsin
     setMember(support,[-20.8,2.33,-117.2])
    }else if(state.chapterId==='c09-crossing'){
     const support=waterLedger(state).support==='ivo'?clubIvo:clubTamsin
     const x=hasEffect(state,'cross-guided-ivo')||hasEffect(state,'cross-guided-tamsin')?guideLane.endX:guideLane.startX
     setMember(support,[x-.9,guideLane.y,guideLane.z-1.1])
    }
   }
   return
  }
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
  for(const priorGraph of [floodPreviewGraphV9,floodPreviewGraphV8,floodPreviewGraphV7,floodPreviewGraphV6,floodPreviewGraphV5,floodPreviewGraphV4,floodPreviewGraphV3,floodPreviewGraphV2,floodPreviewGraph]){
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
 let guide=createGuide(),guideSupport=null
 let mosaicState=null,paintMosaic=null,listenTime=0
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
  const cut=['dispatch-call','release-intake','receipt-review','issue-call','ada-review','six-sena-offer','six-receipt','water-lamp','cross-berth'].includes(state.beatId)
  hero.transfer(next==='tamsin'?tamsinActor:next==='ivo'?ivoActor:next==='ada'?adaActor:actor,cut?new T.Vector3(...floodSpawn(state)):hero.p.clone(),hero.rig.rotation.y)
  if(cut)camera.reset()
  playingActor=next;clubTamsin.collider.setEnabled(next!=='tamsin');nellWaiting.collider.setEnabled(next!=='nell');clubIvo.collider.setEnabled(next!=='ivo')
  if(next==='nell'&&hasEffect(state,'nell-returned')&&!['c05-issue','c06-signature','c07-six-seats','c08-water','c09-crossing'].includes(state.chapterId))setMember(clubTamsin,[3.85,.03,-57.15])
  if(next==='ivo'&&!['c08-water','c09-crossing'].includes(state.chapterId))setMember(nellWaiting,[3.7,1.03,-79.7])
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
 const guideBar=el('progress','flood-guide-progress');guideBar.max=100;guideBar.value=0;guideBar.hidden=true;guideBar.setAttribute('aria-label','Empty carriage rehearsal progress');footer.append(guideBar)
 const defaultControls='WASD Move  ·  Click world to look  ·  Shift Run  ·  C Crouch  ·  E Interact  ·  Esc Pause  ·  I Roster  ·  G Assign  ·  L Transcript'
 const control=el('div','flood-controls',defaultControls)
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
 function halt(){keys.clear();hero.interrupt();braceHeld=braceToggle=false;braceTime=0;guide=pauseGuide(guide)}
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
 function c07CountText(){
  if(sixPhase(state)==='pending')return '13 NOT YET ACKNOWLEDGED / 7 IN SHELTER + 6 AWAITING RECEIPTS / 5 RECEIVED / I ROSTER'
  if(sixPhase(state)==='staged')return '13 PROTECTED / 7 IN SHELTER + 6 AT PIER / 5 RECEIVED / I ROSTER'
  return insideCount(state)+' IN SHELTER / '+releasedCount(state)+' RECEIVED / I ROSTER'
 }
 function updateUI(){
  setText(kicker,state.chapterId==='c01'?'01 / A ROOM ABOVE THE TIDE':state.chapterId==='c02-opening'?'02 / CLOSING BELL':state.chapterId==='c04-dispatch'?'04 / AN OPEN LINE':state.chapterId==='c05-issue'?'05 / THE SECOND ISSUE':state.chapterId==='c09-crossing'?'09 / LAST BOAT UPRIVER':state.chapterId==='c08-water'?'08 / WHAT THE WATER TAKES':state.chapterId==='c07-six-seats'?'07 / SIX SEATS':state.chapterId==='c06-signature'?'06 / A SIGNATURE IN THE RAIN':'03 / SOMEONE ELSE’S KEYS')
  setText(goal,state.status==='playing'?beatPresentation[state.beatId].goal:'Eleven received; seven sheltered. Readiness prepared; the crossing has not begun.')
  setText(actorLabel,'PLAYING AS '+(playingActor==='nell'?'NELL ORIS':playingActor==='tamsin'?'TAMSIN BRECK':playingActor==='ada'?'ADA VENN':'IVO PELL'));setText(roster,['c07-six-seats','c08-water','c09-crossing'].includes(state.chapterId)?c07CountText():['c04-dispatch','c05-issue','c06-signature'].includes(state.chapterId)?(releasePhase(state)==='shelter'?'PUBLIC ACCOUNT / L TRANSCRIPT':insideCount(state)+' IN SHELTER / '+(releasePhase(state)==='pending'?'5 AWAITING RECEIPTS':releasedCount(state)+' RECEIVED'+(sixPhase(state)==='pending'?' / 6 AWAITING RECEIPTS':''))+' / I ROSTER'):state.chapterId==='c03-clinic'?(clinicCount(state)?'18 / 18 IN SHELTER':state.beatId==='clinic-arrival'?convoyArrived+' / 18 ARRIVED · '+(convoy?.capacity===2?'TWO ESCORT TEAMS':'ONE ESCORT TEAM'):'18 / 18 PEOPLE ACCOUNTED FOR · I ROSTER'):state.chapterId==='c01'?'':occupancyCount(state)?'18 / 18 PEOPLE ACCOUNTED FOR':'DELEGATION '+(hasEffect(state,'delegation-in-hall')?'TOGETHER':'CHECK IN'))
  setText(status,saveNotice)
  fill.style.width=Math.round(hero.stamina*100)+'%'
  ui.dataset.beat=state.beatId??'ended'
  ui.dataset.chapter=state.chapterId;ui.dataset.busy=String(busy)
  if(import.meta.env.DEV){ui.dataset.x=hero.p.x.toFixed(3);ui.dataset.z=hero.p.z.toFixed(3);ui.dataset.supply=venue.box.position.toArray().map(x=>x.toFixed(2)).join(',');ui.dataset.actor=playingActor;ui.dataset.occupants=String(occupancyCount(state));ui.dataset.brace=braceTime.toFixed(2);ui.dataset.tamsin=clubTamsin.g.position.toArray().map(x=>x.toFixed(2)).join(',');ui.dataset.clinic=String(clinicCount(state));ui.dataset.arrived=String(convoyArrived);ui.dataset.capacity=String(convoy?.capacity??convoyCapacity(hasEffect(state,'cal-floor')));ui.dataset.y=hero.p.y.toFixed(3);ui.dataset.convoyTime=convoyTime.toFixed(2);ui.dataset.convoyDuration=String(convoy?.duration??0);ui.dataset.convoyBlocked=String(convoyBlocked)}
  if(import.meta.env.DEV&&clinicCount(state)===18&&ui.dataset.rosterKey!==state.chapterId+'-'+releasePhase(state)+'-'+sixPhase(state)+'-'+sixGroup(state)+'-'+(['c07-six-seats','c08-water','c09-crossing'].includes(state.chapterId)?state.beatId:'')){ui.dataset.rosterKey=state.chapterId+'-'+releasePhase(state)+'-'+sixPhase(state)+'-'+sixGroup(state)+'-'+(['c07-six-seats','c08-water','c09-crossing'].includes(state.chapterId)?state.beatId:'');ui.dataset.releasePhase=releasePhase(state);ui.dataset.sixPhase=sixPhase(state);if(['c08-water','c09-crossing'].includes(state.chapterId))ui.dataset.waterLedger=JSON.stringify(waterLedger(state));ui.dataset.shelterRoster=JSON.stringify(occupants.map((m,i)=>({id:clinicRoster[i].id,position:m.g.position.toArray()})))}
  const target=storyTarget(state),point=venue.point(target),near=nearTarget(point)
  const wait=state.beatId==='drill-stop'&&drillTime<2.1
  const escortWait=state.beatId==='escort'&&!escortReady()
  const listenWait=state.beatId==='witness-listen'&&listenTime<witnessDuration
  if(import.meta.env.DEV)ui.dataset.listenTime=listenTime.toFixed(3)
  const bracing=state.beatId==='brace',clinicWait=state.beatId==='clinic-arrival'&&convoyArrived!==18
  const enabled=started&&state.status==='playing'&&!modal&&!paused&&!busy&&near&&!wait&&!escortWait&&!clinicWait&&!listenWait
  use.disabled=!enabled;setText(use,bracing?(braceToggle?'Stop brace':'Hold E / click to brace'):'E  Interact')
  braceBar.hidden=(!bracing&&state.beatId!=='witness-listen')||modal||paused||!started
  braceFill.style.width=Math.min(100,state.beatId==='witness-listen'?listenTime/witnessDuration*100:braceTime/2.4*100)+'%'
  footer.hidden=!started||modal||paused||state.status!=='playing'
  setText(prompt,wait?'Tamsin: wait for my call…':near?'Ready: '+target.replaceAll('-',' '):point?Math.max(1,Math.round(distance(hero.p,point)))+' m to objective':'')
  if(escortWait&&near)setText(prompt,'Wait for Omi and Sena to catch up.')
  if(clinicWait&&convoyBlocked)setText(prompt,'Make room for the group to pass. Step out of the marked aisle.')
  else if(clinicWait&&near)setText(prompt,'Wait for the shelter groups: '+convoyArrived+' / 18.')
  if(bracing&&near)setText(prompt,braceTime>0?'Hold steady...':'Stay beside the panel and brace.')
  if(state.beatId==='witness-listen'){
   if(listenWait)setText(prompt,near?(witnessLines.find(l=>listenTime<l.until)?.text??'Birn finishes.'):'Birn waits; return to the marked listening circle.')
   else if(near)setText(prompt,'Birn has finished. E to acknowledge his statement.')
  }
  const guiding=state.beatId==='cross-guide'
  guideBar.hidden=!guiding||!started||modal||paused
  footer.dataset.guiding=String(guiding)
  setText(control,guiding?'WASD Walk  ·  Click world to look  ·  G / E Guide or pause  ·  Space Brake  ·  Esc Pause  ·  I Roster  ·  L Transcript':defaultControls)
  if(guiding){
   const reason=guideReason(guide,hero.p,hero.ground,hero.locomotion.actualSpeed),done=guideComplete(guide)
   const percent=done?100:Math.floor(100*guide.distance/guideLane.length)
   guideBar.value=percent;setText(prompt,percent+'% • '+guideMessages[reason])
   if(done&&!near)setText(prompt,'100% • Walk to the final guide marker to confirm rehearsal.')
   use.disabled=!(started&&!modal&&!paused&&!busy&&(!done||near))
   setText(use,done?'E Confirm rehearsal':reason==='inspection'?'G / E Continue after stop':guide.armed?'G / E Pause guidance':'G / E Start guidance')
   if(import.meta.env.DEV){ui.dataset.guideDistance=guide.distance.toFixed(4);ui.dataset.guideArmed=String(guide.armed);ui.dataset.guideChecked=String(guide.checked);ui.dataset.guideReason=reason;ui.dataset.carriage=guidePosition(guide).join(',');ui.dataset.guideSupport=guideSupport?.name??'';ui.dataset.guideSupportPosition=guideSupport?.g.position.toArray().join(',')??''}
  }
  if(state.beatId==='drill-stop'&&!wait)setText(prompt,'TAMSIN: STOP! • E')
 }
 function completedLine(){
  if(state.chapterId==='c09-crossing'){
   const l=waterLedger(state),other=waterName(waterLead(state))
   return (l.support==='ivo'?'Ivo':'Tamsin')+' helped Nell rehearse the empty carriage on the dry '+l.route+' approach. Ada reserved seven empty receiving places. Eleven received; seven sheltered with Cal and '+other+'. '+l.produced+' original lot'+(l.produced===1?'':'s')+' reconciled: '+l.publicLot+' public claims, '+l.transfer+' restitution, '+l.ballast+' civic lift commitment, '+l.crew+' remaining crew. '+(sixPrivacy(state)==='redacted'?'Consented statement retained; personal accounts stay sealed.':'Testimony remains sealed.')+' No new receipt, no cargo disposition, no final crossing. The crossing is still closed.'
  }
  if(state.chapterId==='c08-water'){
   const l=waterLedger(state),other=waterName(waterLead(state))
   return 'Route ready: '+(l.route==='lift'?'fictional civic lift':'accessible terrace ramp')+'. '+l.produced+' original lot'+(l.produced===1?'':'s')+' reconciled: '+l.publicLot+' public claims, '+l.transfer+' restitution, '+l.ballast+' civic lift commitment, '+l.crew+' remaining crew. '+(l.support==='ivo'?'Ivo has agreed to help.':'Tamsin will help; Ivo remains with staff.')+' '+other+' and Cal remain with the sheltered group. Eleven received; seven sheltered. '+(sixGroup(state)==='sena'?'Birn’s received witness account remains protected.':'Birn remains in protected shelter.')+' The crossing has not begun.'
  }
  if(state.chapterId==='c07-six-seats'){
   const who=sixGroup(state)==='sena'?'Sena':'Omi',other=sixGroup(state)==='sena'?'Omi':'Sena'
   return who+' and five others chose to leave. '+other+' remains with the six others in shelter. Five earlier receipts and six new receipts account for eleven received; seven remain sheltered. '+(sixPrivacy(state)==='redacted'?'Consented statement: '+sixStatement:'Testimony remains sealed.')+' '+(hasEffect(state,'nell-public-admission')?'Nell’s public admission remains on the record.':'Sena’s independent closed review remains on the record.')+(sixGroup(state)==='sena'?' Birn chose reception; his witness account remains protected.':' Birn remains sheltered and protected.')
  }
  if(state.chapterId==='c06-signature'){
   const r=signatureOutcome(state)
   return (r.review==='public'?'Nell admitted her responsibility publicly.':'Sena holds the original evidence for a closed independent review.')+' '+(r.route==='lift'?'The available lift brought Tamsin upstairs.':'Tamsin reached the balcony by the ramp.')+' '+(r.ivo==='helps'?'Ivo remains available to help.':'Ivo has withdrawn from the crew’s next duty.')+' '+(r.observer?'The independent observer has authenticated the public record.':'Ada’s disclosed identity remains on the authenticated record.')+' Birn remains sheltered and protected. Five people remain in care; thirteen remain inside.'
  }

  if(state.chapterId==='c05-issue'&&issueResult(state).lots){
   const r=issueResult(state)
   return (r.lots===1?'One symbolic lot displayed; the lift remains available.':'Two symbolic lots displayed; the lift is idle.')+' '+(r.ivo==='helps'?'Ivo will help Nell in the next chapter.':'Ivo steps away; Nell must continue without his help.')+' Five acknowledged people are receiving care; thirteen remain sheltered. '+(hasEffect(state,'ada-disclosed')?'Ada’s disclosure remains public.':'The independent observer remains on the record.')
  }
  if(state.chapterId==='c05-issue')return 'Five independently acknowledged people are receiving care; thirteen remain sheltered. '+(hasEffect(state,'ada-disclosed')?'Ada’s disclosure remains public.':'The independent observer remains on the record.')+' '+(hasEffect(state,'public-first')?'Ivo remembers the public-first pledge and offers to help.':'Ivo remembers the crew-first pledge and asks Nell to keep it.')+' The omitted district is still on the register. The next issue has not begun.'

  if(state.chapterId==='c04-dispatch')return (hasEffect(state,'ada-disclosed')?'Ada disclosed her role; the longer medical pause is recorded.':'An independent observer will attend the next hearing.')+' '+(hasEffect(state,'nell-account')?'Nell’s frank earlier statement corroborated the account.':'Cal’s earlier hearing established the danger; Ada heard the family directly.')+' '+(hasEffect(state,'sena-board')?'Sena independently verified the shelter record.':'Nell remains responsible for the shelter record.')+' '+(hasEffect(state,'public-first')?'Public-first pledge retained.':'Crew-first pledge retained.')+' All eighteen remain sheltered; no crossing has been claimed.'

  return (state.ending==='sena-shelter'?'Sena holds the verified roster.':'Nell retains responsibility for the verified roster.')+' '+(hasEffect(state,'cal-floor')?'Cal supported a second escort team.':'A staff volunteer helped the single escort team.')+' '+(hasEffect(state,'public-first')?'Your public-first pledge remains on record.':'Your crew-first pledge remains on record.')+' All eighteen people are sheltered. Ivo has recorded the directors’ mark.'
 }
 function showCompletion(){
  showDialog(state.chapterId==='c09-crossing'?'PRE-CROSSING / READY':'WHAT THE WATER TAKES / COMPLETE',completedLine(),[['Return to legacy Meridian',leave]])
  if(state.chapterId==='c09-crossing'){
   const recap=el('div','flood-cross-recap-scroll');recap.tabIndex=0;recap.setAttribute('role','region');recap.setAttribute('aria-label','Pre-crossing readiness recap')
   recap.append(dialog.querySelector('h3'));dialog.querySelector('.flood-choices').before(recap)
   dialog.scrollTop=0;recap.scrollTop=0;recap.focus({preventScroll:true})
  }
 }
 function showRoster(){
  const owner=hasEffect(state,'sena-board')?'Sena':hasEffect(state,'nell-board')?'Nell':'Not assigned'
  const arrived=clinicCount(state)||convoyArrived
  showDialog('OCCUPANCY ROSTER','18 unique occupants. Roster holder: '+owner+'. '+(releasePhase(state)==='shelter'?'Shelter arrivals: '+arrived+' / 18. Escort teams: '+convoyCapacity(hasEffect(state,'cal-floor'))+'.':(state.chapterId==='c07-six-seats'&&['pending','staged'].includes(sixPhase(state))?insideCount(state)+' not yet acknowledged; 7 in shelter; ':insideCount(state)+' in shelter; ')+(releasePhase(state)==='pending'?'5 in receiving annex awaiting acknowledgment.':releasedCount(state)+' received and acknowledged.'+(sixPhase(state)==='pending'?' Six further arrivals await acknowledgment.':sixPhase(state)==='staged'?' Six volunteers wait at the pier.':''))),[['Close roster',()=>{closeDialog();updateUI()}]],'story')
  const list=el('div','flood-roster-list')
  for(const group of shelterGroups){
   const card=el('section','flood-roster-card'),title=el('h4','',group.label+' / 6'),names=el('p','',clinicRoster.filter(p=>p.group===group.id).map(p=>p.name+(occupantPositions(state).find(r=>r.id===p.id)?.location==='reception'?' [reception]':occupantPositions(state).find(r=>r.id===p.id)?.location==='pier'?' [relief pier]':occupantPositions(state).find(r=>r.id===p.id)?.location==='gallery'?' [raised gallery]':['c06-signature','c07-six-seats','c08-water','c09-crossing'].includes(state.chapterId)&&p.id==='birn'?' [records balcony]':'')).join(' · '))
   card.append(title,names);list.append(card)
  }
  dialog.insertBefore(list,dialog.querySelector('.flood-choices'))
  if(['c08-water','c09-crossing'].includes(state.chapterId))appendWaterLedger()
 }
 function showTranscript(){
  const lines=['Family: direct voice message, not an arrival.','Notice: plan drafted before the bell, not an observation.','Receiving desk: no signed arrivals, no claim about other locations.']
  const known=['family-heard','false-report-seen','dispatch-order-seen'].map((id,i)=>hasEffect(state,id)?lines[i]:null).filter(Boolean)
  if(hasEffect(state,'witness-heard'))known.push(...witnessLines.map(l=>l.text))
  if(hasEffect(state,'nell-signature-seen'))known.push('Original record: Nell signed before the flood; motive is not established.')
  if(hasEffect(state,'water-stripe-read'))known.push('Raised gallery confirmed; seven sheltered, no final crossing claimed.')
  if(hasEffect(state,'cross-berth-reserved'))known.push('Seven empty places reserved; no new receiving receipt.')
  if(sixPrivacy(state)==='redacted')known.push('Consented statement: '+sixStatement)
  else if(sixPrivacy(state)==='sealed')known.push('Further testimony retained under seal.')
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
 function showConsent(index=0){
  const p=releaseList[index]
  if(!p){void advance('consent');return}
  const correct=()=>showConsent(index+1),incorrect=()=>showDialog(p.name.toUpperCase(),'That does not respect what I asked. Please let me decide.',[['Listen again',()=>showConsent(index)]],'story')
  const options=index%2?[[p.answer,correct],[p.wrong,incorrect]]:[[p.wrong,incorrect],[p.answer,correct]]
  showDialog(p.name.toUpperCase(),p.line,options,'story')
 }
 function showReceipts(priority=false){
  if(priority)showDialog('FIVE PRIOR RECEIPTS','These five acknowledged arrivals remain separate from the next group.',[['Confirm the five prior receipts',()=>void advance('confirm')]],'story')
  else showDialog('INDIVIDUAL RECEIPTS','The five people are physically present. Which account can Ada share publicly?',[
   ['Publish private reasons for care',()=>showDialog('PROTECTED DETAILS','Share arrival status, not personal medical details.',[['Review the receipts',()=>showReceipts()]],'story')],
   ['Acknowledge receipt and protect private details',()=>void advance('acknowledge')]
  ],'story')
  const list=el('div','flood-roster-list')
  for(const p of releaseList){const row=el('section','flood-roster-card');row.append(el('h4','',p.name),el('p','',p.receipt));list.append(row)}
  dialog.insertBefore(list,dialog.querySelector('.flood-choices'))
 }
 function handleMosaic(action){
  if(dialogKind!=='mosaic'||!mosaicState||busy)return
  mosaicState=stepIssueMosaic(mosaicState,action)
  if(mosaicState.solved){void advance('aligned');return}
  paintMosaic?.(action==='check'?'The symbols do not match. Turn the selected ring and try again.':'')
 }
 function showMosaic(){
  mosaicState=createIssueMosaic(hasEffect(state,'public-first'))
  showDialog('PROMISE MOSAIC','Match the three reference symbols. Left/right select a ring; up/down rotate it. Enter checks the pattern.',[
   ['Previous ring',()=>handleMosaic('left')],['Next ring',()=>handleMosaic('right')],
   ['Rotate backward',()=>handleMosaic('down')],['Rotate forward',()=>handleMosaic('up')],['Check pattern',()=>handleMosaic('check')]
  ],'mosaic')
  const board=el('div','flood-mosaic'),notice=el('p','flood-mosaic-note','');notice.setAttribute('aria-live','polite')
  const tiles=mosaicState.rings.map((_,i)=>{
   const card=el('section','flood-mosaic-card'),target=el('span','flood-mosaic-reference',''),dial=el('div','flood-mosaic-ring'),mark=el('span','flood-mosaic-mark',''),pointer=el('i',''),label=el('strong','','')
   dial.append(pointer,mark);card.append(target,dial,label);board.append(card);return {card,target,dial,mark,label}
  })
  const icons=['≈','◇','▱','✦']
  paintMosaic=message=>{
   for(const [i,t] of tiles.entries()){
    const value=mosaicState.rings[i],target=mosaicState.target[i]
    t.card.dataset.selected=String(i===mosaicState.selected)
    t.card.dataset.match=String(value===target)
    t.target.textContent='REFERENCE: '+issueSymbols[target]+' '+icons[target]
    t.mark.textContent=icons[value];t.label.textContent='RING '+(i+1)+' / '+issueSymbols[value]
    t.dial.style.setProperty('--ring-turn',value*90+'deg')
   }
   notice.textContent=message||'Selected ring '+(mosaicState.selected+1)+' of 3'
   if(import.meta.env.DEV)dialog.dataset.mosaic=JSON.stringify(mosaicState)
  }
  dialog.insertBefore(board,dialog.querySelector('.flood-choices'));dialog.insertBefore(notice,dialog.querySelector('.flood-choices'));paintMosaic('')
 }
 function showSixOffer(group,compare=false){
  const x=beatPresentation[state.beatId]
  showDialog(x.speaker,x.line,x.choices.map(([label,outcome])=>[label,()=>void advance(outcome)]),'story')
  const list=el('div','flood-roster-list')
  for(const g of compare?['sena','omi']:[group]){
   const card=el('section','flood-roster-card')
   card.append(el('h4','',(g==='sena'?'SENA':'OMI')+' / SIX VOLUNTARY OFFERS'),el('p','',sixCards(g).map(c=>c.name).join(' · ')))
   list.append(card)
  }
  dialog.insertBefore(list,dialog.querySelector('.flood-choices'))
 }
 function showSeatBoard(){
  let board=createSeatBoard(sixGroup(state))
  const cards=sixCards(board.group)
  showDialog('SIX SEATS / VOLUNTARY EMBLEMS','Select a person and match their own emblem. All six must be matched before you confirm.',[['Confirm all six matches',()=>act({type:'confirm'})]],'six-board')
  const grid=el('div','flood-seat-board'),people=el('section','flood-seat-column'),symbols=el('section','flood-seat-column'),notice=el('p','flood-mosaic-note')
  notice.setAttribute('role','status');people.append(el('h4','','VOLUNTEERS'));symbols.append(el('h4','','EMBLEMS'))
  const cardButtons=cards.map(c=>{
   const b=button('Choose '+c.name+' / '+c.symbol,()=>act({type:'select',id:c.id}))
   const row=el('div','flood-seat-person'),line=el('small','',c.consent)
   row.append(b,line);people.append(row);return b
  })
  const order=[2,5,1,4,0,3]
  const symbolButtons=order.map(i=>{
   const b=button('Match '+sixSymbols[i],()=>act({type:'match',symbol:sixSymbols[i]}))
   symbols.append(b);return b
  })
  grid.append(people,symbols)
  const actions=dialog.querySelector('.flood-choices'),confirm=actions.firstElementChild
  // Keep the live result and Confirm in view while focus moves through the cards.
  const scroll=el('div','flood-seat-scroll')
  scroll.append(dialog.querySelector('h3'),grid)
  actions.before(scroll,notice)
  function paint(message){
   for(const [i,b] of cardButtons.entries()){
    const c=cards[i],matched=board.matched.includes(c.id)
    b.disabled=matched;b.dataset.matched=String(matched);b.setAttribute('aria-pressed',String(board.selected===c.id))
    b.textContent=(matched?'Matched ':'Choose ')+c.name+' / '+c.symbol
   }
   for(const b of symbolButtons)b.disabled=!board.selected
   confirm.disabled=board.matched.length!==6
   notice.textContent=message||board.matched.length+' / 6 matched. '+(board.selected?'Choose the selected person’s emblem.':'Choose an unmatched volunteer.')
  }
  function act(action){
   if(dialogKind!=='six-board'||busy)return
   const old=board;board=stepSeatBoard(board,action)
   if(board.solved){void advance('matched');return}
   const wrong=action.type==='match'&&board.attempts>old.attempts&&board.matched.length===old.matched.length
   paint(wrong?'That emblem does not match. Try again. '+board.matched.length+' / 6 matched.':'')
   if(action.type==='select')symbolButtons.find(b=>!b.disabled)?.focus()
   if(action.type==='match'&&!wrong){(cardButtons.find(b=>!b.disabled)??confirm).focus()}
  }
  paint('');cardButtons[0]?.focus()
 }
 function showSixReceipts(){
  showDialog('SIX NEW RECEIPTS','All six volunteers are physically present. Confirm arrival status without revealing private accounts.',[['Acknowledge six independent receipts',()=>void advance('acknowledge')]],'story')
  const list=el('div','flood-roster-list')
  for(const c of sixCards(sixGroup(state))){
   const row=el('section','flood-roster-card');row.append(el('h4','',c.name),el('p','',c.id==='birn'?'Arrived by his own choice. His witness account remains protected.':'Arrived by their own choice. Personal details remain private.'));list.append(row)
  }
  dialog.insertBefore(list,dialog.querySelector('.flood-choices'))
 }
 function appendWaterLedger(){
  const l=waterLedger(state),grid=el('div','flood-water-ledger')
  grid.setAttribute('aria-label','Reconciled issue ledger')
  for(const [label,value] of [['ORIGINAL LOTS',l.produced],['PUBLIC CLAIMS',l.publicLot],['RESTITUTION',l.transfer],['LIFT COMMITMENT',l.ballast],['UNASSIGNED / CREW',l.crew]]){
   const cell=el('section','flood-roster-card');cell.append(el('h4','',label),el('strong','',String(value)));grid.append(cell)
  }
  const note=el('p','flood-mosaic-note',l.allocated?'Each lot appears exactly once. Public claims are reserved, not yet issued.':'No lot assigned yet. The original issue is intact.')
  dialog.insertBefore(grid,dialog.querySelector('.flood-choices'));dialog.insertBefore(note,dialog.querySelector('.flood-choices'))
 }
 function showWaterLedger(){
  const x=beatPresentation[state.beatId],l=waterLedger(state)
  let line=x.line
  if(state.beatId==='water-allocation')line+=' '+(hasEffect(state,'public-first')?'You promised the neighborhood first.':'You promised the crew a share first.')
  if(state.beatId==='water-restitution')line+=' '+(issueResult(state).ivo==='helps'?'Ivo has kept helping, but the promise still matters.':'Ivo withdrew earlier; a real unassigned share may reconcile him.')
  if(state.beatId==='water-route-choice')line+=' '+(l.produced===2&&l.crew>=1?'The lift offer is available if you wish.':'The lift is unavailable without a second unassigned lot; the ramp remains available.')
  const choices=x.choices.filter(([,o])=>waterOutcomeAllowed(state,o))
  showDialog(x.speaker,line,choices.map(([label,o])=>[label,()=>void advance(o)]),'story')
  appendWaterLedger()
 }
 function showWaterSeven(){
  const x=beatPresentation[state.beatId],ids=waterRemainingIds(state)
  showDialog(x.speaker,x.line+' '+waterName(waterLead(state))+' helped Cal keep the same seven together.',x.choices.map(([label,o])=>[label,()=>void advance(o)]),'story')
  const list=el('div','flood-roster-list')
  for(const id of ids){
   const row=el('section','flood-roster-card');row.append(el('h4','',waterName(id)),el('p','',id==='birn'?'Sheltered in the quiet witness space; protected account.':'Sheltered in the raised gallery.'));list.append(row)
  }
  dialog.insertBefore(list,dialog.querySelector('.flood-choices'))
 }
 function showWaterBuddies(index=0){
  const pair=waterBuddyPairs(state)[index]
  if(!pair){void advance('confirmed');return}
  const person=waterName(pair.person),buddy=waterName(pair.buddy),other=waterName(pair.buddy==='cal'?waterLead(state):'cal')
  showDialog('VOLUNTARY COMPANION '+(index+1)+' / 2',person+' requests company from '+buddy+'. Respect their choice; no personal reason is recorded.',[
   ['Confirm '+(index===0?other:buddy),()=>index===0?showDialog('CONSENT CHECK','That is not the companion they requested.',[['Review the request',()=>showWaterBuddies(index)]],'story'):showWaterBuddies(index+1)],
   ['Confirm '+(index===0?buddy:other),()=>index===0?showWaterBuddies(index+1):showDialog('CONSENT CHECK','That is not the companion they requested.',[['Review the request',()=>showWaterBuddies(index)]],'story')]
  ],'story')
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
  if(beat==='lift-crossing'||beat==='water-lift-check'&&outcome==='ready'){hero.place(floodSpawn(state));camera.reset()}
  if(beat==='lift-crossing'||beat==='ramp-crossing')listenTime=0
  if(beat==='routing')startConvoy()
  if(['medical-agreement','release-consent','release-board','receipt-review','six-priority','six-manifest','six-pier','six-receipt','water-lamp','water-seven','water-restitution','water-lift-check','water-ramp','cross-guide'].includes(beat))prepareClinicCast(state)
  if(state.status==='playing')syncActor()
  if(beat==='rescue-delivery')venue.restoreSupply(true)
  if(beat==='drill-start')drillTime=0
  if(beat==='cross-guide-brief'){guide=createGuide();guideSupport=null}
  await save()
  if(state.status==='result'){
   const transition=consumeStoryResult(floodGraph,state,state.pending.key)
   if(transition.applied){state=transition.state;syncActor();prepareClinicCast(state);await save()}
  }
  busy=false
  if(state.status==='ended'){
   started=false
   showCompletion()
  }else if(['public-reply','crew-reply','cal-reply','nell-reply','sena-board-reply','nell-board-reply'].includes(state.beatId))interact()
  updateUI()
 }
 function interact(){
  if(busy||paused||modal||!started||state.status!=='playing')return
  const x=beatPresentation[state.beatId],p=venue.point(x.target)
  if(state.beatId==='cross-guide'){
   if(guideComplete(guide)){if(nearTarget(p))void advance('guided-'+waterLedger(state).support)}
   else guide=toggleGuide(guide)
   updateUI();return
  }
  if(!nearTarget(p)||(state.beatId==='drill-stop'&&drillTime<2.1))return
  if(state.beatId==='cross-guide-brief'){
   const l=waterLedger(state),support=l.support==='ivo'?'Ivo':'Tamsin'
   showDialog(x.speaker,x.line+' '+support+' has agreed to help. The '+l.route+' plan stays unchanged.',[[l.route==='ramp'?'Rehearse the ramp approach':'Rehearse the lift approach',()=>void advance(l.route)]],'story');return
  }
  if(state.beatId==='escort'&&!escortReady())return
  if(state.beatId==='clinic-arrival'&&convoyArrived!==18)return
  if(state.beatId==='witness-listen'&&listenTime<witnessDuration)return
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
  if(state.beatId==='release-consent'){showConsent();return}
  if(state.beatId==='issue-align'){showMosaic();return}
  if(state.beatId==='receipt-review'){showReceipts();return}
  if(state.beatId==='six-priority'){showReceipts(true);return}
  if(state.beatId==='six-sena-offer'||state.beatId==='six-omi-offer'){showSixOffer(state.beatId==='six-sena-offer'?'sena':'omi');return}
  if(state.beatId==='six-group-choice'){showSixOffer(null,true);return}
  if(state.beatId==='six-manifest'){showSeatBoard();return}
  if(state.beatId==='six-receipt'){showSixReceipts();return}
  if(state.beatId==='water-seven'){showWaterSeven();return}
  if(['water-allocation','water-restitution','water-route-choice','water-lift-check','water-terrace'].includes(state.beatId)){showWaterLedger();return}
  if(state.beatId==='water-buddies'){showWaterBuddies();return}
  const choices=state.beatId==='ferry-arrival'?[['Continue into Orra',endingForPledge(state)]]:
   state.beatId==='hall-stabilized'?[['Continue to the clinic',endingForSpeaker(state)]]:
   state.beatId==='discovery'?[['Open the outside line',endingForBoard(state)]]:state.beatId==='medical-agreement'?[['Confirm the medical agreement',hasEffect(state,'ada-disclosed')?'disclose':'observer']]:state.beatId==='issue-register'?[[hasEffect(state,'public-first')?'Remember the public-first pledge':'Remember the crew-first pledge',endingForPledge(state)]]:state.beatId==='signature-call'?[[signatureRoute(state)==='lift'?'Continue by the available lift':'Continue by the upper ramp',signatureRoute(state)]]:state.beatId==='witness-secure'?[[hasEffect(state,'nell-public-admission')?'Confirm the public record':'Confirm the sealed review',hasEffect(state,'nell-public-admission')?'public':'closed']]:x.choices
  const line=state.beatId==='speaker-choice'?x.line+' '+(hasEffect(state,'public-first')?'The neighborhood comes first, as you promised.':'The crew expects you to keep their promised share.'):state.beatId==='rusk'?x.line+' '+(hasEffect(state,'nell-account')?'Nell’s frank statement was already on record.':'Cal described the immediate danger; Maelin supplies the direct testimony.')+' '+(hasEffect(state,'sena-board')?'Sena independently confirmed the shelter record.':'Nell personally confirmed the shelter record.'):state.beatId==='issue-register'?x.line+' '+(hasEffect(state,'public-first')?'You chose the public issue first; I will help you honor it.':'You promised the crew a share first; I need you to remember us too.'):state.beatId==='release-intake'?x.line+' '+(hasEffect(state,'sena-board')?'Sena independently checked the consent ledger.':'Nell brings her personal roster to the care desk.'):state.beatId==='family-reunion'?x.line+' '+(hasEffect(state,'ada-disclosed')?'Your public name is now on the agreement.':'The independent witness has signed the public account.'):state.beatId==='issue-choice'?x.line+' '+(hasEffect(state,'public-first')?'Your public pledge remains recorded.':'Your earlier crew-first pledge means Ivo may withdraw if you stop at one.'):state.beatId==='signature-call'?x.line+' '+(issueResult(state).ivo==='helps'?'Ivo has offered to help preserve the record.':'Ivo has stepped away; Tamsin will manage the record herself.'):state.beatId==='ada-review'?x.line+' '+(hasEffect(state,'observer-required')?'The independent observer is present to authenticate both records.':'My disclosed name is already part of the public account.')+' '+(hasEffect(state,'cal-floor')?'Cal’s earlier statement independently supports the context.':'The earlier frank account and recorded call preserve the context.'):x.line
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
 if(state.status==='ended')showCompletion()
 else if(loaded?.kind==='previous')showDialog('CHECKPOINT RECOVERY','A prior valid generation was found. Continue in this session without changing the protected save, or return to the old campaign.',[['Continue session only',start],['Return to legacy Meridian',leave]])
 else showDialog('THE FLOOD DIVIDEND • CAMPAIGN PREVIEW',loaded?.state||migrated?'Continue your saved story in Orra.':'Orra, the last evening before the Reserve closes. Help the crew, make your promise, catch the ferry and reach the public hearing. This preview continues through Closing Bell, the raised clinic, dispatch office, The Second Issue, A Signature in the Rain, Six Seats, What the Water Takes and the dry pre-crossing rehearsal.',[[loaded?.state||migrated?'Continue story':'Begin story',start],['Return to legacy Meridian',leave]])
 const on=(target,event,fn)=>target.addEventListener(event,fn,{signal})
 on(window,'keydown',e=>{
  if(e.code==='Escape'){
   e.preventDefault()
   if(['story','mosaic','six-board'].includes(dialogKind)&&!busy){closeDialog();updateUI()}
   else if(dialogKind==='pause')resume()
   else if(!modal&&!paused)pause()
   return
  }
  if(dialogKind==='mosaic'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.code)){
   e.preventDefault();if(!e.repeat)handleMosaic(({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',Enter:'check'})[e.code]);return
  }
  if(modal&&e.code==='Tab'){
   const buttons=[...dialog.querySelectorAll('button:not(:disabled), .flood-cross-recap-scroll[tabindex="0"]')],first=buttons[0],last=buttons.at(-1)
   // A click on non-interactive dialog content can leave focus on the page.
   const active=document.activeElement
   if(first&&(!buttons.includes(active)||active===(e.shiftKey?first:last))){
    e.preventDefault();(e.shiftKey?last:first).focus()
   }
   return
  }
  if(modal||paused||!started||busy)return
  if(e.code==='KeyL'&&['c04-dispatch','c05-issue','c06-signature','c07-six-seats','c08-water','c09-crossing'].includes(state.chapterId)){e.preventDefault();if(!e.repeat)showTranscript();return}
  if(e.code==='KeyI'&&['c03-clinic','c04-dispatch','c05-issue','c06-signature','c07-six-seats','c08-water','c09-crossing'].includes(state.chapterId)){e.preventDefault();if(!e.repeat)showRoster();return}
  if(e.code==='KeyG'&&['routing','water-buddies','cross-guide'].includes(state.beatId)){e.preventDefault();if(!e.repeat&&(state.beatId!=='cross-guide'||!guideComplete(guide)))interact();return}
  if(e.code==='Space'&&state.beatId==='cross-guide'){e.preventDefault();guide=pauseGuide(guide);updateUI();return}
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
  hero.setCarry(carry||state.beatId==='issue-display')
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
  if(state.beatId==='cross-guide'){
   if(started&&!modal&&!paused&&!busy)guide=stepGuide(guide,dt,hero.p,hero.ground,hero.locomotion.actualSpeed)
   const support=guideSupport??=(waterLedger(state).support==='ivo'?clubIvo:clubTamsin),[x,y,z]=guidePosition(guide)
   const newX=x-.9,travel=Math.abs(newX-support.g.position.x)
   if(travel>.0001){
    support.g.position.set(newX,y,z-1.1);support.collider.setTranslation({x:newX,y:y+.85,z:z-1.1});support.g.rotation.y=Math.PI/2
   }
   support.speed=travel/Math.max(dt,.001)
  }
  if(started&&!modal&&!paused&&!busy&&state.beatId==='clinic-arrival')tickConvoy(dt)
  if(state.beatId==='witness-listen')listenTime=witnessStep(listenTime,dt,nearTarget(venue.point('witness-listen')),started&&!paused&&!modal&&!busy)
  camera.update(dt,hero,null,cfg)
  for(const {a,seated,name,g,speed} of cast){
   const visible=distance(g.position,hero.p)<25&&!(name==='Nell Oris'&&playingActor==='nell')&&!(name==='Tamsin Breck'&&playingActor==='tamsin')&&!(name==='Ivo Pell'&&playingActor==='ivo')
   g.visible=visible
   if(!visible)continue
   const speaking=modal&&dialogSpeaker===name.toUpperCase()
   a.animate(dt,speed, false,true,0,0,false,seated?'sit':speaking?'talk':null);a.face?.update(dt,speaking?'speaking':'idle')
  }
  venue.update(storyTarget(state),t,carry,hero,state.beatId==='drill-stop',drillTime,drillTime>=2.1,hasEffect(state,'safe-stop'),Math.min(1,braceTime/2.4),hasEffect(state,'partition-safe'),hasEffect(state,'partition-safe'))
  venue.updateIssue(state,hero,t);venue.updateWater(state,hero,t);venue.updateCrossing(state,guide,hero)
  if(import.meta.env.DEV&&['c05-issue','c06-signature','c07-six-seats','c08-water','c09-crossing'].includes(state.chapterId)){ui.dataset.seal=venue.seal.position.toArray().map(x=>x.toFixed(3)).join(',');ui.dataset.secondSeal=String(venue.secondSeal.visible)}
  const hidden=!started||modal||paused
  v.renderStory(dt,hero.p.z<-22&&hero.p.z>-46,hidden)
  if(!hidden)v.frameTime(dt*1000,true)
  updateUI()
 }
}
