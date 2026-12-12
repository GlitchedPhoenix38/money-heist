import R from '@dimforge/rapier3d-compat'
export async function physics(){
 await R.init()
 const world=new R.World({x:0,y:-16,z:0})
 const controller=world.createCharacterController(.012)
 controller.enableSnapToGround(.19)
 controller.enableAutostep(.16,.17,false)
 controller.setMaxSlopeClimbAngle(.85)
 controller.setMinSlopeSlideAngle(.9)
 const body=world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
 const capsule=world.createCollider(R.ColliderDesc.capsule(.57,.32),body)
 const probe=new R.Ball(.16)
 const identity={x:0,y:0,z:0,w:1}
 return {
 box(x,y,z,w,h,d,angle=0){
   return world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z)
    .setRotation({x:Math.sin(angle/2),w:Math.cos(angle/2),y:0,z:0}))
 },
 reset(p){body.setTranslation({x:p.x,y:p.y+.89,z:p.z},true);world.step()},
 move(p,delta){
   controller.computeColliderMovement(capsule,delta)
   p.add(controller.computedMovement())
   body.setNextKinematicTranslation({x:p.x,y:p.y+.89,z:p.z})
   world.step()
   const footRay=new R.Ray({x:p.x,y:p.y+.15,z:p.z},{x:0,y:-1,z:0})
   return delta.y<=0&&(controller.computedGrounded()||!!world.castRay(footRay,.21,true,undefined,undefined,capsule))
 },
 clearance(origin,dir){
   return world.castShape(origin,identity,dir,probe,1,true,undefined,undefined,capsule)?.toi??1
 },
 dispose(){world.free()}
 }
}