// Authored, temporary, non-combat perspective opportunities. Disabled by
// default and deliberately not persisted: Wren must advance the objective.
const crew=new Set(['vale','lumen','rook','sable'])
export function missionCrewPlan(def,route){
 const scopes=new Map(),entries=def.crewSwitches??[]
 const fail=()=>{throw Error('Invalid mission crew switch scope')}
 if(!Array.isArray(entries))fail()
 const timer=def.runtime?.timer
 const timerStart=route.findIndex(o=>o.id===timer?.start),timerEnd=route.findIndex(o=>o.id===timer?.end)
 for(const entry of entries){
   if(!entry||typeof entry!=='object')fail()
   const {objective,members,bounds}=entry,index=route.findIndex(o=>o.id===objective),o=route[index]
   if(!o||!['speak','interact','reach'].includes(o.type)||scopes.has(objective)||
      objective===def.runtime?.escort?.objective||
      timer&&timerStart>=0&&timerEnd>=timerStart&&index>=timerStart&&index<=timerEnd||
      !Array.isArray(members)||!members.length||new Set(members).size!==members.length||members.some(id=>!crew.has(id))||
      !Array.isArray(bounds)||bounds.length!==5||!bounds.every(Number.isFinite))fail()
   const [minX,maxX,minZ,maxZ,floor]=bounds
   if(minX>=maxX||minZ>=maxZ)fail()
   const allowed=new Set(members)
   scopes.set(objective,Object.freeze({objective,floor,allows:id=>allowed.has(id),
      contains:p=>!!p&&p.x>minX&&p.x<maxX&&p.z>minZ&&p.z<maxZ&&Math.abs(p.y-floor)<.25}))
 }
 return Object.freeze({forObjective:id=>scopes.get(id)??null})
}
