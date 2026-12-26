import {campaign} from './campaign.js'

const key='meridian.mission.selection.v1'

// Keep independent v1 campaign records. Only the selected dossier is active.
export function missionCatalog(definitions){
 const runs=new Map(definitions.map(def=>[def.id,campaign(def)]))
 if(!runs.size||runs.size!==definitions.length)throw Error('Invalid mission catalog')
 for(const def of definitions){
   if(def.after&&(!runs.has(def.after)||def.after===def.id))throw Error('Invalid mission prerequisite')
 }
 // A prerequisite cycle has no legitimate first unlock. Reject it at load.
 for(const def of definitions){
   const visited=new Set([def.id])
   let prerequisite=def.after
   while(prerequisite){
     if(visited.has(prerequisite))throw Error('Invalid mission prerequisite cycle')
     visited.add(prerequisite);prerequisite=runs.get(prerequisite).def.after
   }
 }
 const available=run=>!run.def.after||run.mainSaved||run.best>0||runs.get(run.def.after).best>0
 let selected=runs.values().next().value
 try{
   const prior=runs.get(localStorage.getItem(key))
   if(prior&&available(prior))selected=prior
 }catch{}
 return {
   get selected(){return selected},
   get resume(){return selected.mainSaved?selected:[...runs.values()].find(r=>r.mainSaved)},
   get entries(){return [...runs.values()].map(run=>({def:run.def,saved:run.mainSaved,replaySaved:run.replaySaved,best:run.best,available:available(run),saveStatus:run.saveStatus,recoveryPending:run.recoveryPending}))},
   recoverFinishes(reconcile){for(const run of runs.values())run.recoverFinish(j=>reconcile(run,j))},
   select(id){
     const run=runs.get(id)
     if(!run||!available(run))return false
     selected=run
     try{localStorage.setItem(key,id)}catch{}
     return true
   }
 }
}
