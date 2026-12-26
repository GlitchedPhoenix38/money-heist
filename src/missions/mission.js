import {crewReport,outsideReport} from './coordination.js'
import {Vector3} from 'three'
import {missionCatalog} from './catalog.js'
import {storyChapter,storyProgress,linkedBriefing,chapterCaption,linkedGreeting} from './story-flow.js'
import {definitions} from './definitions.js'
import {finishAndReward,reconcileLegacyFinish} from './rewards.js'
import {resolveLegacyStart} from '../story/legacy.js'
import {saveWarning} from '../ui/recovery.js'
import {decisionLine,missionFilmFrames,missionFilmName,missionFilmCaption} from './choice-presentation.js'
import {memoryTram} from './transit.js'
import {operationHistory,consequenceLine} from './operation-history.js'
import {campaignArchive} from './epilogue.js'
import {claimTimedBonus} from './timing.js'
import {kits} from '../training/config.js'
import {collection} from './collection.js'
import {director} from './director.js'
import {phaseLifecycle} from './lifecycle.js'
import {missionHUD} from './hud.js'
import {challenge} from './challenge.js'
import {clockShift,clockRoom} from '../interactions/clock-shift.js'
import {clockField} from '../rendering/clock-field.js'
import {memoryRide} from '../interactions/memory-ride.js'
import {rideMemory} from '../rendering/ride-memory.js'
import {ridePanel} from '../ui/memory-ride.js'
import {observatoryLink} from '../interactions/observatory-link.js'
import {observatoryView} from '../rendering/observatory-link.js'
import {memoryRescue} from '../interactions/memory-rescue.js'
import {rescueMemories} from '../rendering/rescue-memories.js'
import {compactOpening} from './onboarding.js'
import {finaleResumePosition,finaleRecapIds,finaleRecapFrames,completeFinaleRecap,finaleArtwork} from './finale-payoff.js'
import {finaleArtworkView} from '../rendering/finale-artwork.js'
import {eclipsePath} from '../interactions/eclipse-path.js'
import {eclipsePathView} from '../rendering/eclipse-path.js'
import {researchAssembly,assemblyZone} from '../interactions/research-assembly.js'
import {researchAssemblyView} from '../rendering/research-assembly.js'
import {tideBalance,tideStation} from '../interactions/tide-balance.js'
import {tideBalanceView} from '../rendering/tide-balance.js'
import {perspectiveScene,perspectiveReady,workshopBranch} from '../interactions/crew-perspectives.js'
import './mission.css'

