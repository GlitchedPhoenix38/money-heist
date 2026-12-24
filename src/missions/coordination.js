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
