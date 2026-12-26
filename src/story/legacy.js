import {validIntent} from './session.js'

// Read-only Meridian resolver; v1 saved bytes and difficulty ownership remain
// in campaign.js. A selected dossier is never mistaken for the story cursor.
const blocked=(intent,reason)=>Object.freeze({kind:'blocked',intent,reason})
const end=intent=>Object.freeze({kind:'ending',intent,reason:'story-complete'})
function operation(entry,intent,difficulty,resume){
 return Object.freeze({kind:'operation',intent,operationId:entry.def.id,
   resume,difficulty:resume?null:difficulty})
}
export function resolveLegacyStart(entries,{intent='story',selectedId=null,difficulty=1,resume=false}={}){
 if(!validIntent(intent)||!Number.isInteger(difficulty)||difficulty<0||difficulty>2)return blocked(intent,'invalid-request')
 if(!Array.isArray(entries)||!entries.length)return blocked(intent,'empty-catalog')
 if(intent==='story'){
   const entry=entries.find(e=>e.available&&e.best===0)
   if(entry)return operation(entry,intent,difficulty,!!entry.saved)
   return entries.every(e=>e.best>0)?end(intent):blocked(intent,'no-eligible-operation')
 }
 const entry=entries.find(e=>e.def.id===selectedId)
 if(!entry?.available)return blocked(intent,'unavailable-operation')
 if(intent==='replay'){
   if(!(entry.best>0))return blocked(intent,'invalid-replay')
   // H04 keeps replay checkpoints in a separate slot. H05 will expose
   // the explicit intent/continue controls. A pending finish still blocks it.
   if(entry.recoveryPending)return blocked(intent,'recovery-pending')
   if(resume&&!entry.replaySaved)return blocked(intent,'missing-checkpoint')
   return operation(entry,intent,difficulty,!!resume)
 }
 if(resume&&!entry.saved)return blocked(intent,'missing-checkpoint')
 return operation(entry,intent,difficulty,!!resume)
}
export function resolveLegacyResult(entries,{intent='story',finishedId,difficulty=1,outcome='complete'}={}){
 if(!validIntent(intent)||!Number.isInteger(difficulty)||difficulty<0||difficulty>2)return blocked(intent,'invalid-request')
 if(!Array.isArray(entries))return blocked(intent,'empty-catalog')
 const entry=entries.find(e=>e.def.id===finishedId)
 if(!entry?.available)return blocked(intent,'unavailable-operation')
 if(outcome==='failed')return Object.freeze({kind:'retry',intent,operationId:finishedId,resume:!!entry.saved,difficulty:entry.saved?null:difficulty})
 if(outcome!=='complete'||!(entry.best>0))return blocked(intent,'unconfirmed-completion')
 // Both standalone and story results can offer an explicit story action,
 // but only the existing continuous route auto-consumes it in H03.
 // Scan from the start so an eligible earlier gap cannot be skipped.
 return resolveLegacyStart(entries,{intent:'story',difficulty})
}
