import * as T from 'three'
import {canvas} from '../rendering/materials.js'

// Existing Effects setting: Low preserves the essential contact and incoming
// orb cues; High and Ultra share the bounded upper budget.
export function effectTier(cfg){
 return T.MathUtils.clamp(Math.floor(Number(cfg?.fx)||0),0,2)
}
const profiles=[
 {life:.145,core:.018,halo:.047,ring:.27,muzzle:.55,sparks:18}, // Halo: focused cyan trace
 {life:.112,core:.013,halo:.034,ring:.21,muzzle:.43,sparks:11}, // Ripple: violet wavelet
 {life:.225,core:.034,halo:.091,ring:.52,muzzle:.79,sparks:35}  // Eclipse: broad amber impulse
]
const spawnStyle={life:.23,core:.013,halo:.035,ring:.54,muzzle:.48,sparks:9}
const collapseStyle={life:.38,core:0,halo:0,ring:.76,muzzle:0,sparks:48}
const impactStyle={life:.19,core:0,halo:0,ring:.28,muzzle:0,sparks:15}
const whiteColor=new T.Color(0xfff4e5),pale=new T.Color(),up=new T.Vector3()

export function effects(group,cfg){
 const root=new T.Group();group.add(root)
 const flare=canvas(64,64,c=>{
   const g=c.createRadialGradient(32,32,0,32,32,32)
   g.addColorStop(0,'white');g.addColorStop(.18,'#ffffffdd')
   g.addColorStop(.47,'#ffffff49');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const sphere=new T.IcosahedronGeometry(.11,1),cube=new T.BoxGeometry(),temp=new T.Object3D()
 const beamGeometry=new T.CylinderGeometry(1,1,1,10,1).rotateX(Math.PI/2)
 const tailGeometry=new T.ConeGeometry(.073,.65,10,1,true).rotateX(-Math.PI/2)
 const wave=new T.TorusGeometry(1,.023,6,40)
 const additive=(color=0xffffff)=>new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 function sprite(color,size){
   const o=new T.Sprite(new T.SpriteMaterial({map:flare,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
   o.scale.setScalar(size);return o
 }
 const orbCore=new T.MeshBasicMaterial({color:0xffe7e3}),orbTail=additive(0xff3450)
 orbTail.opacity=.62
 const balls=Array.from({length:32},()=>{
   const o=new T.Mesh(sphere,orbCore),glow=sprite(0xff203c,.88)
   const tail=new T.Mesh(tailGeometry,orbTail);tail.position.z=-.37
   o.add(glow,tail);root.add(o);o.visible=false
   return {o,glow,tail}
 })
 const beams=Array.from({length:8},()=>{
   const trace=new T.Group(),core=new T.Mesh(beamGeometry,additive())
   const halo=new T.Mesh(beamGeometry,additive()),pulse=new T.Mesh(beamGeometry,additive())
   trace.add(core,halo,pulse)
   const muzzle=sprite(0xffffff,1),impact=sprite(0xffffff,1)
   const ring=new T.Mesh(wave,additive()),echo=new T.Mesh(wave,additive())
   root.add(trace,muzzle,impact,ring,echo)
   const f={trace,core,halo,pulse,muzzle,impact,ring,echo,life:0,total:1,style:profiles[0],slot:0,kind:'pulse',contact:'air'}
   hide(f);return f
 })
 const flash=new T.PointLight(0xffffff,0,3.8);root.add(flash)
 const particles=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),240)
 particles.setColorAt(0,new T.Color());particles.count=0
 particles.instanceColor.setUsage(T.DynamicDrawUsage)
 particles.frustumCulled=false;particles.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(particles)
 const pool=Array.from({length:240},()=>({p:new T.Vector3(),v:new T.Vector3(),color:new T.Color(),life:0,total:1,size:.02}))
 const particleColor=new T.Color()
 const smoke=Array.from({length:18},()=>{
   const o=sprite(0x989ba1,.38);o.material.blending=T.NormalBlending
   o.visible=false;root.add(o);return {o,life:0,total:1}
 })
 let cursor=0,flares=0,cloud=0,seed=81473
 function visualRand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}

 function hide(f){
   f.trace.visible=f.muzzle.visible=f.impact.visible=f.ring.visible=f.echo.visible=false
 }
 function slot(kind,style,index,contact){
   const f=beams[flares++%beams.length]
   hide(f)
   Object.assign(f,{kind,style,slot:index,contact,life:style.life,total:style.life})
   return f
 }
 function palette(f,color,contact){
   pale.set(color).lerp(whiteColor,.48)
   f.core.material.color.copy(pale).multiplyScalar(1.65)
   f.halo.material.color.set(color).multiplyScalar(1.6)
   f.pulse.material.color.copy(pale).multiplyScalar(1.9)
   f.muzzle.material.color.set(color)
   f.impact.material.color.set(contact==='drone'?0xfff1df:color)
   f.ring.material.color.set(color).multiplyScalar(contact==='drone'?1.8:1.25)
   f.echo.material.color.copy(pale)
 }
 function trace(f,a,b){
   f.trace.position.lerpVectors(a,b,.5);f.trace.lookAt(b)
   f.trace.scale.set(1,1,Math.max(.001,a.distanceTo(b)))
   f.core.scale.set(f.style.core,f.style.core,1)
   f.halo.scale.set(f.style.halo,f.style.halo,1)
   f.pulse.scale.set(f.style.core*1.55,f.style.core*1.55,.18)
   f.muzzle.position.copy(a);f.impact.position.copy(b)
   f.ring.position.copy(b);f.ring.lookAt(a)
   f.echo.position.copy(b);f.echo.quaternion.copy(f.ring.quaternion)
 }
 function refresh(f,tier){
   if(f.life<=0){hide(f);return}
   const progress=T.MathUtils.clamp(1-f.life/f.total,0,1),fade=1-progress
   const style=f.style,ray=f.kind==='pulse'||f.kind==='spawn'
   f.trace.visible=ray
   f.core.visible=ray;f.core.material.opacity=.92*fade
   f.halo.visible=ray&&tier>0;f.halo.material.opacity=.25*fade*fade
   f.pulse.visible=ray&&f.slot===1&&tier>0
   f.pulse.position.z=-.34+.68*progress
   f.pulse.material.opacity=.86*fade
   f.muzzle.visible=ray;f.muzzle.material.opacity=(tier ? .66 : .42)*fade
   f.muzzle.scale.setScalar(style.muzzle*(.73+.75*progress))
   f.impact.visible=f.contact!=='air'&&f.kind!=='spawn'&&tier>0
   f.impact.material.opacity=(f.contact==='drone' ? .82 : .38)*fade*fade
   f.impact.scale.setScalar(style.ring*(.55+1.2*progress))
   f.ring.visible=f.contact!=='air'
   const radius=style.ring*(.38+1.42*progress)*(f.contact==='surface' ? .72 : 1)
   f.ring.scale.setScalar(radius)
   f.ring.material.opacity=(f.contact==='drone' ? .93 : .67)*fade
   f.echo.visible=tier>0&&f.contact!=='air'&&(f.slot===2||f.kind==='collapse'||f.slot===1&&tier===2)
   f.echo.scale.setScalar(radius*(.56+.26*progress))
   f.echo.material.opacity=.50*fade*fade
 }
 function light(p,color,power){
   if(!effectTier(cfg))return
   flash.color.set(color);flash.position.copy(p);flash.intensity=Math.min(7,power)
 }
 function burst(p,color,n,kind='spark'){
   const tier=effectTier(cfg),dust=kind==='surface'||kind==='collapse'
   if(tier&&dust){
     const a=smoke[cloud++%smoke.length],o=a.o
     a.life=a.total=kind==='collapse' ? .52 : .33
     o.position.copy(p);o.visible=true;o.material.opacity=tier===2 ? .28 : .18
     o.scale.setScalar(.23)
   }
   const count=Math.ceil(n*[.28,.62,1][tier])
   for(let i=0;i<count;i++){
     const a=pool[cursor++%pool.length],debris=dust&&i%6===0
     a.p.copy(p);a.life=a.total=.12+visualRand()*(debris ? .44 : .22)
     a.v.set(visualRand()-.5,visualRand()-.28,visualRand()-.5).multiplyScalar(kind==='collapse'?5.1:4.2)
     a.color.set(debris?0x51545e:color).multiplyScalar(debris?1:2.6)
     a.size=debris ? .038 : .012+visualRand()*.009
   }
 }
 function pulseAt(p,color,kind){
   const style=kind==='collapse'?collapseStyle:impactStyle
   const f=slot(kind,style,-1,kind==='collapse'?'drone':'surface')
   palette(f,color,f.contact);f.impact.position.copy(p)
   f.ring.position.copy(p);f.ring.rotation.set(-Math.PI/2,0,0)
   f.echo.position.copy(p);f.echo.rotation.set(0,Math.PI/2,0)
   refresh(f,effectTier(cfg))
 }
 function event(type,a,b,s,visual){
   if(type==='burst'){
     const profile=profiles[s.slot],color=s.kit.color
     const contact=visual?.contact||'surface'
     const f=slot('pulse',profile,s.slot,contact)
     palette(f,color,contact);trace(f,a,b);refresh(f,effectTier(cfg))
     burst(a,color,s.slot===2?5:3)
     if(contact!=='air'){
       burst(b,color,contact==='drone'?profile.sparks:Math.ceil(profile.sparks*.58),contact==='surface'?'surface':'spark')
       light(b,color,s.slot===2?6.4:2.1)
     }
   }
   if(type==='down'){
     pulseAt(a.p,a.spec.color,'collapse');burst(a.p,a.spec.color,collapseStyle.sparks,'collapse')
     light(a.p,a.spec.color,5.2)
   }
   if(type==='hurt'||type==='impact'){
     pulseAt(a.p,0xff3344,'impact')
     burst(a.p,0xff3344,impactStyle.sparks,type==='impact'?'surface':'spark')
     light(a.p,0xff3344,2.6)
   }
   if(type==='orb')burst(a.p,0xff3344,5)
 }
 function update(dt,s){
   const tier=effectTier(cfg)
   flash.intensity=tier?flash.intensity*Math.exp(-22*dt):0
   for(let i=0;i<s.orbs.length;i++){
     const a=s.orbs[i],{o,glow,tail}=balls[i]
     o.visible=a.live
     if(a.live){
       o.position.copy(a.p);o.lookAt(up.copy(a.p).add(a.v))
       glow.scale.setScalar(tier ? .92 : .67)
       tail.visible=tier>0
     }
   }
   for(const f of beams){f.life=Math.max(0,f.life-dt);refresh(f,tier)}
   for(const a of smoke){
     if(!a.o.visible)continue
     a.life=Math.max(0,a.life-dt)
     const t=1-a.life/a.total
     a.o.visible=tier>0&&a.life>0
     a.o.material.opacity=(tier===2 ? .28 : .18)*(1-t)
     a.o.position.y+=dt*.45;a.o.scale.setScalar(.23+.53*t)
   }
   let n=0
   for(const a of pool){
     if(a.life<=0)continue
     a.life=Math.max(0,a.life-dt);a.v.y-=dt*5.4;a.p.addScaledVector(a.v,dt)
     if(!a.life)continue
     temp.position.copy(a.p);temp.rotation.set(a.life*8,a.v.y,a.v.x)
     const f=Math.min(1,a.life/a.total*1.8),r=a.size*f
     temp.scale.set(r,r,a.size<.027?r*3.5:r);temp.updateMatrix()
     particles.setMatrixAt(n,temp.matrix)
     particleColor.copy(a.color).multiplyScalar(f)
     particles.setColorAt(n++,particleColor)
   }
   particles.count=n
   if(n){particles.instanceMatrix.needsUpdate=true;particles.instanceColor.needsUpdate=true}
 }
 // Preserve a small warm-up pulse on encounter start, with the ring on the
 // original arena floor. All objects are preallocated and reset with the mode.
 const floorPoint=new T.Vector3()
 function spawn(bots){
   for(const a of bots.pool){
     if(!a.active)continue
     const f=slot('spawn',spawnStyle,-1,'spawn')
     floorPoint.set(a.p.x,a.floor+.035,a.p.z)
     palette(f,a.spec.color,'spawn');trace(f,floorPoint,a.p)
     f.muzzle.position.copy(a.p);f.ring.position.copy(floorPoint);f.ring.rotation.set(-Math.PI/2,0,0)
     refresh(f,effectTier(cfg));burst(a.p,a.spec.color,spawnStyle.sparks)
   }
 }
 function reset(){
   for(const a of pool)a.life=0
   for(const f of beams){f.life=0;hide(f)}
   for(const a of smoke){a.life=0;a.o.visible=false}
   for(const {o} of balls)o.visible=false
   particles.count=0;flash.intensity=0;cursor=flares=cloud=0;seed=81473
 }
 return {update,event,reset,spawn}
}
