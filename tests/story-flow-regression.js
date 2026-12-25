import assert from 'node:assert/strict'
import {definitions} from '../src/missions/definitions.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {storyChapter,storyProgress,linkedBriefing,chapterCaption,linkedGreeting} from '../src/missions/story-flow.js'
import {phaseLifecycle} from '../src/missions/lifecycle.js'
import {finishAndReward,rewardLedger} from '../src/missions/rewards.js'
import {operationHistory} from '../src/missions/operation-history.js'
import {kits} from '../src/training/config.js'
const store=new Map()
globalThis.localStorage={getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,String(value))}
const initial={hp:145,slot:0,ammo:kits.map(k=>k.capacity)}
function finish(run){
 while(run.current()){
   const o=run.current()
   assert(o.type==='choice'?run.choose(o.id,o.options[0]):run.emit(o.type,o.id))
 }
 assert(finishAndReward(run,rewardLedger(definitions.map(d=>d.id)),operationHistory(definitions))>=0)
}
for(const difficulty of [0,1,2]){
 store.clear();let catalog=missionCatalog(definitions),transitions=[]
 let next=storyChapter(catalog.entries)
 assert.equal(next.def.id,definitions[0].id);assert.equal(storyProgress(catalog.entries).completed,0)
 for(let i=0;i<definitions.length;i++){
   const expected=definitions[i]
   assert.equal(next.def.id,expected.id);assert(catalog.select(next.def.id))
   const run=catalog.selected
   run.begin(difficulty,{...initial,hp:expected.levels[difficulty].tolerance})
   const life=phaseLifecycle(()=>{});life.start(run)
   assert(run.save(expected.runtime.spawn,[]))
   // Reload while a chapter is unfinished: choose the same chapter and its original difficulty.
   const before=missionCatalog(definitions),resume=storyChapter(before.entries)
   assert.equal(resume.def.id,expected.id);assert(resume.saved)
   assert(before.select(resume.def.id));assert.equal(before.selected.restore().level,difficulty)
   if(i===0)assert.equal(linkedGreeting(run,true,true),null)
   if(i>0){
     const bridge=linkedBriefing(expected,expected.films.briefing)
     assert.equal(bridge.length,expected.films.briefing.length)
     assert(bridge[0][5].length>20);assert.deepEqual(bridge.slice(1),expected.films.briefing.slice(1));assert(bridge[0][5].includes(expected.films.briefing[0][5]));assert.equal(linkedGreeting(run,true,true),run.current());assert.equal(linkedGreeting(run,true,false),null)
     assert.match(chapterCaption(expected,'briefing','x'),/Story \/ Chapter/)
   }
   // Completion is written before a once-only finale callback. Simulate a
   // reload in that gap, which must derive the next chapter without a new save schema.
   finish(run);life.advance(run)
   const after=missionCatalog(definitions)
   const expectedNext=definitions[i+1]?.id??null
   assert.equal(storyChapter(after.entries)?.def.id??null,expectedNext)
   let count=0
   const advance=life.once(()=>{count++;transitions.push(storyChapter(catalog.entries,expected.id)?.def.id??null)})
   advance();advance();assert.equal(count,1)
   next=storyChapter(catalog.entries,expected.id)
   assert.equal(next?.def.id??null,expectedNext)
   assert.equal(storyProgress(catalog.entries).completed,i+1)
 }
 assert(storyProgress(catalog.entries).finished)
 assert.equal(storyChapter(catalog.entries),null)
 assert.equal(transitions.length,12)
}
console.log('PASS continuous story selection across all three difficulties and 12 chapters, 36 reloads at active and completed boundaries, linked briefings, once-only finale and end-of-story')
