import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {definitions,blackTideDefinition as def} from '../src/missions/definitions.js'
import {campaign} from '../src/missions/campaign.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {missionFilmFrames} from '../src/missions/choice-presentation.js'
import {rewardLedger,finishAndReward} from '../src/missions/rewards.js'
import {claimTimedBonus} from '../src/missions/timing.js'
import {kits} from '../src/training/config.js'
import {blackTideLandmarks} from '../src/environment/black-tide-layout.js'
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const prior=definitions.slice(0,definitions.indexOf(def)),key=d=>'meridian.mission.v1.'+d.id+'.checkpoint'
const begin=(r,i)=>r.begin(i,{hp:r.def.levels[i].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
const complete=(r,choice)=>{const o=r.current();return o.type==='choice'?r.choose(o.id,choice??o.options[0]):r.emit(o.type,o.id)}
assert.equal(def.after,prior.at(-1).id);assert(def.levels.every(l=>l.count===0))
assert.deepEqual(def.runtime.puzzles,{});assert.equal(def.runtime.tideBalance,'rings')
for(const id of ['terminal','beacon','quay'])assert.deepEqual(def.objectives.find(o=>o.id===id).at,blackTideLandmarks.find(x=>x.id===id).point)
const bytes=await readFile(new URL('../public/assets/models/dawn.glb',import.meta.url));const chunk=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());const names=new Set(chunk.nodes.map(n=>n.name))
for(const o of def.objectives)if(o.model)assert(names.has(o.model),'real model '+o.model)
const catalog=missionCatalog(definitions),ledger=rewardLedger(definitions.map(d=>d.id))
for(const earlier of prior){
 assert(!catalog.select(def.id));assert(catalog.select(earlier.id));const r=catalog.selected;begin(r,0);while(r.current())assert(complete(r));finishAndReward(r,ledger)
}
assert(catalog.select(def.id));assert.equal(ledger.tokens,24)
const legacy=[...store].filter(([k])=>prior.some(d=>k.includes(d.id)))
for(let difficulty=0;difficulty<def.levels.length;difficulty++)for(const choice of ['listen','welcome'])for(const onTime of [true,false]){
 let run=campaign(def);begin(run,difficulty);assert(!claimTimedBonus(run,run.current()))
 let notes=0,bonus=0
 while(run.current()){
   const o=run.current();if(o.type==='choice')assert(!run.choose(o.id,'bad'))
   if(o.id==='rings'){run.data.remaining=onTime?.5:0;assert.equal(claimTimedBonus(run,o),onTime);assert(!claimTimedBonus(run,o));bonus+=Number(onTime)}
   else assert(!claimTimedBonus(run,o))
   assert(complete(run,choice))
   if(o.id==='beacon')run.data.remaining=def.levels[difficulty].seconds
   for(const candidate of def.objectives.filter(x=>x.optional&&x.type!=='bonus'&&run.available(x))){assert.equal(candidate.when.value,choice);assert(run.emit(candidate.type,candidate.id));notes++}
   if(run.current()){const position=o.at;assert(run.save(position,run.castPositions));const saved=JSON.parse(store.get(key(def))),restored=campaign(def);assert.deepEqual(restored.restore(),saved);run=restored}
 }
 assert.equal(notes,1);assert.equal(bonus,Number(onTime));assert.equal(run.choices.protection,choice);assert.equal(run.stats().count,10);assert.equal(run.stats().opts,1+Number(onTime))
 assert.equal(missionFilmFrames(run,'finale'),def.films['finale-'+choice])
 assert.equal(finishAndReward(run,ledger),difficulty===0&&choice==='listen'&&onTime?3:0)
 assert.equal(finishAndReward(run,ledger),0);assert.deepEqual([...store].filter(([k])=>prior.some(d=>k.includes(d.id))),legacy)
}
assert.equal(ledger.tokens,27)
console.log('Black Tide: ninth operation, 12 difficulty/choice/timer paths, missed bonus nonblocking, separate clue and timer, v1 reload, alternate ending and prior saves passed')
