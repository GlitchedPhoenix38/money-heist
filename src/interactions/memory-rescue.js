// Two fictional floating memories follow Wren through the open annex.
// Their positions are transient; collected objective IDs remain the save truth.
const home=[17.2,-4.5,-32.5],pads=[[16.5,-3.48,-32.5],[17.9,-3.48,-32.5]]
const sources=[[17.2,-3.48,-35],[20.6,-3.48,-30]]
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[2]-q[2])
const inRoom=p=>p.x>14.4&&p.x<22.0&&p.z>-37.4&&p.z<-28.6&&Math.abs(p.y+4.5)<.8
const move=(p,q,step)=>{
 const d=dist(p,q)
 if(d<=step){p[0]=q[0];p[2]=q[2]}else{p[0]+=(q[0]-p[0])*step/d;p[2]+=(q[2]-p[2])*step/d}
}
export function memoryRescue(level){
 if(![0,1,2].includes(level))throw Error('Invalid memory rescue difficulty')
 let positions=[null,null],reunion=false,done=false,settle=0,last=null
 const color=[0xffbc76,0x75dded],speed=[1.7,1.35,1.05][level]
 function state(){
   return {done,reunion,charge:Math.min(1,settle/.75),memories:positions.map((p,i)=>p?{id:i,at:[...p],color:color[i],name:i?'Teal':'Amber',distance:dist(p,home)}:null)}
 }
 function sync(p,flags){
   flags.forEach((has,i)=>{
     if(has&&!positions[i]){
       positions[i]=inRoom(p)?[clamp(p.x+(i?.45:-.45),14.8,21.45),-3.48,clamp(p.z, -37.1,-28.9)]:[...sources[i]]
     }
   })
 }
 function ready(p,ground){
   return !done&&ground&&inRoom(p)&&dist([p.x,p.y,p.z],home)<2&&positions.every(q=>q&&dist(q,home)<2.3)
 }
 return {state,ready,start(p,ground){
   if(reunion||!ready(p,ground))return false
   reunion=true;settle=0;return true
 },tick(dt,p,ground,flags){
   if(done)return state()
   sync(p,flags)
   const step=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0
   if(reunion){
     if(!inRoom(p)||!ground||dist([p.x,p.y,p.z],home)>2.25){reunion=false;settle=0}
     else{
       positions.forEach((q,i)=>move(q,pads[i],step*1.75))
       if(positions.every((q,i)=>dist(q,pads[i])<.08))settle+=step
       if(settle>=.75-1e-8)done=true
       return state()
     }
   }
   if(inRoom(p)&&ground){
     // Follow at different speeds and offsets; never cut outside the open
     // central chamber or reach the east wall display plinths.
     const dx=last?p.x-last.x:0,dz=last?p.z-last.z:0,len=Math.hypot(dx,dz)
     const vx=len>.01?-dz/len:1,vz=len>.01?dx/len:0
     positions.forEach((q,i)=>{
       if(!q)return
       const d=i?.55:-.55
       const target=[clamp(p.x+vx*d,14.8,21.45),-3.48,clamp(p.z+vz*d,-37.1,-28.9)]
       if(dist(q,target)>.45)move(q,target,step*speed*(i?.82:1))
     })
     last={x:p.x,z:p.z}
   }
   return state()
 }}
}
