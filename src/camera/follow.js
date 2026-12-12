import * as T from 'three'
export function follow(cam,physics){
 let yaw=0,pitch=.104,dist=1,height=1.52,aim=0,side=1,shoulder=1
 const from=new T.Vector3(),offset=new T.Vector3()
 return {
 get yaw(){return yaw},get pitch(){return pitch},get side(){return side},get aim(){return aim},
 swap(){side=-side},
 face(angle){yaw=angle;pitch=.012},
 focus(dt,p,target){
   const dx=target.x-p.x,dz=target.z-p.z,d=Math.hypot(dx,dz)
   const theta=Math.atan2(-dx,-dz)+Math.asin(shoulder*(.56+aim*.12)/Math.max(.8,d))-yaw
   yaw+=Math.atan2(Math.sin(theta),Math.cos(theta))*(1-Math.exp(-22*dt))
   pitch=T.MathUtils.damp(pitch,Math.atan2(p.y+height-target.y,d),20,dt)
 },
 reset(training=false){yaw=aim=0;pitch=training?.012:.104;dist=side=shoulder=1;height=1.52},
 look(x,y,s){yaw-=x*s*.002;pitch=T.MathUtils.clamp(pitch+y*s*.002,-.61,1.09)},
 talk(a,player,dt){
   const seated=['work','sit'].includes(a.d.action)
   const angle=seated?a.group.rotation.y:Math.atan2(player.p.x-a.p.x,player.p.z-a.p.z)
   a.group.rotation.y=angle;a.group.visible=true
   a.actor.animate(dt,0,false,true,0,0,false,seated?a.d.action:'talk')
   player.rig.visible=false
   from.copy(a.p);from.y+=1.42*a.d.height-(seated?.32:0)
   offset.set(.35,.19,1.43).applyAxisAngle(T.Object3D.DEFAULT_UP,angle)
   cam.position.copy(from).addScaledVector(offset,Math.max(.31,physics.clearance(from,offset)-.018))
   cam.lookAt(from)
 },
 update(dt,player,action,cfg){
   height=T.MathUtils.damp(height,player.crouch?1.22:1.52,12,dt)
   from.copy(player.p);from.y+=height
   aim=T.MathUtils.damp(aim,action?.aim?1:0,15,dt)
   shoulder=T.MathUtils.damp(shoulder,side,18,dt)
   const reach=3.56-aim*1.81
   const shake=action?cfg.shake*(action.hurt*.026+action.kick*.008):0
   offset.set(shoulder*(.56+aim*.12),reach*Math.sin(pitch),reach*Math.cos(pitch)).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw)
   const limit=Math.max(.015,physics.clearance(from,offset)-.014)
   dist=Math.min(limit,T.MathUtils.damp(dist,limit,7,dt))
   cam.position.copy(from).addScaledVector(offset,dist)
   cam.rotation.set(-pitch+shake*Math.sin(79*(action?.time||0)),yaw,shake*.64,'YXZ')
   cam.fov=cfg.fov-aim*15
   player.rig.visible=reach*dist>.61
 }
 }
}