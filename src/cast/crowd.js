import * as T from 'three'
import {roster} from './roster.js'
import {wardrobe,portrait} from './wardrobe.js'
import {createAwareness} from './awareness.js'

export async function crowd(v,wren,phys,shadow,cfg,signal){
 const factory=await wardrobe(wren)
 // Never attach late NPC colliders to an already released world.
 if(signal?.aborted){factory.dispose();throw signal.reason}
 return createCrowd(v,factory,roster(),phys,shadow,cfg)
}
// Reusable cast ownership boundary; the same implementation is used with
// the original asset factory in production and lightweight actors in tests.
export function createCrowd(v,factory,people,phys,shadow,cfg){
 const active=new Map()
 let controlled=null
 const ground=new T.PlaneGeometry(1.21,.89)
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),1.43)
 function spawn(d,actor=null,point=null,yaw=d.yaw,borrowed=false){
   if(active.has(d.id)||controlled?.d.id===d.id)return
   const group=new T.Group(),p=group.position
   actor??=factory.make(d)
   const [x,z]=d.path[0]
   if(point)p.copy(point)
   else p.set(x,d.y,z)
   group.rotation.y=yaw
   const blob=new T.Mesh(ground,shadow);blob.rotation.x=-Math.PI/2;blob.position.y=.018
   group.add(actor.root,blob);v.scene.add(group)
   const c=phys.addNPC(p,d.action==='sit'||d.action==='work')
   const a={d,p,group,c,actor,borrowed,next:1,direction:1,wait:d.crew?3+d.seed:Math.random()*1.2,
    state:'idle',speed:0,elapsed:0,alert:0,blocked:0,animTime:0,travel:0,poseTravel:0,
    awareness:d.kind==='guard'?createAwareness():null}
   active.set(d.id,a)
   return a
 }
 function detach(id){
   const a=active.get(id);if(!a)return
   a.actor.root.removeFromParent();v.scene.remove(a.group);phys.removeNPC(a.c)
   active.delete(id)
   return a
 }
 function despawn(id){
   const a=detach(id)
   if(a&&!a.borrowed)a.actor.root.traverse(o=>o.skeleton?.dispose())
 }
 function takeCrew(id,authored=false){
   const a=active.get(id)
   if(scripted&&!authored||controlled||!a?.d.crew||a.borrowed)return
   controlled=detach(id)
   return controlled.actor
 }
 function parkWren(actor,p,yaw){
   if(!controlled||active.has('wren'))return
   const d={id:'wren',name:'Wren',role:'The Operative',crew:true,kind:'crew',
     path:[[p.x,p.z]],y:p.y,yaw,seed:0,action:'idle',height:1,width:1}
   return spawn(d,actor,p,yaw,true)
 }
 function unparkWren(){return active.get('wren')?.borrowed?detach('wren'):undefined}
 function releaseCrew(p,yaw){
   if(!controlled)return
   const {d,actor}=controlled
   controlled=null
   return spawn(d,actor,p,yaw??d.yaw)
 }
 let holding=false,scripted=false,speaker='',follow=false
 function place(a,x,y,z,yaw){
   a.p.set(x,y,z);a.group.rotation.y=yaw;a.c.setTranslation({x,y:y+.85,z})
 }
 function direct(on,positions){
   holding=false;scripted=on;follow=false;speaker=''
   if(!on)return
   for(const [id,a] of active)if(!a.d.crew)despawn(id)
   for(const a of active.values()){
     const [x,z]=a.d.path[0]
     place(a,x,0,z,Math.PI);a.speed=0
   }
   for(const [id,...point] of positions||[])if(active.has(id))place(active.get(id),...point)
 }
 function companion(a,dt,hero){
   a.speed=0
   const dx=hero.p.x-a.p.x,dz=hero.p.z-a.p.z
   let angle=Math.atan2(dx,dz)
   if(follow&&!holding&&a.d.id==='vale'&&a.p.z>0.9){
     const x=Math.max(-1.4,Math.min(1.4,hero.p.x+1.17)),z=Math.max(.86,Math.min(a.p.z,hero.p.z+1.7))
     const dist=Math.hypot(x-a.p.x,z-a.p.z)
     if(dist>.15&&Math.hypot(dx,dz)>1.12){
       const stride=Math.min(dist,dt*2.3)
       // Don't cut across Wren when the escort target changes sides.
       const nx=a.p.x+(x-a.p.x)*stride/dist,nz=a.p.z+(z-a.p.z)*stride/dist
       if(Math.hypot(nx-hero.p.x,nz-hero.p.z)<1.05)return
       angle=Math.atan2(x-a.p.x,z-a.p.z)
       place(a,a.p.x+Math.sin(angle)*stride,0,a.p.z+Math.cos(angle)*stride,angle)
       a.speed=stride/dt
     }
   }
   if(Math.hypot(dx,dz)<4&&!a.speed){
     const r=angle-a.group.rotation.y
     a.group.rotation.y+=Math.atan2(Math.sin(r),Math.cos(r))*(1-Math.exp(-6*dt))
   }
 }
 function configure(){
   if(scripted)return
   for(const d of people){
    if(d.tier<=cfg.density)spawn(d);else despawn(d.id)
   }
 }
 function reset(){for(const [id,a] of active)if(!a.borrowed)despawn(id);configure()}
 function free(a,x,z,hero){
   if(Math.abs(a.p.y-hero.y)<1.6&&Math.hypot(x-hero.x,z-hero.z)<.8)return false
   for(const other of active.values()){
    if(other!==a&&other.p.y===a.p.y&&(other.p.x-x)**2+(other.p.z-z)**2<.56)return false
   }
   return !phys.blocked(x,a.p.y,z)
 }
 function simulate(a,dt,hero){
   const {p,d,group}=a,range=p.distanceTo(hero.p)
   let yaw=d.yaw
   a.state=d.action;a.speed=0
   a.wait-=dt
   if(a.awareness&&a.awareness.state!=='calm'){
     // Preserve the original in-world look/settle gesture. Awareness itself
     // advances independently of the crowd's distance/animation cadence.
     a.state=a.awareness.state
     yaw=Math.atan2(hero.p.x-p.x,hero.p.z-p.z)
     a.wait=.4
   }
   if(a.wait<=0&&d.path.length>1){
    const [tx,tz]=d.path[a.next],dist=Math.hypot(tx-p.x,tz-p.z)
    if(dist<.06||a.blocked>1.3){
      if(a.next===d.path.length-1)a.direction=-1
      if(a.next===0)a.direction=1
      a.next+=a.direction
      a.wait=d.crew?7+Math.random()*9:1+Math.random()*3
      a.blocked=0
    }else{
     yaw=Math.atan2(tx-p.x,tz-p.z)
     const stride=Math.min(dist,dt*(d.crew?.61:1.04+d.seed*.018))
     if(Math.cos(yaw-group.rotation.y)>.8){
      let moved=false
      for(let steer of [0,.72,-.72]){
       const x=p.x+Math.sin(yaw+steer)*stride,z=p.z+Math.cos(yaw+steer)*stride
       if(!free(a,x,z,hero.p))continue
       p.set(x,d.y,z);a.c.setTranslation({x,y:p.y+.85,z})
       a.travel+=stride;a.state='walking';a.speed=stride/dt;a.blocked=0;moved=true;break
      }
      if(!moved)a.blocked+=dt
     }
    }
   }
   if(range<2.2&&a.state==='idle')yaw=Math.atan2(hero.p.x-p.x,hero.p.z-p.z)
   const delta=yaw-group.rotation.y
   group.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-6*dt))
 }
 function update(dt,hero,menu,cam,awarenessEnabled=!menu&&!scripted){
   cam.updateMatrixWorld()
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
   let visible=0
   for(const a of active.values()){
    const dist=a.p.distanceTo(hero.p)
    const sameFloor=a.p.y<0?hero.p.z<-13:hero.p.y>-4.1||hero.p.z>-30
    if(a.awareness){
      // Only the existing fictional proximity and theatrical jump reactions.
      // No new detection ranges, patrol logic, locked routes or penalties.
      if(!awarenessEnabled||scripted||menu)a.awareness.reset()
      else a.awareness.update(dt,sameFloor&&dist<3&&!hero.ground?'startled':
        sameFloor&&dist<2.5?'curious':'none')
      a.alert=a.awareness.hold
    }
    a.elapsed+=dt
    if(sameFloor&&dist<41&&a.elapsed>=(dist>22?.11:1/40)){
      ;(scripted?companion:simulate)(a,Math.min(.13,a.elapsed),hero);a.elapsed=0
    }
    sphere.center.copy(a.p);sphere.center.y+=.96
    const show=!!(sameFloor&&dist<[18,25,34,40][cfg.quality]&&frustum.intersectsSphere(sphere)&&cam.position.distanceTo(sphere.center)>.59)
    a.group.visible=show
    if(!show){a.poseTravel=a.travel;continue}
    visible++
    a.animTime+=dt
    if(a.animTime>(dist<8?0:dist<16?.05:.12)){
     const gesture=speaker===a.d.id||['curious','alert'].includes(a.state)?'talk':a.d.action
     const step=Math.min(.16,a.animTime)
     const walked=Math.max(0,a.travel-a.poseTravel)
     a.poseTravel=a.travel
     a.actor.animate(step,a.speed,false,true,0,0,false,gesture,walked)
     const mood=['alert','curious'].includes(a.state)?a.state:
       speaker===a.d.id?'speaking':a.d.action==='work'?'work':gesture==='talk'?'ambient':'idle'
     a.actor.face?.update(step,mood,dist<12)
     a.animTime=0
    }
    const cast=cfg.quality>=2&&dist<15
    if(cast!==a.cast){a.cast=cast;a.actor.root.traverse(o=>{if(o.isMesh)o.castShadow=cast})}
   }
   return visible
 }
 // Select one existing steward reaction for the compact free-explore HUD;
 // ignore visibility/frustum so UI and simulation share the same state.
 function attention(){
   let best=null
   for(const a of active.values()){
     const r=a.awareness
     if(r&&r.state!=='calm'&&(!best||r.value>best.value)){
       best={name:a.d.name,state:r.state,value:r.value}
     }
   }
   return best
 }
 function nearest(p,yaw){
   let range=Infinity,best=null
   for(const a of active.values()){
    if(a.borrowed)continue // Wren is a return-control target, not a dialogue NPC.
    const r=p.distanceTo(a.p)
    if(r>2.32)continue
    const score=r+.48*((a.p.x-p.x)*Math.sin(yaw)+(a.p.z-p.z)*Math.cos(yaw))/Math.max(.2,r)
    if(score<range&&phys.line(p,a.p)){range=score;best=a}
   }
   return best
 }
 // While the dialogue overlay is open, locomotion and physics remain frozen.
 // Only the addressed civilian face updates, for a bounded duration per line.
 function speak(id,line){
   const a=active.get(id)
   if(a?.actor.face)a.speechTime=Math.min(3.6,Math.max(.9,line.length*.032))
 }
 function express(a,dt){
   if(!a?.actor.face)return
   a.speechTime=Math.max(0,(a.speechTime||0)-dt)
   a.actor.face.update(dt,a.speechTime>0?'speaking':'listening')
 }
 configure()
 return {active,direct,takeCrew,parkWren,unparkWren,releaseCrew,get controlled(){return controlled?.d.id??null},toggleHold(){holding=!holding;return holding},speak,express,attention,cue(id,walk){speaker=id;follow=walk},snapshot:()=>Array.from(active,([id,a])=>[id,...a.p.toArray(),a.group.rotation.y]),configure,update,nearest,reset,photo:d=>portrait(v.renderer,factory,d),
  dispose(){for(const id of active.keys())despawn(id);controlled?.actor.root.traverse(o=>o.skeleton?.dispose());controlled=null;ground.dispose();factory.dispose()}}
}
