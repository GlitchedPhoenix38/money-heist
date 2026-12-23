import {Vector3} from 'three'
import {kits,levels} from './config.js'
import {opponents} from './opponents.js'

export function combat(physics,blocks,notify){
 const orbs=Array.from({length:32},()=>({p:new Vector3(),v:new Vector3(),live:false}))
 const bots=opponents(physics,blocks,event)
 const s={bots,orbs,active:false,ammo:[],slot:0,get kit(){return kits[this.slot]}}
 function event(type,a,b,visual){
   if(type==='orb'){
     const o=orbs.find(o=>!o.live)
     if(!o)return
     o.live=true;o.p.copy(a.p);o.v.subVectors(b,a.p).normalize();o.power=a.spec.power
     o.range=physics.range(o.p,o.v,37);o.speed=6.8*s.level.speed
   }
   if(type==='down'){s.remaining--;s.score+=Math.round(a.spec.hp*10)}
   notify(type,a,b,visual)
 }
 function stop(){
   bots.stop();s.active=false
   for(const o of orbs)o.live=false
 }
 function start(cfg){
   stop()
   const level=cfg.preset||levels[cfg.difficulty],count=cfg.count||level.count
   Object.assign(s,{active:true,level,remaining:count,time:0,score:0,hp:level.tolerance,
    max:level.tolerance,slot:0,ammo:kits.map(k=>k.capacity),charge:0,swap:0,cool:0,
    hit:0,hurt:0,kick:0,empty:0,ready:0,ending:'',fade:0,aim:false,trigger:false,tap:false})
   bots.start(level,count,cfg.stage)
 }
 function select(i){
   if(i===s.slot||s.ending||!kits[i])return
   s.charge=0;s.slot=i;s.swap=.37;s.empty=0;s.tap=false
   event('swap',s.kit)
 }
 function recharge(){
   if(s.ending||s.swap||s.charge||s.ammo[s.slot]===s.kit.capacity)return
   s.charge=s.kit.charge;s.empty=0;s.tap=false;event('charge',s.kit)
 }
 const dir=new Vector3(),diff=new Vector3(),end=new Vector3(),body=new Vector3()
 function attack(cam,origin,hero){
   const k=s.kit
   s.tap=false
   if(!s.ammo[s.slot]){
     if(!s.empty){event('empty');s.empty=.8}
     return
   }
   s.ammo[s.slot]--;s.cool=k.interval;s.ready=1;s.kick=k.kick
   cam.getWorldDirection(dir)
   let range=physics.range(cam.position,dir,46),target=null
   let surface=range<46-.015
   for(const a of bots.pool){
     if(!a.active||!a.hp)continue
     diff.subVectors(a.p,cam.position)
     const z=diff.dot(dir),radius=a.spec.size+(s.slot===2?.26:.095)
     const d=radius*radius-(diff.lengthSq()-z*z)
     if(z>0&&d>=0&&z-Math.sqrt(d)<range){
       range=Math.max(.05,z-Math.sqrt(d));target=a
     }
   }
   end.copy(cam.position).addScaledVector(dir,range)
   // Respect solid scenery on both sides of the camera offset.
   body.copy(hero.p);body.y+=hero.crouch?.9:1.3
   const reach=diff.subVectors(origin,body).length()
   const limit=physics.range(body,diff.normalize(),reach)
   body.addScaledVector(diff,Math.max(0,limit-.02))
   const path=diff.subVectors(end,body).length(),wall=physics.range(body,diff.normalize(),path)
   if(wall<path-.015){target=null;surface=true;end.copy(body).addScaledVector(diff,wall)}
   if(target){bots.hurt(target,k.power);s.hit=.19;s.score+=25}
   // Presentation-only contact classification; all hit/scoring rules are above.
   event('burst',body,end,{contact:target?'drone':surface?'surface':'air'})
 }
 const timers=['cool','swap','hit','hurt','empty','ready']
 function tick(dt,hero,cam,origin){
   if(s.ending){
     s.fade+=dt
     for(const a of bots.pool)if(a.active&&!a.hp){
       a.since+=dt
       if(a.since>.65)a.active=false
     }
     return
   }
   s.time+=dt
   for(const t of timers)s[t]=Math.max(0,s[t]-dt)
   s.kick=Math.max(0,s.kick-dt*3.8)
   if(s.charge){
     s.charge=Math.max(0,s.charge-dt)
     if(!s.charge){s.ammo[s.slot]=s.kit.capacity;event('full',s.kit)}
   }
   if((s.trigger||s.tap)&&!s.cool&&!s.swap&&!s.charge)attack(cam,origin,hero)
   if(!s.remaining){s.ending='Training complete';return}
   bots.tick(dt,hero)
   for(const o of orbs){
     if(!o.live)continue
     const step=o.speed*dt
     o.p.addScaledVector(o.v,Math.min(o.range,step));o.range-=step
     if(o.range<=0){o.live=false;event('impact',o);continue}
     const p=hero.p
     if(Math.hypot(o.p.x-p.x,o.p.z-p.z)<.54&&o.p.y>p.y-.1&&o.p.y<p.y+physics.height+.08){
       o.live=false;s.hp=Math.max(0,s.hp-o.power);s.hurt=.43;event('hurt',o)
       if(!s.hp){s.ending='Simulation failed';break}
     }
   }
 }
 return Object.assign(s,{start,stop,select,recharge,tick})
}
