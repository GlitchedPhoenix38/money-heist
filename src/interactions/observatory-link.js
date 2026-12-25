// Two original role-specific stations on the existing upper observatory deck.
// The first reads the view; Lumen uses a complementary optical perspective.
export const observatoryStations=Object.freeze([
 Object.freeze({role:'wren',name:'City viewpoint',at:Object.freeze([52.6,2.88,-14.8])}),
 Object.freeze({role:'lumen',name:'Orrery lens',at:Object.freeze([52.75,2.88,-21.15])})
])
export function observatoryLink(choice){
 if(!['sky','city'].includes(choice))throw Error('Invalid observatory memory')
 let index=0
 function state(){
   if(index===2)return {done:true,index,count:2,choice}
   const station=observatoryStations[index]
   return {done:false,index,count:2,role:station.role,name:station.name,at:[...station.at],choice}
 }
 function nearby(p,ground){
   const s=state()
   return !s.done&&ground&&Math.abs(p.y-s.at[1])<.3&&Math.hypot(p.x-s.at[0],p.z-s.at[2])<1.1
 }
 return {state,nearby,activate(role,p,ground){
   if(!nearby(p,ground)||role!==state().role)return false
   index++;return true
 }}
}
