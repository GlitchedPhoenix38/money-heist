// Real player/camera, Rapier, original GLB rig/wardrobe and cast ownership.
// Reproduced Lantern collider dimensions, not a rendered playthrough.
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {skeleton} from '../src/player/crew.js'
import {createWardrobe} from '../src/cast/wardrobe.js'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
import {follow} from '../src/camera/follow.js'
import {createCrowd} from '../src/cast/crowd.js'
import {roster} from '../src/cast/roster.js'
import {crewSwitch} from '../src/player/crew-switch.js'

const store=new Map([['meridian.mission.v1.crimson-dawn.best','3210'],
 ['meridian.mission.v1.lantern-echo.checkpoint','{"legacy":"untouched"}'],
 ['meridian.field.v1','{"relayBest":22}']])
const original=[...store]
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const phys=await physics(),scene=new T.Scene(),camera=new T.PerspectiveCamera(57,16/9),cfg={density:2,quality:1,fov:57,shake:0}
const shadow=new T.MeshBasicMaterial(),keys=new Set(),audio={step(){}}
async function glb(name){
 const bytes=await readFile(new URL('../public/assets/models/'+name+'.glb',import.meta.url))
 return (await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
}
const [wrenRoot,citizenRoot]=await Promise.all([glb('wren'),glb('citizen')])
const wardrobe=createWardrobe(wrenRoot,citizenRoot)
function track(actor,id){
 const animate=actor.animate,setPlayer=actor.setPlayer
 return Object.assign(actor,{id,playing:id==='wren',frames:0,
   animate(...args){this.frames++;return animate(...args)},
   setPlayer(value){this.playing=value;setPlayer(value)}})
}
const wren=track(skeleton(wrenRoot,0,true),'wren')
const mountedGear=new T.Group(),hand=wren.root.getObjectByName('foreL');hand.add(mountedGear)
const hero=player(scene,wren,phys,{blob:shadow})
const cam=follow(camera,phys)
const people=roster().filter(d=>d.crew)
const made=[]
const cast=createCrowd({scene}, {make(d){const a=track(wardrobe.make(d),d.id);made.push(a);return a},dispose(){wardrobe.dispose()}},people,phys,shadow,cfg)
const control=crewSwitch(hero,cast,phys,cam,keys,cfg)
const point=(x,y,z)=>new T.Vector3(x,y,z)
function place(x,z,y=.032){
 hero.p.set(x,y,z);phys.reset(hero.p)
 keys.clear()
 for(let i=0;i<12;i++)hero.update(1/90,keys,0,audio,null)
}
const actors=()=>[...cast.active.keys()].sort()
const finiteView=()=>[...camera.position.toArray(),...camera.quaternion.toArray()].every(Number.isFinite)
try{
 // The original terrace floor and actual collision dimensions around the
 // table/posts/rear wall, plus adjacent street for approach and walk-back.
 phys.box(12,-.25,10.8,24,.5,24)
 phys.box(12,.52,10.62,1.21,1,1.21)
 phys.box(12,1.74,13.67,6.55,3.48,.17)
 for(const x of [8.79,15.21])phys.box(x,1.75,13.59,.14,3.5,.14)
 phys.box(9.36,.583,8.86,.824,1.133,.67)
 const rosterIds=actors()
 const lumen=cast.active.get('lumen'),lumenActor=lumen.actor
 const destination=lumen.p.clone()
 assert.deepEqual(rosterIds,['lumen','rook','sable','vale'])
 assert(!control.toggle(false))
 assert(!control.toggle(true),'outside terrace')
 place(12.9,12.85)
 assert(hero.ground)
 assert.equal(control.target(true)?.d.id,'lumen')
 // Block target with an overhead obstacle intersecting player but not floor.
 const ceiling=phys.box(destination.x,1.68,destination.z,.5,.22,.5)
 assert(!control.toggle(true),'blocked standing capsule')
 assert.equal(hero.actor,wren)
 phys.removeNPC(ceiling)
 // Explicitly disallowed free-tour/relay/missions state is inert.
 assert(!control.toggle(false));assert.equal(cast.controlled,null)
 const old=hero.p.clone(),oldStamina=hero.stamina
 keys.add('KeyW');keys.add('ShiftLeft')
 assert(control.toggle(true),'safe original Lantern handoff')
 assert.equal(control.id,'lumen');assert.equal(hero.actor,lumenActor)
 assert.equal(hero.rig.children[0],lumenActor.root)
 assert.equal(wren.root.parent,cast.active.get('wren').group)
 assert.equal(mountedGear.parent,hand)
 assert.equal(cast.controlled,'lumen')
 assert.deepEqual(actors(),['rook','sable','vale','wren'])
 assert.equal(hero.p.x,destination.x);assert.equal(hero.p.z,destination.z)
 assert.equal(cast.active.get('wren').p.x,old.x)
 assert.equal(cast.active.get('wren').p.z,old.z)
 assert.equal(hero.stamina,oldStamina)
 assert.equal(keys.size,0);assert(finiteView())
 assert(lumenActor.playing&&!wren.playing)
 const jacket=[]
 lumenActor.root.traverse(o=>{if(o.isMesh&&o.material.name==='Crimson')jacket.push(o.material.color.getHex())})
 assert(jacket.length&&jacket.every(color=>color===lumen.d.color),'original Lumen wardrobe retained')
 // Changing density cannot spawn a second Lumen. Cast updates still run.
 cfg.density=0;cast.configure();cfg.density=2;cast.configure()
 assert(!cast.active.has('lumen'))
 camera.updateMatrixWorld();cast.update(.03,hero,false,camera)
 assert.equal(cast.nearest(cast.active.get('wren').p,cam.yaw)?.d.id==='wren',false)
 // Public movement mechanism operates the new actor with unchanged Rapier
 // body and collider; the parked Wren body blocks a direct approach.
 const ticks=lumenActor.frames
 const toward=hero.p.clone().sub(old).normalize()
 const yaw=Math.atan2(toward.x,toward.z)
 keys.add('KeyW')
 for(let i=0;i<90;i++)hero.update(1/90,keys,yaw,audio,null)
 assert(lumenActor.frames>ticks)
 lumenActor.root.traverse(o=>{if(o.isBone)assert(o.quaternion.toArray().every(Number.isFinite))})
 const distance=hero.p.distanceTo(old)
 assert(distance>.59,'parked actor collider must block overlap')
 // Restore at a safe point close to the parked Wren with line of sight.
 place(destination.x,destination.z)
 assert(control.toggle(true),'return to original Wren')
 assert.equal(hero.actor,wren);assert.equal(control.id,'wren')
 assert.equal(wren.root.parent,hero.rig);assert.equal(mountedGear.parent,hand)
 assert.equal(cast.controlled,null);assert.deepEqual(actors(),rosterIds)
 assert.equal(cast.active.get('lumen').actor,lumenActor)
 assert.equal(made.length,4,'no new actor clone required by handoff')
 assert(wren.playing&&!lumenActor.playing)
 // Ground/standing gates, outside region, and forced home/training reset
 // restore original player/cast identities without persisting gameplay data.
 keys.add('KeyC');hero.update(1/90,keys,0,audio,null);assert(hero.crouch)
 assert(!control.toggle(true));keys.clear();hero.update(1/90,keys,0,audio,null)
 place(old.x,old.z)
 assert(control.toggle(true))
 place(1,10)
 assert(!control.toggle(true))
 control.reset()
 assert.equal(control.id,'wren');assert.equal(hero.actor,wren)
 assert.equal(cast.controlled,null);assert.deepEqual(actors(),rosterIds)
 hero.reset();phys.reset(hero.p);cast.reset();cast.direct(true)
 assert.equal(hero.actor,wren);assert(!cast.active.has('wren'))
 assert.equal(cast.snapshot().filter(([id])=>id==='lumen').length,1)
 // Each remaining original actor is selectable by proximity; parked Wren is
 // the only return candidate until the next transfer from Wren.
 cast.direct(false);cast.reset()
 for(const [id,x,z] of [['vale',9.02,11.42],['rook',14.95,11.52],['sable',14.86,9.36]]){
   const a=cast.active.get(id),start=a.p.clone(),actor=a.actor
   place(x,z)
   assert.equal(control.target(true)?.d.id,id,'nearest crew '+id)
   assert(!control.toggle(false),'disabled selection '+id)
   const before=hero.p.clone(),count=made.length
   assert(control.toggle(true),'transfer '+id)
   assert.equal(control.name,a.d.name);assert.equal(control.id,id);assert.equal(hero.actor,actor)
   assert.equal(cast.controlled,id);assert(!cast.active.has(id));assert(cast.active.has('wren'))
   cfg.density=0;cast.configure();cfg.density=2;cast.configure()
   assert(!cast.active.has(id));assert.equal(made.length,count)
   place(start.x,start.z)
   assert.equal(control.target(true)?.d.id,'wren','only Wren return '+id)
   assert(control.toggle(true),'return '+id)
   assert.equal(hero.actor,wren);assert.equal(control.name,'Wren');assert.equal(cast.active.get(id).actor,actor)
   assert.equal(cast.controlled,null);assert.deepEqual(actors(),rosterIds)
   // Repeat transfers and restore at the mode boundary.
   place(before.x,before.z)
   assert.equal(control.target(true)?.d.id,id)
   assert(control.toggle(true),'repeated transfer '+id)
   place(1,10);assert(!control.toggle(true));control.reset()
   assert.equal(hero.actor,wren);assert.equal(control.id,'wren');assert(!cast.active.has('wren'))
   assert.equal(cast.active.get(id).actor,actor);assert.equal(cast.controlled,null)
 }
 // The same real actor transfer can be authorized in a scripted cast
 // only through an explicit safe scope, not merely by being in range.
 cast.direct(true);place(12.9,12.85)
 assert(!control.toggle(true),'scripted cast denies ordinary exploration transfer')
 const scope={floor:0,allows:id=>id==='lumen',contains:p=>p.x>8.2&&p.x<15.6&&p.z>8&&p.z<13.45&&Math.abs(p.y)<.25}
 assert.equal(control.target(true,scope)?.d.id,'lumen')
 const originalScripted=cast.active.get('lumen').p.clone()
 assert(control.toggle(true,scope),'explicit authored crew scope')
 assert.equal(control.id,'lumen');assert.equal(cast.controlled,'lumen');assert(!cast.active.has('lumen'));assert(cast.active.has('wren'))
 place(1,10);assert(!control.toggle(true,scope),'outside authored scope');control.reset()
 assert.equal(control.id,'wren');assert.equal(hero.actor,wren);assert.equal(cast.controlled,null)
 assert.equal(cast.active.get('lumen').p.distanceTo(originalScripted),0,'restore authored staging')
 assert.deepEqual(actors(),rosterIds);assert.deepEqual([...store],original)
 console.log('Crew switch: original roster, real capsule/parked collision, single actor ownership, movement/camera, gating, density, return/reset, save isolation passed (original GLB rig/geometry fixture)')
}finally{control.reset();cast.dispose();phys.dispose();shadow.dispose()}
