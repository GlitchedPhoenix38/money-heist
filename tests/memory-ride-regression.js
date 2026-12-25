import assert from 'node:assert/strict'
import * as T from 'three'
import {memoryRide} from '../src/interactions/memory-ride.js'
import {memoryTram} from '../src/missions/transit.js'
import {rideMemory} from '../src/rendering/ride-memory.js'
import {campaign} from '../src/missions/campaign.js'
import {phantomExpressDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
const scene=new T.Scene(),tram=memoryTram(scene),view=rideMemory(scene),plan={...def.runtime.transit,duration:10}
for(const choice of ['river','garden'])for(const level of [0,1,2]){
 const ride=memoryRide(choice,level)
 let prev=0,s=ride.state()
 tram.start(plan)
 for(let stage=0;stage<3;stage++){
   assert.equal(s.index,stage)
   // In-motion approach, incorrect window never stabilizes a memory.
   ride.focus(s.side==='left'?'right':'left')
   for(let i=0;i<30;i++)s=ride.tick(.1)
   assert(s.ready&&s.charge===0&&s.index===stage)
   const prior=s.progress
   ride.focus(s.side)
   for(let i=0;i<25&&s.index===stage&&!s.done;i++){
     s=ride.tick(.1);assert(s.progress>=prev);prev=s.progress
     tram.seek(s.progress);view.update(tram,plan,s)
   }
   assert(s.progress>prior&&s.index===stage+1)
 }
 assert(s.done&&s.progress===1);tram.seek(1);assert.deepEqual(tram.root.position.toArray(),plan.end)
 view.update(tram,plan,s);assert(!view.root.visible)
 tram.seek(.1,true);assert.deepEqual(tram.root.position.toArray(),[25,0,5]);tram.seek(.9,true);assert.deepEqual(tram.root.position.toArray(),[25,0,5])
 tram.stop();view.hide()
}
assert.throws(()=>memoryRide('invalid',0))
assert.throws(()=>memoryRide('river',7))
view.dispose();tram.dispose();assert(!scene.children.includes(view.root)&&!scene.children.includes(tram.root))
// Original already-boarded legacy checkpoints resume the existing on-foot
// objective. A player who exits an unfinished ride still has the old boarding
// checkpoint; memory state is never serialized.
for(const target of ['board-memory','mosaic','colors','atrium']){
 storage.clear();const old={...def,objectives:def.objectives.map(o=>o.id==='colors'?{...o,type:'puzzle'}:o),runtime:{...def.runtime,puzzles:{colors:'lattice'}}}
 const run=campaign(old);run.begin(0,{hp:old.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
 while(run.current().id!==target){const o=run.current();assert(o.type==='choice'?run.choose(o.id,'river'):run.emit(o.type,o.id))}
 const point=target==='board-memory'?[22,.032,-8.55]:def.runtime.transit.arrival
 assert(run.save(point,[]));const saved=storage.get('meridian.mission.v1.phantom-express.checkpoint')
 const updated=campaign(def);assert(updated.saved);updated.restore();assert.equal(updated.current().id,target)
 assert.deepEqual(updated.data.position,point);assert.equal(storage.get('meridian.mission.v1.phantom-express.checkpoint'),saved)
 if(target==='board-memory'){const r=memoryRide('river',0);r.focus('left');r.tick(.1);assert.equal(storage.get('meridian.mission.v1.phantom-express.checkpoint'),saved)}
}
console.log('PASS six interactive memory journeys, wrong-window non-completion, continuous progress, static reduced-motion view, visual disposal and four legacy ride checkpoints')
