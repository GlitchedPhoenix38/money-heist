import {actionOwners} from '../input/actions.js'
import {inputProfile} from '../input/profile.js'
import {mouseActions} from '../input/mouse.js'
import {performanceReport} from '../rendering/performance-report.js'
import {architectureDetails} from '../environment/architecture-detail.js'
import {firstTutorial} from '../ui/first-tutorial.js'
import {touchControls} from '../ui/touch.js'
import {touchEscape} from '../ui/touch-escape.js'
import '../ui/fieldBook.css'
import '../ui/lattice.css'
import {meridian} from '../environment/meridian.js'
import {asterCourt} from '../environment/aster.js'
import {dawnwaterWalk} from '../environment/dawnwater.js'
import {roseCourt} from '../environment/masquerade.js'
import {glassEmpireTower} from '../environment/glass-empire.js'
import {belowMeridianAnnex} from '../environment/below-meridian.js'
import {copperWorks} from '../environment/workshop.js'
import {tideTerminal} from '../environment/black-tide.js'
import {architectAnnex} from '../environment/architect.js'
import {eclipseAnnex} from '../environment/eclipse.js'
import '../ui/social.css'
import {Group,Vector3} from 'three'
import {mission} from '../missions/mission.js'
import {definitions} from '../missions/definitions.js'
import {rewardLedger} from '../missions/rewards.js'
import {facility} from '../training/facility.js'
import {center} from '../training/config.js'
import {combat} from '../training/combat.js'
import {foundryRecords} from '../training/records.js'
import {foundryRemix} from '../training/remix.js'
import {effects} from '../training/effects.js'
import {gear,drones} from '../training/models.js'
import {dashboard} from '../ui/training.js'
import {crowd} from '../cast/crowd.js'
import {lantern} from '../environment/lantern.js'
import {social} from '../interactions/social.js'
import {safehouse,lanternNear,lanternSpawns} from '../interactions/safehouse.js'
import {storyLedger} from '../interactions/story-ledger.js'
import {view} from '../rendering/view.js'
import {preloadVisuals} from '../rendering/film-effects.js'
import {player} from '../player/controller.js'
import {crew} from '../player/crew.js'
import {crewSwitch} from '../player/crew-switch.js'
import {crewInsight} from '../player/crew-insight.js'
import {builder} from '../environment/builder.js'
import {city,vegetation} from '../environment/city.js'
import {bank} from '../environment/bank.js'
import {follow} from '../camera/follow.js'
import {sound} from '../audio/sound.js'
import {menu,$} from '../ui/menu.js'
import {awarenessHUD} from '../ui/awareness.js'
import {discoveryHUD} from '../ui/discoveries.js'
import {studyMarker} from '../rendering/studyMarker.js'
import {tour} from '../interactions/tour.js'
import {platform} from '../platform/index.js'
import {loadSettings,saveSettings} from '../settings.js'

