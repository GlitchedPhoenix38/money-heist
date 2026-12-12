import * as T from 'three'
export function follow(cam,physics){
 let yaw=0,pitch=.104,dist=1,height=1.52
 const from=new T.Vector3(),offset=new T.Vector3()
 return {
 get yaw(){return yaw},
 reset(){yaw=0;pitch=.104;dist=1;height=1.52},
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
 update(dt,player){
   height=T.MathUtils.damp(height,player.crouch?1.22:1.52,12,dt)
   from.copy(player.p);from.y+=height
   offset.set(.56,3.56*Math.sin(pitch),3.56*Math.cos(pitch)).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw)
   const limit=Math.max(.015,physics.clearance(from,offset)-.014)
   dist=Math.min(limit,T.MathUtils.damp(dist,limit,7,dt))
   cam.position.copy(from).addScaledVector(offset,dist)
   cam.rotation.set(-pitch,yaw,0,'YXZ')
   player.rig.visible=dist>.176
 }
 }
}