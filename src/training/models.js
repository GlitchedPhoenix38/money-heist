import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {kits,units} from './config.js'
import {effectTier} from './effects.js'

export async function gear(root,cfg){
 const mount=new T.Group(),tip=new T.Object3D(),loader=new GLTFLoader()
 const models=await Promise.all(kits.map(async k=>{
   const model=(await loader.loadAsync('./assets/models/'+k.name.toLowerCase()+'.glb')).scene
   const lights=new Set()
   model.traverse(o=>{
     if(!o.isMesh)return
     for(const mat of Array.isArray(o.material)?o.material:[o.material]){
       if(!mat.name.endsWith('Light')||!mat.emissive)continue
       mat.color.setHex(k.color);mat.emissive.setHex(k.color);mat.emissiveIntensity=2.25
       lights.add(mat)
     }
   })
   return {model,lights}
 }))
 mount.add(...models.map(a=>a.model),tip)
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
   models.forEach(({model:o,lights},i)=>{
     o.visible=s.slot===i
     if(!o.visible)return
     o.rotation.z=s.time*[1.35,3,-.76][i]+(s.charge?6.28*(1-s.charge/s.kit.charge):0)
     o.scale.setScalar(1-.68*Math.sin(Math.PI*s.swap/.37)+s.kick*.09)
     // Read the existing energy/recharge state rather than inventing a
     // separate charge timer. Device pivot, spin, scale and emitter tip stay put.
     const remaining=T.MathUtils.clamp(s.ammo[s.slot]/s.kit.capacity,0,1)
     const progress=s.charge?1-s.charge/s.kit.charge:1
     const luminance=s.charge ? .72+1.53*progress : remaining ? .92+1.33*remaining : .55
     const bright=Math.min(3.1,luminance+(effectTier(cfg)?s.kick*.65:0))
     for(const mat of lights)mat.emissiveIntensity=bright
   })
   tip.getWorldPosition(origin)
 }}
}

