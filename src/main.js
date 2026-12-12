import './ui/social.css'
import {facility} from './training/facility.js'
import {center} from './training/config.js'
import {combat} from './training/combat.js'
import {effects} from './training/effects.js'
import {gear,drones} from './training/models.js'
import {dashboard} from './ui/training.js'
import {crowd} from './cast/crowd.js'
import {lantern} from './environment/lantern.js'
import {social} from './interactions/social.js'
import {view} from './rendering/view.js'
import {player} from './player/controller.js'
import {crew} from './player/crew.js'
import {builder} from './environment/builder.js'
import {city,vegetation} from './environment/city.js'
import {bank} from './environment/bank.js'
import {follow} from './camera/follow.js'
import {sound} from './audio/sound.js'
import {menu,$} from './ui/menu.js'
import {tour} from './interactions/tour.js'
import {platform} from './platform/index.js'
function fail(e){
 console.error(e);$('#load').hidden=false;$('#status').textContent='Unable to load. '+e.message+' — Reload in a WebGL 2 browser.'
 $('main').hidden=$('#hud').hidden=true
}
async function progress(v,s){
 $('progress').value=v;$('#status').textContent=s
 await new Promise(resolve=>setTimeout(resolve,28))
}
async function init(){
 await progress(12,'Lighting Meridian Square')
 const v=view(),canvas=v.renderer.domElement
 const cfg={quality:v.quality,scale:[.65,.85,1][v.quality],shadow:v.quality,density:v.quality>=2?2:1,mouse:1,volume:.56,music:.64,effects:.85,ambient:.78,dialogue:.83,aimSpeed:.63,shake:.55,fov:57,fx:v.quality,difficulty:1,count:0}
 try{Object.assign(cfg,JSON.parse(localStorage.getItem('meridian-settings')))}catch{}
 v.configure(cfg)
 await progress(27,'Loading crew and physics')
 const [actor,phys]=await Promise.all([crew(),import('./physics/world.js').then(mod=>mod.physics())])
 await progress(52,'Building the financial district')
 const b=builder(v.district,phys);vegetation(b.m);city(b)
 await progress(74,'Opening the gallery')
 const panels=bank(b),atmosphere=lantern(b)
 const foundry=facility(b),groups=b.finish(),hall=groups.hall
 v.setGroups(groups);v.scene.add(hall);hall.visible=false
 hall.traverse(o=>{if(o.isInstancedMesh)o.castShadow=o.material.name==='Barrier'})
 foundry.attach(hall)
 actor.root.traverse(o=>{if(o.isMesh)o.castShadow=cfg.quality>=2})
 const audio=sound(cfg),hero=player(v.scene,actor,phys,b.m),camera=follow(v.camera,phys)
 await progress(83,'Gathering the cast')
 const cast=await crowd({scene:v.district,renderer:v.renderer},actor.root,phys,b.m.blob,cfg)
 await progress(88,'Calibrating the Foundry')
 const kit=await gear(actor.root),fx=effects(hall,cfg)
 const sim=combat(phys,foundry.blocks,(type,a,b)=>{fx.event(type,a,b,sim);audio.event(type,sim)})
 const drawBots=drones(hall,sim,b.m),board=dashboard(sim,phys)
 function train(on){
   fx.reset()
   if(on){sim.start(cfg);fx.spawn(sim.bots)}
   else sim.stop()
   hero.reset(on?center:0);camera.reset(on);sim.pitch=camera.pitch;sim.sideSign=camera.side
   board.toggle(on);hall.visible=on;kit.update(sim)
   v.renderer.shadowMap.needsUpdate=true;acc=0
 }
 const explore=tour(panels,audio),keys=new Set(),hud={place:$('#place'),goal:$('#goal'),prompt:$('#prompt')}
 let elapsed=0,visible=0
 let state='Home',front=true,t=0,last=performance.now(),acc=0,frames=0
 function lock(){try{canvas.requestPointerLock()?.catch(()=>{})}catch{}}
 function change(page,back){
  keys.clear()
  sim.aim=sim.tap=sim.trigger=false
  if(page==='Training')v.prepareHall(hall)
  if(page==='Train'){train(true);return}
  if(page==='Home'||page==='Reset'){
    train(page==='Reset'&&sim.active)
    if(!sim.active){explore.reset();cast.reset();chat.reset()}
  }
  if(page==='Reset')return
  state=page;front=back==='Home'&&page!=='Game'&&!sim.active
  platform.playing(page==='Game')
  if(page==='Game'){
   if(back==='Home')hero.rig.rotation.y=Math.PI
   audio.start();lock()
  }else{
   if(document.pointerLockElement)document.exitPointerLock()
   if(!front)audio.pause()
  }
 }
 const chat=social(cast,audio,(open,paused)=>{
  keys.clear()
  if(open){
   state='Dialogue';document.exitPointerLock?.()
  }else if(paused)ui.show('Paused')
  else{state='Game';lock()}
 })
 const ui=menu(cfg,change,audio,k=>{
  try{localStorage.setItem('meridian-settings',JSON.stringify(cfg))}catch{}
  if(!['quality','scale','shadow','density'].includes(k))return
  v.configure(cfg);cast.configure()
  actor.root.traverse(o=>{if(o.isMesh)o.castShadow=cfg.quality>=2})
 },sim)
 const pause=()=>{keys.clear();chat.blur();if(state==='Game')ui.show('Paused')}
 addEventListener('keydown',e=>{
   if(chat.opened){chat.key(e);return}
   if(e.repeat)return
   if(e.code==='Escape'){
    if(state==='Game')pause()
    else if(state==='Paused')ui.show('Game')
    else if(state!=='Home')ui.back()
   }else if(state==='Game'){
    if(['ControlLeft','AltLeft','Space'].includes(e.code)||e.ctrlKey)e.preventDefault()
    keys.add(e.code)
    if(sim.active){
      if(e.code==='KeyQ'){camera.swap();sim.swap=Math.max(.29,sim.swap)}
      if(e.code==='KeyR')sim.recharge()
      if(/^Digit[123]$/.test(e.code))sim.select(+e.code[5]-1)
    }else if(e.code==='KeyE'&&!chat.open())explore.interact(hero.p)
   }
 })
 addEventListener('keyup',e=>{if(e.code!=='Space')keys.delete(e.code)})
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onmousedown=e=>{
   if(state!=='Game'||!sim.active||sim.ending)return
   if(e.button===2)sim.aim=true
   if(e.button===0){sim.trigger=true;sim.tap=!sim.charge&&!sim.swap}
 }
 addEventListener('mouseup',e=>{
   if(e.button===2)sim.aim=false
   if(e.button===0)sim.trigger=false
 })
 canvas.onclick=()=>{if(state==='Game')lock()}
 addEventListener('mousemove',e=>{
  if(state==='Game'&&(document.pointerLockElement||e.buttons&3))camera.look(e.movementX,e.movementY,cfg.mouse*(sim.aim?cfg.aimSpeed:1))
 })
 document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&!chat.opened)pause()})
 addEventListener('blur',()=>{pause();audio.pause()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();audio.pause()}})
 addEventListener('resize',v.resize)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause();fail(new Error('Graphics context lost'))})
 addEventListener('pagehide',e=>{
  if(e.persisted)return
  cast.dispose();phys.dispose();audio.dispose();v.dispose()
 },{once:true})
 await progress(91,'Preparing shaders')
 ui.show('Home')
 function frame(now){
  const dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now
  if(front){
   t+=dt;hero.rig.rotation.y=-.55;hero.rig.visible=true
   actor.animate(dt,0,false,true,0,0,true)
  }else if(state==='Game'){
   if(!frames)hero.rig.rotation.y=Math.PI
   acc+=dt
   const action=sim.active?sim:null
   sim.pitch=camera.pitch;sim.sideSign=camera.side
   while(acc>=1/90){
    if(!action)explore.update(1/90,hero.p,hud)
    else if(sim.ending)keys.clear()
    hero.update(1/90,keys,camera.yaw,audio,action)
    if(action){
      camera.update(1/90,hero,sim,cfg)
      kit.update(sim);sim.tick(1/90,hero,v.camera,kit.origin)
    }
    acc-=1/90
   }
   if(action){
     foundry.update(sim.time);fx.update(dt,sim);drawBots(dt,hero);board.update(v.camera)
     if(sim.ending&&sim.fade>1.1)ui.show(sim.ending)
   }else{
     camera.update(dt,hero,null,cfg)
     chat.scan(hero.p,hud,camera.yaw)
     $('#crewHint').hidden=hero.p.z<2||hero.p.z>16||hero.p.x>8
     $('#distance').textContent=Math.round(Math.hypot(12-hero.p.x,10.6-hero.p.z))+' m'
   }
   $('#stamina').value=hero.stamina;frames++
  }
  if(chat.speaker){
    camera.talk(chat.speaker,hero,dt)
  }
  if(!sim.active&&(front||state==='Game')){
    elapsed+=dt;atmosphere(elapsed,hero.p)
    visible=cast.update(dt,hero,front,v.camera)
  }
  audio.update(dt,sim.active||hero.p.z<0,visible,sim.active)
  v.render(front,t,hero,dt,sim.active)
  if(location.search.includes('benchmark')){
    canvas.dataset.draws=v.renderer.info.render.calls;canvas.dataset.geo=v.renderer.info.memory.geometries
    canvas.dataset.textures=v.renderer.info.memory.textures;canvas.dataset.units=sim.remaining||0
    canvas.dataset.balls=sim.orbs.filter(o=>o.live).length
    canvas.dataset.z=hero.p.z.toFixed(3);canvas.dataset.cast=cast.active.size;canvas.dataset.visible=visible
  }
  requestAnimationFrame(frame)
 }
 if(import.meta.env.DEV&&location.search==='?test')window.qa={sim,kit,hall,chat,cast,hero,camera,phys,v,panels,actor,cfg,get state(){return state}}
 frame(performance.now());$('#load').hidden=true;platform.ready()
}
init().catch(fail)