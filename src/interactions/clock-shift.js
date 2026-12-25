// Fictional responsive time fields in the original House of Hours.
// Progress is transient until the whole authored objective is completed.
const phases=[
 {name:'Dawn',center:[-47.3,.08,-18],color:0xffc578,description:'Stand in the dawn light.'},
 {name:'Dusk',center:[-48.6,.08,-17.75],color:0x78dccc,description:'Follow the moving dusk light.'},
 {name:'Night',center:[-50.0,.08,-18.65],color:0xb6a1ff,description:'Steady the night light.'}
]
export const clockRoom=p=>p.x>-52.45&&p.x<-44.95&&p.z>-24.2&&p.z<-11.8&&Math.abs(p.y)<.9
export function clockShift(level){
 if(![0,1,2].includes(level))throw Error('Invalid clock difficulty')
 let index=0,age=0,charge=0,done=false
 const duration=[1.1,1.45,1.85][level],radius=[1.35,1.2,1.05][level]
 function state(still=false){
   if(done)return {done:true,index,count:phases.length}
   const phase=phases[index],at=[...phase.center]
   // Dusk travels along the clear central aisle, not through obstacles.
   if(index===1&&!still){at[0]+=Math.sin(age*.8)*.85;at[2]+=Math.sin(age*.4)*.32}
   return {done:false,index,count:phases.length,name:phase.name,color:phase.color,description:phase.description,at,radius,charge:Math.min(1,charge/duration)}
 }
 function tick(dt,p,ground,still=false){
   if(done)return state(still)
   const step=Number.isFinite(dt)?Math.min(.1,Math.max(0,dt)):0
   age+=step
   const s=state(still)
   if(ground&&clockRoom(p)&&Math.hypot(p.x-s.at[0],p.z-s.at[2])<=radius)charge+=step
   // No punishing countdown: stepping out pauses the charge, so players can
   // recover naturally, and static reduced-motion uses exactly the same rule.
   if(charge+1e-8>=duration){index++;age=charge=0;if(index===phases.length)done=true}
   return state(still)
 }
 return {tick,state}
}