export function drones(group,sim,m,cfg){
 const round=new RoundedBoxGeometry(1,1,1,2,.15)
 const ring=new T.TorusGeometry(.59,.047,6,36)
 // Readable segmented charging cue; no new hitbox, attack timing or AI.
 const chargeArc=new T.RingGeometry(.71,.75,24,1,0,Math.PI*.49)
 const color=new T.Color(),hitWhite=new T.Color(0xfff5e8),desired=new T.Vector3()
 const lens=new T.SphereGeometry(1,20,12)
 const body=m.p(0xeae6d9,.28,.49)
 const shadow=new T.PlaneGeometry(2.55,1.66)
 const metal=m.p(0xa3b2be,.32,.68),trim=m.p(0x35424d,.41,.42)
 // Immutable meshes shared by archetype, grouped by material and moving
 // parent. Each drone still has its own accent, emitter and charge cue.
 const templates=new Map(),pose=new T.Object3D()
 function geometryFor(type){
   if(templates.has(type))return templates.get(type)
   const batches=new Map()
   function part(g,role,x,y,z,w,h,d,angle=0,parent='shell'){
     pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(0,0,angle);pose.updateMatrix()
     const geo=g.index?g.toNonIndexed():g.clone()
     geo.applyMatrix4(pose.matrix)
     // These untextured materials need only position and normal. Match
     // attributes across the box, sphere and torus before merging.
     for(const key of Object.keys(geo.attributes))if(key!=='position'&&key!=='normal')geo.deleteAttribute(key)
     const key=parent+':'+role
     if(!batches.has(key))batches.set(key,{parent,role,parts:[]})
     batches.get(key).parts.push(geo)
   }
   // Preserve the original core, lens, spinning ring and silhouettes.
   part(lens,'black',0,0,0,.58,.55,.57)
   part(lens,'body',0,.13,-.06,.63,.47,.54)
   part(lens,'black',0,0,.29,.59,.389,.38)
   part(ring,'accent',0,0,.62,.44,.44,.58)
   part(lens,'light',0,0,.6,.216,.216,.137)
   part(lens,'white',0,0,.73,.103,.103,.033)
   part(ring,'light',0,0,0,1.25,1.25,1.2,0,'spin')
   // Recessed optical collar, faceplate seam and rear service panel.
   part(ring,'metal',0,0,.596,.52,.52,.36)
   part(ring,'trim',0,0,.545,.59,.59,.48)
   part(round,'trim',0,.14,-.51,.34,.28,.105)
   for(let j=-1;j<=1;j++)part(round,'metal',j*.084,.14,-.568,.042,.17,.035)
   part(round,'black',0,.508,-.035,.30,.105,.29)
   part(round,'metal',0,.571,-.035,.18,.032,.19)
   for(const k of [-1,1]){
     part(round,'metal',k*.43,.16,.554,.085,.045,.029,-k*.42)
     part(round,'trim',k*.35,.0,.563,.255,.11,.078)
     if(type===0){
       // Scout: lightweight swept wings, thin leading-edge inlays
       // and a separate inset fin surface.
       part(round,'body',k*.72,.12,0,.89,.21,.38,k*.33)
       part(round,'accent',k*.94,.34,0,.41,.21,.32,k*.97)
       part(round,'light',k*.84,.12,.193,.49,.06,.051,k*.33)
       part(round,'trim',k*.70,.157,.173,.65,.11,.080,k*.33)
       part(round,'metal',k*.69,.193,.206,.45,.032,.028,k*.33)
       part(round,'black',k*.94,.34,.154,.30,.13,.054,k*.97)
       part(round,'metal',k*.96,.38,.188,.18,.04,.027,k*.97)
     }else if(type===1){
       // Standard: rotating actuator pods with inset circular hubs.
       for(const j of [-1,1]){
         const angle=k*j*.64
         part(round,'body',k*.65,j*.49,0,.38,.5,.61,angle,'spin')
         part(round,'accent',k*.65,j*.49,.33,.32,.26,.08,angle,'spin')
         part(round,'trim',k*.65,j*.49,-.286,.27,.37,.09,angle,'spin')
         part(ring,'metal',k*.65,j*.49,.372,.18,.18,.32,0,'spin')
         part(lens,'black',k*.65,j*.49,.373,.087,.087,.025,0,'spin')
         part(lens,'light',k*.65,j*.49,.397,.052,.052,.018,0,'spin')
       }
     }else{
       // Heavy: reinforced cheek plating, framed cooling banks and
       // recessed shoulder hardware instead of additional appendages.
       part(round,'black',k*.79,0,0,.64,1.31,.89,k*.13)
       part(round,'accent',k*.81,.27,.12,.62,.78,.78,k*.13)
       part(round,'trim',k*.79,-.371,.439,.47,.37,.085)
       for(let j=0;j<3;j++)part(round,'light',k*.79,-.48+j*.11,.486,.4,.045,.04)
       part(round,'body',k*.33,.62,-.13,.64,.22,.91,k*.12)
       part(round,'metal',k*.79,.275,.516,.395,.43,.055,k*.13)
       part(round,'trim',k*.79,.275,.548,.30,.32,.034,k*.13)
       part(round,'metal',k*.79,.49,.543,.21,.044,.038,k*.13)
       part(round,'metal',k*.33,.62,.337,.36,.12,.045,k*.12)
     }
     part(round,'light',k*.35,0,.61,.21,.051,.051)
   }
   const meshes=[]
   for(const {parent,role,parts} of batches.values()){
     const geometry=mergeGeometries(parts)
     if(geometry){
       parts.forEach(g=>g.dispose())
       meshes.push({geometry,parent,role})
     }else{
       // Retain the transformed pieces if a geometry cannot be merged.
       for(const geometry of parts)meshes.push({geometry,parent,role})
     }
   }
   templates.set(type,meshes)
   return meshes
 }
 function build(a){
   const base=new T.Group(),shell=new T.Group(),spin=new T.Group()
   const type=units.indexOf(a.spec)
   const accent=m.p(a.spec.color,.31,.47),light=m.light(a.spec.color,3)
   const mats={black:m.black,white:m.white,body,accent,light,metal,trim}
   const blob=new T.Mesh(shadow,m.blob);blob.rotation.x=-Math.PI/2
   group.add(base,blob);base.add(shell);shell.add(spin);base.visible=blob.visible=false
   const cue=new T.Group(),arcs=[]
   const cueMaterial=new T.MeshBasicMaterial({color:0xff5c66,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
   cue.position.z=.88;base.add(cue);cue.visible=false
   for(let i=0;i<3;i++){
     const arc=new T.Mesh(chargeArc,cueMaterial)
     arc.rotation.z=-Math.PI/2+i*Math.PI*2/3
     cue.add(arc);arcs.push(arc)
   }
   for(const {geometry,parent,role} of geometryFor(type)){
     (parent==='spin'?spin:shell).add(new T.Mesh(geometry,mats[role]))
   }
   return {base,blob,shell,spin,accent,light,cue,arcs,cueMaterial}
 }
 const models=sim.bots.pool.map(build)
 return function update(dt,hero){
   const tier=effectTier(cfg)
   for(const a of sim.bots.pool){
     const {base,blob,shell,spin,light,accent,cue,arcs,cueMaterial}=models[a.i]
     base.visible=blob.visible=a.active
     if(!a.active)continue
     const charging=a.state==='Engaging',dead=!a.hp
     // Match the existing Engaging phase in opponents.js. The simulation
     // owns the .71-second transition, including interruptions on a hit.
     const charge=charging&&!dead?T.MathUtils.clamp(a.since/.71,0,1):0
     const hit=T.MathUtils.clamp(a.flash/.18,0,1)
     const r=a.spec.size*(dead?Math.max(.001,1-(a.since/.65)**2):Math.min(1,.15+a.age*3))
     desired.copy(a.p);desired.y-=dead?a.since*a.since*3:0
     base.position.lerp(desired,1-Math.exp(-32*dt))
     if(a.age<.1){
       base.position.copy(desired);shell.rotation.set(0,0,0)
       spin.rotation.z=a.i*.63;spin.scale.setScalar(1)
     }
     base.scale.setScalar(r)
     base.rotation.y=Math.atan2(hero.p.x-a.p.x,hero.p.z-a.p.z)
     blob.position.set(a.p.x,a.floor+.024,a.p.z);blob.scale.setScalar(r*1.38)
     shell.rotation.z=T.MathUtils.damp(shell.rotation.z,dead?3.4:a.bank+a.flash*1.9,12,dt)
     shell.rotation.x=a.flash*1.51+Math.sin(a.age*3)*.069
     spin.rotation.z+=dt*(dead ? .05 : charging ? T.MathUtils.lerp(1.2,5,charge):.63)
     spin.scale.setScalar(T.MathUtils.damp(spin.scale.x,charging?1+.16*charge:1,12,dt))
     cue.visible=charging&&!dead
     if(cue.visible){
       cue.scale.setScalar(T.MathUtils.lerp(1.24,.91,charge))
       cue.rotation.z=tier ? .18*charge : 0
       cueMaterial.opacity=.43+.49*charge
       for(let i=0;i<arcs.length;i++)arcs[i].visible=i===0||charge>=i/3
     }
     color.setHex(charging?0xff354d:a.spec.color).lerp(hitWhite,hit*.29)
     const energy=dead?Math.max(.07,.65*(1-a.since/.65)):
       charging?(tier?2.55+1.45*charge:2.1+.7*charge):(tier?2.8:2.15)+hit*.45
     light.color.copy(color).multiplyScalar(energy)
     accent.emissive.setHex(a.spec.color).multiplyScalar((dead ? .3 : 1)*hit*1.7)
   }
 }
}
