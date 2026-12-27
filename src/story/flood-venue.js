import * as T from 'three'
import {builder} from '../environment/builder.js'
import {storyAnchors} from './flood-dividend.js'

/** Walkable printworkers' hall and connected waterfront. All authored
 * procedural meshes, using the existing PBR/material and instance pipeline. */
export function floodVenue(scene,phys){
 const b=builder(scene,phys),m=b.m
 const wall=m.limestone,trim=m.black
 b.zone('club')
 b.solid(m.stone,0,-.2,-8,18,.4,28)
 b.solid(m.stone,-9,2.8,-8,.45,5.6,28)
 b.solid(m.stone,9,2.8,-8,.45,5.6,28)
 b.solid(m.stone,0,2.8,6.3,18,5.6,.5)
 // Open exit at the rear; no false collision across doorway.
 for(const x of [-5.1,5.1])b.solid(wall,x,2.8,-22,7.7,5.6,.4)
 b.box(wall,0,4.95,-22,3.2,1.3,.4)
 b.box(trim,0,5.65,-8,18,.3,28)
 for(let x=-6;x<=6;x+=6)for(let z=-19;z<6;z+=5.5){
  b.box(trim,x,5.3,z,.22,.32,5.4)
  b.box(m.steel,x,5.45,z,1.25,.23,.28)
 }
 for(let z=-19;z<=4;z+=5.5)for(const sign of [-1,1]){
  const x=sign*8.74
  b.box(m.wood,x,1.05,z,.12,2.1,4.9)
  b.box(m.facade,x,3.5,z,.1,2.1,3.5)
  for(const dz of [-1.75,0,1.75])b.box(m.black,x-sign*.13,3.5,z+dz,.16,2.3,.09)
  b.box(m.black,x-sign*.13,3.5,z,.17,.08,3.6)
 }
 for(let z=-19;z<6;z+=4.3){
  b.box(m.black,0,5.25,z,4,.18,.18)
  b.box(m.warm,0,5.14,z,3.5,.12,.20)
 }
 // Floor seams, industrial columns and furniture — collision only on actual obstacles.
 for(let z=-21;z<6;z+=2)b.box(m.detailInk,0,.009,z,17.5,.008,.018)
 for(const x of [-8.25,8.25])for(const z of [-18,-9,0]){
  b.solid(m.black,x,2.65,z,.4,5.3,.4)
  b.box(m.bronze,x,.22,z,.65,.44,.65)
 }
 function table(x,z,w,d){
  b.solid(m.wood,x,.88,z,w,.13,d)
  for(const a of [-1,1])for(const c of [-1,1])b.box(m.black,x+a*(w/2-.14),.42,z+c*(d/2-.13),.12,.82,.12)
 }
 function shelf(x,z){
  b.solid(m.black,x,1.3,z,1.4,2.6,.62)
  for(let h=.4;h<2.6;h+=.58){
   b.box(m.wood,x,h,z,1.42,.09,.67)
   for(let j=0;j<3;j++)b.box(j%2?m.ivory:m.sofa,x+(j-1)*.39,h+.2,z,.32,.33,.4)
  }
 }
 table(-3.7,4.15,2.4,1.5)
 b.box(m.ivory,-3.7,.965,4.55,.56,.028,.72)
 b.box(m.detailInk,-3.7,.984,4.57,.38,.006,.12)
 b.sign('CLOSURE AUCTION',-3.7,1.24,4.12,2.2,.22)
 for(const x of [-6.2,-3.7,-1.2])shelf(x,5.95)
 table(4.05,-12.2,3.5,1.8)
 b.box(m.onyx,4.05,1.04,-12.15,1.6,.055,1.05)
 b.box(m.black,4.6,1.12,-12.04,.46,.24,.35)
 b.box(m.warm,4.6,1.25,-12.03,.15,.035,.12)
 b.sign('DISPATCH / ADA VENN',4.0,1.35,-12.19,2.7,.25)
 table(-6.75,-4.45,1.8,1.05)
 b.sign('SUPPLIES',-6.7,1.38,-4.42,1.5,.25)
 // abstract demonstration apparatus, no operational mechanical detail
 b.solid(m.black,5.6,.67,-7.7,2.4,1.34,1.6)
 b.box(m.steel,5.6,1.49,-7.7,2.44,.25,1.65)
 for(const x of [4.6,6.6])b.solid(m.black,x,2.22,-7.7,.24,1.68,1.55)
 b.box(m.black,5.6,3.08,-7.7,2.5,.44,1.7)
 b.sign('PRACTICE STAND',5.6,3.33,-6.82,2.35,.3)
 b.solid(m.wood,-6.8,.45,-11.25,2.1,.9,.75)
 for(let x=-7.8;x<-5.8;x+=.55)b.box(m.sofa,x,.95,-11.25,.52,.12,.8)
 b.sign('PRINTWORKERS UNION',0,3.7,-21.70,6,.75)
 b.sign('ORRA     /     LAST FERRY',0,2.7,-21.68,5.7,.35)
 // Waterfront shares the same coordinate system and exit: no menu reset.
 b.zone('landing')
 b.solid(m.stone,0,-.2,-25,18,.4,6)
 b.solid(m.wood,0,-.2,-29,5,.4,5.7)
 for(const x of [-2.6,2.6])b.solid(m.black,x,.53,-28,.10,1.07,7)
 b.solid(m.stone,-7.8,.43,-26,2.4,.86,4)
 b.solid(m.stone,7.8,.43,-26,2.4,.86,4)
 b.solid(m.black,0,.56,-31.9,5,1.12,.18)
 b.sign('MUTUAL RESERVE',0,1.65,-34,5,.55)
 // distant bank outline, canal and warm windows
 b.box(m.facade,0,-.34,-50,42,.15,42)
 b.box(wall,0,4.25,-42,17,8.5,5)
 b.box(m.bronze,0,8.6,-42,18,.45,5.9)
 for(let x=-6;x<=6;x+=3){
  b.box(m.warm,x,5.6,-39.42,1.6,2.5,.08)
  b.box(m.black,x,5.6,-39.31,.08,2.5,.12)
  b.box(wall,x,2,-39.3,.42,4,.55)
 }
 b.sign('MUTUAL RESERVE',0,7.5,-39.35,10,.65)
 for(const x of [-8,8])for(const z of [-26,-29]){
  b.box(m.black,x,1.9,z,.13,3.8,.13)
  b.box(m.warm,x,3.7,z,.42,.38,.42)
 }
 // block running off the dock; colliders are physical railings or exterior walls.
 b.solid(m.black,-9,.6,-25,.25,1.2,6);b.solid(m.black,9,.6,-25,.25,1.2,6)
 const groups=b.finish()
 const lights=[]
 function light(c,i,r,x,y,z){const a=new T.PointLight(c,i,r);a.position.set(x,y,z);scene.add(a);lights.push(a)}
 for(let z=-19;z<6;z+=6)light(0xffc58e,28,11,0,4.7,z)
 light(0xb1d6ff,30,13,0,3.5,-25)
 const box=new T.Mesh(new T.BoxGeometry(.52,.31,.38),m.wood)
 box.position.set(-6.75,1.08,-4.45);box.castShadow=true;box.receiveShadow=true;scene.add(box)
 const strip=new T.Mesh(new T.BoxGeometry(.56,.035,.4),m.bronze);strip.position.y=.17;box.add(strip)
 // Entirely fictional safe-stop training indicator. It shows the running
 // state and a clear call to stop, without simulating any real machinery.
 const practice=new T.Group();practice.position.set(5.6,2.38,-6.83)
 const practiceFace=new T.Mesh(new T.TorusGeometry(.48,.035,8,36),new T.MeshBasicMaterial({color:0x7ba4b6}))
 practice.add(practiceFace)
 const indicator=new T.Mesh(new T.BoxGeometry(.62,.075,.075),new T.MeshBasicMaterial({color:0xf9bd58}))
 practice.add(indicator);scene.add(practice)
 const marker=new T.Group()
 const ring=new T.Mesh(new T.TorusGeometry(.61,.026,8,48),new T.MeshBasicMaterial({color:0xf7c86b}))
 ring.rotation.x=-Math.PI/2;marker.add(ring)
 const gem=new T.Mesh(new T.OctahedronGeometry(.16),new T.MeshBasicMaterial({color:0xffd481}))
 gem.position.y=1.42;marker.add(gem);scene.add(marker)
 const pos=new T.Vector3()
 function point(id){const a=storyAnchors[id];return a?pos.fromArray(a):null}
 function restoreSupply(delivered){
  box.position.set(delivered?-6.2:-6.75,delivered?.9:1.08,delivered?-11.25:-4.45);box.rotation.y=0
 }
 function update(target,t,carry,hero,running=false,drillTime=0,stopCall=false,stopped=false){
  indicator.rotation.z=running?drillTime*3:0
  indicator.material.color.setHex(stopped?0x80d9ae:stopCall?0xf66157:0xf9bd58)
  practiceFace.material.color.setHex(stopped?0x80d9ae:running?0xf4c175:0x7ba4b6)
  const at=point(target)
  marker.visible=!!at
  if(at){marker.position.copy(at);ring.position.y=.045;gem.position.y=1.4+.12*Math.sin(t*2.7);gem.rotation.y=t}
  if(carry){
   const v=new T.Vector3(0,.98,.52).applyAxisAngle(new T.Vector3(0,1,0),hero.rig.rotation.y)
   box.position.copy(hero.p).add(v);box.rotation.y=hero.rig.rotation.y
  }
 }
 return {groups,point,update,restoreSupply,box,marker,dispose(){for(const l of lights)l.removeFromParent();for(const group of [marker,practice]){group.removeFromParent();group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}})}}}
}
