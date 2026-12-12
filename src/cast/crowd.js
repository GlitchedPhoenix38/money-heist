import * as T from 'three'
import {roster} from './roster.js'
import {wardrobe,portrait} from './wardrobe.js'

export async function crowd(v,wren,phys,shadow,cfg){
 const factory=await wardrobe(wren),people=roster(),active=new Map()
 const ground=new T.PlaneGeometry(1.21,.89)
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere(new T.Vector3(),1.43)
 function spawn(d){
   if(active.has(d.id))return
   const group=new T.Group(),p=group.position,actor=factory.make(d)
   const [x,z]=d.path[0]
   p.set(x,d.y,z);group.rotation.y=d.yaw
   const blob=new T.Mesh(ground,shadow);blob.rotation.x=-Math.PI/2;blob.position.y=.018
   group.add(actor.root,blob);v.scene.add(group)
   const c=phys.addNPC(p,d.action==='sit'||d.action==='work')
   active.set(d.id,{d,p,group,c,actor,next:1,direction:1,wait:d.crew?3+d.seed:Math.random()*1.2,
    state:'idle',speed:0,elapsed:0,alert:0,blocked:0,animTime:0,travel:0})
 }
 function despawn(id){
  const a=active.get(id);if(!a)return
  v.scene.remove(a.group);phys.removeNPC(a.c)
  a.actor.root.traverse(o=>o.skeleton?.dispose())
  active.delete(id)
 }
 function configure(){
   for(const d of people){
    if(d.tier<=cfg.density)spawn(d);else despawn(d.id)
   }
 }
 function reset(){for(const id of active.keys())despawn(id);configure()}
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
   if(d.kind==='guard'){
     // A theatrical reaction to a nearby jump, unrelated to any real procedure.
     a.alert=Math.max(0,a.alert-dt)
     if(range<3&&!hero.ground)a.alert=3
     if(a.alert>0||range<2.5){
      a.state=a.alert>1.7?'alert':a.alert>0?'returning':'curious'
      yaw=Math.atan2(hero.p.x-p.x,hero.p.z-p.z)
      a.wait=.4
     }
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
 function update(dt,hero,menu,cam){
   cam.updateMatrixWorld()
   frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
   let visible=0
   for(const a of active.values()){
    const dist=a.p.distanceTo(hero.p)
    const sameFloor=a.p.y<0?hero.p.z<-13:hero.p.y>-4.1||hero.p.z>-30
    a.elapsed+=dt
    if(sameFloor&&dist<41&&a.elapsed>=(dist>22?.11:1/40)){
      simulate(a,Math.min(.13,a.elapsed),hero);a.elapsed=0
    }
    sphere.center.copy(a.p);sphere.center.y+=.96
    const show=!!(sameFloor&&dist<[18,25,34,40][cfg.quality]&&frustum.intersectsSphere(sphere)&&cam.position.distanceTo(sphere.center)>.59)
    a.group.visible=show
    if(!show)continue
    visible++
    a.animTime+=dt
    if(a.animTime>(dist<8?0:dist<16?.05:.12)){
     const gesture=['curious','alert'].includes(a.state)?'talk':a.d.action
     a.actor.animate(Math.min(.16,a.animTime),a.speed,false,true,0,0,false,gesture)
     a.animTime=0
    }
    const cast=cfg.quality>=2&&dist<15
    if(cast!==a.cast){a.cast=cast;a.actor.root.traverse(o=>{if(o.isMesh)o.castShadow=cast})}
   }
   return visible
 }
 function nearest(p,yaw){
   let range=Infinity,best=null
   for(const a of active.values()){
    const r=p.distanceTo(a.p)
    if(r>2.32)continue
    const score=r+.48*((a.p.x-p.x)*Math.sin(yaw)+(a.p.z-p.z)*Math.cos(yaw))/Math.max(.2,r)
    if(score<range&&phys.line(p,a.p)){range=score;best=a}
   }
   return best
 }
 configure()
 return {active,configure,update,nearest,reset,photo:d=>portrait(v.renderer,factory,d),
  dispose(){for(const id of active.keys())despawn(id);ground.dispose();factory.dispose()}}
}