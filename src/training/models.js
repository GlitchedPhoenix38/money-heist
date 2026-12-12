import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {kits,units} from './config.js'

export async function gear(root){
 const mount=new T.Group(),tip=new T.Object3D(),loader=new GLTFLoader()
 const models=await Promise.all(kits.map(async k=>{
   const model=(await loader.loadAsync('./assets/models/'+k.name.toLowerCase()+'.glb')).scene
   model.traverse(o=>{
     if(o.isMesh&&o.material.name.endsWith('Light')){
       o.material.color.setHex(k.color);o.material.emissive.setHex(k.color);o.material.emissiveIntensity=2.25
     }
   })
   return model
 }))
 mount.add(...models,tip)
 // Bind while Wren is still in the exported rest pose.
 mount.position.set(-.336,.635,.062);mount.rotation.x=Math.PI/2
 root.add(mount);root.getObjectByName('foreL').attach(mount)
 const hands=[root.getObjectByName('foreL'),root.getObjectByName('foreR')]
 const offset=mount.position.clone()
 mount.visible=false
 const origin=new T.Vector3()
 return {mount,origin,update(s){
   mount.visible=s.active
   if(!s.active)return
   const hand=hands[s.sideSign<0?1:0]
   if(mount.parent!==hand){
     hand.add(mount);mount.position.copy(offset);mount.position.x*=s.sideSign
   }
   tip.position.z=[.23,.28,.33][s.slot]
   models.forEach((o,i)=>{
     o.visible=s.slot===i
     if(!o.visible)return
     o.rotation.z=s.time*[1.35,3,-.76][i]+(s.charge?6.28*(1-s.charge/s.kit.charge):0)
     o.scale.setScalar(1-.68*Math.sin(Math.PI*s.swap/.37)+s.kick*.09)
   })
   tip.getWorldPosition(origin)
 }}
}

export function drones(group,sim,m){
 const round=new RoundedBoxGeometry(1,1,1,2,.15)
 const ring=new T.TorusGeometry(.59,.047,6,36)
 const lens=new T.SphereGeometry(1,20,12)
 const body=m.p(0xeae6d9,.28,.49)
 const shadow=new T.PlaneGeometry(2.55,1.66)
 function build(a){
   const base=new T.Group(),shell=new T.Group(),spin=new T.Group()
   const type=units.indexOf(a.spec)
   const accent=m.p(a.spec.color,.31,.47),light=m.light(a.spec.color,3)
   const blob=new T.Mesh(shadow,m.blob);blob.rotation.x=-Math.PI/2
   group.add(base,blob);base.add(shell);shell.add(spin)
   function part(g,mat,x,y,z,w,h,d,angle=0,parent=shell){
     const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.scale.set(w,h,d)
     o.rotation.z=angle;parent.add(o);return o
   }
   part(lens,m.black,0,0,0,.58,.55,.57)
   part(lens,body,0,.13,-.06,.63,.47,.54)
   part(lens,m.black,0,0,.29,.59,.389,.38)
   part(ring,accent,0,0,.62,.44,.44,.58)
   part(lens,light,0,0,.6,.216,.216,.137)
   part(lens,m.white,0,0,.73,.103,.103,.033)
   part(ring,light,0,0,0,1.25,1.25,1.2,0,spin)
   for(const k of [-1,1]){
     if(type===0){
       part(round,body,k*.72,.12,0,.89,.21,.38,k*.33)
       part(round,accent,k*.94,.34,0,.41,.21,.32,k*.97)
       part(round,light,k*.84,.12,.193,.49,.06,.051,k*.33)
     }else if(type===1){
       for(const j of [-1,1]){
         part(round,body,k*.65,j*.49,0,.38,.5,.61,k*j*.64,spin)
         part(round,accent,k*.65,j*.49,.33,.32,.26,.08,k*j*.64,spin)
       }
     }else{
       part(round,m.black,k*.79,0,0,.64,1.31,.89,k*.13)
       part(round,accent,k*.81,.27,.12,.62,.78,.78,k*.13)
       for(let j=0;j<3;j++)part(round,light,k*.79,-.48+j*.11,.46,.4,.045,.04)
       part(round,body,k*.33,.62,-.13,.64,.22,.91,k*.12)
     }
     part(round,light,k*.35,0,.61,.21,.051,.051)
   }
   return {base,blob,shell,spin,accent,light}
 }
 const models=sim.bots.pool.map(build)
 return function update(dt,hero){
   for(const a of sim.bots.pool){
     const {base,blob,shell,spin,light,accent}=models[a.i]
     base.visible=blob.visible=a.active
     if(!a.active)continue
     const charging=a.state==='Engaging',dead=!a.hp
     const r=a.spec.size*(dead?Math.max(.001,1-(a.since/.65)**2):Math.min(1,.15+a.age*3))
     base.position.lerp(a.p,1-Math.exp(-32*dt))
     if(a.age<.1)base.position.copy(a.p)
     base.position.y-=dead?a.since*a.since*3:0
     base.scale.setScalar(r)
     base.rotation.y=Math.atan2(hero.p.x-a.p.x,hero.p.z-a.p.z)
     blob.position.set(a.p.x,a.floor+.024,a.p.z);blob.scale.setScalar(r*1.38)
     shell.rotation.z=T.MathUtils.damp(shell.rotation.z,dead?3.4:a.bank+a.flash*1.9,12,dt)
     shell.rotation.x=a.flash*1.51+Math.sin(a.age*3)*.069
     spin.rotation.z+=dt*(charging?5:.63)
     spin.scale.setScalar(charging?1+.31*Math.sin(a.since*4):1)
     light.color.setHex(charging?0xff1839:a.spec.color).multiplyScalar(charging?7:3)
     accent.emissive.setHex(a.spec.color).multiplyScalar(a.flash*11)
   }
 }
}
