import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {definitions,brokenAllegianceDefinition as def,masqueradeDefinition} from '../src/missions/definitions.js'
import {campaign} from '../src/missions/campaign.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {operationHistory,consequenceLine} from '../src/missions/operation-history.js'
import {missionFilmFrames} from '../src/missions/choice-presentation.js'
import {rewardLedger,finishAndReward} from '../src/missions/rewards.js'
import {kits} from '../src/training/config.js'
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const prior=definitions.slice(0,definitions.indexOf(def)),key=d=>'meridian.mission.v1.'+d.id+'.checkpoint'
const begin=(r,i)=>r.begin(i,{hp:r.def.levels[i].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
const complete=(r,choice)=>{const o=r.current();return o.type==='choice'?r.choose(o.id,choice??o.options[0]):r.emit(o.type,o.id)}
assert.equal(def.after,prior.at(-1).id)
const bytes=await readFile(new URL('../public/assets/models/dawn.glb',import.meta.url));const chunk=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());const names=new Set(chunk.nodes.map(n=>n.name))
for(const o of def.objectives)if(o.model)assert(names.has(o.model),'real model '+o.model)
const catalog=missionCatalog(definitions),history=operationHistory(definitions),ledger=rewardLedger(definitions.map(d=>d.id))
const spec=def.runtime.historyLines.rook
assert.deepEqual(consequenceLine(history,def,'rook',['rook','fallback']),spec.unknown)
for(const earlier of prior){
 assert(!catalog.select(def.id));assert(catalog.select(earlier.id));const r=catalog.selected;begin(r,0);while(r.current())assert(complete(r));finishAndReward(r,ledger,history)
}
assert(catalog.select(def.id));assert.equal(ledger.tokens,21);assert.equal(history.choice(masqueradeDefinition.id,'record'),'catalogue')
assert.deepEqual(consequenceLine(history,def,'rook',null),spec.lines.catalogue)
assert.deepEqual(consequenceLine({choice:()=> 'letter'},def,'rook',null),spec.lines.letter)
const legacy=[...store].filter(([k])=>prior.some(d=>k.includes(d.id)))
for(let difficulty=0;difficulty<def.levels.length;difficulty++)for(const promise of ['collaborate','reflect']){
 let run=campaign(def);begin(run,difficulty);assert(!run.choose('promise',promise))
 let optionals=0
 while(run.current()){
   const o=run.current();if(o.type==='choice')assert(!run.choose(o.id,'bad'))
   assert(complete(run,promise))
   for(const c of def.objectives.filter(x=>x.optional&&run.available(x))){assert.equal(c.when.value,promise);assert(run.emit(c.type,c.id));optionals++}
   if(run.current()){
     assert(run.save(o.at||def.runtime.beaconAt,[]))
     const saved=JSON.parse(store.get(key(def))),restored=campaign(def);assert.deepEqual(restored.restore(),saved);run=restored
   }
 }
 assert.equal(optionals,1);assert.equal(run.choices.promise,promise);assert.equal(run.stats().count,11);assert.equal(missionFilmFrames(run,'finale'),def.films['finale-'+promise])
 assert.equal(finishAndReward(run,ledger,history),difficulty===0&&promise==='collaborate'?3:0)
 assert.equal(history.choice(def.id,'promise'),'collaborate')
 assert.equal(finishAndReward(run,ledger,history),0)
 assert.deepEqual([...store].filter(([k])=>prior.some(d=>k.includes(d.id))),legacy)
}
assert.equal(ledger.tokens,24)
// Stage 40b legacy checkpoint at the original print room: stable objective
// IDs preserve progression and exact old position; the new marked workshop
// remains reachable on foot. No silent relocation or save rewriting.
const old={...def,objectives:def.objectives.map(o=>['workshop','symbols'].includes(o.id)?{...o,at:[-22,0,-8.55]}:o.id==='print'?{...o,at:[-22,0,-6.75]}:o)}
const oldRun=campaign(old);begin(oldRun,0);while(oldRun.current().id!=='symbols')assert(complete(oldRun,'collaborate'))
assert(oldRun.save([-22,.032,-8.55],[]));const oldBytes=store.get(key(def))
const updated=campaign(def);assert.deepEqual(updated.restore().position,[-22,.032,-8.55])
assert.equal(updated.current().id,'symbols');assert(updated.current().at[0]<-38);assert.equal(store.get(key(def)),oldBytes)
updated.cancel()
console.log('Broken Allegiance: previous known and unknown consequences, six routed choice/difficulty variants, first-completion history, v1 reload, alternate finale and legacy isolation passed')
