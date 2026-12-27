import assert from 'node:assert/strict'
import {floodGraph,beatPresentation,hasEffect,endingForPledge,storyTarget,storyAnchors,floodSpawn,activeFloodActor,endingForSpeaker,occupancyCount} from '../src/story/flood-dividend.js'
import {floodPreviewGraph} from '../src/story/flood-preview-v1.js'
import {migrateFloodPreview} from '../src/story/flood-migration.js'
import {createStorySession,completionEvent,completeStoryBeat,consumeStoryResult} from '../src/story/session.js'
import {validateStoryState} from '../src/story/saves.js'
import {gameModes} from '../src/game/modes.js'

for(const pledge of ['public','crew'])for(const speaker of ['cal','nell']){
 let state=createStorySession(floodGraph,{runId:'test-'+pledge+'-'+speaker})
 let transitions=0
 while(state.status!=='ended'){
  assert.deepEqual(validateStoryState(floodGraph,structuredClone(state)),state)
  const spawn=floodSpawn(state);assert(spawn.every(Number.isFinite));assert(spawn[0]>-9&&spawn[0]<9&&spawn[2]<=6&&spawn[2]>=-66)
  if(state.status==='result'){
   assert.equal(consumeStoryResult(floodGraph,state,'wrong-key').applied,false)
   state=consumeStoryResult(floodGraph,state,state.pending.key).state;continue
  }
  const beat=floodGraph.beat(state.beatId),entry=beatPresentation[state.beatId]
  assert(entry);assert.deepEqual(storyAnchors[storyTarget(state)],storyAnchors[entry.target])
  if(entry.direct)assert(beat.outcomes.some(o=>o.id===entry.direct))
  else assert.deepEqual(entry.choices.map(x=>x[1]),beat.outcomes.map(o=>o.id))
  const outcome=state.beatId==='pledge'?pledge+'-first':state.beatId==='ferry-arrival'?endingForPledge(state):
   state.beatId==='speaker-choice'?speaker:state.beatId==='hall-stabilized'?endingForSpeaker(state):beat.outcomes[0].id
  const event=completionEvent(state,activeFloodActor(state),outcome),result=completeStoryBeat(floodGraph,state,event)
  assert(result.applied);state=result.state
  assert.equal(completeStoryBeat(floodGraph,state,event).reason,'duplicate')
  transitions++
 }
 assert.equal(transitions,21)
 assert.equal(state.ending,speaker+'-safe')
 assert.equal(occupancyCount(state),18)
 assert.deepEqual(state.completedChapters,['c01','c02-opening'])
 for(const id of ['claim-read','helped-volunteer','safe-stop',pledge+'-first','delegation-reunited','delegation-in-hall','partition-safe','nell-returned',speaker==='cal'?'cal-floor':'nell-account'])assert(hasEffect(state,id))
 assert(!hasEffect(state,(pledge==='public'?'crew':'public')+'-first'))
 assert.deepEqual(validateStoryState(floodGraph,structuredClone(state)),state)
 assert.equal(validateStoryState(floodGraph,{...state,ending:'forged'}),null)
}
// Every authentic v1 save checkpoint, including pending and final results,
// migrates deterministically into the new namespace while leaving its value intact.
for(const pledge of ['public','crew']){
 let old=createStorySession(floodPreviewGraph,{runId:'v1-'+pledge})
 for(let i=0;i<15;i++){
  const copy=structuredClone(old),migration=migrateFloodPreview(copy)
  assert(migration);assert.deepEqual(copy,old);assert.deepEqual(migrateFloodPreview(copy),migration)
  assert.deepEqual(validateStoryState(floodGraph,structuredClone(migration)),migration)
  if(old.status==='ended'){
   assert.equal(migration.status,'playing');assert.equal(migration.beatId,'delegation');assert.equal(activeFloodActor(migration),'tamsin')
   assert(hasEffect(migration,pledge+'-first'));break
  }
  if(old.status==='result'){old=consumeStoryResult(floodPreviewGraph,old,old.pending.key).state;continue}
  const beat=floodPreviewGraph.beat(old.beatId),outcome=old.beatId==='pledge'?pledge+'-first':old.beatId==='ferry-arrival'?pledge:beat.outcomes[0].id
  old=completeStoryBeat(floodPreviewGraph,old,completionEvent(old,'nell',outcome)).state
 }
 assert.equal(old.status,'ended');assert.equal(migrateFloodPreview({...old,ending:'forged'}),null)
}
let legacy=0,story=0,disposed=0,frames=0
const queued=new Map(),clock={requestAnimationFrame(fn){queued.set(1,fn);return 1},cancelAnimationFrame(id){queued.delete(id)}}
const game=gameModes(async()=>{legacy++;return ()=>{}},clock,async ({own})=>{
 story++;own({dispose(){disposed++}});return ()=>frames++
})
assert(await game.start('story'));assert.equal(story,1);assert.equal(legacy,0);assert.equal(frames,1)
await assert.rejects(game.start('legacy'),/already active/)
game.dispose();assert.equal(disposed,1);assert.equal(queued.size,0)
console.log('PASS Flood Dividend C01/C02 all four pledge/speaker paths, v1 migration of every checkpoint, save validation, safe spawns, duplicate recovery and isolated mode')
