import assert from 'node:assert/strict'
import {compileStoryGraph} from '../src/story/graph.js'
import {createStorySession,completionEvent,completeStoryBeat,consumeStoryResult} from '../src/story/session.js'
import {resolveLegacyStart,resolveLegacyResult} from '../src/story/legacy.js'
import {storyChapter} from '../src/missions/story-flow.js'
import {definitions} from '../src/missions/definitions.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {finishAndReward,rewardLedger} from '../src/missions/rewards.js'
import {operationHistory} from '../src/missions/operation-history.js'
import {kits} from '../src/training/config.js'

// Two inert chapters. These IDs and effects are test data, not bank content.
const fixture=()=>({id:'fixture',version:1,actors:['one','two'],endings:['complete','alternate'],
 chapters:[{id:'first',entry:'opening'},{id:'second',entry:'return'}],beats:[
 {id:'opening',chapter:'first',actors:['one'],join:'join',outcomes:[
   {id:'left',next:'left',effects:[{id:'left-choice',value:true}]},
   {id:'right',next:'right',effects:[{id:'right-choice',value:true}]}]},
 {id:'left',chapter:'first',actors:['one'],outcomes:[{id:'done',next:'join'}]},
 {id:'right',chapter:'first',actors:['two'],outcomes:[{id:'done',next:'join'}]},
 {id:'join',chapter:'first',actors:['one','two'],outcomes:[{id:'done',next:'return',effects:[{id:'joined',value:1}]}]},
 {id:'return',chapter:'second',actors:['two'],outcomes:[{id:'done',ending:'complete'},{id:'other',ending:'alternate'}]}
 ]})
const invalid=[
 ['duplicate beat',f=>f.beats.push(f.beats[0])],
 ['duplicate chapter',f=>f.chapters.push(f.chapters[0])],
 ['unknown actor',f=>f.beats[0].actors=['ghost']],
 ['empty actor gate',f=>f.beats[0].actors=[]],
 ['duplicate actor gate',f=>f.beats[0].actors=['one','one']],
 ['duplicate outcome',f=>f.beats[0].outcomes[1].id='left'],
 ['cycle',f=>f.beats[1].outcomes[0].next='opening'],
 ['missing destination',f=>f.beats[1].outcomes[0].next='missing'],
 ['illegal chapter entry',f=>f.chapters[1].entry='join'],
 ['missing join',f=>delete f.beats[0].join],
 ['invalid join',f=>f.beats[0].join='right'],
 ['bypassed join',f=>f.beats[1].outcomes[0].next='return'],
 ['duplicate effect',f=>f.beats[2].outcomes[0].effects=[{id:'left-choice',value:1}]],
 ['ambiguous destination',f=>f.beats[3].outcomes[0].ending='complete'],
 ['unknown ending',f=>f.beats[4].outcomes[0].ending='missing'],
 ['dead end',f=>f.beats[4].outcomes=[]],
 ['unreachable beat',f=>f.beats.push({id:'unused',chapter:'second',actors:['one'],outcomes:[{id:'end',ending:'complete'}]})],
 ['nonplain effect',f=>f.beats[0].outcomes[0].effects[0].value={bad:true}],
 ['unreachable ending',f=>f.endings.push('unused')]
]
for(const [label,mutate] of invalid){const f=fixture();mutate(f);assert.throws(()=>compileStoryGraph(f),/Invalid story graph/,label)}
const data=fixture(),graph=compileStoryGraph(data)
data.beats[0].outcomes[0].next='missing'
assert.equal(graph.beat('opening').outcomes[0].next,'left')
assert(Object.isFrozen(graph.beat('opening').outcomes))
assert.throws(()=>createStorySession(graph,{runId:'run',chapterId:'second'}))
assert.throws(()=>createStorySession(graph,{runId:'run',intent:'unknown'}))
assert.throws(()=>createStorySession(graph,{runId:'run',difficulty:3}))
for(const branch of ['left','right'])for(const intent of ['story','standalone','replay'])for(const difficulty of [0,1,2]){
 let state=createStorySession(graph,{runId:'run-'+branch,intent,difficulty})
 const commit=(actor,outcome)=>{
   const before=state,event=completionEvent(state,actor,outcome),result=completeStoryBeat(graph,state,event)
   assert(result.applied);state=result.state;assert.notEqual(state,before)
   assert.equal(completeStoryBeat(graph,state,event).state,state)
   assert.equal(completeStoryBeat(graph,state,event).reason,'duplicate')
   assert.equal(completeStoryBeat(graph,state,{...event,actor:'unknown'}).reason,'conflicting-event')
   return event
 }
 let event=completionEvent(state,'two',branch)
 assert.equal(completeStoryBeat(graph,state,event).reason,'actor-gate')
 assert.equal(completeStoryBeat(graph,state,{...event,actor:'one',outcome:'missing'}).reason,'invalid-outcome')
 assert.equal(completeStoryBeat(graph,state,{...event,runId:'stale'}).reason,'invalid-session')
 commit('one',branch)
 assert.equal(completeStoryBeat(graph,state,{...event,key:'invalid'}).reason,'stale-event')
 commit(branch==='left'?'one':'two','done')
 const final=commit('two','done')
 assert.equal(state.status,'result')
 assert.deepEqual(state.completedChapters,['first'])
 assert.deepEqual(state.effects.map(e=>e.id),[branch+'-choice','joined'])
 assert.equal(consumeStoryResult(graph,state,'unknown').state,state)
 const result=state
 state=consumeStoryResult(graph,state,final.key).state
 assert.equal(consumeStoryResult(graph,state,final.key).state,state)
 assert.equal(result.status,'result') // reducer never mutates prior revision
 if(intent==='story'){
   assert.equal(state.chapterId,'second');assert.equal(state.status,'playing')
   const last=commit('two',branch==='left'?'done':'other')
   state=consumeStoryResult(graph,state,last.key).state
   assert.deepEqual(state.completedChapters,['first','second'])
   assert.equal(state.ending,branch==='left'?'complete':'alternate')
 }else{
   assert.equal(state.ending,'chapter-complete')
   assert.deepEqual(state.completedChapters,['first'])
 }
 assert.equal(state.status,'ended')
 assert.equal(state.beatId,null)
}
// Independent replay starts from the selected chapter, not the main story cursor.
let replay=createStorySession(graph,{runId:'separate-replay',intent:'replay',chapterId:'second'})
assert.equal(replay.beatId,'return');assert.deepEqual(replay.effects,[])
assert.deepEqual(replay.completedChapters,[])

