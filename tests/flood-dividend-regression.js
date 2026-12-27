import assert from 'node:assert/strict'
import {floodGraph,beatPresentation,hasEffect,endingForPledge,storyTarget,storyAnchors,floodSpawn,activeFloodActor,endingForSpeaker,occupancyCount,endingForBoard,clinicCount} from '../src/story/flood-dividend.js'
import {floodPreviewGraph} from '../src/story/flood-preview-v1.js'
import {floodPreviewGraphV7} from '../src/story/flood-preview-v7.js'
import {sixCards,sixGroupIds,sixGroup,sixPrivacy,sixPhase,createSeatBoard,stepSeatBoard} from '../src/story/flood-six.js'
import {floodPreviewGraphV6} from '../src/story/flood-preview-v6.js'
import {signatureRoute,signatureOutcome,witnessStep,witnessDuration,witnessPosition} from '../src/story/flood-signature.js'
import {floodPreviewGraphV5} from '../src/story/flood-preview-v5.js'
import {createIssueMosaic,stepIssueMosaic,issueResult} from '../src/story/flood-issue.js'
import {floodPreviewGraphV4} from '../src/story/flood-preview-v4.js'
import {releaseList,releaseIds,releasePhase,insideCount,releasedCount,occupantPositions} from '../src/story/flood-release.js'
import {floodPreviewGraphV3} from '../src/story/flood-preview-v3.js'
import {floodPreviewGraphV2} from '../src/story/flood-preview-v2.js'
import {clinicRoster,shelterGroups,assignmentCorrect,makeClinicConvoy,convoySample} from '../src/story/flood-clinic.js'
import {migrateFloodPreview} from '../src/story/flood-migration.js'
import {createStorySession,completionEvent,completeStoryBeat,consumeStoryResult} from '../src/story/session.js'
import {validateStoryState} from '../src/story/saves.js'
import {gameModes} from '../src/game/modes.js'

