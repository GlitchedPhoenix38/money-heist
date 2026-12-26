import {kits} from '../training/config.js'
import {missionRoute} from './route.js'
import {missionCrewPlan} from './crew-scope.js'
import {transitPlan} from './transit.js'
import {crewData} from '../cast/roster.js'
import {readLegacy,writeLegacy,validBest} from '../story/legacy-storage.js'

// A run has one required route and any number of parallel bonuses.
// Save at objective boundaries, so incomplete puzzles and waves always restart cleanly.
export function campaign(def){
 const key='meridian.mission.v1.'+def.id
 const checkpointKey=key+'.checkpoint',bestKey=key+'.best',replayKey=key+'.replay.v1',journalKey=key+'.finish.v1'
 const nodes=def.objectives,plan=missionRoute(def),route=plan.route,crewPlan=missionCrewPlan(def,route),transit=transitPlan(def,route)
 const castPositions=def.runtime?.cast??[],crewIds=new Set(crewData.map(c=>c.id))
 if(!Array.isArray(castPositions)||castPositions.some(p=>!Array.isArray(p)||p.length!==5||!crewIds.has(p[0])||p[0]===def.runtime.lead||p.slice(1).some(n=>!Number.isFinite(n)))||new Set(castPositions.map(p=>p[0])).size!==castPositions.length)throw Error('Invalid authored cast placement')
 const castPlan=Object.freeze(castPositions.map(p=>Object.freeze([...p])))
 let mainRead=readLegacy(checkpointKey),replayRead=readLegacy(replayKey),bestRead=readLegacy(bestKey),journalRead=readLegacy(journalKey)
 let mainSaved=null,replaySaved=null,best=validBest(bestRead.value)?bestRead.value??0:0,run,finished=false,replaying=false
 let status='saved'
 const warn=reason=>{status=reason||'session-only'}
 function valid(r,completed=false){
   if(r?.version!==1||!Number.isInteger(r.level)||!def.levels[r.level]||
     !Array.isArray(r.done)||!Array.isArray(r.position))return false
   const level=def.levels[r.level]
   return plan.validDone(r.done,r.choices,{completed})&&r.position.length===3&&r.position.every(Number.isFinite)&&
     r.phase===plan.phase(r.done)&&
     Number.isFinite(r.elapsed)&&r.elapsed>=0&&Number.isSafeInteger(r.arcade)&&r.arcade>=0&&
     Number.isFinite(r.hp)&&r.hp>0&&r.hp<=level.tolerance&&
     Number.isInteger(r.slot)&&r.slot>=0&&r.slot<kits.length&&
     Array.isArray(r.ammo)&&r.ammo.length===kits.length&&
     r.ammo.every((n,j)=>Number.isInteger(n)&&n>=0&&n<=kits[j].capacity)&&
     (r.remaining===null||Number.isFinite(r.remaining)&&r.remaining>=0&&r.remaining<=level.seconds)&&
     Array.isArray(r.crew)&&r.crew.every(a=>Array.isArray(a)&&a.length===5&&
       typeof a[0]==='string'&&a.slice(1).every(Number.isFinite))
 }
 const loadCheckpoint=read=>{
   if(!read.ok){warn(read.reason);return null}
   if(read.value===null)return null
   if(!valid(read.value)||!plan.current(read.value.done)){read.ok=false;warn('protected');return null}
   return read.value
 }
 mainSaved=loadCheckpoint(mainRead);replaySaved=loadCheckpoint(replayRead)
 if(!bestRead.ok||!validBest(bestRead.value)){bestRead.ok=false;warn(bestRead.reason??'protected')}
 if(!journalRead.ok)warn(journalRead.reason)
 const selectedSave=()=>replaying?replaySaved:mainSaved
 const pending=()=>journalRead.raw!==null&&journalRead.raw!==undefined&&journalRead.value!==null
 function storeCheckpoint(value){
   const read=replaying?replayRead:mainRead
   if(replaying)replaySaved=value;else mainSaved=value
   if(!read.ok||pending()){warn(!read.ok?read.reason??'protected':'recovery-pending');return false}
   const liveJournal=readLegacy(journalKey)
   if(!liveJournal.ok||liveJournal.raw!==journalRead.raw){warn(liveJournal.ok?'stale-save':liveJournal.reason);return false}
   const written=writeLegacy(replaying?replayKey:checkpointKey,value,read.raw)
   if(!written.ok){warn(written.reason);return false}
   read.raw=written.raw;read.value=value
   if(status!=='protected')status='saved'
   return true
 }
 const current=()=>run?plan.current(run.done):undefined
 const available=o=>!!run&&plan.available(run.done,o,run.choices)
 function complete(o){
   run.done.push(o.id)
   run.phase=plan.phase(run.done)
   return o
 }
 function emit(type,id){
   const o=plan.objective(type,id)
   if(!o||type==='choice'||!available(o))return
   return complete(o)
 }
 function choose(id,value){
   if(!run||!plan.canChoose(run.done,id,value,run.choices))return
   // Decision and objective completion are one transition. The next normal
   // objective-boundary save persists both together, never a partial choice.
   run.choices=Object.freeze({...run.choices,[id]:value})
   return complete(plan.objective('choice',id))
 }
 function statsFor(data){
   const opts=nodes.filter(o=>o.optional&&data.done.includes(o.id)).length
   const count=data.done.length-opts
   const loot=nodes.reduce((n,o)=>n+(data.done.includes(o.id)?o.value||0:0),0)
   const total=loot+data.arcade+opts*def.bonus
   return {loot,total,count,required:route.length,opts,optional:plan.optionalCount(data.done,data.choices),
     rating:def.rate(data,opts)}
 }
 const stats=()=>statsFor(run)
 function clear(){return storeCheckpoint(null)}
 function validJournal(j){
   if(j?.version!==1||j.missionId!==def.id||typeof j.first!=='boolean'||typeof j.replay!=='boolean'||
      typeof j.history!=='boolean'||typeof j.rewards!=='boolean'||!valid(j.snapshot,true)||plan.current(j.snapshot.done)||
      !Number.isSafeInteger(j.score)||j.score<0||statsFor(j.snapshot).total!==j.score||
      !(j.checkpoint===null||typeof j.checkpoint==='string'&&j.checkpoint.length<=65536))return false
   try{const old=JSON.parse(j.checkpoint);return old===null||valid(old)&&!!plan.current(old.done)}catch{return false}
 }
 function persistFinish(j,reconcile){
   // If a different tab already advanced the old slot, do not clear its save.
   const slot=j.replay?replayKey:checkpointKey,slotRead=j.replay?replayRead:mainRead
   const live=readLegacy(slot),liveBest=readLegacy(bestKey)
   if(!live.ok||!liveBest.ok||!validBest(liveBest.value)){warn('protected');return false}
   if(live.raw!==j.checkpoint&&live.raw!=='null'){warn('stale-save');return false}
   if(live.raw==='null'&&live.raw!==j.checkpoint&&(liveBest.value??0)<j.score){warn('stale-save');return false}
   if((liveBest.value??0)<j.score){
     const written=writeLegacy(bestKey,j.score,liveBest.raw)
     if(!written.ok){warn(written.reason);return false}
     bestRead={ok:true,raw:written.raw,value:j.score}
   }else bestRead=liveBest
   best=Math.max(best,bestRead.value??0)
   // Reconcilers are idempotent and must verify their own durable writes.
   if(j.history||j.rewards){
     try{if(!reconcile||!reconcile(j)){warn('recovery-pending');return false}}catch{warn('recovery-pending');return false}
   }
   if(live.raw!=='null'){
     const cleared=writeLegacy(slot,null,live.raw)
     if(!cleared.ok){warn(cleared.reason);return false}
     slotRead.raw=cleared.raw;slotRead.value=null
   }else{slotRead.raw=live.raw;slotRead.value=null}
   if(j.replay)replaySaved=null;else mainSaved=null
   const retired=writeLegacy(journalKey,null,journalRead.raw)
   if(!retired.ok){warn(retired.reason);return false}
   journalRead={ok:true,raw:retired.raw,value:null};status='saved';return true
 }
 function recoverFinish(reconcile){
   if(!pending())return false
   const j=journalRead.value
   const liveJournal=readLegacy(journalKey)
   if(!liveJournal.ok||liveJournal.raw!==journalRead.raw){warn(liveJournal.ok?'stale-save':liveJournal.reason);return false}
   if(!journalRead.ok||!validJournal(j)){warn('protected');return false}
   // Reconstruct only the completed immutable data needed for reconciliation;
   // never launch a renderer or replace an unrelated active run.
   const prior=run,priorFinished=finished
   run=structuredClone(j.snapshot);finished=true
   try{return persistFinish(j,reconcile)}finally{run=prior;finished=priorFinished}
 }
 function finish(reconcile,requirements={}){
   if(!run||current())throw Error('Mission unfinished')
   if(finished)return false
   finished=true
   const score=stats().total
   best=Math.max(best,score)
   const slotRead=replaying?replayRead:mainRead
   if(!journalRead.ok||pending()||!slotRead.ok||!bestRead.ok){warn(pending()?'recovery-pending':'protected');return true}
   // Use the exact last acknowledged slot bytes and completed data. If any
   // later write fails, startup can replay the journal without a second award.
   const live=readLegacy(replaying?replayKey:checkpointKey),liveBest=readLegacy(bestKey)
   if(!live.ok||live.raw!==slotRead.raw||!liveBest.ok||!validBest(liveBest.value)){warn('stale-save');return true}
   const j={version:1,missionId:def.id,first:!(liveBest.value>0),replay:replaying,
     history:!!requirements.history,rewards:!!requirements.rewards,score,
     checkpoint:live.raw,snapshot:structuredClone({...run,position:run.position??def.runtime.spawn??[0,0,0],crew:run.crew??[]})}
   if(!validJournal(j)){warn('protected');return true}
   const written=writeLegacy(journalKey,j,journalRead.raw)
   if(!written.ok){warn(written.reason);return true}
   journalRead={ok:true,raw:written.raw,value:j}
   persistFinish(j,reconcile)
   return true
 }
 return {def,route,current,available,emit,choose,stats,clear,finish,recoverFinish,transit,castPositions:castPlan,
   cancel(){clear();run=null;finished=false},
   get crewScope(){return crewPlan.forObjective(current()?.id)},get data(){return run},get choices(){return Object.freeze({...run?.choices})},get phaseId(){return run?plan.phaseId(run.done):null},get saved(){return !!selectedSave()},get mainSaved(){return !!mainSaved},get replaySaved(){return !!replaySaved},get replaying(){return replaying},get best(){return best},get finished(){return finished},get saveStatus(){return status},get recoveryPending(){return pending()},
   begin(level,initial,{replay=false}={}){
     replaying=!!replay
     if(!Number.isInteger(level)||!def.levels[level])throw Error('Invalid mission difficulty')
     run={version:1,phase:route[0].phase,level,done:[],elapsed:0,arcade:0,remaining:null,
       hp:initial.hp,slot:initial.slot,ammo:[...initial.ammo]}
     if(plan.hasChoices)run.choices=Object.freeze({})
     finished=false
   },
   save(position,crew){
     if(!run)return false
     const next={...run,position,crew}
     if(!valid(next))return false
     Object.assign(run,{position,crew});storeCheckpoint(structuredClone(next))
     return true
   },
   restore({replay=replaying}={}){
     replaying=!!replay;run=structuredClone(selectedSave());finished=false
     if(run&&plan.hasChoices)Object.freeze(run.choices)
     return run
   }
 }
}
