// Stable authored phase IDs are separate from the legacy renderer/save indices.
// A route is still ordered: branching and alternate endings build on this
// contract later without changing either existing operation's checkpoint format.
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
 for(const o of nodes){
   if(!Array.isArray(deps(o))||new Set(deps(o)).size!==deps(o).length||
      deps(o).some(key=>!byId.has(key)||key===o.id)||
      (o.until!==undefined&&(!byId.has(o.until)||o.until===o.id)))invalid('objective dependencies')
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
 const available=(done,o)=>!!o&&!!current(done)&&byId.get(o.id)===o&&
   !done.includes(o.id)&&deps(o).every(key=>done.includes(key))&&
   (o.until===undefined||!done.includes(o.until))&&(o.optional||current(done)===o)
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
     for(const o of nodes)if(o.optional&&available(reached,o)){
       reached.push(o.id);progress=true
     }
   }while(progress)
   reached.push(required.id)
 }
 if(nodes.some(o=>!reached.includes(o.id)))invalid('unreachable optional objective')
 // A checkpoint's actual event order must have been possible, including
 // optional windows. Genuine v1 saves already store completion order.
 function validDone(done){
   if(!Array.isArray(done)||done.length>nodes.length)return false
   const seen=[]
   for(const key of done){
     const o=byId.get(key)
     if(!o||!available(seen,o))return false
     seen.push(key)
   }
   return !!current(seen)
 }
 return {route,current,phase,available,validDone,objective:(type,key)=>{
   const o=byId.get(key)
   return o?.type===type?o:undefined
 },phaseId:done=>phaseIds[phase(done)]??null}
}
