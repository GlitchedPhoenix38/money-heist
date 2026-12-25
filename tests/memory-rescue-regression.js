import assert from 'node:assert/strict'
import * as T from 'three'
import {memoryRescue} from '../src/interactions/memory-rescue.js'
import {rescueMemories} from '../src/rendering/rescue-memories.js'
import {physics} from '../src/physics/world.js'
import {belowMeridianAnnex} from '../src/environment/below-meridian.js'
import {campaign} from '../src/missions/campaign.js'
import {belowMeridianDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const scene=new T.Scene(),view=rescueMemories(scene),phys=await physics()
try{
 const n=()=>{},mat=new Proxy({}, {get:(_t,k)=>k==='p'?()=>({}):{}})
 belowMeridianAnnex({zone:n,m:mat,box:n,solid:(_m,...args)=>phys.box(...args),put:n,shadow:n,sign:n,physics:phys})
 const first=new T.Vector3(17.2,-4.468,-35),second=new T.Vector3(20.6,-4.468,-30),home=new T.Vector3(17.2,-4.468,-32.5)
 for(const p of [first,second,home])assert(phys.standingAt(p))
 for(const level of [0,1,2]){
   const r=memoryRescue(level);let s=r.tick(.1,first,true,[true,false]);assert(s.memories[0]&&!s.memories[1]);assert(!r.ready(home,true))
   s=r.tick(.1,second,true,[true,true]);assert(s.memories.every(Boolean));assert(!r.ready(second,true))
   // Walk across the actual open chamber in small grounded increments.
   const p=second.clone()
   for(let i=0;i<42;i++){p.lerpVectors(second,home,(i+1)/42);assert(phys.standingAt(p));s=r.tick(.1,p,true,[true,true]);view.update(s);assert(view.root.visible)}
   for(let i=0;i<100&&!r.ready(home,true);i++)s=r.tick(.1,home,true,[true,true])
   assert(r.ready(home,true));assert(!r.start(home,false));assert(r.start(home,true))
   const away=new T.Vector3(20.5,-4.468,-30);s=r.tick(.1,away,true,[true,true]);assert(!s.reunion&&!s.done)
   for(let i=0;i<100&&!r.ready(home,true);i++)s=r.tick(.1,home,true,[true,true])
   assert(r.start(home,true));for(let i=0;i<100&&!s.done;i++)s=r.tick(.1,home,true,[true,true])
   assert(s.done);view.update(s);assert(!view.root.visible)
 }
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
 const old={...def,runtime:{...def.runtime,puzzles:{guide:'prism','archive-rings':'rings'}},objectives:def.objectives.map(o=>['guide','archive-rings'].includes(o.id)?{...o,type:'puzzle'}:o)}
 for(const target of ['guide','fragment-one','archive-rings','fragment-two','unite','return']){
   storage.clear();const run=campaign(old);run.begin(0,{hp:old.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
   while(run.current().id!==target){const o=run.current();assert(o.type==='choice'?run.choose(o.id,'traveler'):run.emit(o.type,o.id))}
   assert(run.save([17.2,-4.468,-32.5],run.castPositions));const key='meridian.mission.v1.'+def.id+'.checkpoint',saved=storage.get(key)
   const fresh=campaign(def);assert(fresh.saved);fresh.restore();assert.equal(fresh.current().id,target);assert.equal(storage.get(key),saved)
 }
 console.log('PASS three dynamic memory rescues, grounded chamber geometry, two-entity readiness, leaving/retry and six legacy save boundaries')
}finally{view.dispose();phys.dispose();assert(!scene.children.includes(view.root))}
