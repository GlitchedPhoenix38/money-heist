import {kits} from '../training/config.js'
import {missionRoute} from './route.js'
import {missionCrewPlan} from './crew-scope.js'
import {transitPlan} from './transit.js'
import {crewData} from '../cast/roster.js'

// A run has one required route and any number of parallel bonuses.
// Save at objective boundaries, so incomplete puzzles and waves always restart cleanly.
export function campaign(def){
 const key='meridian.mission.v1.'+def.id
 const read=s=>{try{return JSON.parse(localStorage.getItem(key+s))}catch{return null}}
 const write=(s,v)=>{try{localStorage.setItem(key+s,JSON.stringify(v))}catch{}}
 const nodes=def.objectives,plan=missionRoute(def),route=plan.route,crewPlan=missionCrewPlan(def,route),transit=transitPlan(def,route)
 const castPositions=def.runtime?.cast??[],crewIds=new Set(crewData.map(c=>c.id))
 if(!Array.isArray(castPositions)||castPositions.some(p=>!Array.isArray(p)||p.length!==5||!crewIds.has(p[0])||p[0]===def.runtime.lead||p.slice(1).some(n=>!Number.isFinite(n)))||new Set(castPositions.map(p=>p[0])).size!==castPositions.length)throw Error('Invalid authored cast placement')
 const castPlan=Object.freeze(castPositions.map(p=>Object.freeze([...p])))
 let saved=read('.checkpoint'),best=read('.best'),run,finished=false
 if(!Number.isSafeInteger(best)||best<0)best=0
 function valid(r){
   if(r?.version!==1||!Number.isInteger(r.level)||!def.levels[r.level]||
     !Array.isArray(r.done)||!Array.isArray(r.position))return false
   const level=def.levels[r.level]
   return plan.validDone(r.done,r.choices)&&r.position.length===3&&r.position.every(Number.isFinite)&&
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
 if(!valid(saved))saved=null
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
 function stats(){
   const opts=nodes.filter(o=>o.optional&&run.done.includes(o.id)).length
   const count=run.done.length-opts
   const loot=nodes.reduce((n,o)=>n+(run.done.includes(o.id)?o.value||0:0),0)
   const total=loot+run.arcade+opts*def.bonus
   return {loot,total,count,required:route.length,opts,optional:plan.optionalCount(run.done,run.choices),
     rating:def.rate(run,opts)}
 }
 function clear(){saved=null;write('.checkpoint',null)}
 return {def,route,current,available,emit,choose,stats,clear,transit,castPositions:castPlan,
   cancel(){clear();run=null;finished=false},
   get crewScope(){return crewPlan.forObjective(current()?.id)},get data(){return run},get choices(){return Object.freeze({...run?.choices})},get phaseId(){return run?plan.phaseId(run.done):null},get saved(){return !!saved},get best(){return best},get finished(){return finished},
   begin(level,initial){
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
     Object.assign(run,{position,crew});saved=structuredClone(next);write('.checkpoint',saved)
     return true
   },
   restore(){
     run=structuredClone(saved);finished=false
     if(run&&plan.hasChoices)Object.freeze(run.choices)
     return run
   },
   finish(){
     if(!run||current())throw Error('Mission unfinished')
     if(finished)return false
     finished=true;best=Math.max(best,stats().total);write('.best',best);clear()
     return true
   }
 }
}
