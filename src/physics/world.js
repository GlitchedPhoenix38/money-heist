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
 let height=1.78
 const standing=new R.Capsule(.57,.319)
 const people=new Set()
 const walker=new R.Capsule(.51,.294)
 const probe=new R.Ball(.16)
 const identity={x:0,y:0,z:0,w:1}
 return {
 box(x,y,z,w,h,d,angle=0){
   return world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z)
    .setRotation({x:Math.sin(angle/2),w:Math.cos(angle/2),y:0,z:0}))
 },
 reset(p){
   height=1.78;capsule.setHalfHeight(.57)
   body.setTranslation({x:p.x,y:p.y+.89,z:p.z},true);world.step()
 },
 get height(){return height},
 posture(p,duck){
   const h=duck?1.39:1.78
   if(height===h)return duck
   if(!duck&&world.intersectionWithShape({x:p.x,y:p.y+.895,z:p.z},identity,standing,undefined,undefined,capsule))return true
   height=h
   capsule.setHalfHeight(h/2-.32)
   body.setTranslation({x:p.x,y:p.y+h/2,z:p.z},true)
   world.step()
   return duck
 },
 addDrone(p,r){
   const c=world.createCollider(R.ColliderDesc.ball(r).setTranslation(p.x,p.y,p.z))
   people.add(c.handle)
   return c
 },
 range(origin,direction,max){
   return world.castRay(new R.Ray(origin,direction),max,true,undefined,undefined,capsule,undefined,c=>!people.has(c.handle))?.toi??max
 },
 addNPC(p,seated){
   const c=world.createCollider(R.ColliderDesc.capsule(seated?.34:.51,.29).setTranslation(p.x,p.y+.85,p.z))
   people.add(c.handle)
   return c
 },
 removeNPC(c){people.delete(c.handle);world.removeCollider(c,false)},
 // A crew transfer must fit the real standing player capsule, not just
 // the smaller NPC walker. Ignore only the target NPC and current player.
 standingAt(p,ignore){
   world.updateSceneQueries()
   const clear=!world.intersectionWithShape({x:p.x,y:p.y+.895,z:p.z},identity,standing,
     undefined,undefined,capsule,undefined,c=>c.handle!==ignore?.handle)
   const floor=world.castRay(new R.Ray({x:p.x,y:p.y+.15,z:p.z},{x:0,y:-1,z:0}),
     .23,true,undefined,undefined,capsule,undefined,c=>!people.has(c.handle))
   return clear&&!!floor
 },
 blocked(x,y,z){
   return !!world.intersectionWithShape({x,y:y+.85,z},identity,walker,undefined,undefined,capsule,undefined,c=>!people.has(c.handle))
 },
 line(a,b){
   const dir={x:b.x-a.x,y:b.y-a.y,z:b.z-a.z}
   return !world.castRay(new R.Ray({x:a.x,y:a.y+1.34,z:a.z},dir),1,true,undefined,undefined,capsule,undefined,c=>!people.has(c.handle))
 },
 move(p,delta){
   controller.computeColliderMovement(capsule,delta)
   p.add(controller.computedMovement())
   body.setNextKinematicTranslation({x:p.x,y:p.y+height/2,z:p.z})
   world.step()
   const footRay=new R.Ray({x:p.x,y:p.y+.15,z:p.z},{x:0,y:-1,z:0})
   return delta.y<=0&&(controller.computedGrounded()||!!world.castRay(footRay,.21,true,undefined,undefined,capsule))
 },
 clearance(origin,dir){
   return world.castShape(origin,identity,dir,probe,1,true,undefined,undefined,capsule,undefined,c=>!people.has(c.handle))?.toi??1
 },
 dispose(){world.free()}
 }
}