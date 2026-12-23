import {Vector3} from 'three'
import {units,spawnPoints,center} from './config.js'

// Movement style only: health, speed, power and attack intervals remain
// in config.js. Scout changes course quickly; Heavy turns with more weight.
const styles=[{turn:8.2,orbit:1.67,bank:.19},{turn:6.4,orbit:1.55,bank:.16},{turn:4.8,orbit:1.43,bank:.12}]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))

// Shared, size-aware low-resolution distance fields for the Foundry.
// The gallery uses its existing authored stage.clear bounds instead.
export function opponents(physics,blocks,emit){
 const pool=spawnPoints.map(([x,z],i)=>({
   i,x:x+center,z,p:new Vector3(),spec:units[[0,1,2,0,1,2,1,0][i]],body:null
 }))
 const width=25,height=29,cells=width*height,unreachable=999
 const gridX=i=>center+i%width-12,gridZ=i=>Math.floor(i/width)-14
 const index=(x,z)=>{
   const col=Math.round(x-center+12),row=Math.round(z+14)
   return col>=0&&col<width&&row>=0&&row<height?row*width+col:-1
 }
 // Explicit row/column boundaries avoid linking opposite sides of the hall.
 const neighbors=Array.from({length:cells},(_,i)=>{
   const n=[],x=i%width,y=Math.floor(i/width)
   if(x+1<width)n.push(i+1)
   if(x>0)n.push(i-1)
   if(y+1<height)n.push(i+width)
   if(y>0)n.push(i-width)
   return n
 })
 const clear=(x,z,r)=>Math.abs(x-center)<11.5-r&&Math.abs(z)<13.5-r&&
   !blocks.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)
 const fields=new Map(units.map(spec=>[spec,{
   open:Uint8Array.from({length:cells},(_,i)=>Number(clear(gridX(i),gridZ(i),spec.size))),
   field:new Int16Array(cells),goal:-1
 }]))
 const queue=new Int16Array(cells)
 let level,delay,stage
 function rebuild(p){
   const col=clamp(Math.round(p.x-center+12),0,width-1)
   const row=clamp(Math.round(p.z+14),0,height-1),target=row*width+col
   for(const nav of fields.values()){
     if(nav.goal===target)continue
     nav.goal=target
     const {open,field}=nav
     field.fill(unreachable)
     // Wren can stand in a cell a larger drone cannot occupy. Seed from
     // the nearest legal cell rather than a blocked or out-of-bounds goal.
     let goal=target
     if(!open[goal]){
       let distance=Infinity;goal=-1
       for(let i=0;i<cells;i++)if(open[i]){
         const d=(i%width-col)**2+(Math.floor(i/width)-row)**2
         if(d<distance){distance=d;goal=i}
       }
     }
     if(goal<0)continue
     let n=0
     field[goal]=0;queue[n++]=goal
     for(let j=0;j<n;j++){
       const a=queue[j]
       for(const k of neighbors[a])if(open[k]&&field[k]===unreachable){
         field[k]=field[a]+1;queue[n++]=k
       }
     }
   }
 }
 function remove(a){
   if(a.body)physics.removeNPC(a.body)
   a.body=null
 }
 function stop(){for(const a of pool){remove(a);a.active=false}}
 function start(l,count,layout){
   stage=layout
   stop();level=l;delay=0
   for(const nav of fields.values())nav.goal=-1
   for(const a of pool.slice(0,count)){
     a.active=true;a.state='Idle';a.floor=stage?.floor||0
     const [x,z]=stage?.points[a.i]||[a.x,a.z]
     a.p.set(x,1.51+a.floor,z)
     a.age=a.flash=a.bank=a.since=0
     a.heading=null;a.orbit=a.i%2?1:-1;a.blockedFor=0
     a.hp=a.max=Math.round(a.spec.hp*l.hp)
     a.cool=(2.3+a.i*.64)/l.tempo
     a.body=physics.addDrone(a.p,a.spec.size*.85)
   }
 }
 function set(a,state){
   a.state=state;a.since=0
   if(state==='Moving'){a.heading=null;a.blockedFor=0}
 }
 function hurt(a,power){
   if(a.hp<=0)return
   a.hp=Math.max(0,a.hp-power);a.flash=.18
   if(!a.hp){remove(a);set(a,'Defeated');emit('down',a)}
   else if(a.state==='Engaging'){set(a,'Recovering');a.cool=.94}
 }
 const direction=new Vector3(),eye=new Vector3()
 const turns=[0,.7,-.7,1.35,-1.35,2,-2,Math.PI]
 function separated(x,z,from,other,r){
   const next=(x-other.x)**2+(z-other.z)**2
   if(next>=r*r)return true
   // If the player walked into the buffer, or two reset positions are
   // already close, accept only steps that reduce the overlap.
   const previous=(from.x-other.x)**2+(from.z-other.z)**2
   return previous<r*r&&next>previous+1e-7
 }
 function steer(a,dt,p,range,seen){
   const r=a.spec.size,style=styles[units.indexOf(a.spec)]
   const face=Math.atan2(p.x-a.p.x,p.z-a.p.z),orbitRange=6+r*3
   let angle=face,navigating=false
   if(!seen&&!stage){
     const {field}=fields.get(a.spec)
     const i=index(a.p.x,a.p.z)
     if(i>=0){
       let best=i
       for(const k of neighbors[i])if(field[k]<field[best])best=k
       if(best!==i){
         angle=Math.atan2(gridX(best)-a.p.x,gridZ(best)-a.p.z)
         navigating=true
       }
     }
   }
   const orbiting=!navigating&&(seen||!!stage)&&range<orbitRange
   if(orbiting){
     // Blend into the original close-range retreat angle without a sharp
     // change at either range threshold. Keep a stable side until blocked.
     const near=clamp((3.6-range)/1.2,0,1)
     const entry=clamp((orbitRange-range)/1.1,0,1)
     angle+=a.orbit*entry*(style.orbit+(2.65-style.orbit)*near)
   }
   // Give grid waypoints precedence when scenery obscures the player;
   // otherwise limit ordinary course changes to the archetype turn rate.
   const heading=navigating||a.heading===null?angle:
     a.heading+clamp(angleDelta(a.heading,angle),-style.turn*dt,style.turn*dt)
   const step=Math.min(.15,dt*a.spec.speed*level.speed)
   const blend=1-Math.exp(-9*dt)
   let moved=false,obstructed=true
   for(const turn of turns){
     const h=heading+turn*(orbiting?a.orbit:1)
     const x=a.p.x+step*Math.sin(h),z=a.p.z+step*Math.cos(h)
     if((stage?!stage.clear(x,z,r):!clear(x,z,r))||!separated(x,z,a.p,p,r+.87))continue
     if(pool.some(b=>b!==a&&b.active&&b.hp&&!separated(x,z,a.p,b.p,r+b.spec.size+.18)))continue
     a.p.x=x;a.p.z=z;a.heading=Math.atan2(Math.sin(h),Math.cos(h))
     // Bank follows signed lateral travel relative to the facing direction,
     // not the global map axis; settle toward neutral when stationary.
     a.bank+=(Math.sin(h-face)*style.bank-a.bank)*blend
     moved=true;obstructed=Math.abs(turn)>1.35;break
   }
   if(!moved){a.heading=null;a.bank*=1-blend}
   // Hysteresis avoids alternating direction every tick beside an obstacle.
   a.blockedFor=orbiting&&obstructed?a.blockedFor+dt:0
   if(a.blockedFor>.36){a.orbit*=-1;a.heading=null;a.blockedFor=0}
 }
 function tick(dt,hero){
   delay+=dt
   if(delay<1/30)return
   dt=delay;delay=0
   eye.copy(hero.p);eye.y+=hero.crouch?.78:1.08
   if(!stage)rebuild(hero.p)
   for(const a of pool){
     if(!a.active)continue
     a.age+=dt;a.since+=dt;a.cool-=dt;a.flash=Math.max(0,a.flash-dt)
     if(!a.hp){if(a.since>.65)a.active=false;continue}
     if(a.state!=='Moving')a.bank*=Math.exp(-9*dt)
     const range=direction.subVectors(eye,a.p).length()
     const seen=physics.range(a.p,direction.normalize(),range)>=range
     switch(a.state){
       case 'Idle':if(a.since>.87+a.i*.12)set(a,'Active');break
       case 'Active':if(a.since>.35)set(a,'Moving');break
       case 'Moving':
         if(seen&&range<18&&a.cool<=0)set(a,'Engaging')
         else steer(a,dt,hero.p,range,seen)
         break
       case 'Engaging':
         if(a.since>.71){
           if(seen)emit('orb',a,eye)
           a.cool=a.spec.interval/level.tempo;set(a,'Recovering')
         }
         break
       case 'Recovering':if(a.since>.58)set(a,'Moving');break
     }
     a.p.y=a.floor+1.51+Math.sin(a.age*(1.3+a.spec.speed)+a.i)*.16+(a.state==='Engaging'?.12:0)
     a.body.setTranslation(a.p)
   }
 }
 return {pool,start,tick,hurt,stop}
}
