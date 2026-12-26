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
 const standing=new R.Capsule(.57,.319),ducked=new R.Capsule(1.39/2-.32,.319)
 let lastClear=null
 const people=new Set()
 const walker=new R.Capsule(.51,.294)
 const probe=new R.Ball(.16)
 const identity={x:0,y:0,z:0,w:1}
 const coordinates=p=>({x:p.x,y:p.y,z:p.z})
 const scenery=c=>!people.has(c.handle)
 const footOrigin={x:0,y:0,z:0},footRay=new R.Ray(footOrigin,{x:0,y:-1,z:0})
 const nextKinematic={x:0,y:0,z:0}
 function footCast(p,max,filter){
   footOrigin.x=p.x;footOrigin.y=p.y+.15;footOrigin.z=p.z
   return world.castRay(footRay,max,true,undefined,undefined,capsule,undefined,filter)
 }
 function rememberClear(p){
   if(lastClear){lastClear.x=p.x;lastClear.y=p.y;lastClear.z=p.z}
   else lastClear=coordinates(p)
 }
 const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite)
 // A tiny query margin avoids counting the floor beneath feet as overhead
 // clearance. Ignore only the player's own capsule; other occupants block.
 function clearAt(p,h,ignore){
   return finite(p)&&!world.intersectionWithShape({x:p.x,y:p.y+h/2+.005,z:p.z},identity,h===1.78?standing:ducked,
     undefined,undefined,capsule,undefined,c=>c.handle!==ignore?.handle)
 }
 function fit(p){return clearAt(p,1.78)?1.78:clearAt(p,1.39)?1.39:0}
 function floorAt(p){
   return !!footCast(p,.23,scenery)
 }
 function put(p,h){
   height=h;capsule.setHalfHeight(h/2-.32)
   body.setTranslation({x:p.x,y:p.y+h/2,z:p.z},true);world.step()
 }
 return {
 box(x,y,z,w,h,d,angle=0){
   return world.createCollider(R.ColliderDesc.cuboid(w/2,h/2,d/2).setTranslation(x,y,z)
    .setRotation({x:Math.sin(angle/2),w:Math.cos(angle/2),y:0,z:0}))
 },
 reset(p,{preferNearby=false}={}){
   // Reloading a valid crouched checkpoint must not expand a standing
   // capsule through its roof. Validate before changing body or feet.
   world.updateSceneQueries()
   const requested=coordinates(p)
   let at=requested,h=fit(at),accepted=!!h,fallback=null
   if(!h){
     function prior(){
       const current=body.translation()
       const previous={x:current.x,y:current.y-height/2,z:current.z}
       for(const anchor of [lastClear,previous]){
         const anchorHeight=anchor&&floorAt(anchor)?fit(anchor):0
         if(anchorHeight){at=anchor;h=anchorHeight;fallback='previous';return}
       }
     }
     // A mission checkpoint should prefer its own bounded same-floor area,
     // not a remote prior spawn. Ordinary reset/crew transfer retains the
     // previously validated grounded anchor when possible.
     function nearby(){
       if(!finite(p))return
       for(const radius of [.5,1,1.5,2])for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]]){
         const candidate={x:p.x+radius*dx,y:p.y,z:p.z+radius*dz}
         const candidateHeight=fit(candidate)
         if(candidateHeight&&floorAt(candidate)){at=candidate;h=candidateHeight;fallback='nearby';return}
       }
     }
     if(preferNearby)nearby()
     if(!h)prior()
     if(!h&&!preferNearby)nearby()
     if(!h){
       const current=body.translation();Object.assign(p,{x:current.x,y:current.y-height/2,z:current.z})
       throw new Error('No collision-safe local player reset position')
     }
     Object.assign(p,at)
   }
   put(p,h)
   const grounded=floorAt(p)
   if(grounded)rememberClear(p)
   return {accepted,crouched:h===1.39,grounded,fallback,local:accepted||fallback==='nearby'||finite(requested)&&Math.hypot(p.x-requested.x,p.z-requested.z)<=2.001&&Math.abs(p.y-requested.y)<=.25}
 },
 get height(){return height},
 posture(p,duck){
   const h=duck?1.39:1.78
   if(height===h)return duck
   if(!duck&&!clearAt(p,1.78))return true
   put(p,h)
   return duck
 },
 addDrone(p,r){
   const c=world.createCollider(R.ColliderDesc.ball(r).setTranslation(p.x,p.y,p.z))
   people.add(c.handle)
   return c
 },
 range(origin,direction,max){
   return world.castRay(new R.Ray(origin,direction),max,true,undefined,undefined,capsule,undefined,scenery)?.toi??max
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
   return clearAt(p,1.78,ignore)&&floorAt(p)
 },
 blocked(x,y,z){
   return !!world.intersectionWithShape({x,y:y+.85,z},identity,walker,undefined,undefined,capsule,undefined,scenery)
 },
 line(a,b){
   const dir={x:b.x-a.x,y:b.y-a.y,z:b.z-a.z}
   return !world.castRay(new R.Ray({x:a.x,y:a.y+1.34,z:a.z},dir),1,true,undefined,undefined,capsule,undefined,scenery)
 },
 move(p,delta){
   controller.computeColliderMovement(capsule,delta)
   p.add(controller.computedMovement())
   nextKinematic.x=p.x;nextKinematic.y=p.y+height/2;nextKinematic.z=p.z
   body.setNextKinematicTranslation(nextKinematic)
   world.step()
   // The common grounded case skips a redundant ray. The rare fallback
   // reuses its query vector and ray without changing the physics step.
   const grounded=delta.y<=0&&(controller.computedGrounded()||!!footCast(p,.21))
   if(grounded)rememberClear(p)
   return grounded
 },
 clearance(origin,dir){
   return world.castShape(origin,identity,dir,probe,1,true,undefined,undefined,capsule,undefined,scenery)?.toi??1
 },
 dispose(){world.free()}
 }
}