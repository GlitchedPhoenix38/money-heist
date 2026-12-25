import assert from 'node:assert/strict'
import {campaign} from '../src/missions/campaign.js'
import {missionRoute} from '../src/missions/route.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {definitions} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'

const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const key=def=>'meridian.mission.v1.'+def.id+'.checkpoint'
const position=[0,.032,10],crew=[['vale',1.36,0,4.6,.18]]
const [dawn,echo]=definitions
for(const def of definitions){
 const other=def===dawn?echo:dawn
 for(let level=0;level<def.levels.length;level++){
   const run=campaign(def),initial={hp:def.levels[level].tolerance,slot:0,ammo:kits.map(k=>k.capacity)}
   const otherBefore=store.get(key(other))
   assert.equal(run.phaseId,null)
   assert.equal(run.available(undefined),false)
   assert.equal(run.emit('finish','missing'),undefined)
   assert.equal(run.save(position,crew),false)
   assert.throws(()=>run.begin(-1,initial),/difficulty/)
   run.begin(level,initial)
   for(const o of run.route){
     assert.equal(run.current(),o)
     assert.equal(run.phaseId,def.phaseIds[o.phase])
     assert.equal(run.emit('unknown',o.id),undefined)
     assert.equal(run.available({...o}),false)
     assert(run.save(position,crew))
     const raw=store.get(key(def)),state=JSON.parse(raw)
     assert.equal(state.version,1)
     assert(!('phaseId' in state),'legacy save shape preserved')
     const reloaded=campaign(def)
     assert.deepEqual(reloaded.restore(),state)
     assert.equal(reloaded.phaseId,run.phaseId)
     run.data.hp=0
     assert.equal(run.save(position,crew),false,'failed state cannot overwrite retry')
     assert.equal(store.get(key(def)),raw)
     assert.deepEqual(run.restore(),state)
     assert(o.type==='choice'?run.choose(o.id,o.options[0]):run.emit(o.type,o.id))
     assert.equal(run.emit(o.type,o.id),undefined)
     for(const opt of def.objectives.filter(o=>o.optional&&run.available(o)))assert(run.emit(opt.type,opt.id))
   }
   assert.equal(run.phaseId,null)
   assert.equal(run.save(position,crew),false)
   assert.equal(run.data.phase,def.phases.length)
   run.finish()
   assert(run.best>0)
   assert(!run.saved)
   assert.equal(store.get(key(other)),otherBefore)
   run.begin(level,initial)
   assert.equal(run.current(),run.route[0])
   assert.deepEqual(run.data.done,[])
 }
}
// Invalid chronological order and optional windows fail safely without
// rewriting the original bytes or losing independent best records.
const run=campaign(dawn),initial={hp:dawn.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)}
run.begin(0,initial)
for(const o of run.route.slice(0,4))assert(run.emit(o.type,o.id))
assert(run.save(position,crew))
const valid=JSON.parse(store.get(key(dawn)))
for(const done of [['atrium','vale','prism','tide'],[...valid.done,'tempo'],['vale','atrium','tempo','prism','tide']]){
 const raw=JSON.stringify({...valid,done})
 store.set(key(dawn),raw)
 const failed=campaign(dawn)
 assert(!failed.saved)
 assert.equal(store.get(key(dawn)),raw)
 assert(failed.best>0)
}
const invalid=(patch)=>assert.throws(()=>missionRoute({...dawn,...patch}),/Invalid mission graph/)
invalid({phaseIds:['briefing']})
invalid({phaseIds:dawn.phaseIds.map(()=> 'duplicate')})
invalid({objectives:[]})
invalid({objectives:[...dawn.objectives,dawn.objectives[0]]})
invalid({objectives:dawn.objectives.map(o=>o.id==='vale'?{...o,phase:99}:o)})
invalid({objectives:dawn.objectives.map(o=>o.id==='atrium'?{...o,requires:['prism']}:o)})
invalid({objectives:dawn.objectives.map(o=>o.id==='tempo'?{...o,requires:['tide']}:o)})
invalid({objectives:dawn.objectives.map(o=>o.id==='tempo'?{...o,requires:['letter']}:o.id==='letter'?{...o,requires:['tempo']}:o)})
assert.throws(()=>missionCatalog([{...dawn,after:echo.id},echo]),/prerequisite cycle/)
console.log('Phase contract: all authored routes/all difficulties, stable phase IDs, v1 reloads, retry/restart, invalid saves, graph validation and cycle rejection passed')
