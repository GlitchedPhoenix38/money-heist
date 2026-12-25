import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {definitions,phantomExpressDefinition as def} from '../src/missions/definitions.js'
import {campaign} from '../src/missions/campaign.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {missionFilmFrames} from '../src/missions/choice-presentation.js'
import {rewardLedger,finishAndReward} from '../src/missions/rewards.js'
import {dawnwaterLandmarks} from '../src/environment/dawnwater-layout.js'
import {kits} from '../src/training/config.js'
const [dawn,echo,vault]=definitions,storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const key=(d,s='.checkpoint')=>'meridian.mission.v1.'+d.id+s
const begin=(r,i)=>r.begin(i,{hp:r.def.levels[i].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
const complete=(r,choice)=>{const o=r.current();return o.type==='choice'?r.choose(o.id,choice):r.emit(o.type,o.id)}
assert.equal(def.after,vault.id);assert.equal(def.objectives.find(o=>o.id==='colors').type,'interact');assert.deepEqual(def.objectives.find(o=>o.id==='pavilion').at,dawnwaterLandmarks.find(x=>x.id==='glassleaf').point)
const bytes=await readFile(new URL('../public/assets/models/dawn.glb',import.meta.url));const chunk=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());const names=new Set(chunk.nodes.map(n=>n.name))
for(const o of def.objectives)if(o.model)assert(names.has(o.model),'real model '+o.model)
const catalog=missionCatalog(definitions)
for(const earlier of [dawn,echo,vault]){
 assert(!catalog.select(def.id));assert(catalog.select(earlier.id));const current=catalog.selected;begin(current,0);while(current.current())assert(complete(current,'public'));assert(current.finish())
}
assert(catalog.select(def.id))
const legacy=[...storage].filter(([k])=>[dawn,echo,vault].some(d=>k.includes(d.id)));const ledger=rewardLedger(definitions.map(d=>d.id));ledger.recover(catalog.entries);assert.equal(ledger.tokens,9)
for(let difficulty=0;difficulty<def.levels.length;difficulty++)for(const choice of ['river','garden']){
 let run=campaign(def);begin(run,difficulty);assert(!run.crewScope);assert.equal(run.transit.film,'transit')
 assert(!run.choose('memory-choice',choice));assert(!run.emit('collect','river-tile'));assert(!run.emit('collect','garden-leaf'))
 let optional=0
 while(run.current()){
   const o=run.current();if(o.type==='choice'){assert(!run.emit('choice',o.id));assert(!run.choose(o.id,'invalid'))}
   assert(complete(run,choice));assert(!run.crewScope)
   for(const candidate of def.objectives.filter(x=>x.optional&&run.available(x))){assert.equal(candidate.when.value,choice);assert(run.emit(candidate.type,candidate.id));optional++}
   if(run.current()){
     assert(run.save(o.id===run.transit.boarding?run.transit.arrival:o.at||def.runtime.beaconAt,[]));const saved=JSON.parse(storage.get(key(def))),restored=campaign(def);assert.deepEqual(restored.restore(),saved);if(o.id===run.transit.boarding)assert.deepEqual(saved.position,run.transit.arrival);run=restored
   }
 }
 assert.equal(optional,1);assert.equal(run.stats().optional,1);assert.equal(run.stats().opts,1);assert.equal(run.stats().count,11);assert.equal(run.choices['memory-choice'],choice)
 assert.equal(missionFilmFrames(run,'finale'),def.films['finale-'+choice]);assert.equal(finishAndReward(run,ledger),difficulty===0&&choice==='river'?3:0);assert.equal(finishAndReward(run,ledger),0);assert(!run.saved)
 assert.deepEqual([...storage].filter(([k])=>[dawn,echo,vault].some(d=>k.includes(d.id))),legacy)
}
assert.equal(ledger.tokens,12);const replay=campaign(def);begin(replay,0);assert.deepEqual(replay.choices,{});assert(!replay.crewScope);assert(replay.emit('speak','lantern-brief'));assert(replay.choose('memory-choice','garden'));assert(replay.save(def.runtime.spawn,[]));replay.cancel();assert(!replay.saved);assert(replay.best>0)
console.log('Phantom Express: fourth operation unlock, exact art/landmark references, all six difficulty/choice routes, unique optional outcomes, v1 retry, alternate finales, one-time reward and legacy isolation passed')
