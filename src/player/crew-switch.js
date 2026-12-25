// The default switch opportunity is the free-exploration Lantern terrace.
// A mission may provide an explicit transient scope. No actor is cloned.
const crewIds=new Set(['vale','lumen','rook','sable'])
const inLantern=p=>Math.abs(p.y)<.25&&p.x>8.2&&p.x<15.6&&p.z>8.0&&p.z<13.45

export function crewSwitch(hero,cast,physics,camera,keys,cfg){
 const wren=hero.actor
 let id='wren',name='Wren',original=null
 function target(enabled,scope=null){
   const within=scope?scope.contains:inLantern
   if(!enabled||!hero.ground||hero.crouch||!within(hero.p))return null
   let best=null,distance=Infinity
   for(const a of cast.active.values()){
     if(id==='wren'?(!crewIds.has(a.d.id)||!a.d.crew||a.borrowed||scope&&!scope.allows(a.d.id)):a.d.id!=='wren'||!a.borrowed)continue
     if(!within(a.p))continue
     const r=a.p.distanceTo(hero.p)
     if(r<.75||r>2.45)continue
     if(r<distance||(r===distance&&a.d.id<best?.d.id)){best=a;distance=r}
   }
   return best
 }
 function view(yaw){
   keys.clear();hero.actor.root.traverse(o=>{if(o.isMesh)o.castShadow=cfg.quality>=2})
   camera.reset();camera.face(yaw-Math.PI)
   camera.update(.25,hero,null,cfg)
 }
 function toggle(enabled,scope=null){
   const a=target(enabled,scope)
   if(!a)return false
   const point=a.p.clone();point.y=(scope?.floor??0)+.032
   const previous=hero.p.clone(),yaw=hero.rig.rotation.y,nextYaw=a.group.rotation.y
   // Validate both standing positions before moving either collider. Do not
   // transfer through scenery or onto an obstructed/unsettled floor.
   if(!physics.standingAt(point,a.c)||!physics.standingAt(previous)||
      !physics.line(previous,point))return false
   if(id==='wren'){
     const next=cast.takeCrew(a.d.id,!!scope)
     if(!next)return false
     original=scope?{point:a.p.clone(),yaw:nextYaw}:null
     hero.transfer(next,point,nextYaw)
     cast.parkWren(wren,previous,yaw);id=a.d.id;name=a.d.name
   }else{
     const parked=cast.unparkWren()
     if(!parked)return false
     hero.transfer(parked.actor,point,nextYaw)
     cast.releaseCrew(previous,yaw);id='wren';name='Wren';original=null
   }
   view(nextYaw)
   return true
 }
 // Exiting exploration must restore the real Wren actor (and Wren-owned
 // equipment mounts) before mission/training setup, independent of position.
 function reset(){
   if(id==='wren')return
   const parked=cast.unparkWren()
   const point=parked?.p.clone()??hero.p.clone(),yaw=parked?.group.rotation.y??Math.PI
   hero.transfer(wren,point,yaw);cast.releaseCrew(original?.point,original?.yaw);id='wren';name='Wren';original=null
   view(yaw)
 }
 return {target,toggle,reset,get id(){return id},get name(){return name}}
}
