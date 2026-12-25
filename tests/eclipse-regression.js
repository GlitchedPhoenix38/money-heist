import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {definitions,eclipseDefinition as def,architectDefinition} from '../src/missions/definitions.js'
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
const spec=def.runtime.historyLines.memory
assert.deepEqual(consequenceLine(history,def,'memory',['rook','fallback']),spec.unknown)
for(const earlier of prior){
 assert(!catalog.select(def.id));assert(catalog.select(earlier.id));const r=catalog.selected;begin(r,0);while(r.current())assert(complete(r));finishAndReward(r,ledger,history)
}
assert(catalog.select(def.id));assert.equal(ledger.tokens,30);assert.equal(history.choice(architectDefinition.id,'archive-choice'),'design')
assert.deepEqual(consequenceLine(history,def,'memory',null),spec.lines.design)
assert.deepEqual(consequenceLine({choice:()=> 'people'},def,'memory',null),spec.lines.people)
const legacy=[...store].filter(([k])=>prior.some(d=>k.includes(d.id)))
for(let difficulty=0;difficulty<def.levels.length;difficulty++)for(const promise of ['light','memory']){
 let run=campaign(def);begin(run,difficulty);assert(!run.choose('choice',promise))
 let optionals=0
 while(run.current()){
   const o=run.current();if(o.type==='encounter'){assert(run.save([-30,-4.468,-37.5],[]));const checkpoint=store.get(key(def));run.data.hp=0;assert(!run.save([-30,-4.468,-37.5],[]));assert.equal(store.get(key(def)),checkpoint);run.restore();assert.equal(run.current().id,'echo')}if(o.type==='choice')assert(!run.choose(o.id,'bad'))
   assert(complete(run,promise))
   for(const c of def.objectives.filter(x=>x.optional&&run.available(x))){assert.equal(c.when.value,promise);assert(run.emit(c.type,c.id));optionals++}
   if(run.current()){
     assert(run.save(o.at||def.runtime.beaconAt,[]))
     const saved=JSON.parse(store.get(key(def))),restored=campaign(def);assert.deepEqual(restored.restore(),saved);run=restored
   }
 }
 assert.equal(optionals,1);assert.equal(run.choices.choice,promise);assert.equal(run.stats().count,10);assert.equal(missionFilmFrames(run,'finale'),def.films['finale-'+promise])
 assert.equal(finishAndReward(run,ledger,history),difficulty===0&&promise==='light'?3:0)
 assert.equal(history.choice(def.id,'choice'),'light')
 assert.equal(finishAndReward(run,ledger,history),0)
 assert.deepEqual([...store].filter(([k])=>prior.some(d=>k.includes(d.id))),legacy)
}
assert.equal(ledger.tokens,33)
console.log('Eclipse: eleventh operation, six difficulty/choice routes, previous known/unknown consequences, failed encounter retry, alternate ending and prior saves passed')
