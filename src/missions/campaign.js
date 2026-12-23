import {kits} from '../training/config.js'

// A run has one required route and any number of parallel bonuses.
// Save at objective boundaries, so incomplete puzzles and waves always restart cleanly.
export function campaign(def){
 const key='meridian.mission.v1.'+def.id
 const read=s=>{try{return JSON.parse(localStorage.getItem(key+s))}catch{return null}}
 const write=(s,v)=>{try{localStorage.setItem(key+s,JSON.stringify(v))}catch{}}
 const nodes=def.objectives,route=nodes.filter(o=>!o.optional)
 const known=new Set(nodes.map(o=>o.id))
 const depends=o=>o.requires||[]
 if(known.size!==nodes.length||nodes.some(o=>depends(o).some(id=>!known.has(id))))throw Error('Invalid mission graph')
 let saved=read('.checkpoint'),best=read('.best'),run
 if(!Number.isSafeInteger(best)||best<0)best=0
 function valid(r){
   if(r?.version!==1||!Number.isInteger(r.level)||!def.levels[r.level]||
     !Array.isArray(r.done)||!Array.isArray(r.position))return false
   const level=def.levels[r.level],i=route.findIndex(o=>!r.done.includes(o.id))
   return i>=0&&r.position.length===3&&r.position.every(Number.isFinite)&&
     new Set(r.done).size===r.done.length&&r.done.every(id=>known.has(id))&&
     nodes.every(o=>!r.done.includes(o.id)||depends(o).every(id=>r.done.includes(id)))&&
     route.slice(i).every(o=>!r.done.includes(o.id))&&r.phase===route[i].phase&&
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
 const current=()=>route.find(o=>!run.done.includes(o.id))
 function available(o){
   return !run.done.includes(o.id)&&depends(o).every(id=>run.done.includes(id))&&
    (!o.until||!run.done.includes(o.until))&&(o.optional||o===current())
 }
 function emit(type,id){
   const o=nodes.find(n=>n.id===id&&n.type===type)
   if(!o||!available(o))return
   run.done.push(id)
   run.phase=current()?.phase??def.phases.length
   return o
 }
 function stats(){
   const opts=nodes.filter(o=>o.optional&&run.done.includes(o.id)).length
   const count=run.done.length-opts
   const loot=nodes.reduce((n,o)=>n+(run.done.includes(o.id)?o.value||0:0),0)
   const total=loot+run.arcade+opts*def.bonus
   return {loot,total,count,required:route.length,opts,optional:nodes.length-route.length,
     rating:def.rate(run,opts)}
 }
 function clear(){saved=null;write('.checkpoint',null)}
 return {def,route,current,available,emit,stats,clear,
   get data(){return run},get saved(){return !!saved},get best(){return best},
   begin(level,initial){
     run={version:1,phase:route[0].phase,level,done:[],elapsed:0,arcade:0,remaining:null,...initial}
   },
   save(position,crew){
     Object.assign(run,{position,crew});saved=structuredClone(run);write('.checkpoint',saved)
   },
   restore(){run=structuredClone(saved);return run},
   finish(){
     if(current())throw Error('Mission unfinished')
     best=Math.max(best,stats().total);write('.best',best);clear()
   }
 }
}
