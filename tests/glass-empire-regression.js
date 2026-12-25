import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {definitions,glassEmpireDefinition as def} from '../src/missions/definitions.js'
import {campaign} from '../src/missions/campaign.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {missionFilmFrames} from '../src/missions/choice-presentation.js'
import {rewardLedger,finishAndReward} from '../src/missions/rewards.js'
import {kits} from '../src/training/config.js'
import {glassEmpireLandmarks} from '../src/environment/glass-empire-layout.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const prior=definitions.slice(0,definitions.indexOf(def)),key=d=>'meridian.mission.v1.'+d.id+'.checkpoint'
const begin=(r,i)=>r.begin(i,{hp:r.def.levels[i].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
const complete=(r,choice)=>{const o=r.current();return o.type==='choice'?r.choose(o.id,choice??o.options[0]):r.emit(o.type,o.id)}
assert.equal(def.after,prior.at(-1).id);assert(def.levels.every(l=>l.count===0))
assert(!def.objectives.some(o=>o.type==='encounter'))
for(const [id,l] of [['court','foundation'],['consult','orrery'],['panorama','view']])assert.deepEqual(def.objectives.find(o=>o.id===id).at,glassEmpireLandmarks.find(x=>x.id===l).point)
const bytes=await readFile(new URL('../public/assets/models/dawn.glb',import.meta.url));const chunk=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());const names=new Set(chunk.nodes.map(n=>n.name))
for(const o of def.objectives)if(o.model)assert(names.has(o.model),'real model '+o.model)
const catalog=missionCatalog(definitions)
for(const earlier of prior){
 assert(!catalog.select(def.id));assert(catalog.select(earlier.id));const r=catalog.selected;begin(r,0);while(r.current())assert(complete(r));assert(r.finish())
}
assert(catalog.select(def.id))
const legacy=[...storage].filter(([k])=>prior.some(d=>k.includes(d.id)));const ledger=rewardLedger(definitions.map(d=>d.id));ledger.recover(catalog.entries);assert.equal(ledger.tokens,15)
for(let difficulty=0;difficulty<def.levels.length;difficulty++)for(const choice of ['sky','city']){
 let run=campaign(def);begin(run,difficulty);assert(!run.crewScope)
 assert(!run.emit('collect','star-clue'));assert(!run.emit('collect','city-clue'));assert(!run.choose('memory-choice',choice))
 let optionals=0,upper=0
 while(run.current()){
   const o=run.current(),scope=run.crewScope
   if(o.id==='consult'||o.id==='constellation'){
     assert(scope?.allows('lumen')&&!scope.allows('sable'))
     assert(scope.contains({x:52.5,y:2.912,z:-20.2}));assert(!scope.contains({x:52.5,y:0,z:-20.2}))
   }else assert(!scope)
   if(o.type==='choice')assert(!run.choose(o.id,'invalid'))
   assert(complete(run,choice))
   for(const candidate of def.objectives.filter(x=>x.optional&&run.available(x))){assert.equal(candidate.when.value,choice);assert(run.emit(candidate.type,candidate.id));optionals++}
   if(run.current()){
     const position=[o.at[0],o.at[1]+.032,o.at[2]]
     assert(run.save(position,run.castPositions));const saved=JSON.parse(storage.get(key(def))),restored=campaign(def)
     assert.deepEqual(restored.restore(),saved);assert.deepEqual(saved.position,position);assert.deepEqual(saved.crew,def.runtime.cast)
     if(o.at[1]>2){assert(saved.position[1]>2.8);upper++}
     run=restored
   }
 }
 assert(upper>=4);assert.equal(optionals,1);assert.equal(run.choices['memory-choice'],choice);assert.equal(run.stats().count,11);assert.equal(run.stats().opts,1)
 assert.equal(missionFilmFrames(run,'finale'),def.films['finale-'+choice])
 assert.equal(finishAndReward(run,ledger),difficulty===0&&choice==='sky'?3:0);assert.equal(finishAndReward(run,ledger),0)
 assert.deepEqual([...storage].filter(([k])=>prior.some(d=>k.includes(d.id))),legacy)
}
assert.equal(ledger.tokens,18)
const replay=campaign(def);begin(replay,0);assert(!replay.crewScope);assert.deepEqual(replay.choices,{});assert(replay.save(def.runtime.spawn,[]));replay.cancel();assert(!replay.saved);assert(replay.best>0)
console.log('Glass Empire: sixth operation, six difficulty/choice routes, upper-floor scope and save, exact landmarks, alternate endings, unique reward and previous saves passed')