export async function mission({v,cfg,hero,actor,camera,cast,audio,explore,phys,sim,kit,board,battle,fx,keys,crewControl,rewards,lock,show,signal,interruptInput=()=>{},touchEnabled}){
 const catalog=missionCatalog(definitions),history=operationHistory(definitions)
 catalog.recoverFinishes((run,journal)=>reconcileLegacyFinish(run,journal,rewards,history).ok)
 rewards?.recover(catalog.entries.filter(e=>!e.recoveryPending))
 let run=catalog.selected,lastAward=0,tram=null
 const hud=missionHUD(cfg,cast,audio,()=>run,touchEnabled),cam=v.camera
 const props=await collection(v.scene,run.def,cfg)
 if(signal?.aborted){props.dispose();throw signal.reason}
 const film=director(cam,hud.say,cfg),lifecycle=phaseLifecycle(transition)
 const target=new Vector3(),square={p:new Vector3(0,0,10),rig:{visible:true},skyline:true}
 let placementIssue='',placementAdjusted=false
 let time=0,active=false,near=null,cinema='',level,focus,viewpoint,continuous=false,linked=false,clockTask=null,clockView=null,clockStatus=null,ride=null,rideView=null,rideUI=null,rideStatus=null,rideArrival=false,observatoryTask=null,observatoryScene=null,rescueTask=null,rescueScene=null,rescueStatus=null,tideTask=null,tideScene=null,tideStatus=null,assemblyTask=null,assemblyScene=null,assemblyStatus=null,eclipseTask=null,eclipseScene=null,eclipseStatus=null,finaleScene=null,finaleArt=null
 const puzzle=challenge(audio,solved=>{
   if(solved)complete(run.current())
   keys.clear();lock()
 })
 const motionPreference=matchMedia('(prefers-reduced-motion: reduce)')
 function resetClock(){if(clockTask&&active)props.root.visible=true;clockTask=null;clockStatus=null;clockView?.hide()}
 function closeRide(restoreCamera=false){
   if(ride&&active){props.root.visible=true;hero.rig.visible=true}
   ride=null;rideStatus=null;rideUI?.hide();rideView?.hide();tram?.stop();viewpoint=null
   keys.clear()
   if(restoreCamera&&active){camera.update(.25,hero,null,cfg);hud.notify('Returned to the carriage entrance.');lock()}
 }
 function startRide(obj){
   const plan=run.transit
   if(!phys.standingAt(new Vector3(...plan.arrival))){hud.notify('The memory arrival is not clear yet. Try again.');return}
   interruptInput();ride=memoryRide(run.choices['memory-choice'],run.data.level);rideStatus=ride.state()
   tram??=memoryTram(v.scene);rideView??=rideMemory(v.scene)
   rideUI??=ridePanel(side=>ride?.focus(side),()=>closeRide(true))
   tram.start(plan,motionPreference.matches);viewpoint=tram.subject
   props.root.visible=false;hero.rig.visible=false;near=null;keys.clear()
   if(document.pointerLockElement)document.exitPointerLock()
   rideUI.show();rideUI.update(rideStatus)
 }
 function updateRide(dt){
   run.data.elapsed+=dt
   const plan=run.transit,still=motionPreference.matches
   rideStatus=ride.tick(dt)
   tram.seek(rideStatus.progress,still);rideView.update(tram,plan,rideStatus,still)
   // A carriage-relative camera shows the memory windows and the moving city.
   const p=tram.root.position,axis=new Vector3(...plan.end).sub(new Vector3(...plan.start)).normalize(),right=new Vector3(axis.z,0,-axis.x)
   cam.position.copy(p).addScaledVector(axis,-6.8).addScaledVector(right,still?4.5:5.2);cam.position.y+=4.2
   cam.lookAt(p.x,p.y+1.25,p.z);cam.fov=58;cam.updateProjectionMatrix()
   rideUI.update(rideStatus)
   if(rideStatus.done){const obj=run.current();closeRide();camera.update(.25,hero,null,cfg);rideArrival=true;complete(obj);rideArrival=false;lock()}
 }
 function clearObservatory(){observatoryTask=null;observatoryScene?.hide()}
 function clearRescue(){rescueTask=null;rescueStatus=null;rescueScene?.hide()}
 function clearTide(){tideTask=tideStatus=null;tideScene?.hide()}
 function clearAssembly(){assemblyTask=assemblyStatus=null;assemblyScene?.hide()}
 function clearEclipse(){eclipseTask=eclipseStatus=null;eclipseScene?.hide()}
 function reset(){
   placementIssue='';placementAdjusted=false
   interruptInput()
   finaleScene?.hide();finaleArt=null;clearEclipse();clearAssembly();clearTide();clearRescue();clearObservatory();closeRide();rideArrival=false;resetClock();crewControl?.reset();lifecycle.reset();lastAward=0;tram?.stop()
   keys.clear();sim.stop();kit.update(sim);board.toggle(false)
   battle.visible=false;fx.reset();props.reset();film.stop();puzzle.close()
   active=false;continuous=false;linked=false;cinema='';near=focus=viewpoint=null
   props.root.visible=false;cast.direct(false);hud.toggle(false)
 }
 function place(point,angle=0){
   let placement
   try{placement=hero.place(point,angle+Math.PI)}catch(error){
     if(error.message!=='No collision-safe local player reset position')throw error
   }
   if(!placement||!placement.local){
     placementIssue='The checkpoint position is blocked and no nearby safe floor is clear. Your saved progress has not been overwritten. Retry the checkpoint or restart the chapter.'
     show('Mission failed');return false
   }
   placementAdjusted=!placement.accepted
   camera.reset();camera.face(angle);hero.rig.visible=true
   camera.update(.25,hero,null,cfg)
   if(placementAdjusted)hud.notify('Position adjusted to nearby clear floor.')
   return true
 }
 function save(){
   // Never persist a temporary perspective in the v1 Wren checkpoint.
   crewControl?.reset()
   run.save(hero.p.toArray(),cast.snapshot())
   const warning=saveWarning(run.saveStatus,run.recoveryPending);if(warning)hud.notify(warning)
 }
 function movie(name,caption,done){
   interruptInput();keys.clear();near=null;cinema=name
   if(run.transit?.film===name){tram??=memoryTram(v.scene);tram.start(run.transit,matchMedia('(prefers-reduced-motion: reduce)').matches)}else tram?.stop()
   if(document.pointerLockElement)document.exitPointerLock()
   const actualCaption=missionFilmCaption(run,name)??caption
   let shots=name==='finale-recap'?finaleRecapFrames(run,history):missionFilmFrames(run,name)
   if(continuous&&name==='briefing'){if(linked)shots=linkedBriefing(run.def,shots);else if(run.def.id==='crimson-dawn')shots=compactOpening(shots)}
   film.play(missionFilmName(run,name),continuous?chapterCaption(run.def,name,actualCaption):actualCaption,shots,lifecycle.once(()=>{
     cinema='';viewpoint=null;tram?.stop();hud.clearLine();keys.clear()
     done()
   }))
 }
 function arrive(){
   const {runtime,captions,title}=run.def
   cast.direct(true,[[runtime.lead,...run.route[0].at,.18],...(run.castPositions??[])])
   if(!place(runtime.spawn))return
   save()
   movie('arrival',captions.arrival,()=>{const greeting=linkedGreeting(run,continuous,linked);if(greeting)complete(greeting);else hud.notify(title);lock()})
 }
 function encounter(){
   const staging=run.def.runtime.encounters[run.current().id]
   if(!place(run.data.position,staging.angle))return false
   sim.start({preset:level,stage:staging.stage})
   Object.assign(sim,{hp:run.data.hp,slot:run.data.slot,ammo:[...run.data.ammo],sideSign:1,pitch:camera.pitch})
   sim.forward=sim.side=0
   board.toggle(true);battle.visible=true;fx.spawn(sim.bots);kit.update(sim)
   hud.notify(touchEnabled?.()?'Hold Focus to focus   •   Pulse':'Hold F to focus   •   Left mouse to pulse')
   return true
 }
 function select(id){
   if(active||!catalog.select(id))return false
   run=catalog.selected;props.select(run.def);square.p.fromArray(run.def.runtime.skyline)
   return true
 }
 function begin(index,restore=false,story=continuous,bridge=false,replay=restore?(!story&&run.replaying):(!story&&run.best>0)){
   reset();continuous=story;linked=bridge;square.p.fromArray(run.def.runtime.skyline);active=true;hero.reset();camera.reset();explore.reset()
   props.root.visible=true;hud.toggle(true)
   if(restore&&(replay?run.replaySaved:run.mainSaved)){
     const data=run.restore({replay})
     level=run.def.levels[data.level]
     cast.direct(true,data.crew)
     if(data.done.includes(run.def.runtime.doorAfter))explore.open()
     if(!place(run.def.runtime.finalePayoff?finaleResumePosition(run.current()?.id,data.position):data.position))return
     lifecycle.start(run,true)
   }else{
     index??=run.data?.level??1
     level=run.def.levels[index]
     run.begin(index,{hp:level.tolerance,slot:rewards?.preferredSlot??0,ammo:kits.map(k=>k.capacity)},{replay})
     const first=run.route[0]
     cast.direct(true,[[run.def.runtime.lead,...first.at,0],...(run.castPositions??[])]);save()
     cast.direct(true);hero.rig.rotation.y=Math.PI
     hero.rig.visible=true
     lifecycle.start(run)
   }
   if(!placementIssue)show('Game')
 }
 function launch(intent,{selectedId=run.def.id,difficulty=run.data?.level??1,resume=false}={}){
   const target=resolveLegacyStart(catalog.entries,{intent,selectedId,difficulty,resume})
   if(target.kind!=='operation')return false
   reset()
   if(!select(target.operationId))return false
   begin(target.difficulty,target.resume,intent==='story',intent==='story'&&!target.resume&&!!run.def.after,intent==='replay')
   return true
 }
 function retry(restart=false){
   const intent=continuous?'story':run.replaying?'replay':'standalone'
   // Retrying an active story must target its current chapter even if its
   // completion has already been recorded during the exit film.
   const target=resolveLegacyStart(catalog.entries,{
     intent:intent==='story'?'standalone':intent,selectedId:run.def.id,
     difficulty:run.data.level,resume:!restart
   })
   if(target.kind!=='operation')return false
   begin(target.difficulty,target.resume,intent==='story',false,intent==='replay')
   return true
 }
 function startStory(index){return launch('story',{difficulty:index})}
 function continueStory(finishedId,difficulty){
   const target=storyChapter(catalog.entries,finishedId)
   if(!target)return false
   // Existing chapter saves win over a new run, and the per-chapter best
   // written before the cinematic makes reload between chapters safe.
   reset()
   if(!select(target.def.id))return false
   begin(difficulty,target.saved,true,!target.saved)
   return true
 }
 function complete(obj,value){
   if(crewControl&&crewControl.id!=='wren')return
   const timer=run.def.runtime.timer
   if(!run.available(obj))return
   const transit=run.transit?.boarding===obj.id?run.transit:null
   if(transit&&!phys.standingAt(new Vector3(...transit.arrival))){hud.notify('The memory arrival is not clear yet. Try again.');return}
   const bonus=claimTimedBonus(run,obj)
   if(!(obj.type==='choice'?run.choose(obj.id,value):run.emit(obj.type,obj.id)))return
   near=null
   props.take(obj.id)
   audio.reward(obj.value?'loot':'objective')
   hud.notify('✓   '+obj.text+(obj.value?'    +'+obj.value+' PTS':'')+(bonus?'    +'+run.def.bonus+' PTS':''),true)
   const line=run.def.runtime.finalePayoff&&obj.id==='aster'?decisionLine(obj,value):consequenceLine(history,run.def,obj.id,decisionLine(obj,value));if(line)hud.say(...line)
   if(obj.id===timer?.start)run.data.remaining=level.seconds
   if(transit&&!place(transit.arrival,transit.yaw))return
   if(run.current())save()
   lifecycle.advance(run)
 }
 function transition({kind,to,entryFilm}){
   const {captions,films}=run.def
   if(kind==='begin'){
     movie('briefing',captions.briefing,arrive)
     return
   }
   if(kind==='restore'){
     if(to.objectiveType==='encounter'&&!encounter())return
     hud.notify(placementAdjusted?'Checkpoint restored at nearby clear floor.':'Checkpoint restored')
     return
   }
   if(kind==='complete'){
     lastAward=finishAndReward(run,rewards,history)
     movie('finale',captions.finale,()=>{
       const [, ,end,look]=missionFilmFrames(run,'finale').at(-1)
       viewpoint=square;cam.position.fromArray(end);cam.lookAt(...look)
       audio.reward('win')
       if(run.saveStatus==='saved'&&continuous&&continueStory(run.def.id,run.data.level))return
       show('Mission completed')
     })
     return
   }
   const ready=()=>{
     if(to.objectiveType==='encounter'&&!encounter())return
     lock()
   }
   if(entryFilm&&!(rideArrival&&entryFilm===run.transit?.film))movie(entryFilm,captions[entryFilm],ready)
   else if(rideArrival)ready()
   else if(to.objectiveType==='encounter')ready()
 }
 function key(e){
   if(ride)return rideUI.key(e)
   if(film.active){
     if(e.code==='Space'||e.code==='Enter'){e.preventDefault();film.skip();return true}
     return e.code!=='Escape'
   }
   if(puzzle.open){puzzle.key(e);return true}
   if(run.def.runtime.perspectiveScenes?.includes(run.current()?.id)&&e.code==='KeyE'){
     const obj=run.current(),spec=perspectiveScene(obj.id)
     if(!perspectiveReady(obj.id,crewControl?.id,hero.p,hero.ground)){
       hud.notify('Switch to '+spec.role+' and approach the marked memory.');return true
     }
     interruptInput();keys.clear()
     puzzle.showChoice(spec,lifecycle.once(value=>{
       if(active&&run.current()===obj&&value!==null){crewControl.reset();complete(obj);hud.notify(spec.responses[value])}
       keys.clear();lock()
     }))
     if(document.pointerLockElement)document.exitPointerLock()
     return true
   }
   if(assemblyTask&&e.code==='KeyE'){
     const result=assemblyTask.act(crewControl?.id??'wren',hero.p,hero.ground)
     if(result==='carry')hud.notify('Carry the piece to the display.')
     else if(result==='installed'){crewControl?.reset();hud.notify('Piece installed. Return to the next perspective.')}
     else if(result==='complete'){clearAssembly();complete(run.current())}
     else hud.notify('Use the marked position with the indicated crew member.')
     return true
   }
   if(observatoryTask&&e.code==='KeyE'){
     if(near?.optional&&crewControl?.id==='wren'){complete(near);return true}
     if(observatoryTask.activate(crewControl?.id??'wren',hero.p,hero.ground)){
       const s=observatoryTask.state()
       if(s.done){clearObservatory();crewControl?.reset();complete(run.current())}
       else hud.notify('Viewpoint linked. Approach Lumen and switch crew.')
       return true
     }
     hud.notify('Use the indicated station as the correct crew member.');return true
   }
   if(crewControl&&crewControl.id!=='wren')return ['KeyE','KeyV','KeyH','KeyT'].includes(e.code)
   const escort=run.def.runtime.escort
   if(escort&&e.code==='KeyV'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&run.current()?.id===escort.objective){
     const vale=cast.active.get(escort.crew)
     if(vale&&vale.p.z>.9&&hero.p.z>0)
       hud.notify(cast.toggleHold()?'Vale · Holding here':'Vale · Following to the doors')
     else hud.notify('Vale · At the entrance')
     return true
   }
   if(e.code==='KeyT'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
     if(!e.repeat&&!hud.speaking){const report=outsideReport(run,active&&!sim.active);if(report)hud.sayRemote(report)}
     return true
   }
   if(e.code==='KeyH'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
     if(!e.repeat&&!hud.speaking){
       const report=crewReport(run,sim,hero.p)
       if(report&&cast.active.has(report[0]))hud.say(...report)
     }
     return true
   }
   if(e.code==='KeyE'&&near){
     if(run.def.runtime.finalePayoff&&finaleRecapIds.includes(near.id)){
       movie('finale-recap',run.def.captions['finale-recap'],()=>{
         const completed=completeFinaleRecap(run)
         if(completed.length){for(const o of completed)props.take(o.id);hud.notify('✓  Recovered city stories united',true);audio.reward('objective');save();lifecycle.advance(run)}
         lock()
       });return true
     }
     if(run.def.runtime.eclipsePath===near.id){
       if(eclipseTask?.toggle(hero.p,hero.ground))hud.notify(eclipseTask.state().name+' revealed')
       return true
     }
     if(run.def.runtime.tideBalance===near.id){
       if(!e.repeat&&tideTask?.cycle(hero.p,hero.ground))hud.notify('Light: '+tideTask.state().modeName)
       return true
     }
     if(run.def.runtime.workshopBranch===near.id){
       const obj=run.current(),branch=workshopBranch(run.choices.promise)
       if(branch&&hero.ground&&target.fromArray(branch.at).distanceTo(hero.p)<1.45){complete(obj);hud.say(...branch.line)}
       return true
     }
     if(run.def.runtime.memoryRescue&&near.id==='unite'){
       if(rescueTask?.start(hero.p,hero.ground))hud.notify('Stay beside the mural until both memories settle.')
       else if(!rescueStatus?.reunion)hud.notify('Wait for both memories to catch up at the mural.')
       return true
     }
     if(run.def.runtime.observatoryLink===near.id){hud.notify('Step onto the upper deck to link the stations.');return true}
     if(run.transit?.boarding===near.id){startRide(near);return true}
     if(near.type==='choice'){
       const obj=near;interruptInput();keys.clear()
       puzzle.showChoice(obj,lifecycle.once(value=>{if(active&&run.current()===obj&&value!==null)complete(obj,value);keys.clear();lock()}))
       if(document.pointerLockElement)document.exitPointerLock()
     }else if(near.type==='puzzle'){
       if(run.def.runtime.puzzles[near.id]==='clock-shift'){
         clockTask=clockShift(run.data.level);clockStatus=clockTask.state(motionPreference.matches)
         clockView??=clockField(v.scene);clockView.update(clockStatus,cfg.fx);props.root.visible=false;near=null
         hud.notify('Step into the light and hold position. Follow it when it moves.');return true
       }
       interruptInput();keys.clear();puzzle.show(run.def.runtime.puzzles[near.id],run.data.level,level.rings,near.id===run.def.runtime.timer?.end,{hasTicket:run.data.done.includes('ticket'),record:run.choices.record,approach:run.choices.clarify,hasRecordClue:run.data.done.includes('catalogue-clue')||run.data.done.includes('letter-clue')})
       if(document.pointerLockElement)document.exitPointerLock()
     }else complete(near)
     return true
   }
   return false
 }
 function aim(dt){
   if(!keys.has('KeyF')){focus=null;return}
   if(!focus?.hp)focus=sim.bots.pool.find(a=>a.active&&a.hp)
   if(focus)camera.focus(dt,hero.p,focus.p)
 }
 function update(dt){
   const data=run.data
   hud.tick(dt)
   if(ride){updateRide(dt);return}
   if(film.active){
     if(tram?.active)tram.tick(dt)
     viewpoint=tram?.active?tram.subject:cinema==='finale'&&film.index===run.def.runtime.skylineShot?square:null
     actor.animate(dt,0,false,true,0,0,false,cinema==='finale'?'talk':'')
     film.frame(dt)
   }else{
     film.release(dt)
     const linkedObjective=run.current()
     if(run.def.runtime.finalePayoff&&data.done.includes('restore')){
       finaleArt??=finaleArtwork(run.choices['final-promise'],history);finaleScene??=finaleArtworkView(v.scene);finaleScene.update(finaleArt)
     }else if(finaleScene)finaleScene.hide()
     if(run.def.runtime.perspectiveScenes?.includes(linkedObjective?.id)&&run.crewScope?.contains(hero.p)){
       const spec=perspectiveScene(linkedObjective.id),role=crewControl?.id??'wren',rightRole=role===spec.role
       const display=rightRole?{...linkedObjective,at:spec.at,text:spec.prompt}:{...linkedObjective,text:'Switch to '+spec.role+' (X) to experience their point of view'}
       data.elapsed+=dt;near=rightRole&&perspectiveReady(linkedObjective.id,role,hero.p,hero.ground)?{...linkedObjective,prompt:spec.prompt}:null
       hud.update(dt,cam,hero.p,sim,near,false,{...display,crewName:role.toUpperCase()})
       props.update(dt,time,run,false);time+=dt;return
     }
     if(linkedObjective?.id===run.def.runtime.researchAssembly&&assemblyZone(hero.p)){
       assemblyTask??=researchAssembly();assemblyScene??=researchAssemblyView(v.scene)
       const role=crewControl?.id??'wren',s=assemblyStatus=assemblyTask.state(role)
       assemblyScene.update(s,hero.p);data.elapsed+=dt;near=null
       if(assemblyTask.nearby(role,hero.p,hero.ground))near={...linkedObjective,at:s.at,prompt:s.index===2?'Join the artwork':s.carrying?'Install '+s.name:'Carry '+s.name}
       const where=role===s.role?s.carrying?'Carry to the display':s.name:'Switch to '+s.role+' (X)'
       hud.update(dt,cam,hero.p,sim,near,false,{...linkedObjective,crewName:role.toUpperCase(),at:s.at,text:'Construction '+s.index+' / 2 · '+where})
       props.update(dt,time,run,false);time+=dt;return
     }
     if(assemblyTask){clearAssembly();crewControl?.reset();hud.notify('Return to the lab to restart construction.')}
     if(run.def.runtime.researchAssembly&&data.done.includes('paired')&&['archive-choice','lattice','return'].includes(linkedObjective?.id)){
       assemblyScene??=researchAssemblyView(v.scene);assemblyScene.update({index:2,done:true},hero.p)
     }else if(assemblyScene&&!assemblyTask)assemblyScene.hide()
     if(linkedObjective?.id===run.def.runtime.observatoryLink&&run.crewScope?.contains(hero.p)){
       if(!observatoryTask){observatoryTask=observatoryLink(run.choices['memory-choice']);observatoryScene??=observatoryView(v.scene)}
       const s=observatoryTask.state(),role=crewControl?.id??'wren'
       observatoryScene.update(s)
       data.elapsed+=dt;near=null
       if(observatoryTask.nearby(hero.p,hero.ground)&&role===s.role)near={...linkedObjective,at:s.at,prompt:'Link '+s.name}
       if(role==='wren')for(const a of run.def.objectives){if(a.optional&&a.at&&run.available(a)&&target.fromArray(a.at).distanceTo(hero.p)<1.95&&hero.ground)near=a}
       const prompt=role===s.role?'Activate '+s.name:s.role==='lumen'?'Approach Lumen and switch crew (X).':'Return to Wren (X).'
       hud.update(dt,cam,hero.p,sim,near,false,{...linkedObjective,crewName:role.toUpperCase(),at:s.at,text:'Optical link '+(s.index+1)+' / '+s.count+' · '+prompt})
       props.update(dt,time,run,false);time+=dt;return
     }
     if(observatoryTask){clearObservatory();crewControl?.reset();hud.notify('Return to the upper gallery to restart the link.')}
     if(crewControl&&crewControl.id!=='wren'){
       const scope=run.crewScope
       if(!scope?.contains(hero.p)||sim.active||puzzle.open){crewControl.reset();hud.notify('Returned to Wren')}
       near=null;hud.update(dt,cam,hero.p,sim,null);props.update(dt,time,run,false);return
     }
     data.elapsed+=dt
     if(run.def.runtime.timer&&data.remaining>0&&!data.done.includes(run.def.runtime.timer.end)){
       const prev=data.remaining
       data.remaining=Math.max(0,prev-dt)
       if(!data.remaining||prev>10&&data.remaining<=10){
         audio.chime(0,'miss')
         hud.notify(data.remaining?'Ten seconds left for bonus':'Bonus expired   /   Keep tuning')
       }
     }
     if(puzzle.open)puzzle.time(data.remaining)
     if(sim.active&&sim.ending&&sim.fade>1.1){
       if(!sim.hp){audio.reward('fail');show('Mission failed');return}
       Object.assign(data,{hp:sim.hp,arcade:sim.score,slot:sim.slot,ammo:[...sim.ammo]})
       sim.stop();board.toggle(false);battle.visible=false;kit.update(sim);fx.reset()
       const angle=run.def.runtime.encounters[run.current().id].afterAngle
       camera.reset();camera.face(angle);hero.rig.rotation.y=angle+Math.PI
       complete(run.current())
     }
     const o=run.current()
     near=null
     if(!o||film.active)return
     if(o.id===run.def.runtime.eclipsePath){
       eclipseTask??=eclipsePath(data.level,run.choices.choice);eclipseScene??=eclipsePathView(v.scene)
       eclipseStatus=eclipseTask.tick(hero.p,hero.ground);eclipseScene.update(eclipseStatus)
       if(eclipseStatus.done){clearEclipse();complete(o);return}
       if(eclipseTask.canSwitch(hero.p,hero.ground))near={...o,prompt:'Reveal alternate ribbon'}
       for(const a of run.def.objectives)if(a.optional&&a.at&&run.available(a)&&target.fromArray(a.at).distanceTo(hero.p)<1.35&&hero.ground&&!near)near=a
       const s=eclipseStatus
       hud.update(dt,cam,hero.p,sim,near,false,{...o,at:s.at,text:'Ribbon '+(s.stage+1)+' / 2 · '+s.name+' · '+(s.armed?'Follow the glowing path':'Return to the last lit corner')})
       props.update(dt,time,run,false);time+=dt;return
     }else if(eclipseTask)clearEclipse()
     if(o.id===run.def.runtime.tideBalance){
       tideTask??=tideBalance(data.level,run.choices.protection);tideScene??=tideBalanceView(v.scene)
       tideStatus=tideTask.tick(dt,hero.p,hero.ground);tideScene.update(tideStatus)
       if(tideStatus.done){clearTide();complete(o);return}
       if(tideTask.nearby(hero.p,hero.ground))near={...o,prompt:'Share light → '+tideStatus.nextName}
       for(const a of run.def.objectives)if(a.optional&&a.at&&run.available(a)&&target.fromArray(a.at).distanceTo(hero.p)<1.25&&hero.ground&&!near)near=a
       const pct=tideStatus.charge.map(v=>Math.round(v*100)+'%'),surge=tideStatus.surge===0?'Harbor':'Mosaic'
       hud.update(dt,cam,hero.p,sim,near,false,{...o,at:tideStation,text:'Harbor '+pct[0]+' / Mosaic '+pct[1]+' · Tide: '+surge+' · '+tideStatus.modeName+' | Share above 73%'})
       props.update(dt,time,run,false);time+=dt;return
     }else if(tideTask)clearTide()
     if(run.def.runtime.memoryRescue&&data.done.includes('fragment-one')&&!data.done.includes('unite')){
       rescueTask??=memoryRescue(data.level);rescueScene??=rescueMemories(v.scene)
       rescueStatus=rescueTask.tick(dt,hero.p,hero.ground,[true,data.done.includes('fragment-two')]);rescueScene.update(rescueStatus,motionPreference.matches)
       if(rescueStatus.done&&o.id==='unite'){clearRescue();complete(o);return}
     }else if(rescueTask)clearRescue()
     if(clockTask){
       if(!clockRoom(hero.p)){resetClock();hud.notify('Return to the clock to restart the time field.')}
       else{
         const prior=clockStatus.index
         clockStatus=clockTask.tick(dt,hero.p,hero.ground,motionPreference.matches)
         if(clockStatus.done){resetClock();complete(o);return}
         clockView.update(clockStatus,cfg.fx)
         if(prior!==clockStatus.index)hud.notify(clockStatus.name+' light awakened')
         const status=clockStatus
         hud.update(dt,cam,hero.p,sim,null,false,{...o,at:status.at,text:status.name+' '+(status.index+1)+' / '+status.count+' · '+Math.floor(status.charge*20)*5+'% | '+status.description})
         time+=dt;return
       }
     }
     const chosenBranch=run.def.runtime.workshopBranch===o.id?workshopBranch(run.choices.promise):null
     const effective=chosenBranch?{...o,at:chosenBranch.at,text:chosenBranch.text,prompt:chosenBranch.prompt}:o
     if(effective.at){
       const d=target.fromArray(effective.at).distanceTo(hero.p)
       if(o.type==='reach'||o.type==='finish'){
         if(d<(o.type==='finish'?.94:2)&&hero.ground){complete(o);return}
       }else if(d<(effective.radius??2.26)&&hero.ground)near=effective
       for(const a of run.def.objectives){
         if(a.optional&&a.at&&run.available(a)&&target.fromArray(a.at).distanceTo(hero.p)<1.95&&hero.ground)near=a
       }
     }
     const rescueHint=rescueStatus&&o.id==='unite'?{...o,text:rescueStatus.reunion?'Memories settling · '+Math.floor(rescueStatus.charge*20)*5+'%':'Guide both to the mural · '+rescueStatus.memories.filter(Boolean).map(m=>m.name+' '+Math.ceil(m.distance)+'m').join(' / ')}:null
     hud.update(dt,cam,hero.p,sim,near,!!outsideReport(run,!sim.active),rescueHint??(chosenBranch?effective:null))
   }
   time+=dt
   props.update(dt,time,run,cinema==='finale')
 }
 function renderMode(){
   document.body.classList.toggle('rolling',film.active)
   document.body.classList.toggle('solving',puzzle.open||!!ride)
 }
 return {get run(){return run},get entries(){return catalog.entries},get hasResume(){return !!catalog.resume},
   resume(){const saved=catalog.resume;return saved?launch('standalone',{selectedId:saved.def.id,resume:true}):false},
   launch,retry,
   select,reset,begin,startStory,get placementIssue(){return placementIssue},get storyProgress(){return storyProgress(catalog.entries)},get continuous(){return continuous},get finaleArtwork(){return finaleArt?structuredClone(finaleArt):null},get eclipsePath(){return eclipseStatus?structuredClone(eclipseStatus):null},get researchAssembly(){return assemblyStatus?structuredClone(assemblyStatus):null},get tideBalance(){return tideStatus?structuredClone(tideStatus):null},get rescueMemories(){return rescueStatus?structuredClone(rescueStatus):null},get perspectiveActive(){return !!run.def.runtime.perspectiveScenes?.includes(run.current()?.id)},get observatoryLink(){return observatoryTask?.state()??null},get memoryJourney(){return rideStatus?{...rideStatus}:null},get clockChallenge(){return clockStatus?{...clockStatus,at:clockStatus.at?.slice()}:null},update,key,aim,renderMode,dispose(){finaleScene?.dispose();finaleScene=finaleArt=null;eclipseScene?.dispose();eclipseScene=eclipseTask=eclipseStatus=null;assemblyScene?.dispose();assemblyScene=assemblyTask=assemblyStatus=null;tideScene?.dispose();tideScene=tideTask=tideStatus=null;rescueScene?.dispose();rescueScene=rescueTask=rescueStatus=null;observatoryScene?.dispose();observatoryScene=observatoryTask=null;rideUI?.dispose();rideView?.dispose();rideUI=rideView=ride=null;clockView?.dispose();clockView=null;clockTask=clockStatus=null;tram?.dispose();tram=null;props.dispose()},
   get coordinatorAvailable(){return !!outsideReport(run,active&&!ride&&!film.active&&!puzzle.open&&!sim.active&&(!crewControl||crewControl.id==='wren'))},
   get switchScope(){return active&&!ride&&!film.active&&!puzzle.open&&!sim.active?run.crewScope:null},
   get filming(){return film.active},get active(){return active},get modal(){return film.active||puzzle.open||!!ride},
   get escorting(){const e=run.def.runtime.escort;return !!(active&&e&&run.data&&run.current()?.id===e.objective)},
   get phase(){return cinema==='briefing'?0:run.data?.phase??0},
   get subject(){return viewpoint||hero},
   get archive(){return campaignArchive(catalog.entries,history)},
   get score(){return run.stats()},get lastAward(){return lastAward},rewards,
   get music(){return cinema||run.def.tension[run.data.phase]},
   step(dt){if(run.data.done.includes(run.def.runtime.doorAfter))explore.admit(dt)}
 }
}
