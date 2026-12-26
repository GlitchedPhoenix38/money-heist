// Independent H09 test: real production player/controller + Rapier WASM
// in a deterministic metre-scale room. Stub only visuals/audio (no WebGL).
// Node: node tests/nova-h09-metric.js [--baseline]
// 90Hz tick dispatch models the actual legacy scheduler, not measured FPS.
import assert from 'node:assert/strict'
import * as THREE from 'three'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
const baseline=process.argv.includes('--baseline')
const dt=1/90,EPS=.05
const errors=[]
const mag=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2])
const close=(actual,expected,tolerance,msg)=>assert(Math.abs(actual-expected)<=tolerance,msg+' ('+actual+' vs '+expected+')')
async function check(name,fn){try{await fn();console.log('PASS',name)}catch(e){errors.push({name,error:e.message});console.error('FAIL',name,e.stack)}}
async function withRoom(fn,build=()=>{}){
 const phys=await physics(),scene=new THREE.Scene(),poses=[]
 phys.box(0,-.1,0,150,.2,150)
 build(phys)
 const makeActor=()=>({root:new THREE.Group(),setPlayer(){},animate(...args){poses.push(args)}})
 const actor=makeActor(),material=new THREE.MeshBasicMaterial()
 const hero=player(scene,actor,phys,{blob:material}),audio={steps:0,step(){this.steps++}}
 try{
   const step=(keys=[],stick={x:0,z:0},opts={},yaw=0)=>{
     hero.update(dt,new Set(keys),yaw,audio,null,stick,opts)
     assert(hero.p.toArray().every(Number.isFinite),'nonfinite world position')
     assert(Number.isFinite(hero.stamina),'nonfinite stamina')
   }
   const ticks=(n,keys=[],stick={x:0,z:0},opts={},yaw=0)=>{for(let i=0;i<n;i++)step(keys,stick,opts,yaw)}
   const p=()=>hero.p.toArray()
   ticks(30)
   return await fn({hero,phys,actor,makeActor,poses,audio,step,ticks,p})
 }finally{phys.dispose();material.dispose()}
}
await check('keyboard, diagonal, analog magnitude and mixed input stay normalized',async()=>{
 const runs=[]
 for(const [keys,stick,yaw] of [
   [['KeyW'],{x:0,z:0},0],
   [['KeyW','KeyD'],{x:0,z:0},0],
   [[],{x:0,z:-.5},0],
   [[],{x:0,z:-1},0],
   [['KeyW','KeyD'],{x:1,z:-1},0],
   [['KeyW'],{x:0,z:1},0],
   [['KeyW'],{x:0,z:0},Math.PI/2]
 ]){
   await withRoom(({ticks,p})=>{
     ticks(180,keys,stick,{},yaw);const start=p()
     ticks(90,keys,stick,{},yaw);const end=p()
     runs.push({speed:mag(end,start),dx:end[0]-start[0],dz:end[2]-start[2]})
   })
 }
 console.log('metric speed traces',JSON.stringify(runs))
 for(const i of [0,1,3,4,6])close(runs[i].speed,3.28,.08,'walk speed normalized')
 close(runs[2].speed,runs[0].speed*.5,.06,'half stick produces half speed')
 assert(runs[5].speed<.02,'opposite keyboard/stick must cancel')
 assert(runs[6].dx<-3.1&&Math.abs(runs[6].dz)<.08,'camera yaw transforms keyboard direction')
})
await check('walk, quiet, crouch and run preserve original metric speeds; stamina drains and recovers',async()=>{
 for(const [keys,speed] of [[['KeyW','AltLeft'],1.75],[['KeyW','KeyC'],1.54],[['KeyW','ShiftLeft'],6.42]]){
   await withRoom(({ticks,p,hero,phys})=>{
     ticks(180,keys);const before=p(),stamina=hero.stamina
     ticks(90,keys);close(mag(before,p()),speed,.12,'metric speed '+keys)
     if(keys.includes('ShiftLeft'))close(stamina-hero.stamina,.142,.02,'one second running stamina drain')
     if(keys.includes('KeyC')){assert(hero.crouch);close(phys.height,1.39,.001,'real crouch capsule')}
     ticks(90);if(keys.includes('ShiftLeft'))assert(hero.stamina>stamina-.142,'idle recovers stamina')
   })
 }
})
await check('real player traverses tight doorway, cannot stand through lintel, keyboard and analog return',()=>withRoom(({ticks,step,p,hero,phys})=>{
 const until=(predicate,keys,stick={x:0,z:0})=>{for(let i=0;i<360&&!predicate();i++)step(keys,stick);assert(predicate(),'route did not reach marker '+p())}
 // 0.9 m opening, 0.64 m capsule; real wall colliders.
 ticks(150,['KeyW'])
 const blocked=p()
 assert(blocked[2]>6.45&&blocked[2]<7.3,'standing hero must pass doorway and stop at roof '+blocked)
 until(()=>hero.p.z<5.8,['KeyW','KeyC'])
 const inside=p()
 assert(inside[2]>4.6&&inside[2]<6.6&&hero.crouch,'crouch enters low passage '+inside)
 ticks(20,[]) // stand request rejected while under low ceiling.
 assert(hero.crouch,'cannot stand under lintel')
 assert(hero.p.y+phys.height<=1.55+.025,'capsule penetrated ceiling')
 ticks(20,['Space'])
 assert(hero.crouch&&hero.p.y+phys.height<=1.55+.025,'jump must not penetrate low ceiling')
 until(()=>hero.p.z<4.1,['KeyW','KeyC'])
 const outside=p();assert(outside[2]<4.4,'crawl exits passage '+outside)
 ticks(12);assert(!hero.crouch&&phys.height>1.7,'stand when clear')
 until(()=>hero.p.z>5.2,['KeyC'],{x:0,z:1})
 assert(p()[2]>4.6&&p()[2]<7.2,'analog crouch reenters roof '+p())
 until(()=>hero.p.z>8.0,['KeyC'],{x:0,z:1})
 assert(p()[2]>7.5,'analog return through same tight doorway '+p())
 ticks(15);assert(!hero.crouch,'standing restored outside')
 console.log('door trace',JSON.stringify({blocked,inside,outside,returned:p()}))
},phys=>{
 phys.box(-3,1.5,7,5.1,3,.22);phys.box(3,1.5,7,5.1,3,.22)
 phys.box(0,1.65,5.5,2.2,.2,2)
}))
await check('offset approach cannot penetrate a closed wall beside the doorway',()=>withRoom(({hero,ticks,p})=>{
 hero.reset(1.5);ticks(30);ticks(180,['KeyW'])
 assert(p()[2]>7.23,'player penetrated wall beside door '+p())
},phys=>{phys.box(-3,1.5,7,5.1,3,.22);phys.box(3,1.5,7,5.1,3,.22)}))
await check('standing jump under overhead slab hits ceiling without capsule penetration',()=>withRoom(({step,ticks,hero,phys})=>{
 let max=hero.p.y+phys.height
 step(['Space'])
 for(let i=0;i<180;i++){step();max=Math.max(max,hero.p.y+phys.height)}
 assert(max>1.9,'jump actually traveled upward')
 assert(max<=2.1+.025,'capsule penetrated overhead slab '+max)
 assert(hero.ground,'jump returns to ground')
 console.log('max capsule top under 2.1 m ceiling',max)
},phys=>phys.box(0,2.2,10,5,.2,5)))
await check('reset and real crew transfer preserve safe state without residual horizontal movement',()=>withRoom(({hero,ticks,p,makeActor,phys})=>{
 ticks(90,['KeyD','ShiftLeft']);const stamina=hero.stamina
 assert(stamina<.99)
 hero.transfer(makeActor(),new THREE.Vector3(-3,.032,10),0)
 close(hero.stamina,stamina,.001,'crew transfer preserves exact stamina')
 const start=p();ticks(60);assert(mag(start,p())<.015,'transfer retained horizontal momentum')
 assert(hero.stamina>=stamina,'transfer preserves/restores stamina, not arbitrarily reduced')
 ticks(60,['KeyW','KeyC']);assert(hero.crouch)
 hero.reset();const restored=p()
 assert(!hero.crouch&&phys.height>1.7&&hero.stamina===1)
 ticks(60);assert(mag(restored,p())<.015,'restart retained horizontal momentum')
}))
await check('fixed 90 Hz accumulator endpoints within 5 cm across 30/60/120 display profiles + 200 ms gap policy',async()=>{
 async function trace(frames){
   return await withRoom(({step,p})=>{
     let acc=0,n=0
     for(const raw of frames){acc+=Math.min(.1,raw)
       while(acc+1e-10>=dt){const keys=n<120?['KeyW']:n<240?['KeyW','KeyD','ShiftLeft']:n<320?['KeyD']:[];step(keys);n++;acc=Math.max(0,acc-dt)}
     }
     return {p:p(),n}
   })
 }
 const results=[]
 for(const hz of [30,60,120])results.push(await trace(Array(4*hz).fill(1/hz)))
 assert(results.every(x=>x.n===360),'fixed tick count differs')
 for(const x of results)assert(mag(x.p,results[0].p)<=EPS,'display-dependent endpoint')
 // A 200 ms display stall is deliberately capped at 100 ms by legacy loop.
 // Compare with equal simulated ticks, never assert uncapped wall-time equality.
 const gap=await trace([.2,...Array(117).fill(1/30)])
 const equivalent=await trace(Array(gap.n).fill(dt))
 assert.equal(gap.n,equivalent.n);assert(mag(gap.p,equivalent.p)<=EPS,'gap altered same-tick endpoint')
 console.log('fixed-tick endpoints',JSON.stringify({results,gap,equivalent}))
})
if(!baseline||process.argv.includes('--probe-restore')){
 await check('restore under 1.55m roof picks crouched capsule and lets movement resume',()=>withRoom(({hero,phys,makeActor,ticks,p})=>{
   const goal=new THREE.Vector3(0,.032,7)
   hero.transfer(makeActor(),goal,0)
   const restored=p(),head=hero.p.y+phys.height
   console.log('under-roof restore trace',JSON.stringify({restored,height:phys.height,head,crouched:hero.crouch}))
   assert(mag(restored,goal.toArray())<.05,'valid crouched restore must retain target position')
   assert(hero.crouch&&phys.height<=1.39+.001&&head<=1.55+.025,'restored standing capsule penetrates low roof')
   ticks(120,['KeyW'])
   assert(hero.p.z<6.0,'crouched restore cannot continue public movement under roof')
   assert(hero.p.y+phys.height<=1.55+.025||hero.p.z<4.7,'standing inside roof after restore')
 },phys=>phys.box(0,1.65,7,2.5,.2,4)))
 await check('impossible restore under 1.0m roof preserves previous collision-safe anchor',()=>withRoom(({hero,phys,makeActor,ticks,p})=>{
   const safe=p();hero.transfer(makeActor(),new THREE.Vector3(4,.032,7),0)
   const after=p()
   console.log('blocked restore trace',JSON.stringify({safe,after,height:phys.height}))
   assert(mag(safe,after)<.05,'impossible restore displaced player from known safe position')
   assert(phys.standingAt(hero.p),'fallback anchor is not physically standing-safe')
   ticks(60);assert(mag(safe,p())<.05,'blocked restore created uncontrolled movement')
 },phys=>phys.box(4,1.1,7,2.5,.2,4)))
}
if(!baseline)await check('invalid restore after valid airborne restore returns to last grounded collision-safe anchor',()=>withRoom(({hero,makeActor,phys,p,ticks})=>{
 const safe=p()
 hero.transfer(makeActor(),new THREE.Vector3(0,3,8),0)
 assert(!hero.ground&&hero.p.y>2.95,'valid airborne placement should remain airborne')
 hero.transfer(makeActor(),new THREE.Vector3(4,.032,7),0)
 const restored=p()
 console.log('airborne fallback',JSON.stringify({safe,restored,grounded:hero.ground}))
 assert(mag(safe,restored)<.05&&Math.abs(safe[1]-restored[1])<.05,'impossible restore returned to an airborne or different anchor')
 assert(hero.ground&&phys.standingAt(hero.p),'fallback must be grounded and physically clear')
 ticks(30);assert(mag(safe,p())<.05,'grounded fallback moved without intent')
},phys=>phys.box(4,1.1,7,2.5,.2,4)))
if(!baseline)await check('H09 interrupt immediately clears momentum without resetting position',()=>withRoom(({hero,ticks,p})=>{
 ticks(90,['KeyD','ShiftLeft']);assert.equal(typeof hero.interrupt,'function','controller must expose interruption')
 hero.interrupt();const at=p();ticks(1)
 assert(mag(at,p())<.005,'one residual movement tick after interrupt')
 ticks(30);assert(mag(at,p())<.015,'interruption retained horizontal drift')
}))
if(!baseline){
 await check('direct controller time accumulator converges at 30/60/120 Hz and rejects nonfinite axes',async()=>{
   const traces=[]
   for(const hz of [30,60,120])await withRoom(({hero,p,audio})=>{
     for(let seconds=0;seconds<4;seconds++)for(let i=0;i<hz;i++){
       const keys=seconds===0?['KeyW']:seconds===1?['KeyW','KeyD','ShiftLeft']:seconds===2?['KeyD']:[]
       hero.update(1/hz,new Set(keys),0,audio,null,{x:0,z:0})
     }
     traces.push(p())
   })
   for(const p of traces)assert(mag(p,traces[0])<=EPS,'direct display delta endpoint differs')
   await withRoom(({hero,p,audio,ticks})=>{
     const start=p()
     for(let i=0;i<90;i++)hero.update(dt,new Set(),0,audio,null,{x:Infinity,z:NaN})
     assert(hero.p.toArray().every(Number.isFinite)&&Number.isFinite(hero.rig.rotation.y),'nonfinite analog propagated')
     assert(mag(start,p())<.015,'nonfinite stick created movement')
     hero.update(NaN,new Set(['KeyW']),0,audio,null,{x:0,z:0})
     hero.update(-1,new Set(['KeyW']),0,audio,null,{x:0,z:0})
     ticks(30);assert(mag(start,p())<.015,'invalid delta created movement')
   })
   console.log('direct controller frame-rate endpoints',JSON.stringify(traces))
 })
 await check('carry limits speed/run/jump and reset clears carry without movement',()=>withRoom(({hero,step,ticks,p})=>{
   assert.equal(typeof hero.setCarry,'function')
   hero.setCarry(true)
   ticks(90,['KeyW','ShiftLeft'])
   const start=p(),stamina=hero.stamina
   ticks(90,['KeyW','ShiftLeft'])
   const speed=mag(start,p())
   assert(speed>0.2&&speed<3.28,'carry speed must be bounded below walk '+speed)
   assert(hero.locomotion.carrying&&!hero.locomotion.sprinting,'carry must prevent sprint')
   assert(hero.stamina>=stamina-.002,'carry must not drain sprint stamina')
   hero.interrupt();const y=hero.p.y;step(['Space'])
   for(let i=0;i<30;i++){step();assert(hero.p.y<y+.05,'carrying allowed jump')}
   hero.setCarry(false);ticks(120,['KeyW','ShiftLeft'])
   assert(!hero.locomotion.carrying&&hero.locomotion.sprinting,'releasing case restores movement')
   hero.setCarry(true);hero.reset();const at=p()
   assert(!hero.locomotion.carrying,'restart retained carry')
   ticks(30);assert(mag(at,p())<.015,'restart retained carry momentum')
   console.log('carry actual speed',speed)
 }))
 await check('stagger timer bounded and slows movement without unsolicited shove; restart clears transient',()=>withRoom(({hero,step,ticks,p})=>{
   assert.equal(typeof hero.stagger,'function')
   hero.stagger(2)
   step()
   assert(hero.locomotion.staggerRemaining>0&&hero.locomotion.staggerRemaining<=.6,'stagger duration not bounded')
   const still=p();ticks(20);assert(mag(still,p())<.015,'stagger shoved stationary player')
   hero.stagger(.25);const start=p();ticks(12,['KeyW','ShiftLeft'])
   const speed=mag(start,p())/(12*dt)
   assert(speed>=0&&speed<3.28,'stagger not slower than walk '+speed)
   ticks(70);assert(hero.locomotion.staggerRemaining<=.001,'stagger never expired')
   hero.stagger(.6);hero.reset();assert(hero.locomotion.staggerRemaining<=.001,'restart retained stagger')
   const at=p();ticks(30);assert(mag(at,p())<.015,'restart retained stagger motion')
 }))
 await check('controller publishes finite actual speed/noise and traversal returns safely',()=>withRoom(({hero,step,ticks,p})=>{
   ticks(60,['KeyW'])
   assert(Number.isFinite(hero.locomotion.actualSpeed)&&hero.locomotion.actualSpeed>0)
   assert(Number.isFinite(hero.locomotion.noise)&&hero.locomotion.noise>=0)
   hero.interrupt()
   step(['Space']);let top=hero.p.y,seen=hero.locomotion.traversing
   for(let i=0;i<180;i++){step();top=Math.max(top,hero.p.y);seen||=hero.locomotion.traversing}
   assert(top>.3&&seen,'traversal must be actual collision-swept jump motion')
   assert(hero.ground&&!hero.locomotion.traversing,'traversal did not settle')
 }))
}
console.log(JSON.stringify({baseline,failures:errors},null,2))
if(errors.length)process.exitCode=1