// Meridian owns all its existing routes, HUD and simulation. The shell owns
// scheduling and the lifetime shared by both boot and the running game.
export async function bootLegacy({own,signal,trace,orientation,viewport,progress,fail}){
 const listen=(target,type,handler)=>target.addEventListener(type,handler,{signal})
 await progress(12,'Lighting Meridian Square')
 const v=own(view(viewport)),canvas=v.renderer.domElement
 own({dispose(){
   canvas.onclick=canvas.oncontextmenu=canvas.onmousedown=null
   canvas.remove()
   $('nav').replaceChildren()
   for(const id of ['performanceStats','combat','social','operation','radio','storyHint','film','challenge','touchPad','touchEscape']){
     document.getElementById(id)?.remove()
   }
 }})
 const benchmark=!!trace
 const perf=benchmark?performanceReport():null
 let perfPanel
 if(benchmark){perfPanel=document.createElement('output');perfPanel.id='performanceStats';perfPanel.setAttribute('aria-label','Local performance report');document.getElementById('gameRoot').append(perfPanel)
   perfPanel.snapshot=()=>({...trace.read(),longTasksSupported:trace.longTasksSupported,
     gpu:v.gpu,viewport:[viewport.bounds.width,viewport.bounds.height],projection:v.viewportReport(),quality:cfg.quality,summary:perf.snapshot()})
 }
 const cfg=loadSettings(v.quality),profile=inputProfile(cfg)
 const touchEnabled=()=>profile.touch&&!orientation.portrait
 preloadVisuals(cfg)
 v.configure(cfg)
 await progress(27,'Loading crew and physics')
 const [actor,phys]=await Promise.all([crew(),import('../physics/world.js').then(mod=>mod.physics()).then(own)])
 await progress(52,'Building the financial district')
 const b=builder(v.district,phys);vegetation(b.m);city(b)
 await progress(74,'Opening the gallery')
 const panels=bank(b),atmosphere=lantern(b)
 const foundry=facility(b)
 meridian(b)
 asterCourt(b)
 dawnwaterWalk(b)
 roseCourt(b)
 glassEmpireTower(b)
 belowMeridianAnnex(b)
 copperWorks(b)
 tideTerminal(b)
 architectAnnex(b)
 eclipseAnnex(b)
 architectureDetails(b)
 const groups=b.finish(),hall=groups.hall
 v.setGroups(groups);v.scene.add(hall);hall.visible=false
 hall.traverse(o=>{if(o.isInstancedMesh)o.castShadow=o.material.name==='Barrier'})
 foundry.attach(hall)
 actor.root.traverse(o=>{if(o.isMesh)o.castShadow=cfg.quality>=2})
 const audio=own(sound(cfg)),hero=player(v.scene,actor,phys,b.m),camera=follow(v.camera,phys)
 await progress(83,'Gathering the cast')
 const cast=own(await crowd({scene:v.district,renderer:v.renderer},actor.root,phys,b.m.blob,cfg,signal))
 await progress(88,'Calibrating the Foundry')
 const battle=new Group()
 v.scene.add(battle);battle.visible=false
 const kit=await gear(actor.root,cfg)
 signal.throwIfAborted()
 const fx=effects(battle,cfg),remixRun=foundryRemix()
 let remix=false
 const sim=combat(phys,foundry.blocks,(type,a,b,visual)=>{fx.event(type,a,b,sim,visual);audio.event(type,sim);if(remix)remixRun.note(type)})
 const drawBots=drones(battle,sim,b.m,cfg),board=dashboard(sim,phys,touchEnabled)
 let survival=false,wave=1
 const records=foundryRecords()
 function beginTraining(){
   if(remix){records.cancel();remixRun.begin(cfg.difficulty,cfg.count)}
   else{remixRun.reset();records.begin(survival?'survival':'training',cfg.difficulty,cfg.count)}
 }
 function train(on){
   crewControl.reset()
   sim.survivalWave=survival&&on?wave:0
   fx.reset();battle.visible=on
   if(on){
     if(remix)remixRun.startWave(wave)
     sim.start(remix?{...cfg,count:remixRun.count}:cfg);sim.remix=remix?remixRun:null;fx.spawn(sim.bots)
   }else{sim.stop();sim.remix=null}
   hero.reset(on?center:0);camera.reset(on);sim.pitch=camera.pitch;sim.sideSign=camera.side
   board.toggle(on);hall.visible=on;kit.update(sim)
   v.renderer.shadowMap.needsUpdate=true;acc=0
 }
 const explore=tour(panels,audio),keys=new Set(),hud={place:$('#place'),goal:$('#goal'),prompt:$('#prompt')}
 const crewControl=crewSwitch(hero,cast,phys,camera,keys,cfg),insight=crewInsight(),rewards=rewardLedger(definitions.map(def=>def.id)),hub=safehouse(storyLedger(),explore.trail,rewards)
 const insightOption=enabled=>insight.resolve(crewControl.id,explore.roleContext(hero.p),enabled)
 const crewLabel=$('#crewLabel'),crewDistance=$('#distance'),crewHint=$('#crewHint')
 let switchNotice=0
 const attentionHUD=awarenessHUD($('#awareness')),notebookHUD=discoveryHUD($('#fieldNotes')),studyCue=own(studyMarker(v.scene))
 let elapsed=0,visible=0
 let state='Home',front=true,t=0,last=performance.now(),acc=0,frames=0
 let expectedUnlock=false
 function unlock(){
   if(document.pointerLockElement){expectedUnlock=true;document.exitPointerLock?.()}
 }
 function lock(){if(operation.modal||profile.touch||orientation.portrait||profile.lastPointerType==='touch')return;try{canvas.requestPointerLock()?.catch(()=>{})}catch{}}
 function neutralizeInput(resetClock=true){
   touch.clear();mouse.clear();actions.clear();keys.clear();profile.clear();hero.interrupt()
   sim.aim=sim.tap=sim.trigger=false;if(resetClock)acc=0
 }
 function change(page,back){
  neutralizeInput();touch('');insight.reset();attentionHUD.update(null);notebookHUD.update(null);studyCue.update(false)
  sim.aim=sim.tap=sim.trigger=false
  if(page==='Mission selection'){crewControl.reset();cast.direct(true)}
  if(page==='Training')v.prepareHall(hall)
  if(page==='Train'||page==='Survival'||page==='Remix'){
    remix=page==='Remix';survival=page!=='Train';wave=1;beginTraining();train(true);return
  }
  if(page==='Home'||page==='Reset'){
    switchNotice=0;wave=1
    if(page==='Home'){tutorial.reset();hub.reset();survival=false;remix=false;remixRun.reset();records.cancel();operation.reset()}
    else if(sim.active)beginTraining()
    train(page==='Reset'&&sim.active)
    if(!sim.active){explore.reset();cast.reset();chat.reset()}
  }
  if(page==='Reset')return
  state=page;front=back==='Home'&&page!=='Game'&&!sim.active&&!operation.active
  if(page!=='Game')platform.playing(false)
  if(page==='Game'){
   if(back==='Home'&&!operation.active)hero.rig.rotation.y=Math.PI
   if(operation.active)hub.reset()
   audio.start();lock()
  }else{
   unlock()
   if(!front&&!page.startsWith('Mission '))audio.pause()
  }
 }
 const chat=social(cast,audio,(open,paused)=>{
  neutralizeInput()
  if(open){
   platform.playing(false);state='Dialogue';unlock()
  }else if(paused)ui.show('Paused')
  else{state='Game';lock()}
 },explore.study,()=>!explore.journal.racing)
 await progress(90,'Opening the dream archive')
 const operation=own(await mission({v,cfg,hero,actor,camera,cast,audio,explore,phys,sim,kit,board,battle,fx,keys,crewControl,rewards,lock,signal,interruptInput:neutralizeInput,touchEnabled,show:page=>ui.show(page)}))
 const tutorial=own(firstTutorial({scene:v.scene,hero,camera,keys,hud,touchEnabled,finish:launch=>{if(launch)operation.startStory(cfg.missionLevel);else ui.show('Home')}}))
 function startTutorial(launch){ui.show('Home');tutorial.start(launch);ui.show('Game')}
 const ui=menu(cfg,change,audio,k=>{
  audio.mix()
  saveSettings(cfg)
  if(!['quality','scale','shadow','density','adaptive'].includes(k))return
  if(k!=='density')v.configure(cfg)
  if(k==='density')cast.configure()
  hero.actor.root.traverse(o=>{if(o.isMesh)o.castShadow=cfg.quality>=2})
 },sim,operation,records,{choice:()=>hub.choice,story:()=>hub.story?.ending,visit:visitLantern,back:backLantern},{get active(){return tutorial.active},needs:()=>tutorial.shouldStart(operation.storyProgress,operation.hasResume),start:startTutorial,restart:()=>startTutorial(tutorial.story),skip:()=>tutorial.skip()},signal)
 function openLantern(){
   if(!lanternNear(hero,state==='Game'&&!operation.active&&!sim.active&&!explore.journal.racing))return false
   return chat.openSafehouse(hub,()=>ui.fromSafehouse())
 }
 function visitLantern(){
   // Reset via the same ordinary home path; never overwrite a mission save.
   ui.show('Home');const point=lanternSpawns.map(p=>new Vector3(...p)).find(p=>phys.standingAt(p))
   if(point){hero.place(point,hero.rig.rotation.y);camera.reset();camera.update(.25,hero,null,cfg)}
   ui.show('Game');if(point)openLantern()
 }
 function backLantern(){cast.direct(false);cast.configure();ui.show('Game');openLantern()}
 const pause=()=>{neutralizeInput();chat.blur();if(state==='Game')ui.show('Paused')}
 function keyDown(e){
   if(rotationPaused||orientation.portrait)return
   if(chat.opened){chat.key(e);return}
   if(e.repeat)return
   if(state==='Game'&&tutorial.active&&tutorial.key(e))return
   if(state==='Game'&&operation.active&&operation.key(e))return
   if(e.code==='Escape'){
    if(state==='Game')pause()
    else if(state==='Paused')ui.show('Game')
    else if(state!=='Home')ui.back()
   }else if(state==='Game'&&!operation.modal){
    if(['ControlLeft','AltLeft','Space'].includes(e.code)||e.ctrlKey)e.preventDefault()
    if(!sim.active&&(!operation.active||operation.switchScope)&&e.code==='KeyX'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      const scope=operation.switchScope,enabled=!!scope||!explore.journal.racing
      if(crewControl.toggle(enabled,scope)){
        acc=0;chat.invalidate();insight.reset();switchNotice=0
      }else switchNotice=2.3
      return
    }
    if(!sim.active&&!operation.active&&e.code==='KeyB'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){openLantern();return}
    if(!sim.active&&!operation.active&&e.code==='KeyG'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      insight.activate(insightOption(true));return
    }
    if(!sim.active&&!operation.active&&e.code==='KeyJ'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      chat.journal(explore.journal);return
    }
    keys.add(e.code)
    if(sim.active){
      if(e.code==='KeyQ'){camera.swap();sim.swap=Math.max(.29,sim.swap)}
      if(e.code==='KeyR')sim.recharge()
      if(/^Digit[123]$/.test(e.code))sim.select(+e.code[5]-1)
    }else if(!operation.active&&e.code==='KeyE'&&!chat.open()){
      if(explore.interact(hero.p)==='study')chat.openStudy()
    }
   }
 }
 const canCombat=()=>state==='Game'&&sim.active&&!sim.ending&&!operation.modal&&!orientation.portrait&&!document.hidden
 const actions=actionOwners((action,event)=>{
   if(action==='aim'){if(canCombat())sim.aim=true;return}
   if(action==='fire'){if(canCombat()){sim.trigger=true;sim.tap=!sim.charge&&!sim.swap}return}
   keyDown(event??{code:action,preventDefault(){}})
 },(action,cancelled)=>{
   if(action==='aim')sim.aim=false
   else if(action==='fire'){sim.trigger=false;if(cancelled)sim.tap=false}
   else if(action!=='Space')keys.delete(action)
 })
 listen(window,'keydown',e=>{
   if(rotationPaused||orientation.portrait)return
   if(e.repeat||chat.opened||state!=='Game'){keyDown(e);return}
   actions.press('keyboard:'+e.code,e.code,e)
 })
 listen(window,'keyup',e=>actions.release('keyboard:'+e.code))
 let rotationPaused=false,rotationFocus=null,rotationInert=[]
 function focusRotation(){
   rotationFocus=document.activeElement
   const notice=document.getElementById('rotationNotice')
   rotationInert=[...document.querySelectorAll('main,#social,#challenge,#memoryRide,#touchPad,#screenActions')]
     .map(el=>[el,el.inert])
   for(const [el] of rotationInert)el.inert=true
   if(notice){notice.tabIndex=-1;notice.focus({preventScroll:true})}
 }
 function restoreRotation(){
   for(const [el,inert] of rotationInert)if(el.isConnected)el.inert=inert
   rotationInert=[]
   const notice=document.getElementById('rotationNotice')
   if(rotationFocus!==document.body&&rotationFocus?.isConnected&&!rotationFocus.closest('[hidden]')&&rotationFocus.getClientRects().length&&!rotationFocus.disabled)
     rotationFocus.focus({preventScroll:true})
   else if(document.activeElement===notice)notice.blur()
   rotationFocus=null
 }
 // Do not let a native keyboard activation reach controls behind the portrait
 // notice while waiting for the frame to make the underlying surface inert.
 window.addEventListener('keydown',e=>{
   if(orientation.portrait&&['Enter','Space'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation()}
 },{capture:true,signal})
 const touch=touchControls(canvas,
   (dx,dy)=>{if(state==='Game'&&!operation.modal)camera.look(dx,dy,cfg.mouse*(sim.aim?cfg.aimSpeed:1))},
   actions,signal,{enabled:touchEnabled,aimMode:()=>cfg.touchAimMode??0})
 const escapeTouch=touchEscape({root:document.getElementById('screenActions')??document.getElementById('gameRoot')??document.body,signal,pause,
   playing:()=>state==='Game'&&!operation.modal&&!orientation.portrait&&!document.hidden,
   touchHUD:()=>profile.touch})
 const mouse=mouseActions(actions,canCombat)
 window.addEventListener('pointerdown',e=>profile.down(e),{capture:true,signal})
 for(const name of ['pointerup','pointercancel','lostpointercapture']){
   window.addEventListener(name,e=>profile.end(e),{capture:true,signal})
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 listen(canvas,'pointerdown',e=>mouse.down(e))
 listen(window,'pointerup',e=>mouse.up(e))
 listen(window,'pointercancel',e=>mouse.cancel(e))
 listen(window,'lostpointercapture',e=>mouse.cancel(e))
 canvas.onclick=()=>{if(state==='Game'&&!operation.modal)lock()}
 listen(window,'pointermove',e=>{
  if(e.pointerType!=='mouse')return
  mouse.move(e)
  if(state==='Game'&&!operation.modal&&!orientation.portrait&&(document.pointerLockElement||e.buttons&3))camera.look(e.movementX,e.movementY,cfg.mouse*(sim.aim?cfg.aimSpeed:1))
 })
 listen(document,'pointerlockchange',()=>{
   if(document.pointerLockElement){expectedUnlock=false;return}
   if(expectedUnlock){expectedUnlock=false;return}
   if(!chat.opened&&!operation.modal)pause()
 })
 listen(window,'blur',()=>{pause();audio.pause()})
 listen(document,'visibilitychange',()=>{if(document.hidden){pause();audio.pause()}})
 listen(canvas,'webglcontextlost',e=>{e.preventDefault();pause();fail(new Error('Graphics context lost'))})
 await progress(91,'Preparing shaders')
 ui.show('Home')
 function frame(now){
  const frameStart=perf?performance.now():0
  const gap=now-last;last=now
  const dt=Math.min(.1,Math.max(0,gap/1000))
  const rotate=orientation.portrait
  if(rotate!==rotationPaused){
    rotationPaused=rotate
    if(rotate){neutralizeInput();touch('');focusRotation();unlock();audio.pause();platform.playing(false)}
    else{restoreRotation();if(state==='Game'&&!document.hidden)audio.start()}
  }
  if(profile.refresh()){
    touch.clear();mouse.clear();actions.clear();keys.clear();hero.interrupt();sim.tap=false
    if(profile.touch)unlock()
  }
  escapeTouch()
  if(rotate){trace?.mark('portrait');return}
  if(!canCombat())mouse.clear()
  const playing=state==='Game'&&!operation.modal&&!document.hidden
  if(trace)trace.mark(document.hidden?'hidden':state!=='Game'?state:operation.modal?'presentation':
    tutorial.active?'tutorial':operation.active?operation.run.def.id:sim.active?'training':'exploration',playing)
  let steps=0,simulationMs=0
  v.frameTime(gap,state==='Game'&&!operation.modal&&!document.hidden)
  ui.tick(dt)
  const missionOn=operation.active
  if(front){
   t+=dt;hero.rig.rotation.y=-.55;hero.rig.visible=true
   actor.animate(dt,0,false,true,0,0,true)
  }else if(state==='Game'&&!operation.modal){
   if(!frames&&!missionOn)hero.rig.rotation.y=Math.PI
   const simStart=trace?performance.now():0
   acc+=dt
   const action=sim.active?sim:null
   hero.setCarry(!action&&missionOn&&!!operation.researchAssembly?.carrying)
   sim.pitch=camera.pitch;sim.sideSign=camera.side
   while(acc>=1/90){
    if(missionOn){operation.step(1/90);if(operation.modal){acc=0;break}}
    else if(!action&&!tutorial.active)explore.update(1/90,hero.p,hud)
    if(action&&sim.ending){neutralizeInput(false);touch('')}
    hero.update(1/90,keys,camera.yaw,audio,action,touch.movement)
    if(action){
      if(missionOn)operation.aim(1/90)
      camera.update(1/90,hero,sim,cfg)
      kit.update(sim);sim.tick(1/90,hero,v.camera,kit.origin)
    }
    steps++
    acc=Math.max(0,acc-1/90)
   }
   if(trace)simulationMs=performance.now()-simStart
   if(action){
     if(!missionOn)foundry.update(sim.time)
     fx.update(dt,sim);drawBots(dt,hero);board.update(v.camera)
     if(!missionOn&&sim.ending&&sim.fade>1.1){
       if(survival&&sim.hp>0&&wave<3){
         if(remix)remixRun.finish(sim,wave)
         const {hp,score,time}=sim
         wave++;neutralizeInput();train(true)
         Object.assign(sim,{hp,score,time})
       }else{if(remix)remixRun.finish(sim,wave);else records.finish(sim,wave);ui.show(sim.ending)}
     }
     if(!missionOn&&survival)sim.survivalWave=wave
   }else{
     camera.update(dt,hero,null,cfg)
     if(!missionOn&&!tutorial.active)chat.scan(hero.p,hud,camera.yaw)
   }
   $('#stamina').value=hero.stamina;frames++
  }
  if(tutorial.active&&state==='Game')tutorial.update()
  if(missionOn&&state==='Game'){operation.update(dt);if(state==='Game')operation.renderMode()}
  if(chat.speaker){
    camera.talk(chat.speaker,hero,dt)
    cast.express(chat.speaker,dt)
  }
  if(!sim.active&&(front||state==='Game')){
    elapsed+=dt;atmosphere(elapsed,missionOn?operation.subject.p:hero.p,missionOn)
    visible=cast.update(dt,hero,front,v.camera,state==='Game'&&!missionOn&&!operation.modal&&!tutorial.active)
  }
  if(sim.active)visible=0
  platform.playing(state==='Game'&&!operation.modal&&(!sim.active||!sim.ending))
  const freeExplore=state==='Game'&&!missionOn&&!sim.active&&!operation.modal&&!tutorial.active
  const authoredScope=state==='Game'?operation.switchScope:null
  const switchTarget=authoredScope?crewControl.target(true,authoredScope):freeExplore?crewControl.target(!explore.journal.racing):null
  const switchReady=!!switchTarget
  const hubReady=lanternNear(hero,freeExplore&&!explore.journal.racing)
  const roleOption=insightOption(freeExplore);insight.tick(freeExplore?dt:0,roleOption)
  touch(state!=='Game'?'':tutorial.active?'tutorial':operation.filming?'film':operation.modal?'':sim.active?(sim.ending?'':missionOn?'mission-combat':'combat'):missionOn?'mission':'tour',operation.escorting,switchReady,!!roleOption,hubReady,operation.coordinatorAvailable)
  if(freeExplore||authoredScope){
    switchNotice=Math.max(0,switchNotice-dt)
    const swapped=crewControl.id!=='wren'
    crewHint.hidden=!hubReady&&!switchReady&&!swapped&&!switchNotice&&(hero.p.z<2||hero.p.z>16||hero.p.x>8)
    const label=switchReady||swapped||switchNotice?'PLAYING AS '+crewControl.name.toUpperCase():'CREW   /   THE LANTERN'
    const hint=switchNotice?(explore.journal.racing?'Finish or leave the relay to switch':'Stand on clear ground near '+(switchTarget?.d.name||(swapped?'Wren':'a crew member'))):
      insight.message||(switchReady?(touchEnabled()?'More · Crew  ':'[ X ]  ')+switchTarget.d.name:roleOption?(touchEnabled()?'More · Role  ':'[ G ] ')+roleOption.label:swapped?(operation.perspectiveActive?'Approach the marked perspective memory':operation.observatoryLink?'Align the orrery as Lumen':operation.researchAssembly?'Carry your piece to the marked display':authoredScope?'Return to Wren to continue':'Return to Wren at the Lantern'):
      Math.round(Math.hypot(12-hero.p.x,10.6-hero.p.z))+' m')
    if(crewLabel.textContent!==label)crewLabel.textContent=label
    const display=hint+(hubReady?(touchEnabled()?' · More · Hub':' · [ B ] Safehouse'):'')
    if(crewDistance.textContent!==display)crewDistance.textContent=display
  }else crewHint.hidden=true
  attentionHUD.update(freeExplore?cast.attention():null)
  notebookHUD.update(freeExplore?explore.notes:null,explore.study)
  studyCue.update(freeExplore&&explore.study.available&&hero.p.y<-3.8&&hero.p.z<-26&&hero.p.z>-44,explore.study.state.completed)
  audio.update(dt,sim.active||hero.p.z<0,visible,sim.active,missionOn?state==='Mission completed'?'finale':state==='Mission failed'?'failed':operation.music:'')
  const renderStart=trace?performance.now():0
  v.render(front,t,missionOn?operation.subject:hero,dt,sim.active&&!missionOn,missionOn?operation.phase:-1,state==='Mission selection',sim.active)
  if(benchmark){
    const end=performance.now(),info=v.renderer.info
    trace.frame(frameStart,{gapMs:gap,mainMs:end-frameStart,simulationMs,steps,debtMs:acc*1000,
      clippedMs:playing?Math.max(0,gap-100):0,renderMs:end-renderStart,draws:info.render.calls,
      triangles:info.render.triangles,scale:v.renderScale,heapBytes:performance.memory?.usedJSHeapSize??null,
      textures:info.memory.textures,geometries:info.memory.geometries})
    canvas.dataset.draws=v.renderer.info.render.calls;canvas.dataset.geo=v.renderer.info.memory.geometries
    canvas.dataset.textures=v.renderer.info.memory.textures;canvas.dataset.units=sim.active?sim.remaining:0
    canvas.dataset.balls=sim.orbs.filter(o=>o.live).length
    canvas.dataset.z=hero.p.z.toFixed(3);canvas.dataset.cast=cast.active.size;canvas.dataset.visible=visible
    if(playing&&perf.sample(gap,end-frameStart)){
      const report=perf.snapshot()
      perfPanel.textContent=viewport.bounds.width<=800||viewport.bounds.height<=450?report.fps.toFixed(1)+' FPS · render '+Math.round(end-renderStart)+' ms':'GPU: '+(v.gpu||'renderer not disclosed')+'\n'+report.fps.toFixed(1)+' FPS · p95 '+report.p95.toFixed(0)+' ms · worst '+report.worst.toFixed(0)+' ms · stalls ≥1s: '+report.stalls+'\nMain thread max '+report.maxMain.toFixed(0)+' ms · scale '+Math.round(v.renderScale*100)+'% · '+v.renderer.info.render.calls+' draws'
    }
  }
 }
 if(import.meta.env.DEV&&location.search==='?test'){
   own({dispose(){delete window.qa}})
   window.qa={operation,tutorial,sim,kit,hall,chat,cast,hero,camera,phys,v,panels,actor,cfg,get state(){return state}}
 }
 return frame
}
