// Transient presentation cursor: never serialized. The campaign remains the
// authority for completed objectives and the renderer keeps its numeric phases.
export function phaseLifecycle(onTransition){
 let owner=null,cursor=null,generation=0
 const snapshot=run=>{
   const objective=run.current()
   if(!run.data||!!objective!==!!run.phaseId)throw Error('Invalid mission lifecycle state')
   return Object.freeze({missionId:run.def.id,phaseId:run.phaseId,
     objectiveId:objective?.id??null,objectiveType:objective?.type??null})
 }
 function dispatch(kind,run,to){
   const from=cursor,changed=from?.phaseId!==to.phaseId
   const enteredPhase=kind==='begin'||kind==='advance'&&changed?to.phaseId:null
   const exitedPhase=from&&changed?from.phaseId:null
   // Restoring a checkpoint reconstructs the playable objective, not the
   // one-time film that originally introduced the phase.
   const entryFilm=kind==='advance'&&enteredPhase?
     run.def.runtime?.phaseEntryFilms?.[enteredPhase]??null:null
   cursor=to;generation++
   onTransition({kind,from,to,enteredPhase,exitedPhase,entryFilm})
 }
 function reset(){owner=null;cursor=null;generation++}
 return {
   reset,
   start(run,restore=false){
     const to=snapshot(run)
     if(!to.objectiveId)throw Error('Cannot start completed mission')
     for(const [phase,film] of Object.entries(run.def.runtime?.phaseEntryFilms??{})){
       if(!run.def.phaseIds.includes(phase)||!run.def.films?.[film]?.length||
          typeof run.def.captions?.[film]!=='string')throw Error('Invalid mission phase entry film')
     }
     reset();owner=run
     dispatch(restore?'restore':'begin',run,to)
   },
   advance(run){
     if(owner!==run||!cursor)return false
     const to=snapshot(run)
     if(to.objectiveId===cursor.objectiveId&&to.phaseId===cursor.phaseId)return false
     dispatch(to.objectiveId?'advance':'complete',run,to)
     return true
   },
   // Every continuation belongs to one mission/objective generation and runs
   // at most once. Reset, retry, switching and newer transitions invalidate it.
   once(fn){
     const token=generation
     let used=false
     return (...args)=>{
       if(used||token!==generation||!owner)return
       used=true;return fn(...args)
     }
   },
   get current(){return cursor}
 }
}
