import * as T from 'three'
import {createLocomotion} from './locomotion.js'

// The legacy game advances at 90 Hz. Keep one metric movement step even if
// a standalone caller supplies a display delta rather than simulation delta.
const fixed=1/90,epsilon=1e-9,axis=n=>Number.isFinite(n)?T.MathUtils.clamp(n,-1,1):0
const neutral=(stamina=1,tired=false)=>({vx:0,vz:0,stamina,tired,state:'idle',noise:0,sprinting:false})
export function player(scene,actor,physics,m){
 const rig=new T.Group();rig.add(actor.root);scene.add(rig)
 const blob=new T.Mesh(new T.PlaneGeometry(1.34,.92),m.blob)
 blob.rotation.x=-Math.PI/2;scene.add(blob)
 const p=rig.position,dir=new T.Vector3(),locomotion=createLocomotion()
 let grace,vy,ground,step,crouch,turn,debt=0,jumpQueued=false,carrying=false,staggerRemaining=0
 let motion=neutral(),actualSpeed=0,actualNoise=0
 function resetMotion(keepStamina=false,placement){
   locomotion.reset({keepStamina})
   motion=neutral(keepStamina?motion.stamina:1,keepStamina&&motion.tired)
   debt=0;jumpQueued=false;carrying=false;staggerRemaining=0
   crouch=placement?.crouched??physics.height<1.5
   ground=placement?.grounded??true;grace=ground?.1:0;vy=step=turn=0;actualSpeed=actualNoise=0
   motion.state=!ground?'traverse':crouch?'crouch':'idle'
   blob.position.set(p.x,p.y+.024,p.z);blob.visible=ground
   actor.resetLocomotion?.(crouch,ground)
 }
 function place(point,yaw=Math.PI,{preferNearby=true}={}){
   if(Array.isArray(point))p.fromArray(point);else p.copy(point)
   const placement=physics.reset(p,{preferNearby})
   rig.rotation.y=Number.isFinite(yaw)?yaw:Math.PI;rig.visible=true
   resetMotion(false,placement)
   return placement
 }
 function reset(x=0){return place([x,.032,10],Math.PI,{preferNearby:false})}
 reset()
 function interrupt(){
   // A pause, modal, rotation or input-profile swap cannot replay momentum
   // or a queued traversal after the next fresh contact. Preserve the
   // authored carry flag, stamina and airborne gravity across suspension.
   locomotion.interrupt();debt=0;jumpQueued=false;staggerRemaining=0
   motion={...motion,vx:0,vz:0,noise:0,sprinting:false,state:!ground?'traverse':crouch?'crouch':carrying?'carry':'idle'}
   actualSpeed=actualNoise=0
 }
 function setCarry(on){carrying=!!on}
 function stagger(seconds=.25){
   if(Number.isFinite(seconds))staggerRemaining=Math.max(staggerRemaining,T.MathUtils.clamp(seconds,0,.6))
 }
 function tick(dt,keys,yaw,audio,action,stick){
   const key=k=>Number(keys.has(k))
   dir.set(key('KeyD')-key('KeyA')+axis(stick?.x),0,key('KeyS')-key('KeyW')+axis(stick?.z))
   if(dir.lengthSq()>1)dir.normalize()
   dir.applyAxisAngle(T.Object3D.DEFAULT_UP,Number.isFinite(yaw)?yaw:0)
   crouch=physics.posture(p,!!(key('KeyC')||key('ControlLeft')||key('ControlRight')))
   const focus=!!(action&&(action.aim||action.ready||action.trigger||action.tap))
   const staggered=staggerRemaining>0
   if(jumpQueued&&grace>0&&!crouch&&!carrying&&!staggered){vy=5.45;ground=false;grace=0}
   jumpQueued=false
   motion=locomotion.step(dt,{x:dir.x,z:dir.z,grounded:ground,crouched:crouch,run:!!(key('ShiftLeft')||key('ShiftRight')),slow:!!(key('AltLeft')||key('AltRight')),focus,carry:carrying,stagger:staggered,traverse:!ground,disabled:false})
   turn=0
   if(focus||dir.lengthSq()){
     const a=(focus?yaw+Math.PI:Math.atan2(dir.x,dir.z))-rig.rotation.y
     turn=Math.atan2(Math.sin(a),Math.cos(a))
     rig.rotation.y+=turn*(1-Math.exp(-(focus?28:17)*dt))
   }
   vy=Math.max(-16,vy-16*dt)
   const x=p.x,y=p.y,z=p.z,vertical=vy*dt
   const landed=physics.move(p,{x:motion.vx*dt,y:vertical,z:motion.vz*dt})
   // A swept rising capsule that hits a solid ceiling must fall naturally
   // on the next tick, not keep driving upward against the obstacle.
   if(vertical>0&&p.y-y<vertical-.002)vy=0
   const travel=Math.hypot(p.x-x,p.z-z)
   actualSpeed=travel/dt
   const commanded=Math.hypot(motion.vx,motion.vz)
   actualNoise=commanded>epsilon?motion.noise*Math.min(1,actualSpeed/commanded):0
   if(action){
     const c=Math.cos(rig.rotation.y),s=Math.sin(rig.rotation.y)
     action.forward=travel?((p.x-x)*s+(p.z-z)*c)/travel:1
     action.side=travel?((p.x-x)*c-(p.z-z)*s)/travel:0
   }
   // Placeholder carry/stagger poses are isolated noncombat animations.
   actor.animate(dt,actualSpeed,crouch,landed,vy,turn,false,action??(staggered?'stagger':carrying?'carry':null))
   if(landed){
     step+=travel
     if(step>(motion.sprinting?1.61:.985)||!ground&&vy<-2){audio.step(!!action||p.z<0,p.y<-.32);step=0}
     vy=0
   }
   grace=landed?.085:grace-dt;ground=grace>0
   staggerRemaining=staggerRemaining>dt+epsilon?staggerRemaining-dt:0
   blob.position.set(p.x,p.y+.024,p.z);blob.visible=ground
   if(p.y<-6)reset()
 }
 function update(dt,keys,yaw,audio,action,stick){
   if(!Number.isFinite(dt)||dt<=0)return
   if(keys.has('Space')){jumpQueued=true;keys.delete('Space')}
   debt+=Math.min(.1,dt)
   while(debt+epsilon>=fixed){
     debt=Math.max(0,debt-fixed)
     tick(fixed,keys,yaw,audio,action,stick)
   }
 }
 // Keep the owned actor/collider. Preserve stamina across a crew handoff,
 // but clear carry/stagger, queued traversal and every velocity component.
 function transfer(next,point,yaw){
   if(next!==actor){
     actor.resetLocomotion?.(false,true);actor.setPlayer?.(false);rig.remove(actor.root)
     actor=next;actor.setPlayer?.(true);rig.add(actor.root)
   }
   p.copy(point);rig.rotation.y=yaw;rig.visible=true;const placement=physics.reset(p)
   resetMotion(true,placement)
 }
 return {rig,p,reset,place,update,transfer,interrupt,setCarry,stagger,
   get actor(){return actor},get stamina(){return motion.stamina},get crouch(){return crouch},get ground(){return ground},
   get state(){return motion.state},get carrying(){return carrying},get noise(){return actualNoise},
   get locomotion(){return {...motion,grounded:ground,crouched:crouch,carrying,staggerRemaining,traversing:!ground,actualSpeed,noise:actualNoise}}}
}
