import assert from 'node:assert/strict'
import {floodGraph,beatPresentation,storyAnchors,floodSpawn} from '../src/story/flood-dividend.js'
import {floodPreviewGraphV8 as oldGraph} from '../src/story/flood-preview-v8.js'
import {waterLedger,waterOutcomeAllowed,waterRemainingIds,waterLead,waterGalleryPositions,waterBuddyPairs} from '../src/story/flood-water.js'
import {sixGroup,sixGroupIds,sixPrivacy,sixCards} from '../src/story/flood-six.js'
import {releaseList,occupantPositions,releasedCount,insideCount} from '../src/story/flood-release.js'
import {signatureRoute} from '../src/story/flood-signature.js'
import {createStorySession,completeStoryBeat,completionEvent,consumeStoryResult} from '../src/story/session.js'
import {validateStoryState} from '../src/story/saves.js'
import {migrateFloodPreview} from '../src/story/flood-migration.js'

const advance=(g,s,outcome)=>{const b=g.beat(s.beatId),r=completeStoryBeat(g,s,completionEvent(s,b.actors[0],outcome));assert(r.applied,r.reason+' '+s.beatId);return r.state}
const consume=(g,s)=>{const r=consumeStoryResult(g,s,s.pending.key);assert(r.applied);return r.state}
function v8Session(opts,allCheckpoints=false){
 const {pledge,speaker,board,disclosure,lots,admission,group,privacy}=opts
 let s=createStorySession(oldGraph,{runId:'v8-'+Object.values(opts).join('-')})
 for(let i=0;i<89;i++){
  if(allCheckpoints){const copy=structuredClone(s),m=migrateFloodPreview(copy);assert(m);assert.deepEqual(copy,s);assert.deepEqual(m.effects,s.effects);assert.deepEqual(migrateFloodPreview(copy),m)}
  if(s.status==='ended')return s
  if(s.status==='result'){s=consume(oldGraph,s);continue}
  const b=oldGraph.beat(s.beatId)
  const o=s.beatId==='pledge'?pledge+'-first':s.beatId==='ferry-arrival'?pledge:s.beatId==='speaker-choice'||s.beatId==='hall-stabilized'?speaker:s.beatId==='board-choice'||s.beatId==='discovery'?board:s.beatId==='rusk'||s.beatId==='medical-agreement'?disclosure:s.beatId==='issue-register'?pledge:s.beatId==='issue-choice'?lots:s.beatId==='signature-call'?signatureRoute(s):s.beatId==='admission-choice'||s.beatId==='witness-secure'?admission:s.beatId==='six-group-choice'?group:s.beatId.endsWith('-privacy')?privacy:b.outcomes[0].id
  s=advance(oldGraph,s,o)
 }
 throw Error('v8 not ended')
}
function assertConservation(s,old){
 assert.equal(releasedCount(s),11);assert.equal(insideCount(s),7)
 const prior=occupantPositions(old),now=occupantPositions(s)
 assert.equal(now.length,18);assert.equal(new Set(now.map(p=>p.id)).size,18)
 const received=[...releaseList.map(r=>r.id),...sixGroupIds(sixGroup(s))].sort()
 assert.deepEqual(now.filter(p=>p.location==='reception').map(p=>p.id).sort(),received)
 for(const p of prior.filter(p=>p.location==='reception'))assert.deepEqual(now.find(r=>r.id===p.id),p)
 const ids=waterRemainingIds(s);assert.equal(ids.length,7);assert(ids.includes('cal'));assert(ids.includes(waterLead(s)));assert(!ids.some(id=>received.includes(id)))
 if(s.effects.some(e=>e.id==='water-lamp-lit'))for(const p of waterGalleryPositions(s))assert.deepEqual(now.find(r=>r.id===p.id),{...p,location:'gallery'})
 assert.equal(sixPrivacy(s),sixPrivacy(old))
}
let migrations=0,completePaths=0,guards=0,exhaustiveCheckpoints=0
const representatives=[]
for(const pledge of ['public','crew'])for(const speaker of ['cal','nell'])for(const board of ['sena','nell'])for(const disclosure of ['disclose','observer'])for(const lots of ['one','two'])for(const admission of ['public','closed'])for(const group of ['sena','omi'])for(const privacy of ['sealed','request']){
 const opts={pledge,speaker,board,disclosure,lots,admission,group,privacy}
 const detailed=speaker==='cal'&&board==='sena'&&disclosure==='disclose'&&admission==='public'
 const old=v8Session(opts,detailed),copy=structuredClone(old),s=migrateFloodPreview(copy)
 assert(s);assert.deepEqual(copy,old);assert.equal(s.beatId,'water-call');assert.deepEqual(s.effects,old.effects);assertConservation(s,old);migrations++
 if(detailed)exhaustiveCheckpoints++
 // All 256 authentic v8 outcomes reach C08. Enumerate every legal
 // allocation/restitution/route/fallback on all 16 pledge/lots/group/privacy
 // combinations; earlier disclosure/speaker/board/admission remain in history.
 if(detailed)representatives.push({s,old})
}
for(const {s:start,old} of representatives){
 function walk(s){
  assertConservation(s,old)
  const l=waterLedger(s);assert(l.valid);assert.equal(l.produced,l.publicLot+l.transfer+l.ballast+l.crew)
  assert(l.crew>=0);assert(l.publicLot<=1);assert(l.transfer<=1);assert(l.ballast<=1)
  if(s.status==='result')return walk(consume(floodGraph,s))
  if(s.beatId==='cross-guide-brief'){
   assert.equal(s.status,'playing');assert(s.completedChapters.includes('c08-water'));assert(l.allocated);assert(['lift','ramp'].includes(l.route))
   assert.deepEqual(validateStoryState(floodGraph,structuredClone(s)),s)
   assert.equal(l.route==='lift',l.ballast===1)
   if(l.route==='ramp')assert(s.effects.some(e=>e.id==='water-buddy-plan'))
   completePaths++;return
  }
  const b=floodGraph.beat(s.beatId),p=beatPresentation[s.beatId];assert(p);assert(storyAnchors[p.target]);assert(floodSpawn(s).every(Number.isFinite))
  if(p.direct)assert(b.outcomes.some(o=>o.id===p.direct));else assert.deepEqual(p.choices.map(c=>c[1]),b.outcomes.map(o=>o.id))
  if(s.beatId==='water-buddies'){const pairs=waterBuddyPairs(s);assert.equal(pairs.length,2);assert.equal(new Set(pairs.map(p=>p.person)).size,2);for(const pair of pairs){assert(waterRemainingIds(s).includes(pair.person));assert(waterRemainingIds(s).includes(pair.buddy));assert.notEqual(pair.person,pair.buddy)}}
  let accepted=0
  for(const o of b.outcomes){
   const event=completionEvent(s,b.actors[0],o.id),r=completeStoryBeat(floodGraph,s,event)
   if(waterOutcomeAllowed(s,o.id)){assert(r.applied);accepted++;assert.equal(completeStoryBeat(floodGraph,r.state,event).reason,'duplicate');walk(r.state)}
   else{
    assert.equal(r.reason,'outcome-guard');assert.equal(r.state,s)
    // Construct the otherwise-coherent next generation that an unchecked
    // reducer would have accepted. Replay must independently reject it.
    const target=floodGraph.beat(o.next);assert(target&&target.chapter===s.chapterId)
    const forged={...s,revision:s.revision+1,beatId:target.id,events:[...s.events,event],effects:[...s.effects,...o.effects]}
    assert.equal(validateStoryState(floodGraph,structuredClone(forged)),null);guards++
   }
  }
  assert(accepted>0)
 }
 walk(start)
}
assert.equal(migrations,256);assert.equal(exhaustiveCheckpoints,16);assert(completePaths>64);assert(guards>0)
console.log('PASS C08 '+migrations+' authentic v8 endings migrated, '+exhaustiveCheckpoints+' representative v8 complete checkpoint histories, '+completePaths+' guarded allocation/restitution/lift/ramp/fallback paths, '+guards+' rejected invalid choices; exact 11/7 and original receipt positions')
