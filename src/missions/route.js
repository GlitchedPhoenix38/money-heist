// Stable authored phase IDs are separate from the legacy renderer/save indices.
// The required route stays ordered. Opt-in choice objectives unlock bounded
// conditional optional outcomes without altering legacy no-choice saves.
export function missionRoute(def){
 const {phases,phaseIds,objectives:nodes}=def
 const invalid=msg=>{throw Error('Invalid mission graph: '+msg)}
 const id=s=>typeof s==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)
 if(!Array.isArray(phases)||!phases.length||!Array.isArray(phaseIds)||
    phases.length!==phaseIds.length||phaseIds.some(s=>!id(s))||
    new Set(phaseIds).size!==phaseIds.length)invalid('phase IDs')
 if(!Array.isArray(nodes)||!nodes.length||nodes.some(o=>!o||!id(o.id)||!id(o.type)))invalid('objectives')
 const byId=new Map(nodes.map(o=>[o.id,o]))
 if(byId.size!==nodes.length)invalid('duplicate objective')
 const route=nodes.filter(o=>!o.optional)
 if(!route.length)invalid('empty required route')
 const deps=o=>o.requires??[]
 const choices=new Map()
 const record=value=>value!==null&&typeof value==='object'&&
   (Object.getPrototypeOf(value)===Object.prototype||Object.getPrototypeOf(value)===null)
 for(const o of nodes){
   if(o.type==='choice'){
     if(o.optional||!Array.isArray(o.options)||o.options.length<2||o.options.length>8||
        [...o.options].some(value=>!id(value))||new Set(o.options).size!==o.options.length)invalid('choice options')
     const mapping=(value,check)=>record(value)&&Object.keys(value).length===o.options.length&&o.options.every(k=>Object.hasOwn(value,k)&&check(value[k]))
     if(o.choiceLabels!==undefined&&!mapping(o.choiceLabels,v=>typeof v==='string'&&v.length>0&&v.length<=120))invalid('choice labels')
     if(o.choicePrompt!==undefined&&(typeof o.choicePrompt!=='string'||!o.choicePrompt.length||o.choicePrompt.length>400))invalid('choice prompt')
     if(o.choiceLines!==undefined&&!mapping(o.choiceLines,v=>Array.isArray(v)&&v.length===2&&v.every(s=>typeof s==='string'&&s.length)))invalid('choice lines')
     choices.set(o.id,new Set(o.options))
   }else if(o.options!==undefined||o.choiceLabels!==undefined||o.choiceLines!==undefined||o.choicePrompt!==undefined)invalid('options on non-choice objective')
 }
 const finale=def.runtime?.choiceFinale
 if(finale!==undefined){
   const options=choices.get(finale?.objective),variants=finale?.films
   if(!options||!record(variants)||Object.keys(variants).length!==options.size||
      [...options].some(k=>!Object.hasOwn(variants,k)||typeof variants[k]!=='string'||!Array.isArray(def.films?.[variants[k]])||!def.films[variants[k]].length))invalid('choice finale')
 }
 // Conditions are intentionally narrow: one authored choice/value per
 // optional goal. Required objectives never depend on a branch, so every
 // choice leaves a finishable route. Optional dependencies must not conflict.
 for(const o of nodes){
   if(o.when!==undefined){
     if(!o.optional||!record(o.when)||Object.keys(o.when).length!==2||
        !Object.hasOwn(o.when,'choice')||!Object.hasOwn(o.when,'value')||
        !choices.get(o.when.choice)?.has(o.when.value))invalid('choice condition')
   }
 }
 for(const o of nodes){
   if(!Array.isArray(deps(o))||new Set(deps(o)).size!==deps(o).length||
      deps(o).some(key=>!byId.has(key)||key===o.id)||
      (o.until!==undefined&&(!byId.has(o.until)||o.until===o.id)))invalid('objective dependencies')
   for(const key of deps(o)){
     const parent=byId.get(key).when
     if(parent&&(o.when?.choice!==parent.choice||o.when?.value!==parent.value))invalid('conflicting choice dependency')
   }
 }
 for(let i=0;i<route.length;i++){
   const o=route[i]
   if(!Number.isInteger(o.phase)||o.phase<0||o.phase>=phases.length||
      (i>0&&o.phase<route[i-1].phase))invalid('required phase order')
   if(deps(o).some(key=>!route.slice(0,i).includes(byId.get(key)))||
      o.until!==undefined)invalid('required dependency order')
 }
 const current=done=>route.find(o=>!done.includes(o.id))
 const phase=done=>current(done)?.phase??phases.length
 const baseAvailable=(done,o)=>!!o&&!!current(done)&&byId.get(o.id)===o&&
   !done.includes(o.id)&&deps(o).every(key=>done.includes(key))&&
   (o.until===undefined||!done.includes(o.until))&&(o.optional||current(done)===o)
 const matches=(done,o,values)=>!o.when||(done.includes(o.when.choice)&&
   values!=null&&Object.hasOwn(values,o.when.choice)&&values[o.when.choice]===o.when.value)
 const available=(done,o,values)=>baseAvailable(done,o)&&matches(done,o,values)
 function validChoices(done,values){
   if(!choices.size)return values===undefined
   if(!record(values))return false
   const keys=Object.keys(values)
   // Exactly one allowed value for every completed choice; no extra, early,
   // inherited or cross-operation keys. Missing data is never invented.
   return keys.every(key=>done.includes(key)&&choices.get(key)?.has(values[key]))&&
     [...choices.keys()].every(key=>done.includes(key)===Object.hasOwn(values,key))
 }
 // Prove optional windows have a reachable opportunity before their cutoff.
 // Earliest completion maximises dependency availability. A cutoff on an
 // optional node would make availability order-dependent, so this contract
 // supports required-objective cutoffs only.
 if(nodes.some(o=>o.optional&&o.until!==undefined&&byId.get(o.until).optional))invalid('optional cutoff')
 const reached=[]
 for(const required of route){
   let progress
   do{
     progress=false
     // Explore each compatible optional chain structurally, ignoring which
     // alternative was selected but respecting when its choice is reached.
     for(const o of nodes)if(o.optional&&baseAvailable(reached,o)&&
       (!o.when||reached.includes(o.when.choice))){
       reached.push(o.id);progress=true
     }
   }while(progress)
   reached.push(required.id)
 }
 if(nodes.some(o=>!reached.includes(o.id)))invalid('unreachable optional objective')
 // A checkpoint's actual event order must have been possible, including
 // optional windows. Genuine v1 saves already store completion order.
 function validDone(done,values,{completed=false}={}){
   if(!Array.isArray(done)||done.length>nodes.length||!validChoices(done,values))return false
   const seen=[]
   for(const key of done){
     const o=byId.get(key)
     if(!o||!available(seen,o,values))return false
     seen.push(key)
   }
   return completed?!current(seen):!!current(seen)
 }
 return {route,current,phase,available,validDone,hasChoices:choices.size>0,
   canChoose:(done,key,value,values)=>choices.get(key)?.has(value)===true&&
     available(done,byId.get(key),values)&&validChoices(done,values),
   optionalCount:(done,values)=>choices.size?nodes.filter(o=>o.optional&&matches(done,o,values)).length:nodes.length-route.length,
   objective:(type,key)=>{
   const o=byId.get(key)
   return o?.type===type?o:undefined
 },phaseId:done=>phaseIds[phase(done)]??null}
}
