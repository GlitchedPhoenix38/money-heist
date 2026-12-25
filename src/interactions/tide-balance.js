// Original fictional light sculpture; no real-world infrastructure simulation.
export const tideStation=Object.freeze([49.2,0,-1.2])
export const tideMemories=Object.freeze([
 Object.freeze({name:'Harbor song',at:Object.freeze([47.5,0,-2.5]),color:0xffc77b}),
 Object.freeze({name:'Welcome mosaic',at:Object.freeze([52.1,0,-2.5]),color:0x79e5e0})
])
const modes=['Unlit','Harbor song','Welcome mosaic','Shared light']
const clamp=n=>Math.max(0,Math.min(1,n))
export function tideBalance(level,choice){
 if(![0,1,2].includes(level)||!['listen','welcome'].includes(choice))throw Error('Invalid memory tide')
 let mode=0,elapsed=0,hold=0,charge=[.12,.12],done=false
 const surge=()=>((Math.floor(elapsed/[5,4.5,4][level])+(choice==='welcome'?1:0))%2)
 const nearby=(p,ground)=>ground&&Math.abs(p.y)<.35&&Math.hypot(p.x-tideStation[0],p.z-tideStation[2])<1.25
 const state=()=>({mode,modeName:modes[mode],nextName:modes[mode===3?1:mode+1],surge:surge(),charge:charge.slice(),hold,done})
 return {state,nearby,cycle(p,ground){
   if(done||!nearby(p,ground))return false
   mode=mode===3?1:mode+1;return true
 },tick(dt,p,ground){
   if(done||!nearby(p,ground)||!mode)return state()
   const delta=Math.max(0,Math.min(.1,dt))
   elapsed+=delta
   const high=surge()
   charge=charge.map((c,i)=>clamp(c+delta*(mode===i+1?.32:mode===3?(i===high?-.045:.15):(i===high?-.075:-.025))))
   hold=mode===3&&charge.every(c=>c>=.73)?hold+delta:0
   done=hold>=.8
   return state()
 }}
}
