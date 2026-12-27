import {floodGraph} from './flood-dividend.js'
import {floodPreviewGraph} from './flood-preview-v1.js'
import {floodPreviewGraphV9} from './flood-preview-v9.js'
import {floodPreviewGraphV8} from './flood-preview-v8.js'
import {floodPreviewGraphV7} from './flood-preview-v7.js'
import {floodPreviewGraphV6} from './flood-preview-v6.js'
import {floodPreviewGraphV5} from './flood-preview-v5.js'
import {floodPreviewGraphV4} from './flood-preview-v4.js'
import {floodPreviewGraphV3} from './flood-preview-v3.js'
import {floodPreviewGraphV2} from './flood-preview-v2.js'
import {createStorySession,completeStoryBeat,completionEvent,consumeStoryResult} from './session.js'
import {validateStoryState} from './saves.js'

// The old completed ferry preview is a valid beginning of the larger
// chapter. Replay authentic events into the new namespace, never touching
// the old slot. Graph keys, revisions and effects are reconstructed.
export function migrateFloodPreview(candidate){
 const source=candidate?.campaignId===floodPreviewGraphV9.id?floodPreviewGraphV9:candidate?.campaignId===floodPreviewGraphV8.id?floodPreviewGraphV8:candidate?.campaignId===floodPreviewGraphV7.id?floodPreviewGraphV7:candidate?.campaignId===floodPreviewGraphV6.id?floodPreviewGraphV6:candidate?.campaignId===floodPreviewGraphV5.id?floodPreviewGraphV5:candidate?.campaignId===floodPreviewGraphV4.id?floodPreviewGraphV4:candidate?.campaignId===floodPreviewGraphV3.id?floodPreviewGraphV3:candidate?.campaignId===floodPreviewGraphV2.id?floodPreviewGraphV2:floodPreviewGraph
 const old=validateStoryState(source,candidate)
 if(!old||old.intent!=='story')return null
 let state=createStorySession(floodGraph,{runId:old.runId,difficulty:old.difficulty})
 for(const event of old.events){
  if(state.status==='result')state=consumeStoryResult(floodGraph,state,state.pending.key).state
  if(state.status!=='playing'||state.beatId!==event.beatId)return null
  const next=completeStoryBeat(floodGraph,state,completionEvent(state,event.actor,event.outcome))
  if(!next.applied)return null
  state=next.state
 }
 if(old.status!=='result'&&state.status==='result')state=consumeStoryResult(floodGraph,state,state.pending.key).state
 return validateStoryState(floodGraph,structuredClone(state))
}
