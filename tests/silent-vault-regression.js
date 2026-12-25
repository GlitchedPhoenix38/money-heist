import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {definitions,silentVaultDefinition as def} from '../src/missions/definitions.js'
import {campaign} from '../src/missions/campaign.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {missionFilmFrames} from '../src/missions/choice-presentation.js'
import {rewardLedger,finishAndReward} from '../src/missions/rewards.js'
import {asterLandmarks} from '../src/environment/aster-layout.js'
import {kits} from '../src/training/config.js'
const [dawn,echo]=definitions,storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const key=(d,s='.checkpoint')=>'meridian.mission.v1.'+d.id+s
const begin=(r,i)=>r.begin(i,{hp:r.def.levels[i].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
const complete=(r,choice)=>{const o=r.current();return o.type==='choice'?r.choose(o.id,choice):r.emit(o.type,o.id)}
assert.equal(def.after,echo.id);assert.equal(def.runtime.puzzles.hours,'clock-shift');assert.deepEqual(def.objectives.find(o=>o.id==='hours').at,asterLandmarks.find(x=>x.id==='hours').point)
const bytes=await readFile(new URL('../public/assets/models/dawn.glb',import.meta.url));const chunk=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());const names=new Set(chunk.nodes.map(n=>n.name))
for(const o of def.objectives)if(o.model)assert(names.has(o.model),'real model '+o.model)
let catalog=missionCatalog(definitions);assert(!catalog.select(def.id));assert(!catalog.select(echo.id));let current=catalog.selected;begin(current,0);while(current.current())assert(complete(current));assert(current.finish());assert(catalog.select(echo.id));assert(!catalog.select(def.id));current=catalog.selected;begin(current,0);while(current.current())assert(complete(current));assert(current.finish());assert(catalog.select(def.id))
const legacy=[...storage].filter(([k])=>k.includes(dawn.id)||k.includes(echo.id));const ledger=rewardLedger(definitions.map(d=>d.id));ledger.recover(catalog.entries);assert.equal(ledger.tokens,6)
for(let difficulty=0;difficulty<def.levels.length;difficulty++)for(const choice of ['public','personal']){
 let run=campaign(def);begin(run,difficulty);assert(run.crewScope?.allows('lumen'));assert(!run.crewScope?.allows('vale'))
 assert(!run.choose('promise',choice));assert(!run.emit('collect','postcard'));assert(!run.emit('collect','almanac-memory'))
 let optional=0
 while(run.current()){
   const o=run.current();if(o.type==='choice'){assert(!run.emit('choice',o.id));assert(!run.choose(o.id,'invalid'))}
   assert(complete(run,choice));assert(!run.crewScope,'scope only before first objective')
   for(const candidate of def.objectives.filter(x=>x.optional&&run.available(x))){assert.equal(candidate.when.value,choice);assert(run.emit(candidate.type,candidate.id));optional++}
   if(run.current()){
     assert(run.save(o.at||def.runtime.beaconAt,[]));const saved=JSON.parse(storage.get(key(def))),restored=campaign(def);assert.deepEqual(restored.restore(),saved);run=restored
   }
 }
 assert.equal(optional,1);assert.equal(run.stats().optional,1);assert.equal(run.stats().opts,1);assert.equal(run.stats().count,10);assert.equal(run.choices.promise,choice)
 assert.equal(missionFilmFrames(run,'finale'),def.films['finale-'+choice]);assert.equal(finishAndReward(run,ledger),difficulty===0&&choice==='public'?3:0);assert.equal(finishAndReward(run,ledger),0);assert(!run.saved)
 assert.deepEqual([...storage].filter(([k])=>k.includes(dawn.id)||k.includes(echo.id)),legacy)
}
assert.equal(ledger.tokens,9);const replay=campaign(def);begin(replay,0);assert.deepEqual(replay.choices,{});assert(replay.crewScope);assert(replay.emit('speak','lantern-brief'));assert(replay.choose('promise','personal'));assert(replay.save(def.runtime.spawn,[]));replay.cancel();assert(!replay.saved);assert(replay.best>0)
console.log('Silent Vault: third operation unlock, exact art/landmark references, all six difficulty/choice routes, unique optional outcomes, v1 retry, alternate finales, one-time reward and legacy isolation passed')
