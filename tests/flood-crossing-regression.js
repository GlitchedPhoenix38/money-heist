import assert from 'node:assert/strict'
import {floodGraph as v10,storyAnchors,beatPresentation,floodSpawn} from '../src/story/flood-dividend.js'
import {floodPreviewGraphV9 as v9} from '../src/story/flood-preview-v9.js'
import {migrateFloodPreview} from '../src/story/flood-migration.js'
import {completeStoryBeat,completionEvent} from '../src/story/session.js'
import {validateStoryState} from '../src/story/saves.js'
import {waterLedger,waterOutcomeAllowed,waterRemainingIds} from '../src/story/flood-water.js'
import {occupantPositions,insideCount,releasedCount} from '../src/story/flood-release.js'
import {sixPrivacy} from '../src/story/flood-six.js'
import {guideLane,createGuide,toggleGuide,pauseGuide,stepGuide,guideComplete,guideReason,guidePosition,crossingOutcomeAllowed} from '../src/story/flood-crossing.js'
import {advance,consume,beforeWater,crossingFixture} from './flood-crossing-fixture.js'

let guide=createGuide(),point={x:guideLane.startX+1.3,y:guideLane.y,z:guideLane.guideZ}
assert.equal(stepGuide(guide,.05,point,true,1),guide)
guide=toggleGuide(guide)
for(const [p,on,speed,reason] of [[{...point,z:point.z+2},true,1,'lane'],[point,false,1,'floor'],[point,true,6,'pace'],[{...point,x:guideLane.startX},true,1,'ahead'],[{...point,x:guideLane.startX+3},true,1,'wait']]){
 assert.equal(guideReason(guide,p,on,speed),reason);assert.equal(stepGuide(guide,.05,p,on,speed),guide)
}
let next=stepGuide(guide,.05,point,true,1);assert(next.distance>0)
guide=pauseGuide(next);assert.equal(stepGuide(guide,.05,point,true,1),guide)
guide=toggleGuide(guide)
for(let i=0;i<300&&guide.armed;i++){
 point.x=guidePosition(guide)[0]+1.35;guide=stepGuide(guide,.05,point,true,2)
}
assert.equal(guide.distance,guideLane.half);assert.equal(guide.checked,false);assert.equal(guide.armed,false);assert.equal(guideReason(guide,point,true,1),'inspection')
assert.equal(stepGuide(guide,.05,point,true,1),guide);assert(!guideComplete(guide));assert.deepEqual(createGuide(),{distance:0,armed:false,checked:false})
guide=toggleGuide(guide);assert(guide.checked)
for(let i=0;i<300&&guide.armed;i++){point.x=guidePosition(guide)[0]+1.35;guide=stepGuide(guide,.05,point,true,2)}
assert(guideComplete(guide));assert(!guide.armed);assert.equal(guidePosition(guide)[0],guideLane.startX+guideLane.length);assert.equal(toggleGuide(guide),guide)

