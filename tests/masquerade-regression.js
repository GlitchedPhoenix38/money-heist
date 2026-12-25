import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {definitions,masqueradeDefinition as def} from '../src/missions/definitions.js'
import {campaign} from '../src/missions/campaign.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {missionFilmFrames} from '../src/missions/choice-presentation.js'
import {rewardLedger,finishAndReward} from '../src/missions/rewards.js'
import {kits} from '../src/training/config.js'
import {masqueradeLandmarks} from '../src/environment/masquerade-layout.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const prior=definitions.slice(0,definitions.indexOf(def)),key=d=>'meridian.mission.v1.'+d.id+'.checkpoint'
const begin=(r,i)=>r.begin(i,{hp:r.def.levels[i].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
const complete=(r,choices={})=>{const o=r.current();return o.type==='choice'?r.choose(o.id,choices[o.id]??o.options[0]):r.emit(o.type,o.id)}
assert.equal(def.after,prior.at(-1).id);assert(def.levels.every(l=>l.count===0));assert.equal(Object.keys(def.runtime.encounters).length,0)
assert(!def.objectives.some(o=>o.type==='encounter'))
for(const [id,l] of [['reception','invitation'],['mask','mask'],['portrait','portrait']])assert.deepEqual(def.objectives.find(o=>o.id===id).at,masqueradeLandmarks.find(x=>x.id===l).point)
const bytes=await readFile(new URL('../public/assets/models/dawn.glb',import.meta.url));const chunk=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());const names=new Set(chunk.nodes.map(n=>n.name))
for(const o of def.objectives)if(o.model)assert(names.has(o.model),'real model '+o.model)
const catalog=missionCatalog(definitions)
for(const earlier of prior){
 assert(!catalog.select(def.id));assert(catalog.select(earlier.id));const r=catalog.selected;begin(r,0);while(r.current())assert(complete(r));assert(r.finish())
}
assert(catalog.select(def.id))
const legacy=[...storage].filter(([k])=>prior.some(d=>k.includes(d.id)));const ledger=rewardLedger(definitions.map(d=>d.id));ledger.recover(catalog.entries);assert.equal(ledger.tokens,12)
for(const cast of [[['vale',0,0,0,0]],[['unknown',0,0,0,0]],[['sable',NaN,0,0,0]],[...def.runtime.cast,def.runtime.cast[0]]])assert.throws(()=>campaign({...def,runtime:{...def.runtime,cast}}),/Invalid authored cast placement/)
for(let difficulty=0;difficulty<def.levels.length;difficulty++)for(const record of ['catalogue','letter'])for(const clarify of ['listen','review']){
 let run=campaign(def);begin(run,difficulty)
 assert(Object.isFrozen(run.castPositions));assert(run.castPositions.every(Object.isFrozen))
 assert(!run.choose('clarify',clarify));assert(!run.emit('collect','catalogue-clue'));assert(!run.emit('collect','letter-clue'))
 let optionals=0
 while(run.current()){
   const o=run.current()
   if(o.type==='choice'){assert(!run.emit('choice',o.id));assert(!run.choose(o.id,'invalid'))}
   assert(complete(run,{record,clarify}))
   for(const candidate of def.objectives.filter(x=>x.optional&&run.available(x))){assert.equal(candidate.when.value,record);assert(run.emit(candidate.type,candidate.id));optionals++}
   if(run.current()){
     assert(run.save(o.at||def.runtime.spawn,run.castPositions));const saved=JSON.parse(storage.get(key(def))),restored=campaign(def)
     assert.deepEqual(restored.restore(),saved);assert.deepEqual(saved.crew,def.runtime.cast);run=restored
   }
 }
 assert.equal(optionals,1);assert.deepEqual(run.choices,{record,clarify});assert.equal(run.stats().count,9);assert.equal(run.stats().opts,1)
 assert.equal(missionFilmFrames(run,'finale'),def.films['finale-'+record])
 assert.equal(finishAndReward(run,ledger),difficulty===0&&record==='catalogue'&&clarify==='listen'?3:0);assert.equal(finishAndReward(run,ledger),0)
 assert.deepEqual([...storage].filter(([k])=>prior.some(d=>k.includes(d.id))),legacy)
}
assert.equal(ledger.tokens,15)
const replay=campaign(def);begin(replay,0);assert.deepEqual(replay.choices,{});assert(replay.save(def.runtime.spawn,[]));replay.cancel();assert(!replay.saved);assert(replay.best>0)
console.log('Masquerade: fifth operation unlock, twelve choice/difficulty routes, noncombat, recoverable misunderstanding, cast placement, v1 reload, reward and legacy isolation passed')
