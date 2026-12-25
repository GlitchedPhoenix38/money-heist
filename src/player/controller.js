import * as T from 'three'
export function player(scene,actor,physics,m){
 const rig=new T.Group();rig.add(actor.root);scene.add(rig)
 const blob=new T.Mesh(new T.PlaneGeometry(1.34,.92),m.blob)
 blob.rotation.x=-Math.PI/2;scene.add(blob)
 const p=rig.position,vel=new T.Vector3(),dir=new T.Vector3()
 let grace,vy,ground,stamina,tired,step,crouch,turn
 function reset(x=0){
  p.set(x,.032,10);physics.reset(p);rig.rotation.y=Math.PI;vel.setScalar(0)
  grace=.1;vy=step=turn=0;ground=true;tired=crouch=false;stamina=1
 }
 reset()
 function update(dt,keys,yaw,audio,action,stick){
   const key=k=>Number(keys.has(k))
   dir.set(key('KeyD')-key('KeyA')+(stick?.x||0),0,key('KeyS')-key('KeyW')+(stick?.z||0))
   if(dir.lengthSq()>1)dir.normalize()
   dir.applyAxisAngle(T.Object3D.DEFAULT_UP,yaw)
   crouch=physics.posture(p,!!(key('KeyC')||key('ControlLeft')||key('ControlRight')))
   const focus=action&&(action.aim||action.ready||action.trigger||action.tap)
   const sprint=!focus&&!crouch&&dir.lengthSq()&&!tired&&(key('ShiftLeft')||key('ShiftRight'))
   stamina=T.MathUtils.clamp(stamina+dt*(sprint?-.142:.19),0,1)
   tired=stamina<=0||tired&&stamina<.32
   turn=0
   if(focus||dir.lengthSq()){
     const a=(focus?yaw+Math.PI:Math.atan2(dir.x,dir.z))-rig.rotation.y
     turn=Math.atan2(Math.sin(a),Math.cos(a))
     rig.rotation.y+=turn*(1-Math.exp(-(focus?28:17)*dt))
   }
   const speed=crouch?1.54:focus?2.35:sprint?6.42:key('AltLeft')?1.75:3.28
   vel.lerp(dir.multiplyScalar(speed),1-Math.exp(-(ground?12:5)*dt))
   if(grace>0&&keys.has('Space')&&!crouch){vy=5.45;ground=false;grace=0}
   keys.delete('Space')
   vy=Math.max(-16,vy-16*dt)
   const x=p.x,z=p.z
   const landed=physics.move(p,{x:vel.x*dt,y:vy*dt,z:vel.z*dt})
   const travel=Math.hypot(p.x-x,p.z-z)
   if(action){
    const c=Math.cos(rig.rotation.y),s=Math.sin(rig.rotation.y)
    action.forward=travel?((p.x-x)*s+(p.z-z)*c)/travel:1
    action.side=travel?((p.x-x)*c-(p.z-z)*s)/travel:0
   }
   actor.animate(dt,travel/dt,crouch,landed,vy,turn,false,action)
   if(landed){
     step+=travel
     if(step>(sprint?1.61:.985)||!ground&&vy<-2){audio.step(!!action||p.z<0,p.y<-.32);step=0}
     vy=0
   }
   grace=landed?.085:grace-dt;ground=grace>0
   blob.position.set(p.x,p.y+.024,p.z);blob.visible=ground
   if(p.y<-6)reset()
 }
 // Keep the original player capsule and controller; only the owned actor
 // and its standing position change. Preserve stamina across a handoff.
 function transfer(next,point,yaw){
   if(next!==actor){
     actor.setPlayer?.(false);rig.remove(actor.root)
     actor=next;actor.setPlayer?.(true);rig.add(actor.root)
   }
   p.copy(point);rig.rotation.y=yaw;rig.visible=true;physics.reset(p)
   vel.setScalar(0);grace=.1;vy=step=turn=0;ground=true;crouch=false
   blob.position.set(p.x,p.y+.024,p.z);blob.visible=true
 }
 return {rig,p,reset,update,transfer,get actor(){return actor},get stamina(){return stamina},get crouch(){return crouch},get ground(){return ground}}
}