function conserved(old,s){
 assert.equal(releasedCount(s),11);assert.equal(insideCount(s),7)
 assert.deepEqual(occupantPositions(s),occupantPositions(old))
 assert.equal(new Set(occupantPositions(s).map(x=>x.id)).size,18)
 assert.equal(waterRemainingIds(s).length,7)
 assert.deepEqual(waterLedger(s),waterLedger(old));assert.equal(sixPrivacy(s),sixPrivacy(old))
 for(const e of old.effects)assert.deepEqual(s.effects.find(x=>x.id===e.id),e)
}
function reject(g,s,outcome){
 const event=completionEvent(s,g.beat(s.beatId).actors[0],outcome)
 const r=completeStoryBeat(g,s,event);assert(!r.applied);assert.equal(r.state,s);assert.equal(r.reason,'outcome-guard')
 const choice=g.beat(s.beatId).outcomes.find(o=>o.id===outcome)
 const forged={...s,revision:s.revision+1,beatId:choice.next,events:[...s.events,event],effects:[...s.effects,...choice.effects]}
 assert.equal(validateStoryState(g,forged),null)
}
let endings=0,representative=0,checkpoints=0,guardCases=0
const branchResults=new Set()
for(const pledge of ['public','crew'])for(const speaker of ['cal','nell'])for(const board of ['sena','nell'])for(const disclosure of ['disclose','observer'])for(const lots of ['one','two'])for(const admission of ['public','closed'])for(const group of ['sena','omi'])for(const privacy of ['sealed','request']){
 const opts={pledge,speaker,board,disclosure,lots,admission,group,privacy}
 const detailed=speaker==='cal'&&board==='sena'&&disclosure==='disclose'&&admission==='public'
 const start=beforeWater(opts,v9,detailed?s=>{
  // Every earlier playing/result checkpoint in one representative family.
  const copy=structuredClone(s),m=migrateFloodPreview(copy)
  assert(m);assert.deepEqual(copy,s);assert.deepEqual(m.effects,s.effects)
  checkpoints++
 }:()=>{})
 const visit=state=>{
  if(detailed&&(state.status!=='ended')){
   const copy=structuredClone(state),m=migrateFloodPreview(copy);assert(m);assert.deepEqual(copy,state);assert.deepEqual(m.effects,state.effects)
   if(state.status==='result'&&state.chapterId==='c08-water')assert.equal(m.pending.next.beatId,'cross-guide-brief')
   checkpoints++
  }
  if(state.status==='result')return visit(consume(v9,state))
  if(state.status==='ended'){
   const copy=structuredClone(state),s=migrateFloodPreview(copy);assert(s);assert.deepEqual(copy,state)
   assert.equal(s.beatId,'cross-guide-brief');assert.equal(s.status,'playing');assert.deepEqual(s.effects,state.effects);conserved(state,s);endings++
   if(!detailed)return
   const l=waterLedger(s)
   reject(v10,s,l.route==='ramp'?'lift':'ramp');guardCases++
   let n=advance(v10,s,l.route);conserved(state,n)
   reject(v10,n,l.support==='ivo'?'guided-tamsin':'guided-ivo');guardCases++
   assert(!crossingOutcomeAllowed(n,'ready'))
   n=advance(v10,n,'guided-'+l.support);conserved(state,n)
   assert.equal(v10.beat(n.beatId).actors[0],'ada')
   n=advance(v10,n,'reserved');conserved(state,n)
   assert(!crossingOutcomeAllowed({...n,effects:n.effects.filter(e=>e.id!=='cross-berth-reserved')},'ready'))
   n=consume(v10,advance(v10,n,'ready'));conserved(state,n)
   assert.equal(n.status,'ended');assert.equal(n.ending,'crossing-prepared');assert(validateStoryState(v10,n))
   assert(!n.effects.some(e=>/disposition|final-receipt|all-safe|crossing-complete|grant-issued/.test(e.id)))
   representative++;branchResults.add(l.route+'/'+l.support)
   return
  }
  const p=beatPresentation[state.beatId];assert(storyAnchors[p.target]);assert(floodSpawn(state).every(Number.isFinite))
  for(const o of v9.beat(state.beatId).outcomes)if(waterOutcomeAllowed(state,o.id))visit(advance(v9,state,o.id))
 }
 visit(start)
}
assert.equal(endings,1664);assert.equal(representative,104);assert.equal(guardCases,208)
assert.deepEqual([...branchResults].sort(),['lift/ivo','ramp/ivo','ramp/tamsin'])
for(const scenario of ['ramp','lift']){
 const {state}=crossingFixture(scenario,{result:true}),m=migrateFloodPreview(state)
 assert.equal(m.status,'result');assert.equal(m.pending.next.beatId,'cross-guide-brief')
 assert.equal(consume(v10,m).beatId,'cross-guide-brief')
}
console.log('PASS C09 '+endings+' authentic v9 endings, '+checkpoints+' prior playing/result checkpoints, '+representative+' completed readiness histories, '+guardCases+' guarded forged outcomes, all three reachable support/route combinations; empty guide stop/retry and exact 18 IDs / 11–7')
