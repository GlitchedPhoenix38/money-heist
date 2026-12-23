// Deterministic foundation tests: no browser or graphics timings required.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {campaign} from '../src/missions/campaign.js'
import {dawn} from '../src/missions/dawn.js'
import {kits} from '../src/training/config.js'
import {physics} from '../src/physics/world.js'
import {follow} from '../src/camera/follow.js'
import {player} from '../src/player/controller.js'

const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const key='meridian.mission.v1.'+dawn.id
const run=campaign(dawn)
run.begin(1,{hp:dawn.levels[1].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
for(const obj of run.route.slice(0,3))assert(run.emit(obj.type,obj.id))
run.data.remaining=24
run.save([0,.032,-8],[['vale',1,0,4,0]])
const saved=JSON.parse(store.get(key+'.checkpoint'))
assert.deepEqual(campaign(dawn).restore(),saved)
store.set(key+'.best','1234')
for(const patch of [
 {slot:99},{slot:-1},{slot:1.5},{level:'1'},{level:1.5},
 {ammo:'123'},{ammo:[12,-1,5]},{ammo:[12,36,6]},{ammo:[12,2.5,5]},
 {hp:116},{hp:0},{elapsed:-1},{arcade:-5},{remaining:-1},{remaining:'24'},
 {done:['vale','vale','atrium','prism']},{crew:[[null,1,0,4,0]]},
 {version:2},{position:[0,0,null]}
]){
 store.set(key+'.checkpoint',JSON.stringify({...saved,...patch}))
 const fresh=campaign(dawn)
 assert.equal(fresh.saved,false,'invalid checkpoint accepted: '+JSON.stringify(patch))
 assert.equal(fresh.best,1234,'best score must survive invalid checkpoint')
}
store.set(key+'.checkpoint','{bad json')
assert.equal(campaign(dawn).saved,false)
store.set(key+'.checkpoint',JSON.stringify(saved))
assert.deepEqual(campaign(dawn).restore(),saved,'valid v1 checkpoint preserved')
// Historical Stage 4 browser capture: deliberately retain its actual v1 data.
const historical=JSON.parse(readFileSync(new URL('../docs/stage4/checkpoints.json',import.meta.url),'utf8')).reload
store.set(key+'.checkpoint',JSON.stringify(historical))
assert.deepEqual(campaign(dawn).restore(),historical,'recorded Stage 4 save remains compatible')

// No local storage: the session checkpoint still works.
globalThis.localStorage={getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}}
const memory=campaign(dawn)
memory.begin(0,{hp:145,slot:0,ammo:[12,36,5]})
memory.save([0,.032,10],[])
assert(memory.saved)
assert.equal(memory.restore().hp,145)
console.log('Checkpoint validation, v1 compatibility, best score and memory fallback passed')

const phys=await physics()
try{
 phys.box(0,-.5,0,20,1,30)
 phys.box(0,1.5,.38,4,3,.2)
 phys.reset(new T.Vector3(3,.032,3))
 const cam=new T.PerspectiveCamera()
 const npc={p:new T.Vector3(),d:{action:'sit',height:1},group:new T.Group(),actor:{animate(){}}}
 const subject={p:new T.Vector3(0,0,3),rig:new T.Group()}
 const camera=follow(cam,phys)
 camera.talk(npc,subject,1/60)
 // Wall starts at z=.28. A .16 radius probe must remain in front of it.
 assert(cam.position.z<=.12+1e-4,'dialogue camera crosses nearby wall: '+cam.position.z)
 npc.d.action='stand'
 camera.talk(npc,subject,1/60)
 assert(cam.position.z<=.12+1e-4,'standing dialogue camera crosses nearby wall')
 // Real player controller, fixed 90 Hz updates and an unobstructed wall approach.
 const scene=new T.Scene()
 const hero=player(scene,{root:new T.Group(),animate(){}},phys,{blob:new T.MeshBasicMaterial()})
 hero.p.set(3,.032,4);phys.reset(hero.p)
 const step=(keys,n)=>{for(let i=0;i<n;i++)hero.update(1/90,keys,0,{step(){}},null)}
 step(new Set(['KeyW']),45)
 assert(hero.p.z<3,'walking moves forward')
 const y=hero.p.y
 step(new Set(['Space']),25)
 assert(hero.p.y>y+.25,'jump rises')
 step(new Set(),90)
 assert(hero.ground,'jump lands')
 step(new Set(['KeyC']),10)
 assert(hero.crouch&&phys.height===1.39)
 step(new Set(),10)
 assert(!hero.crouch&&phys.height===1.78)
 phys.box(3,1.5,0,2,3,.2)
 step(new Set(['KeyW']),200)
 assert(hero.p.z>=.4,'player must not cross wall')
 camera.reset()
 camera.update(1/60,hero,null,{fov:57,shake:0})
 assert(cam.position.toArray().every(Number.isFinite))
 console.log('Dialogue camera clearance, walking, jump, crouch and wall collision passed')
}finally{phys.dispose()}
