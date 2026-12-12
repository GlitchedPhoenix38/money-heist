import * as T from 'three'
import {canvas} from '../rendering/materials.js'

export function effects(group,cfg){
 const root=new T.Group();group.add(root)
 const flare=canvas(64,64,c=>{
   const g=c.createRadialGradient(32,32,0,32,32,32)
   g.addColorStop(0,'white');g.addColorStop(.23,'#ffffff99');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(0,0,64,64)
 })
 const white=new T.MeshBasicMaterial({color:0xfff9f0})
 const sphere=new T.IcosahedronGeometry(.11,1)
 const cube=new T.BoxGeometry(),temp=new T.Object3D()
 const sprite=(color,size)=>{
   const o=new T.Sprite(new T.SpriteMaterial({map:flare,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
   o.scale.setScalar(size);return o
 }
 const trail=new T.MeshBasicMaterial({color:0xff193d}),wave=new T.TorusGeometry(1,.037,6,32)
 const balls=Array.from({length:32},()=>{
   const o=new T.Mesh(sphere,white);o.add(sprite(0xff2034,1.36));root.add(o)
   const tail=new T.Mesh(cube,trail)
   tail.position.z=-.38;tail.scale.set(.058,.058,.78);o.add(tail)
   return o
 })
 const beams=Array.from({length:8},()=>{
   const o=new T.Mesh(cube,new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
   const light=sprite(0xffffff,1),ring=new T.Mesh(wave,o.material)
   root.add(o,light,ring);return {o,light,ring,life:0}
 })
 const flash=new T.PointLight(0xffffff,0,4);root.add(flash)
 const particles=new T.InstancedMesh(cube,new T.MeshBasicMaterial(),240)
 particles.setColorAt(0,new T.Color());particles.count=0
 particles.instanceColor.setUsage(T.DynamicDrawUsage)
 particles.frustumCulled=false;particles.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(particles)
 const pool=Array.from({length:240},()=>({p:new T.Vector3(),v:new T.Vector3(),color:new T.Color(),life:0}))
 const smoke=Array.from({length:18},()=>{
   const puff=sprite(0x929497,.38);puff.material.blending=T.NormalBlending
   root.add(puff);return puff
 })
 let cursor=0,flares=0,cloud=0
 function burst(p,color,n){
   if(cfg.fx){
     const o=smoke[cloud++%smoke.length]
     o.position.copy(p);o.visible=true;o.material.opacity=.45
     flash.color.set(color);flash.position.copy(p);flash.intensity=n*.65
   }
   for(let i=0;i<n*[.28,.62,1][cfg.fx];i++){
     const a=pool[cursor++%pool.length]
     a.p.copy(p);a.life=.16+Math.random()*.41
     a.v.set(Math.random()-.5,Math.random()-.29,Math.random()-.5).multiplyScalar(6.4)
     a.color.set(i%5?color:0x474852).multiplyScalar(i%5?4:1)
     a.size=i%5?.019:.048
   }
 }
 function event(type,a,b,s){
   if(type==='burst'){
     const color=s.kit.color,{o,ring,light}=beams[flares%beams.length]
     beams[flares++%beams.length].life=.17
     o.position.lerpVectors(a,b,.5);o.lookAt(b)
     o.scale.set(.018+.05*s.kit.kick,.018+.05*s.kit.kick,a.distanceTo(b))
     ring.position.copy(b);ring.lookAt(a)
     o.material.color.set(color).multiplyScalar(3)
     light.position.copy(a);light.material.color.set(color)
     burst(b,color,s.slot===2?52:20);burst(a,color,7)
   }
   if(type==='down')burst(a.p,a.spec.color,63)
   if(type==='hurt'||type==='impact')burst(a.p,0xff3344,23)
 }
 function update(dt,s){
   flash.intensity*=Math.exp(-22*dt)
   for(let i=0;i<s.orbs.length;i++){
     const a=s.orbs[i],ball=balls[i];ball.visible=a.live
     if(a.live){ball.position.copy(a.p);ball.lookAt(temp.position.copy(a.p).add(a.v))}
   }
   for(const f of beams){
     f.life-=dt;f.o.visible=f.ring.visible=f.light.visible=f.life>0
     if(f.life>0){
       f.light.material.opacity=f.o.material.opacity=f.life/.17
       f.light.scale.setScalar(.6+f.life*4);f.ring.scale.setScalar(.09+(.17-f.life)*4)
     }
   }
   for(const o of smoke)if(o.visible){
     o.material.opacity-=dt*.81;o.visible=o.material.opacity>0;o.position.y+=dt*.66
     o.scale.setScalar(1.8-o.material.opacity*3)
   }
   let n=0
   for(const a of pool){
     if(a.life<=0)continue
     a.life-=dt;a.v.y-=dt*9;a.p.addScaledVector(a.v,dt)
     temp.position.copy(a.p);temp.rotation.set(a.life*7,a.v.y,a.v.x)
     const r=a.size*Math.min(1,Math.max(0,a.life*9))
     temp.scale.set(r,r,r<.027?r*4:r);temp.updateMatrix()
     particles.setMatrixAt(n,temp.matrix);particles.setColorAt(n++,a.color)
   }
   particles.count=n
   if(n){particles.instanceMatrix.needsUpdate=true;particles.instanceColor.needsUpdate=true}
 }
 // A short spawn pulse also puts the effect buffers on the GPU before input.
 function spawn(bots){
   for(const a of bots.pool){
     if(!a.active)continue
     const f=beams[a.i]
     f.life=.17
     f.o.material.color.set(a.spec.color).multiplyScalar(2)
     f.o.position.copy(a.p);f.o.position.y=(a.p.y+a.floor)*.5
     f.o.rotation.set(0,0,0);f.o.scale.set(.015,a.p.y-a.floor,.015)
     f.ring.position.copy(a.p);f.ring.rotation.set(0,0,0)
     f.light.position.copy(a.p);f.light.material.color.set(a.spec.color)
     burst(a.p,a.spec.color,10)
   }
 }
 function reset(){
   for(const a of pool)a.life=0
   for(const f of beams)f.life=0
   for(const o of smoke)o.visible=false
   flash.intensity=0
 }
 return {update,event,reset,spawn}
}