for(const pledge of ['public','crew'])for(const speaker of ['cal','nell'])for(const board of ['sena','nell'])for(const disclosure of ['disclose','observer'])for(const lots of ['one','two'])for(const admission of ['public','closed'])for(const group of ['sena','omi'])for(const privacy of ['sealed','request']){
 let state=createStorySession(floodGraph,{runId:'test-'+pledge+'-'+speaker+'-'+board+'-'+disclosure+'-'+lots+'-'+admission+'-'+group+'-'+privacy})
 let transitions=0
 while(!(state.status==='playing'&&state.beatId==='water-call')){
  assert.deepEqual(validateStoryState(floodGraph,structuredClone(state)),state)
  const spawn=floodSpawn(state);assert(spawn.every(Number.isFinite));assert(spawn[0]>-34&&spawn[0]<44&&spawn[2]<=6&&spawn[2]>=-151)
  if(state.status==='result'){
   assert.equal(consumeStoryResult(floodGraph,state,'wrong-key').applied,false)
   state=consumeStoryResult(floodGraph,state,state.pending.key).state;continue
  }
  if(state.chapterId==='c07-six-seats'){
   const loc=occupantPositions(state),phase=sixPhase(state)
   assert.equal(loc.length,18);assert.equal(new Set(loc.map(p=>p.id)).size,18)
   assert.deepEqual(loc.filter(p=>releaseList.some(r=>r.id===p.id)).map(p=>p.position),clinicRoster.filter(p=>releaseList.some(r=>r.id===p.id)).map(p=>releaseList.find(r=>r.id===p.id).destination))
   assert.equal(loc.filter(p=>p.location==='reception').length,['pending','received'].includes(phase)?11:5)
   assert.equal(loc.filter(p=>p.location==='pier').length,phase==='staged'?6:0)
   assert.equal(insideCount(state),phase==='received'?7:13)
   assert.equal(insideCount(state)+releasedCount(state),18)
   assert.equal(releasedCount(state),phase==='received'?11:5)
  }
  const beat=floodGraph.beat(state.beatId),entry=beatPresentation[state.beatId]
  assert(entry);assert.deepEqual(storyAnchors[storyTarget(state)],storyAnchors[entry.target])
  if(entry.direct)assert(beat.outcomes.some(o=>o.id===entry.direct))
  else assert.deepEqual(entry.choices.map(x=>x[1]),beat.outcomes.map(o=>o.id))
  const outcome=state.beatId==='pledge'?pledge+'-first':state.beatId==='ferry-arrival'?endingForPledge(state):
   state.beatId==='speaker-choice'?speaker:state.beatId==='hall-stabilized'?endingForSpeaker(state):state.beatId==='board-choice'?board:state.beatId==='discovery'?endingForBoard(state):state.beatId==='rusk'||state.beatId==='medical-agreement'?disclosure:state.beatId==='issue-register'?pledge:state.beatId==='issue-choice'?lots:state.beatId==='signature-call'?signatureRoute(state):state.beatId==='admission-choice'||state.beatId==='witness-secure'?admission:state.beatId==='six-group-choice'?group:state.beatId.endsWith('-privacy')?privacy:beat.outcomes[0].id
  const event=completionEvent(state,activeFloodActor(state),outcome),result=completeStoryBeat(floodGraph,state,event)
  assert(result.applied);state=result.state
  assert.equal(completeStoryBeat(floodGraph,state,event).reason,'duplicate')
  transitions++
 }
 assert.equal(transitions,71+(privacy==='request'?1:0))
 assert.equal(state.ending,null);assert.equal(clinicCount(state),18)
 assert.equal(occupancyCount(state),18)
 assert.deepEqual(issueResult(state),{lots:lots==='one'?1:2,lift:lots==='one'?'available':'idle',ivo:lots==='one'&&pledge==='crew'?'withdraws':'helps'})
 assert.equal(releasedCount(state),11);assert.equal(insideCount(state),7);assert.equal(sixGroup(state),group);assert.equal(sixPhase(state),'received');assert.equal(sixPrivacy(state),group==='sena'&&privacy==='request'?'redacted':'sealed');assert.equal(state.effects.find(e=>e.id==='six-'+group+'-consent-ids').value,sixGroupIds(group).join('/'));assert(!state.effects.some(e=>e.id==='six-'+(group==='sena'?'omi':'sena')+'-consent-ids'))
 assert.deepEqual(signatureOutcome(state),{review:admission,route:lots==='one'?'lift':'ramp',ivo:lots==='one'&&pledge==='crew'?'withdraws':'helps',observer:disclosure==='observer'})
 const locations=occupantPositions(state);assert.deepEqual(locations.find(p=>p.id==='birn').position,group==='sena'?sixCards(group).find(c=>c.id==='birn').destination:witnessPosition);assert.equal(locations.length,18);assert.equal(new Set(locations.map(p=>p.id)).size,18)
 assert.deepEqual(locations.filter(p=>p.location==='reception').map(p=>p.id).sort(),[...releaseList.map(p=>p.id),...sixGroupIds(group)].sort())
 assert.equal(state.effects.find(e=>e.id==='medical-receipts').value,releaseIds)
 assert.deepEqual(state.completedChapters,['c01','c02-opening','c03-clinic','c04-dispatch','c05-issue','c06-signature','c07-six-seats'])
 for(const id of ['claim-read','helped-volunteer','safe-stop',pledge+'-first','delegation-reunited','delegation-in-hall','partition-safe','nell-returned',speaker==='cal'?'cal-floor':'nell-account','employer-heard','worker-heard','accounts-reconciled','pair-consented',board+'-board','ivo-lead','directors-mark-seen','account-verified','family-heard','false-report-seen','dispatch-order-seen',disclosure==='disclose'?'ada-disclosed':'observer-required'])assert(hasEffect(state,id))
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
// Both earlier versions retain their exact independent save namespace.
for(const pledge of ['public','crew'])for(const speaker of ['cal','nell']){
 let old=createStorySession(floodPreviewGraphV2,{runId:'v2-'+pledge+'-'+speaker})
 for(let i=0;i<30;i++){
  const copy=structuredClone(old),next=migrateFloodPreview(copy)
  assert(next);assert.deepEqual(copy,old);assert.deepEqual(migrateFloodPreview(copy),next)
  assert.deepEqual(validateStoryState(floodGraph,structuredClone(next)),next)
  if(old.status==='ended'){
   assert.equal(next.beatId,'clinic-intake');assert.equal(next.status,'playing');assert(hasEffect(next,pledge+'-first'));assert(hasEffect(next,speaker==='cal'?'cal-floor':'nell-account'));break
  }
  if(old.status==='result'){old=consumeStoryResult(floodPreviewGraphV2,old,old.pending.key).state;continue}
  const beat=floodPreviewGraphV2.beat(old.beatId),outcome=old.beatId==='pledge'?pledge+'-first':old.beatId==='ferry-arrival'?pledge:old.beatId==='speaker-choice'||old.beatId==='hall-stabilized'?speaker:beat.outcomes[0].id
  old=completeStoryBeat(floodPreviewGraphV2,old,completionEvent(old,beat.actors[0],outcome)).state
 }
 assert.equal(old.status,'ended')
}
for(const pledge of ['public','crew'])for(const speaker of ['cal','nell'])for(const board of ['sena','nell']){
 let old=createStorySession(floodPreviewGraphV3,{runId:'v3-'+pledge+'-'+speaker+'-'+board})
 for(let i=0;i<50;i++){
  const copy=structuredClone(old),next=migrateFloodPreview(copy)
  assert(next);assert.deepEqual(copy,old);assert.deepEqual(migrateFloodPreview(copy),next)
  if(old.status==='ended'){assert.equal(next.beatId,'dispatch-call');assert.equal(activeFloodActor(next),'ada');assert.equal(clinicCount(next),18);break}
  if(old.status==='result'){old=consumeStoryResult(floodPreviewGraphV3,old,old.pending.key).state;continue}
  const beat=floodPreviewGraphV3.beat(old.beatId)
  const outcome=old.beatId==='pledge'?pledge+'-first':old.beatId==='ferry-arrival'?pledge:old.beatId==='speaker-choice'||old.beatId==='hall-stabilized'?speaker:old.beatId==='board-choice'||old.beatId==='discovery'?board:beat.outcomes[0].id
  old=completeStoryBeat(floodPreviewGraphV3,old,completionEvent(old,beat.actors[0],outcome)).state
 }
 assert.equal(old.status,'ended')
}
for(const pledge of ['public','crew'])for(const speaker of ['cal','nell'])for(const board of ['sena','nell'])for(const disclosure of ['disclose','observer']){
 let old=createStorySession(floodPreviewGraphV4,{runId:'v4-'+pledge+'-'+speaker+'-'+board+'-'+disclosure})
 for(let i=0;i<60;i++){
  const copy=structuredClone(old),next=migrateFloodPreview(copy)
  assert(next);assert.deepEqual(copy,old);assert.deepEqual(migrateFloodPreview(copy),next)
  if(old.status==='ended'){assert.equal(next.beatId,'release-intake');assert.equal(activeFloodActor(next),'tamsin');assert.equal(insideCount(next),18);break}
  if(old.status==='result'){old=consumeStoryResult(floodPreviewGraphV4,old,old.pending.key).state;continue}
  const beat=floodPreviewGraphV4.beat(old.beatId)
  const outcome=old.beatId==='pledge'?pledge+'-first':old.beatId==='ferry-arrival'?pledge:old.beatId==='speaker-choice'||old.beatId==='hall-stabilized'?speaker:old.beatId==='board-choice'||old.beatId==='discovery'?board:old.beatId==='rusk'||old.beatId==='medical-agreement'?disclosure:beat.outcomes[0].id
  old=completeStoryBeat(floodPreviewGraphV4,old,completionEvent(old,beat.actors[0],outcome)).state
 }
 assert.equal(old.status,'ended')
}
for(const pledge of ['public','crew'])for(const speaker of ['cal','nell'])for(const board of ['sena','nell'])for(const disclosure of ['disclose','observer']){
 let old=createStorySession(floodPreviewGraphV5,{runId:'v5-'+pledge+'-'+speaker+'-'+board+'-'+disclosure})
 for(let i=0;i<70;i++){
  const copy=structuredClone(old),next=migrateFloodPreview(copy)
  assert(next);assert.deepEqual(copy,old);assert.deepEqual(migrateFloodPreview(copy),next)
  if(old.status==='ended'){assert.equal(next.beatId,'issue-operator');assert.equal(activeFloodActor(next),'ivo');assert.equal(insideCount(next),13);break}
  if(old.status==='result'){old=consumeStoryResult(floodPreviewGraphV5,old,old.pending.key).state;continue}
  const beat=floodPreviewGraphV5.beat(old.beatId)
  const outcome=old.beatId==='pledge'?pledge+'-first':old.beatId==='ferry-arrival'?pledge:old.beatId==='speaker-choice'||old.beatId==='hall-stabilized'?speaker:old.beatId==='board-choice'||old.beatId==='discovery'?board:old.beatId==='rusk'||old.beatId==='medical-agreement'?disclosure:old.beatId==='issue-register'?pledge:beat.outcomes[0].id
  old=completeStoryBeat(floodPreviewGraphV5,old,completionEvent(old,beat.actors[0],outcome)).state
 }
 assert.equal(old.status,'ended')
}
for(const pub of [true,false]){
 let m=createIssueMosaic(pub),initial=structuredClone(m)
 m=stepIssueMosaic(m,'check');assert.equal(m.solved,false);assert.equal(m.attempts,1)
 assert.deepEqual(m.rings,initial.rings)
 for(let i=0;i<3;i++){
  for(let n=0;m.rings[i]!==m.target[i]&&n<4;n++)m=stepIssueMosaic(m,'up')
  m=stepIssueMosaic(m,'right')
 }
 m=stepIssueMosaic(m,'check');assert(m.solved);assert.equal(m.attempts,2)
 assert.deepEqual(stepIssueMosaic(m,'up'),m)
}
for(const pledge of ['public','crew'])for(const speaker of ['cal','nell'])for(const board of ['sena','nell'])for(const disclosure of ['disclose','observer'])for(const lots of ['one','two']){
 let old=createStorySession(floodPreviewGraphV6,{runId:'v6-'+pledge+'-'+speaker+'-'+board+'-'+disclosure+'-'+lots})
 for(let i=0;i<80;i++){
  const copy=structuredClone(old),next=migrateFloodPreview(copy)
  assert(next);assert.deepEqual(copy,old);assert.deepEqual(migrateFloodPreview(copy),next)
  if(old.status==='ended'){assert.equal(next.beatId,'signature-call');assert.equal(activeFloodActor(next),'tamsin');assert.equal(insideCount(next),13);break}
  if(old.status==='result'){old=consumeStoryResult(floodPreviewGraphV6,old,old.pending.key).state;continue}
  const beat=floodPreviewGraphV6.beat(old.beatId)
  const outcome=old.beatId==='pledge'?pledge+'-first':old.beatId==='ferry-arrival'?pledge:old.beatId==='speaker-choice'||old.beatId==='hall-stabilized'?speaker:old.beatId==='board-choice'||old.beatId==='discovery'?board:old.beatId==='rusk'||old.beatId==='medical-agreement'?disclosure:old.beatId==='issue-register'?pledge:old.beatId==='issue-choice'?lots:beat.outcomes[0].id
  old=completeStoryBeat(floodPreviewGraphV6,old,completionEvent(old,beat.actors[0],outcome)).state
 }
 assert.equal(old.status,'ended')
}
// Exhaustively preserve v7 at every authentic checkpoint.
for(const pledge of ['public','crew'])for(const speaker of ['cal','nell'])for(const board of ['sena','nell'])for(const disclosure of ['disclose','observer'])for(const lots of ['one','two'])for(const admission of ['public','closed']){
 let old=createStorySession(floodPreviewGraphV7,{runId:'v7-'+pledge+'-'+speaker+'-'+board+'-'+disclosure+'-'+lots+'-'+admission})
 for(let i=0;i<90;i++){
  const copy=structuredClone(old),next=migrateFloodPreview(copy)
  assert(next);assert.deepEqual(copy,old);assert.deepEqual(migrateFloodPreview(copy),next)
  assert.deepEqual(next.effects,old.effects)
  if(old.status==='ended'){assert.equal(next.beatId,'six-call');assert.equal(activeFloodActor(next),'ada');assert.equal(insideCount(next),13);assert.equal(releasedCount(next),5);break}
  if(old.status==='result'){old=consumeStoryResult(floodPreviewGraphV7,old,old.pending.key).state;continue}
  const beat=floodPreviewGraphV7.beat(old.beatId)
  const outcome=old.beatId==='pledge'?pledge+'-first':old.beatId==='ferry-arrival'?pledge:old.beatId==='speaker-choice'||old.beatId==='hall-stabilized'?speaker:old.beatId==='board-choice'||old.beatId==='discovery'?board:old.beatId==='rusk'||old.beatId==='medical-agreement'?disclosure:old.beatId==='issue-register'?pledge:old.beatId==='issue-choice'?lots:old.beatId==='signature-call'?signatureRoute(old):old.beatId==='admission-choice'||old.beatId==='witness-secure'?admission:beat.outcomes[0].id
  old=completeStoryBeat(floodPreviewGraphV7,old,completionEvent(old,beat.actors[0],outcome)).state
 }
 assert.equal(old.status,'ended')
}
assert.deepEqual([...sixGroupIds('sena'),...sixGroupIds('omi')].sort(),clinicRoster.map(p=>p.id).filter(id=>id!=='cal'&&!releaseList.some(r=>r.id===id)).sort())
assert(!sixGroupIds('sena').some(id=>sixGroupIds('omi').includes(id)));assert(sixGroupIds('sena').includes('birn'));assert(!sixGroupIds('omi').includes('birn'))
for(const group of ['sena','omi']){
 const cards=sixCards(group),ids=sixGroupIds(group)
 assert.equal(cards.length,6);assert.equal(new Set(ids).size,6);assert.equal(new Set(cards.map(c=>c.symbol)).size,6)
 assert(!ids.some(id=>releaseList.some(r=>r.id===id)))
 let board=createSeatBoard(group)
 assert.equal(stepSeatBoard(board,{type:'confirm'}).solved,false)
 board=stepSeatBoard(board,{type:'select',id:cards[0].id})
 board=stepSeatBoard(board,{type:'match',symbol:cards[1].symbol})
 assert.equal(board.matched.length,0);assert.equal(board.attempts,1)
 for(const c of [...cards].reverse()){
  board=stepSeatBoard(board,{type:'select',id:c.id})
  board=stepSeatBoard(board,{type:'match',symbol:c.symbol})
 }
 assert.equal(board.matched.length,6);assert.equal(board.solved,false)
 assert.equal(stepSeatBoard(board,{type:'confirm'}).solved,true)
}
let time=0
for(let i=0;i<30;i++)time=witnessStep(time,.05,true,true)
assert(Math.abs(time-1.5)<.0001);assert.equal(witnessStep(time,.05,false,true),time);assert.equal(witnessStep(time,.05,true,false),time)
for(let i=0;i<300;i++)time=witnessStep(time,.05,true,true)
assert.equal(time,witnessDuration)
assert.equal(clinicRoster.length,18);assert.equal(new Set(clinicRoster.map(p=>p.id)).size,18)
for(const group of shelterGroups){assert.equal(clinicRoster.filter(p=>p.group===group.id).length,6);assert(assignmentCorrect(group.id,group.bay))}
const positions=clinicRoster.map((p,i)=>[(i%2?-1:1)*5,.03,-48-i*.6])
const one=makeClinicConvoy(positions,false),two=makeClinicConvoy(positions,true)
assert(two.duration<one.duration);assert.equal(one.capacity,1);assert.equal(two.capacity,2)
for(const plan of [one,two]){
 const final=convoySample(plan,plan.duration)
 assert.equal(final.filter(p=>p.arrived).length,18)
 assert.deepEqual(final.map(p=>p.id),clinicRoster.map(p=>p.id))
 assert.deepEqual(final.map(p=>p.position),clinicRoster.map(p=>p.destination))
 assert.deepEqual(convoySample(plan,2.25),convoySample(plan,2.25))
 for(let t=0;t<plan.duration;t+=.25)for(const p of convoySample(plan,t))assert(p.position.every(Number.isFinite))
}
let legacy=0,story=0,disposed=0,frames=0
const queued=new Map(),clock={requestAnimationFrame(fn){queued.set(1,fn);return 1},cancelAnimationFrame(id){queued.delete(id)}}
const game=gameModes(async()=>{legacy++;return ()=>{}},clock,async ({own})=>{
 story++;own({dispose(){disposed++}});return ()=>frames++
})
assert(await game.start('story'));assert.equal(story,1);assert.equal(legacy,0);assert.equal(frames,1)
await assert.rejects(game.start('legacy'),/already active/)
game.dispose();assert.equal(disposed,1);assert.equal(queued.size,0)
console.log('PASS Flood Dividend C01–C07 256 paths, v1–v7 migrations, witness timing, mosaic and conserved receipts, convoy identity/capacity, save validation, safe spawns, duplicate recovery and isolated mode')
