import {crewReport} from './coordination.js'
import {Vector3} from 'three'
import {campaign} from './campaign.js'
import {dawn,films} from './dawn.js'
import {kits} from '../training/config.js'
import {collection} from './collection.js'
import {director} from './director.js'
import {missionHUD} from './hud.js'
import {challenge} from './challenge.js'
import './mission.css'

const gallery={
 floor:-4.5,points:[[-.62,-32],[1.68,-29],[-1.4,-27.4],[1.58,-34.3],[-1.76,-35.6]],
 clear:(x,z,r)=>Math.abs(x)<3.08-r&&z>-42+r&&z<-26.5-r
}
export async function mission({v,cfg,hero,actor,camera,cast,audio,explore,phys,sim,kit,board,battle,fx,keys,lock,show}){
 const run=campaign(dawn),hud=missionHUD(cfg,cast,audio,run),cam=v.camera
 const props=await collection(v.scene,dawn,cfg)
 const film=director(cam,hud.say)
 const target=new Vector3(),square={p:new Vector3(0,0,10),rig:{visible:true},skyline:true}
 let time=0,active=false,near=null,cinema='',level,focus,viewpoint
 const puzzle=challenge(audio,solved=>{
   if(solved)complete(run.current())
   keys.clear();lock()
 })
 function reset(){
   keys.clear();sim.stop();kit.update(sim);board.toggle(false)
   battle.visible=false;fx.reset();props.reset();film.stop();puzzle.close()
   active=false;cinema='';near=focus=viewpoint=null
   props.root.visible=false;cast.direct(false);hud.toggle(false)
 }
 function place(point,angle=0){
   hero.reset();hero.p.fromArray(point);hero.rig.rotation.y=angle+Math.PI
   phys.reset(hero.p);camera.reset();camera.face(angle);hero.rig.visible=true
   camera.update(.25,hero,null,cfg)
 }
 function save(){
   run.save(hero.p.toArray(),cast.snapshot())
 }
 function movie(name,caption,done){
   keys.clear();near=null;cinema=name
   if(document.pointerLockElement)document.exitPointerLock()
   film.play(name,caption,films[name],()=>{
     cinema='';viewpoint=null;keys.clear()
     done()
   })
 }
 function arrive(){
   const obj=dawn.objectives[0]
   cast.direct(true,[[obj.id,...obj.at,.18]])
   place([0,.032,10]);save()
   movie('arrival','Meridian Square    /    05:42',()=>{lock();hud.notify('Operation: Crimson Dawn')})
 }
 function encounter(){
   place(run.data.position,Math.PI)
   sim.start({preset:level,stage:gallery})
   Object.assign(sim,{hp:run.data.hp,slot:run.data.slot,ammo:[...run.data.ammo],sideSign:1,pitch:camera.pitch})
   sim.forward=sim.side=0
   board.toggle(true);battle.visible=true;fx.spawn(sim.bots);kit.update(sim)
   hud.notify('Hold F to focus   •   Left mouse to pulse')
 }
 function begin(index,restore=false){
   reset();active=true;hero.reset();camera.reset();explore.reset()
   props.root.visible=true;hud.toggle(true)
   if(restore&&run.saved){
     const data=run.restore()
     level=dawn.levels[data.level]
     cast.direct(true,data.crew)
     if(data.done.includes('vale'))explore.open()
     place(data.position)
     if(run.current().type==='encounter')encounter()
     hud.notify('Checkpoint restored')
   }else{
     index??=run.data?.level??1
     level=dawn.levels[index]
     run.begin(index,{hp:level.tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
     const first=dawn.objectives[0]
     cast.direct(true,[[first.id,...first.at,0]]);save()
     cast.direct(true);hero.rig.rotation.y=Math.PI
     hero.rig.visible=true
     movie('briefing','The Lantern    /    Briefing',arrive)
   }
   show('Game')
 }
 function complete(obj){
   if(obj.id==='tide'&&run.data.remaining>0)run.emit('bonus','tempo')
   if(!run.emit(obj.type,obj.id))return
   near=null
   props.take(obj.id)
   audio.reward(obj.value?'loot':'objective')
   hud.notify('✓   '+obj.text+(obj.value?'    +'+obj.value+' PTS':'')+(obj.id==='tide'&&run.data.remaining>0?'    +600 PTS':''))
   if(obj.line)hud.say(...obj.line)
   if(obj.id==='prism')run.data.remaining=level.seconds
   if(!run.current()){
     run.finish()
     movie('finale','Extraction    /    First light',()=>{
       const [, ,end,look]=films.finale.at(-1)
       viewpoint=square;cam.position.fromArray(end);cam.lookAt(...look)
       audio.reward('win');show('Mission completed')
     })
     return
   }
   save()
   if(run.current().type==='encounter'){
     movie('complication','Gold Gallery    /    Echo swarm',()=>{encounter();lock()})
   }
 }
 function key(e){
   if(film.active){
     if(e.code==='Space'||e.code==='Enter'){e.preventDefault();film.skip();return true}
     return e.code!=='Escape'
   }
   if(puzzle.open){puzzle.key(e);return true}
   if(e.code==='KeyV'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&run.current()?.id==='atrium'){
     const vale=cast.active.get('vale')
     if(vale&&vale.p.z>.9&&hero.p.z>0)
       hud.notify(cast.toggleHold()?'Vale · Holding here':'Vale · Following to the doors')
     else hud.notify('Vale · At the entrance')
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
     if(near.type==='puzzle'){
       keys.clear();puzzle.show(near.id,run.data.level)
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
   if(film.active){
     viewpoint=cinema==='finale'&&film.index===1?square:null
     actor.animate(dt,0,false,true,0,0,false,cinema==='finale'?'talk':'')
     film.frame(dt)
   }else{
     film.release(dt)
     data.elapsed+=dt
     if(data.remaining>0&&!data.done.includes('tide')){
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
       camera.reset();camera.face(0);hero.rig.rotation.y=Math.PI
       complete(run.current())
     }
     const o=run.current()
     near=null
     if(o.at){
       const d=target.fromArray(o.at).distanceTo(hero.p)
       if(o.type==='reach'||o.type==='finish'){
         if(d<(o.type==='finish'?.94:2)&&hero.ground){complete(o);return}
       }else if(d<2.26&&hero.ground)near=o
       for(const a of dawn.objectives){
         if(a.optional&&a.at&&run.available(a)&&target.fromArray(a.at).distanceTo(hero.p)<1.95&&hero.ground)near=a
       }
     }
     hud.update(dt,cam,hero.p,sim,near)
   }
   time+=dt
   props.update(dt,time,run,cinema==='finale')
 }
 function renderMode(){
   document.body.classList.toggle('rolling',film.active)
   document.body.classList.toggle('solving',puzzle.open)
 }
 return {run,reset,begin,update,key,aim,renderMode,
   get filming(){return film.active},get active(){return active},get modal(){return film.active||puzzle.open},
   get phase(){return cinema==='briefing'?0:run.data?.phase??0},
   get subject(){return viewpoint||hero},
   get score(){return run.stats()},
   get music(){return cinema||dawn.tension[run.data.phase]},
   step(dt){if(run.data.done.includes('vale'))explore.admit(dt)}
 }
}
