// Radio requests only read the current run. The existing script owns progression.
export function crewReport(run,sim,position){
 const objective=run.current()
 if(!objective)return null
 const {id,at}=objective
 if(objective.type==='encounter'){
   if(sim.ending)return null
   return ['lumen',sim.ammo[sim.slot]===0?'Use R to recharge your emitter.':
     sim.remaining+' left. Hold F to track one and pulse as its rings light up.']
 }
 if(run.def.radio?.[id])return run.def.radio[id]
 if(run.def.radio)return ['vale',objective.text+(at?' · '+Math.ceil(Math.hypot(position.x-at[0],position.z-at[2]))+' m away':'')]
 if(id==='prism')return ['lumen','Read the row from the left. Match each symbol with keys 1 to 4.']
 if(id==='tide')return ['lumen',run.data.remaining>0?
   'Turn each dial with its number. The clock only affects our bonus.':
   'We have time. Turn each arrow until it points straight up.']
 if(id==='gallery')return ['rook','The gallery is one floor down. Follow the descent beyond the rings.']
 if(id==='seal')return ['rook','Stand on the seal at the far end of the gallery.']
 if(objective.type==='collect'){
   const letter=run.def.objectives.find(o=>o.id==='letter')
   if(letter&&run.available(letter)&&position.z>-32)
     return ['sable','Before we leave, look for a letter near the gallery entrance on the ingot side.']
   return ['sable',objective.text+'. Look '+(at[0]<0?'on the sky notes side':'on the ingot side')+' of the aisle.']
 }
 return ['vale',objective.text+(at?' · '+Math.ceil(Math.hypot(position.x-at[0],position.z-at[2]))+' m away':'')]
}

// Neri is an original outside archive liaison, not a cast actor. This is
// deliberately textual, read-only story context; existing H crew reports
// and their escort/follow side effects stay separate.
export function outsideReport(run,enabled=true){
 if(!enabled||!run?.data)return null
 const objective=run.current()
 if(!objective||objective.type==='encounter')return null
 const text={
  speak:'Check in with the named crew member. We can take the time to listen.',
  reach:'The objective marker identifies the next story location. We will wait for you.',
  puzzle:run.def.runtime.timer&&run.data.remaining>0?'The archive puzzle is your priority. The countdown only affects the optional bonus.':'Work from the symbols in the archive. There is no need to rush.',
  collect:'Find the marked archive fragment. Optional discoveries are recorded separately.',
  interact:'The marked interaction carries the story forward. Read its prompt when you are ready.',
  choice:'Choose the response that fits your intent. Different paths can still reach the story’s conclusion.',
  finish:'The last archive objective is ready. Bring the story to its conclusion when you are ready.'
 }[objective.type]
 return typeof text==='string'?Object.freeze({name:'Neri',role:'Outside coordinator',text}):null
}
