import assert from 'node:assert/strict'
import * as T from 'three'
import {player} from '../src/player/controller.js'
import {physics} from '../src/physics/world.js'
const world=await physics()
try{
 world.box(0,-.5,0,100,1,100)
 world.box(0,1.65,7,2,.2,4)
 world.box(4,1.1,7,2,.2,4)
 world.box(24,1.1,7,6,.2,6)
 const poses=[],resetPoses=[]
 const actor={root:new T.Group(),animate(...args){poses.push(args[7])},resetLocomotion(crouched,grounded){resetPoses.push([crouched,grounded])}}
 const hero=player(new T.Scene(),actor,world,{blob:new T.MeshBasicMaterial()})
 const audio={step(){}},empty=new Set()
 const advance=(n,keys=empty,dt=1/90,stick)=>{for(let i=0;i<n;i++)hero.update(dt,keys,0,audio,null,stick)}
 hero.p.set(0,.032,7)
 const low=world.reset(hero.p)
 assert.equal(low.accepted,true);assert.equal(low.crouched,true);assert.equal(world.height,1.39)
 assert.equal(hero.p.z,7,'valid crouched checkpoint retains exact saved point')
 advance(30)
 assert(hero.crouch&&hero.p.y+world.height<1.55)
 advance(170,new Set(['KeyW']))
 assert(hero.p.z<4.7,'must move out from valid crouch restore')
 advance(20);assert.equal(hero.crouch,false)
 hero.reset();const safe=hero.p.clone()
 hero.p.set(4,.032,7)
 const blocked=world.reset(hero.p)
 assert.equal(blocked.accepted,false);assert.equal(blocked.local,false);assert.equal(blocked.fallback,'previous');assert(hero.p.distanceTo(safe)<.000001,'impossible restore uses prior validated safe anchor')
 assert.equal(world.height,1.78);advance(90)
 assert(Math.hypot(hero.p.x-safe.x,hero.p.z-safe.z)<.000001)
 console.log('PASS valid crouch restore exact point, exit/stand, impossible roof restore safe fallback')
 // Actual mission placement synchronizes world/controller/visual state
 // immediately, before any physics tick or cinematic camera update.
 hero.setCarry(true);hero.stagger(.5)
 const placed=hero.place([0,.032,7],0)
 assert(placed.accepted&&hero.crouch&&hero.state==='crouch'&&hero.ground)
 assert.deepEqual(resetPoses.at(-1),[true,true]);assert(!hero.carrying&&hero.locomotion.staggerRemaining===0)
 const near=hero.place([4,.032,7],0)
 assert(!near.accepted&&near.local&&near.fallback==='nearby'&&near.grounded&&hero.p.distanceTo(new T.Vector3(4,.032,7))<=2.001)
 assert(hero.p.distanceTo(new T.Vector3(0,.032,7))>2)
 const prior=hero.p.clone(),remote=hero.place([24,.032,7],0)
 assert(!remote.accepted&&!remote.local&&remote.fallback==='previous'&&hero.p.distanceTo(prior)<.000001,'no local fit is explicitly marked and retains safe anchor')
 console.log('PASS atomic mission placement, immediate crouch and pose reset, local grounded recovery')

 const samples=[]
 for(const hz of [30,60,90,120,144]){
   hero.reset(12);advance(2*hz,new Set(['KeyD','KeyW']),1/hz);advance(hz,empty,1/hz);samples.push(hero.p.clone())
 }
 for(const point of samples)assert(point.distanceTo(samples[0])<=.05)
 console.log('PASS actual direct controller 30/60/90/120/144 Hz endpoints',samples.map(p=>p.toArray().map(n=>+n.toFixed(5))))
 hero.reset(12);advance(90,new Set(['KeyD','ShiftLeft']))
 const stop=hero.p.clone(),stamina=hero.stamina
 hero.interrupt();advance(90)
 assert(Math.hypot(hero.p.x-stop.x,hero.p.z-stop.z)<1e-6,'interruption must not drift')
 assert(hero.stamina>=stamina);assert.equal(hero.noise,0)
 hero.reset(12);advance(90,new Set(['KeyD','ShiftLeft']));const ordinary=hero.p.clone()
 advance(90);assert(hero.p.x-ordinary.x>.2,'ordinary release still brakes gradually')
 hero.reset(12);hero.setCarry(true);advance(90,new Set(['KeyD','ShiftLeft']))
 assert(hero.carrying&&hero.state==='carry'&&hero.stamina===1)
 assert(hero.locomotion.actualSpeed<3.28&&poses.includes('carry'))
 const base=hero.p.y;advance(1,new Set(['Space']));assert(hero.p.y-base<.05)
 hero.setCarry(false);hero.stagger(99);advance(1,new Set(['KeyD']));assert(hero.state==='stagger'&&hero.locomotion.staggerRemaining<=.6)
 assert(poses.includes('stagger'));advance(60);assert.equal(hero.locomotion.staggerRemaining,0)
 hero.reset(12);advance(90,new Set(['KeyD','ShiftLeft']));const transferStamina=hero.stamina
 hero.setCarry(true);hero.stagger(.5)
 hero.transfer({root:new T.Group(),animate(){}},new T.Vector3(12,.032,10),0)
 assert.equal(hero.stamina,transferStamina);assert.equal(hero.carrying,false);assert.equal(hero.locomotion.staggerRemaining,0)
 assert.equal(hero.locomotion.vx,0)
 console.log('PASS neutral interruption vs ordinary brake, fictional carry/stagger, traversal gate and transfer reset')
}finally{world.dispose()}
