import assert from 'node:assert/strict'
import {definitions} from '../src/missions/definitions.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {operationHistory} from '../src/missions/operation-history.js'
import {campaignArchive} from '../src/missions/epilogue.js'
import {rewardLedger,finishAndReward} from '../src/missions/rewards.js'
import {phaseLifecycle} from '../src/missions/lifecycle.js'
import {claimTimedBonus} from '../src/missions/timing.js'
import {missionFilmName} from '../src/missions/choice-presentation.js'
import {kits} from '../src/training/config.js'
let checkpoints=0
for(let difficulty=0;difficulty<3;difficulty++){
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
 let catalog=missionCatalog(definitions),history=operationHistory(definitions),ledger=rewardLedger(definitions.map(d=>d.id))
 assert.equal(catalog.entries.filter(e=>e.available).length,1)
 for(const [index,def] of definitions.entries()){
   assert(catalog.select(def.id))
   let run=catalog.selected;run.begin(difficulty,{hp:def.levels[difficulty].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
   let life=phaseLifecycle(()=>{});life.start(run)
   if(index+1<definitions.length)assert(!catalog.select(definitions[index+1].id))
   while(run.current()){
     const o=run.current(),timer=def.runtime.timer
     if(timer?.end===o.id){run.data.remaining=difficulty===2?0:1;assert.equal(claimTimedBonus(run,o),difficulty!==2)}
     const choice=o.type==='choice'?o.options[difficulty%o.options.length]:null
     assert(choice!==null?run.choose(o.id,choice):run.emit(o.type,o.id));assert(life.advance(run))
     if(timer?.start===o.id)run.data.remaining=def.levels[difficulty].seconds
     if(difficulty!==2)for(const opt of def.objectives.filter(x=>x.optional&&x.type!=='bonus'&&run.available(x)))assert(run.emit(opt.type,opt.id))
     if(run.current()){
       const position=o.at??def.runtime.beaconAt
       assert(run.save(position,run.castPositions));const raw=storage.get('meridian.mission.v1.'+def.id+'.checkpoint')
       catalog=missionCatalog(definitions);assert.equal(catalog.resume.def.id,def.id)
       run=catalog.resume;assert.deepEqual(run.restore(),JSON.parse(raw))
       const events=[];life=phaseLifecycle(e=>events.push(e));life.start(run,true);assert.equal(events[0].entryFilm,null);checkpoints++
       assert(!catalog.entries.some((e,i)=>i>index&&e.available))
     }
   }
   assert.equal(run.stats().count,run.route.length)
   if(def.runtime.choiceFinale)assert.notEqual(missionFilmName(run,'finale'),'finale')
   assert.equal(finishAndReward(run,ledger,history),3)
   assert.equal(history.known(def.id),true)
   assert(!run.saved)
   if(index+1<definitions.length)assert(catalog.entries[index+1].available)
 }
 const archive=campaignArchive(catalog.entries,history)
 assert.equal(archive.completed,12);assert.equal(ledger.tokens,36);assert.equal(archive.rows.length,12)
 assert.match(archive.epilogue,difficulty===1?/A city of stories/:/A city of art/)
 history=operationHistory(definitions);ledger=rewardLedger(definitions.map(d=>d.id));catalog=missionCatalog(definitions)
 assert.equal(campaignArchive(catalog.entries,history).completed,12);assert.equal(ledger.tokens,36)
 assert.equal(catalog.resume,undefined)
}
console.log('Fresh integrated campaign: 3 complete twelve-operation difficulty graphs,',checkpoints,'reloads, original choices, timed and missed bonus, all rewards and epilogues; deterministic fixture, not rendered gameplay')