const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}
const begin=(run,difficulty)=>run.begin(difficulty,{hp:run.def.levels[difficulty].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
const flush=run=>{
 while(run.current()){
   const o=run.current()
   assert(o.type==='choice'?run.choose(o.id,o.options[0]):run.emit(o.type,o.id))
 }
}
const key=id=>'meridian.mission.v1.'+id
for(const difficulty of [0,1,2]){
 store.clear();const catalog=missionCatalog(definitions),history=operationHistory(definitions),ledger=rewardLedger(definitions.map(d=>d.id))
 for(const [index,def] of definitions.entries()){
   const start=resolveLegacyStart(catalog.entries,{difficulty})
   assert.deepEqual(start,{kind:'operation',intent:'story',operationId:def.id,resume:false,difficulty})
   assert(catalog.select(def.id));const run=catalog.selected
   assert.equal(resolveLegacyStart(catalog.entries,{intent:'standalone',selectedId:def.id,difficulty}).operationId,def.id)
   assert.equal(resolveLegacyStart(catalog.entries,{intent:'replay',selectedId:def.id,difficulty}).kind,'blocked')
   begin(run,difficulty);assert(run.save(def.runtime.spawn,run.castPositions))
   const old=store.get(key(def.id)+'.checkpoint')
   const checkpoint=resolveLegacyStart(catalog.entries,{difficulty:(difficulty+1)%3})
   assert.equal(checkpoint.resume,true);assert.equal(checkpoint.difficulty,null)
   assert.equal(resolveLegacyStart(catalog.entries,{intent:'standalone',selectedId:def.id,resume:true,difficulty}).resume,true)
   assert.equal(resolveLegacyResult(catalog.entries,{finishedId:def.id,outcome:'failed',difficulty}).kind,'retry')
   assert.equal(resolveLegacyResult(catalog.entries,{finishedId:def.id,difficulty}).kind,'blocked')
   assert.equal(store.get(key(def.id)+'.checkpoint'),old)
   const restored=missionCatalog(definitions);assert(restored.select(def.id));assert.equal(restored.selected.restore().level,difficulty)
   flush(run);assert.equal(finishAndReward(run,ledger,history),3)
   const bytes=[...store]
   for(const intent of ['story','standalone','replay']){
     const next=resolveLegacyResult(catalog.entries,{intent,finishedId:def.id,difficulty})
     if(index===definitions.length-1)assert.equal(next.kind,'ending')
     else assert.equal(next.operationId,definitions[index+1].id)
   }
   assert.equal(resolveLegacyStart(catalog.entries,{intent:'replay',selectedId:def.id,difficulty}).operationId,def.id)
   assert.deepEqual([...store],bytes,'resolver must not write v1 storage')
 }
 assert.equal(ledger.tokens,36)
 assert.equal(resolveLegacyStart(catalog.entries).kind,'ending')
}
// Imported/old profile with an eligible earlier gap and a completed later
// selected mission. The first unfinished story operation owns Continue Story.
store.clear()
store.set(key(definitions[0].id)+'.best','5500')
store.set(key(definitions[2].id)+'.best','5500')
let catalog=missionCatalog(definitions)
assert(catalog.select(definitions[2].id))
assert.equal(storyChapter(catalog.entries,definitions[2].id).def.id,definitions[1].id)
assert.equal(resolveLegacyResult(catalog.entries,{finishedId:definitions[2].id}).operationId,definitions[1].id)
assert.equal(resolveLegacyStart(catalog.entries,{intent:'replay',selectedId:definitions[2].id}).operationId,definitions[2].id)
begin(catalog.selected,2);assert(catalog.selected.save(catalog.selected.def.runtime.spawn,catalog.selected.castPositions))
assert.equal(resolveLegacyStart(catalog.entries,{intent:'replay',selectedId:definitions[2].id}).kind,'operation')
assert.equal(resolveLegacyStart(catalog.entries,{intent:'standalone',selectedId:'unknown'}).kind,'blocked')
assert.equal(resolveLegacyStart(catalog.entries.map(e=>({...e,available:false}))).reason,'no-eligible-operation')
assert.equal(storyChapter(catalog.entries,'unknown'),null)

// Recreate the exact legacy seal-boundary routing as logic fixtures. H05 owns
// the new result button; H03 merely makes its next target explicit.
for(const intent of ['story','standalone']){
 store.clear();catalog=missionCatalog(definitions);let run=catalog.selected;begin(run,0)
 while(run.current().id!=='seal'){const o=run.current();assert(run.emit(o.type,o.id))}
 assert(run.save([0,-4.468,-41.45],[['vale',1.36,0,4.6,0]]))
 catalog=missionCatalog(definitions)
 const start=resolveLegacyStart(catalog.entries,{intent,selectedId:definitions[0].id,resume:true,difficulty:2})
 assert(start.resume);assert(catalog.select(start.operationId));run=catalog.selected;assert.equal(run.restore().level,0)
 assert(run.emit(run.current().type,'seal'));assert(run.finish())
 assert.equal(resolveLegacyResult(catalog.entries,{intent,finishedId:run.def.id,difficulty:0}).operationId,definitions[1].id)
 console.log('Seal path',intent,'->',definitions[1].id,'(resolver target; UI unchanged)')
}
console.log('PASS H03: 19 invalid graphs, 18 two-chapter sessions, 36 legacy operations, gaps, retry/replay, no resolver writes and both seal paths')

const replayEntry={def:{id:'test'},available:true,best:42,saved:true,replaySaved:true}
assert.equal(resolveLegacyStart([replayEntry],{intent:'replay',selectedId:'test',resume:true}).resume,true)
assert.equal(resolveLegacyStart([{...replayEntry,replaySaved:false}],{intent:'replay',selectedId:'test',resume:true}).kind,'blocked')
