import assert from 'node:assert/strict'
import {missionCatalog} from '../src/missions/catalog.js'
import {dawn,films} from '../src/missions/dawn.js'
import {definitions,dawnDefinition,echoDefinition} from '../src/missions/definitions.js'
import {campaign} from '../src/missions/campaign.js'
import {kits} from '../src/training/config.js'

const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const key=id=>'meridian.mission.v1.'+id
const initial={hp:dawn.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)}
const position=[0,.032,10],crew=[['vale',1.36,0,4.6,.18]]
assert.deepEqual(dawnDefinition.objectives,dawn.objectives)
assert.deepEqual(dawnDefinition.films,films)
assert.deepEqual(dawnDefinition.levels,dawn.levels)
assert.equal(definitions[0],dawnDefinition)

// Load a saved v1 run written by the original standalone Crimson Dawn graph.
const historical=campaign(dawn)
historical.begin(0,initial)
historical.emit('speak','vale');historical.emit('reach','atrium')
historical.emit('puzzle','prism');historical.data.remaining=11
historical.save(position,crew)
const prior=storage.get(key(dawn.id)+'.checkpoint')
const sample={...dawnDefinition,id:'test-mission',after:dawn.id}
let catalog=missionCatalog([dawnDefinition,sample])
assert.equal(catalog.selected.def.id,dawn.id)
assert.equal(catalog.resume,catalog.selected)
assert.deepEqual(catalog.selected.restore(),historical.data)
assert(!catalog.select('missing'));assert(!catalog.select(sample.id))
assert(!catalog.entries[1].available)
// Finish via the graph, yielding a real best score. Unlocks only depend on best.
let run=catalog.selected
assert(run.emit('bonus','tempo'))
while(run.current()){const o=run.current();assert(run.emit(o.type,o.id))}
run.finish()
assert(run.best>0);assert(catalog.entries[1].available)
assert(catalog.select(sample.id))
run=catalog.selected;run.begin(1,{...initial,hp:sample.levels[1].tolerance})
run.save(position,crew)
assert.equal(storage.get(key(dawn.id)+'.checkpoint'),'null')
assert.equal(run.best,0)
assert.equal(catalog.resume,run)
catalog=missionCatalog([dawnDefinition,sample])
assert.equal(catalog.selected.def.id,sample.id)
assert(catalog.select(dawn.id))
assert.equal(catalog.resume.def.id,sample.id)
assert(catalog.select(sample.id));catalog.selected.clear()
assert.equal(catalog.resume,undefined)
assert(catalog.entries[0].best>0)
// Discard an invalid saved dossier preference; v1 checkpoints not rewritten.
storage.set('meridian.mission.selection.v1','nothing')
storage.set(key(dawn.id)+'.checkpoint',prior)
catalog=missionCatalog([dawnDefinition,sample])
assert.equal(catalog.selected.def.id,dawn.id)
assert.equal(catalog.selected.restore().remaining,11)
assert.equal(storage.get(key(dawn.id)+'.checkpoint'),prior)
globalThis.localStorage={getItem(){throw Error()},setItem(){throw Error()}}
catalog=missionCatalog([dawnDefinition,sample])
assert.equal(catalog.selected.def.id,dawn.id)
catalog.selected.begin(0,initial);catalog.selected.save(position,crew)
assert.equal(catalog.resume,catalog.selected)
console.log('Mission framework: v1 save compatibility, unlocks, selection, independent scores and saves, fallback and denied storage passed')


// The shipped follow-up is not a copy of the Dawn graph. Its complete route
// and both optional goals survive reloads independently at every boundary.
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
storage.clear()
assert.equal(definitions.length,12)
const echo=echoDefinition
assert.equal(echo.after,dawn.id)
assert.deepEqual(echo.objectives.filter(o=>o.type==='puzzle').map(o=>echo.runtime.puzzles[o.id]),['investigation'])
assert(!echo.runtime.timer)
for(let i=0;i<echo.levels.length;i++){
 let operation=campaign(echo)
 operation.begin(i,{hp:echo.levels[i].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
 assert(!operation.emit('collect','plate'))
 assert(!operation.emit('collect','ticket'))
 while(operation.current()){
   const o=operation.current()
   assert(operation.emit(o.type,o.id))
   for(const optional of echo.objectives.filter(o=>o.optional&&operation.available(o)))assert(operation.emit(optional.type,optional.id))
   if(operation.current()){
     operation.save(o.at||position,crew)
     const restored=campaign(echo)
     assert(restored.saved)
     assert.deepEqual(restored.restore(),operation.data)
     operation=restored
   }
 }
 assert.equal(operation.stats().count,10)
 assert.equal(operation.stats().optional,2)
 assert.equal(operation.stats().opts,2)
 assert.equal(operation.stats().loot,3100)
 operation.finish()
 assert.equal(operation.best,4300);assert(!operation.saved)
}
assert.equal(storage.get(key(dawn.id)+'.best'),undefined)
assert.equal(storage.get(key(dawn.id)+'.checkpoint'),undefined)
console.log('Lantern Echo: three difficulties, required order, optional windows, checkpoint boundaries, independent best and untimed puzzles passed')
