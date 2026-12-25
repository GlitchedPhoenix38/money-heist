// Original art installation: two crew carry complementary shapes to a shared
// display, then Wren joins them. Only completed objective flags persist.
export const assemblyCenter=Object.freeze([-19.2,-4.5,-35.6])
export const assemblyParts=Object.freeze([
 Object.freeze({role:'lumen',name:'Optical prism',at:Object.freeze([-17.7,-4.5,-39.0]),color:0x82d4ff,shape:'prism'}),
 Object.freeze({role:'sable',name:'Story frame',at:Object.freeze([-21.5,-4.5,-33.9]),color:0xffc287,shape:'frame'})
])
// Movement may briefly step up on the crew capsule; only grounded, floor-level
// interactions advance. Do not reset carrying due to a transient vertical step.
export const assemblyZone=p=>!!p&&p.x>-22.6&&p.x<-14.2&&p.z>-41&&p.z<-32.4&&Math.abs(p.y+4.5)<1.1
const near=(p,at,ground)=>ground&&Math.abs(p.y-at[1])<.3&&Math.hypot(p.x-at[0],p.z-at[2])<1.15
export function researchAssembly(){
 let index=0,carrying=false,done=false
 function state(role){
   if(carrying&&role!==assemblyParts[index]?.role)carrying=false
   const part=assemblyParts[index]
   return {index,carrying,done,role:part?.role??'wren',name:part?.name??'Join the artwork',at:[...(part&&!carrying?part.at:assemblyCenter)]}
 }
 function act(role,p,ground){
   const s=state(role)
   if(done||role!==s.role||!near(p,s.at,ground))return null
   if(index===2){done=true;return 'complete'}
   if(!carrying){carrying=true;return 'carry'}
   index++;carrying=false;return 'installed'
 }
 return {state,act,nearby(role,p,ground){const s=state(role);return !done&&role===s.role&&near(p,s.at,ground)}}
}
