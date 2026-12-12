import {Vector3} from 'three'
import {units,spawnPoints,center} from './config.js'

// Low-resolution shared distance field for the flat simulator floor.
export function opponents(physics,blocks,emit){
 const pool=spawnPoints.map(([x,z],i)=>({
   i,x:x+center,z,p:new Vector3(),spec:units[[0,1,2,0,1,2,1,0][i]],body:null
 }))
 const field=new Int16Array(25*29),queue=new Int16Array(field.length)
 const index=(x,z)=>Math.round(x-center+12)+25*Math.round(z+14)
 const offsets=[1,-1,25,-25]
 const clear=(x,z,r)=>Math.abs(x-center)<11.5-r&&Math.abs(z)<13.5-r&&
   !blocks.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r)
 const open=field.map((_,i)=>Number(clear(center+i%25-12,Math.floor(i/25)-14,.8)))
 let level,delay,stage
 function rebuild(p){
   field.fill(999)
   let n=0
   const goal=index(p.x,p.z)
   field[goal]=0;queue[n++]=goal
   for(let j=0;j<n;j++){
     const a=queue[j]
     for(const d of offsets){
       const k=a+d
       if(open[k]&&field[k]===999){field[k]=field[a]+1;queue[n++]=k}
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
   for(const a of pool.slice(0,count)){
     a.active=true;a.state='Idle';a.floor=stage?.floor||0
     const [x,z]=stage?.points[a.i]||[a.x,a.z]
     a.p.set(x,1.51+a.floor,z)
     a.age=a.flash=a.bank=a.since=0
     a.hp=a.max=Math.round(a.spec.hp*l.hp)
     a.cool=(2.3+a.i*.64)/l.tempo
     a.body=physics.addDrone(a.p,a.spec.size*.85)
   }
 }
 function set(a,state){a.state=state;a.since=0}
 function hurt(a,power){
   if(a.hp<=0)return
   a.hp=Math.max(0,a.hp-power);a.flash=.18
   if(!a.hp){remove(a);set(a,'Defeated');emit('down',a)}
   else if(a.state==='Engaging'){set(a,'Recovering');a.cool=.94}
 }
 const direction=new Vector3(),eye=new Vector3()
 const turns=[0,.7,-.7,1.35,-1.35,2,-2,Math.PI]
 function steer(a,dt,p,range,seen){
   const r=a.spec.size
   let angle=Math.atan2(p.x-a.p.x,p.z-a.p.z)
   if(!seen&&!stage){
     const i=index(a.p.x,a.p.z)
     let best=i
     for(const d of offsets)if(field[i+d]<field[best])best=i+d
     if(best!==i)angle=Math.atan2(center+best%25-12-a.p.x,Math.floor(best/25)-14-a.p.z)
   }else if(range<6+r*3){
     angle+=(a.i%2?1:-1)*(range<3?2.65:1.55)*Math.sign(Math.sin(a.age*.95+a.i)||1)
   }
   const step=dt*a.spec.speed*level.speed
   for(const turn of turns){
     const x=a.p.x+step*Math.sin(angle+turn),z=a.p.z+step*Math.cos(angle+turn)
     if((stage?!stage.clear(x,z,r):!clear(x,z,r))||Math.hypot(x-p.x,z-p.z)<r+.87)continue
     if(pool.some(b=>b!==a&&b.active&&b.hp&&Math.hypot(x-b.p.x,z-b.p.z)<r+b.spec.size+.18))continue
     a.p.x=x;a.p.z=z;a.bank=Math.sin(turn+angle)*.18;return
   }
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
