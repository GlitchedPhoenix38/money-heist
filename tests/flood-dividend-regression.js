import assert from 'node:assert/strict'
import {floodGraph,beatPresentation,hasEffect,endingForPledge,storyTarget,storyAnchors,floodSpawn} from '../src/story/flood-dividend.js'
import {createStorySession,completionEvent,completeStoryBeat,consumeStoryResult} from '../src/story/session.js'
import {validateStoryState} from '../src/story/saves.js'
import {gameModes} from '../src/game/modes.js'

for(const pledge of ['public','crew']){
 let state=createStorySession(floodGraph,{runId:'test-'+pledge})
 let transitions=0
 while(state.status!=='ended'){
  assert.deepEqual(validateStoryState(floodGraph,structuredClone(state)),state)
  const spawn=floodSpawn(state);assert(spawn.every(Number.isFinite));assert(spawn[0]>-9&&spawn[0]<9&&spawn[2]<=6&&spawn[2]>=-32)
  if(state.status==='result'){
   assert.equal(consumeStoryResult(floodGraph,state,'wrong-key').applied,false)
   state=consumeStoryResult(floodGraph,state,state.pending.key).state;continue
  }
  const beat=floodGraph.beat(state.beatId),entry=beatPresentation[state.beatId]
  assert(entry);assert.deepEqual(storyAnchors[storyTarget(state)],storyAnchors[entry.target])
  if(entry.direct)assert(beat.outcomes.some(o=>o.id===entry.direct))
  else assert.deepEqual(entry.choices.map(x=>x[1]),beat.outcomes.map(o=>o.id))
  const outcome=state.beatId==='pledge'?pledge+'-first':state.beatId==='ferry-arrival'?endingForPledge(state):beat.outcomes[0].id
  const event=completionEvent(state,'nell',outcome),result=completeStoryBeat(floodGraph,state,event)
  assert(result.applied);state=result.state
  assert.equal(completeStoryBeat(floodGraph,state,event).reason,'duplicate')
  transitions++
 }
 assert.equal(transitions,11)
 assert.equal(state.ending,pledge+'-promise')
 assert.deepEqual(state.completedChapters,['c01','c02-opening'])
 for(const id of ['claim-read','helped-volunteer','safe-stop',pledge+'-first'])assert(hasEffect(state,id))
 assert(!hasEffect(state,(pledge==='public'?'crew':'public')+'-first'))
 assert.deepEqual(validateStoryState(floodGraph,structuredClone(state)),state)
 assert.equal(validateStoryState(floodGraph,{...state,ending:'forged'}),null)
}
let legacy=0,story=0,disposed=0,frames=0
const queued=new Map(),clock={requestAnimationFrame(fn){queued.set(1,fn);return 1},cancelAnimationFrame(id){queued.delete(id)}}
const game=gameModes(async()=>{legacy++;return ()=>{}},clock,async ({own})=>{
 story++;own({dispose(){disposed++}});return ()=>frames++
})
assert(await game.start('story'));assert.equal(story,1);assert.equal(legacy,0);assert.equal(frames,1)
await assert.rejects(game.start('legacy'),/already active/)
game.dispose();assert.equal(disposed,1);assert.equal(queued.size,0)
console.log('PASS Flood Dividend both exact authored paths, save-event validation, safe spawns, duplicate recovery, isolated story mode')
