import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {definitions,architectDefinition as def} from '../src/missions/definitions.js'
import {campaign} from '../src/missions/campaign.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {missionFilmFrames} from '../src/missions/choice-presentation.js'
import {rewardLedger,finishAndReward} from '../src/missions/rewards.js'
import {kits} from '../src/training/config.js'
import {architectLandmarks} from '../src/environment/architect-layout.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const prior=definitions.slice(0,definitions.indexOf(def)),key=d=>'meridian.mission.v1.'+d.id+'.checkpoint'
const begin=(r,i)=>r.begin(i,{hp:r.def.levels[i].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
const complete=(r,choice)=>{const o=r.current();return o.type==='choice'?r.choose(o.id,choice??o.options[0]):r.emit(o.type,o.id)}
assert.equal(def.after,prior.at(-1).id);assert(def.levels.every(l=>l.count===0))
assert(!def.objectives.some(o=>o.type==='encounter'))
for(const [id,l] of [['diagram','diagram'],['lumen','prism'],['sable','lattice']])assert.deepEqual(def.objectives.find(o=>o.id===id).at,architectLandmarks.find(x=>x.id===l).point)
const bytes=await readFile(new URL('../public/assets/models/dawn.glb',import.meta.url));const chunk=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());const names=new Set(chunk.nodes.map(n=>n.name))
for(const o of def.objectives)if(o.model)assert(names.has(o.model),'real model '+o.model)
const catalog=missionCatalog(definitions)
for(const earlier of prior){
 assert(!catalog.select(def.id));assert(catalog.select(earlier.id));const r=catalog.selected;begin(r,0);while(r.current())assert(complete(r));assert(r.finish())
}
assert(catalog.select(def.id))
const legacy=[...storage].filter(([k])=>prior.some(d=>k.includes(d.id)));const ledger=rewardLedger(definitions.map(d=>d.id));ledger.recover(catalog.entries);assert.equal(ledger.tokens,27)
for(let difficulty=0;difficulty<def.levels.length;difficulty++)for(const choice of ['design','people']){
 let run=campaign(def);begin(run,difficulty);assert(!run.crewScope)
 assert(!run.emit('collect','diagram-clue'));assert(!run.emit('collect','people-clue'));assert(!run.choose('archive-choice',choice))
 let optionals=0,lower=0
 while(run.current()){
   const o=run.current(),scope=run.crewScope
   if(['lumen','sable'].includes(o.id)){
     assert(scope?.allows(o.id)&&!scope.allows(o.id==='lumen'?'sable':'lumen'))
     assert(scope.contains({x:o.at[0],y:o.at[1]+.032,z:o.at[2]}));assert(!scope.contains({x:o.at[0],y:0,z:o.at[2]}))
   }else if(o.id==='paired'){assert(scope?.allows('lumen')&&scope?.allows('sable'));assert(scope.contains({x:o.at[0],y:o.at[1]+.032,z:o.at[2]}))}else assert(!scope)
   if(o.type==='choice')assert(!run.choose(o.id,'invalid'))
   assert(complete(run,choice))
   for(const candidate of def.objectives.filter(x=>x.optional&&run.available(x))){assert.equal(candidate.when.value,choice);assert(run.emit(candidate.type,candidate.id));optionals++}
   if(run.current()){
     const position=[o.at[0],o.at[1]+.032,o.at[2]]
     assert(run.save(position,run.castPositions));const saved=JSON.parse(storage.get(key(def))),restored=campaign(def)
     assert.deepEqual(restored.restore(),saved);assert.deepEqual(saved.position,position);assert.deepEqual(saved.crew,def.runtime.cast)
     if(o.at[1]<-4){assert(saved.position[1]<-4);lower++}
     run=restored
   }
 }
 assert(lower>=6);assert.equal(optionals,1);assert.equal(run.choices['archive-choice'],choice);assert.equal(run.stats().count,11);assert.equal(run.stats().opts,1)
 assert.equal(missionFilmFrames(run,'finale'),def.films['finale-'+choice])
 assert.equal(finishAndReward(run,ledger),difficulty===0&&choice==='design'?3:0);assert.equal(finishAndReward(run,ledger),0)
 assert.deepEqual([...storage].filter(([k])=>prior.some(d=>k.includes(d.id))),legacy)
}
assert.equal(ledger.tokens,30)
const replay=campaign(def);begin(replay,0);assert(!replay.crewScope);assert.deepEqual(replay.choices,{});assert(replay.save(def.runtime.spawn,[]));replay.cancel();assert(!replay.saved);assert(replay.best>0)
console.log('Architect: tenth operation, six difficulty/choice routes, two crew scopes and underground saves, exact landmarks, alternate endings, unique reward and previous saves passed')
