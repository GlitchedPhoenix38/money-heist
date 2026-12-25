import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {definitions,finalHeistDefinition as def} from '../src/missions/definitions.js'
import {campaign} from '../src/missions/campaign.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {operationHistory,consequenceLine} from '../src/missions/operation-history.js'
import {missionFilmFrames,missionFilmName,missionFilmCaption} from '../src/missions/choice-presentation.js'
import {rewardLedger,finishAndReward} from '../src/missions/rewards.js'
import {kits} from '../src/training/config.js'
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const prior=definitions.slice(0,definitions.indexOf(def)),key=d=>'meridian.mission.v1.'+d.id+'.checkpoint'
const begin=(r,i)=>r.begin(i,{hp:r.def.levels[i].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
const complete=(r,choice)=>{const o=r.current();return o.type==='choice'?r.choose(o.id,choice??o.options[0]):r.emit(o.type,o.id)}
assert.equal(def.after,prior.at(-1).id);assert.equal(prior.length,11)
const bytes=await readFile(new URL('../public/assets/models/dawn.glb',import.meta.url));const chunk=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());const names=new Set(chunk.nodes.map(n=>n.name))
for(const o of def.objectives)if(o.model)assert(names.has(o.model),'real model '+o.model)
const catalog=missionCatalog(definitions),history=operationHistory(definitions),ledger=rewardLedger(definitions.map(d=>d.id))
for(const [id,spec] of Object.entries(def.runtime.historyLines)){
 assert.deepEqual(consequenceLine(history,def,id,null),spec.unknown)
 const original=prior.find(d=>d.id===spec.mission),choice=original.objectives.find(o=>o.id===spec.choice)
 assert.deepEqual(Object.keys(spec.lines).sort(),choice.options.slice().sort())
 for(const opt of choice.options)assert.deepEqual(consequenceLine({choice:()=>opt},def,id,null),spec.lines[opt])
}
for(const earlier of prior){
 assert(!catalog.select(def.id));assert(catalog.select(earlier.id));const r=catalog.selected;begin(r,0);while(r.current())assert(complete(r));finishAndReward(r,ledger,history)
}
assert(catalog.select(def.id));assert.equal(ledger.tokens,33)
for(const [id,spec] of Object.entries(def.runtime.historyLines))assert.deepEqual(consequenceLine(history,def,id,null),spec.lines[history.choice(spec.mission,spec.choice)])
const legacy=[...store].filter(([k])=>prior.some(d=>k.includes(d.id)))
for(const era of ['known','unknown','alternate'])for(let difficulty=0;difficulty<def.levels.length;difficulty++)for(const promise of ['shared','personal']){
 let run=campaign(def);begin(run,difficulty);assert(!run.choose('final-promise',promise))
 let optionals=0,consequences=0,upper=0,lower=0
 while(run.current()){
   const o=run.current(),spec=def.runtime.historyLines[o.id]
   if(spec){const selected=era==='known'?history:era==='unknown'?null:{choice:()=>Object.keys(spec.lines).at(-1)};assert(consequenceLine(selected,def,o.id,null));consequences++}
   if(o.id==='echo'){
     assert(run.save([-30,-4.468,-37.5],[]));const saved=store.get(key(def));run.data.hp=0;assert(!run.save([-30,-4.468,-37.5],[]));assert.equal(store.get(key(def)),saved);run.restore();assert.equal(run.current().id,'echo')
   }
   assert(complete(run,promise))
   for(const c of def.objectives.filter(x=>x.optional&&run.available(x))){assert.equal(c.when.value,promise);assert(run.emit(c.type,c.id));optionals++}
   if(run.current()){
     const position=o.at||def.runtime.beaconAt
     assert(run.save(position,[]));const saved=JSON.parse(store.get(key(def))),restored=campaign(def);assert.deepEqual(restored.restore(),saved);run=restored
     if(position[1]>2)upper++;if(position[1]<-4)lower++
   }
 }
 assert(upper===0&&lower>=5);assert.equal(consequences,9);assert.equal(optionals,1);assert.equal(run.stats().count,18);assert.equal(run.choices['final-promise'],promise)
 assert.equal(missionFilmFrames(run,'finale'),def.films['finale-'+promise]);assert.equal(missionFilmName(run,'finale'),'finale-'+promise);assert.equal(missionFilmCaption(run,'finale'),def.captions['finale-'+promise])
 assert.equal(finishAndReward(run,ledger,history),era==='known'&&difficulty===0&&promise==='shared'?3:0)
 assert.equal(history.choice(def.id,'final-promise'),'shared')
 assert.equal(finishAndReward(run,ledger,history),0);assert.deepEqual([...store].filter(([k])=>prior.some(d=>k.includes(d.id))),legacy)
}
assert.equal(ledger.tokens,36)
console.log('Final Heist: twelve-operation unlock chain, 18 route variants incl. prior known/unknown/alternate, nine consequence lines, compact surface and underground checkpoints, retry, ending and prior saves passed')
