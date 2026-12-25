import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

// Retain only two recent miniature pools: enough for fast retries and switching
// adjacent dossiers without accumulating clones across the whole campaign.
export async function collection(scene,def,cfg){
 const models=(await new GLTFLoader().loadAsync('./assets/models/dawn.glb')).scene
 const root=new T.Group(),pools=new Map()
 let pool=new Map()
 scene.add(root);root.visible=false
 const halo=new T.TorusGeometry(1,.013,5,64)
 const brass=new T.MeshBasicMaterial({color:new T.Color(0xffbf6a).multiplyScalar(2.6)})
 const ice=new T.MeshBasicMaterial({color:new T.Color(0x71ffed).multiplyScalar(2)})
 const beacon=new T.PointLight(0xff2445,0,8)
 root.add(beacon)
 const sparks=new T.InstancedMesh(new T.OctahedronGeometry(.024),brass,144),tmp=new T.Object3D()
 sparks.frustumCulled=false;root.add(sparks)
 function select(def){
   reset()
   if(pools.has(def.id)){pool=pools.get(def.id);pools.delete(def.id);pools.set(def.id,pool);return}
   if(pools.size>=2){const [old,evicted]=pools.entries().next().value;for(const a of evicted.values())a.anchor.removeFromParent();pools.delete(old)}
   pool=new Map();pools.set(def.id,pool)
   for(const o of def.objectives.filter(o=>o.model)){
   const anchor=new T.Group(),model=models.getObjectByName(o.model).clone()
   anchor.position.fromArray(o.at);root.add(anchor);anchor.add(model)
   const rings=[.51,.6].map((radius,i)=>{
     const ring=new T.Mesh(halo,o.optional?ice:brass)
     ring.rotation.x=-Math.PI/2;ring.scale.setScalar(radius);ring.position.y=.043+i*.026
     anchor.add(ring);return ring
   })
   anchor.visible=false;pool.set(o.id,{anchor,model,rings,life:0})
   }
 }
 function reset(){
   for(const a of pool.values()){a.life=0;a.anchor.visible=false}
   sparks.count=0;beacon.intensity=0
 }
 function update(dt,t,mission,end){
   const def=mission.def,current=mission.current(),phase=mission.data.phase
   const {actionPhase,finalPhase,finalObject,beaconAt}=def.runtime
   let count=0
   for(const [id,a] of pool){
     const {model,anchor,rings}=a
     const obj=def.objectives.find(o=>o.id===id)
     a.life=Math.max(0,a.life-dt)
     anchor.visible=!!(a.life||mission.available(obj)||end&&id===finalObject)
     if(!anchor.visible)continue
     const u=a.life?1-a.life/.68:0
     model.position.y=1.16+.078*Math.sin(t*2)+u*1.8+(end?1:0)
     model.rotation.set(.14*Math.sin(t),t*.91+u*6,.1*Math.cos(t))
     model.scale.setScalar((1-u*u)*(end?1.85:1))
     for(const [i,r] of rings.entries()){
       r.scale.setScalar((end?1.32:.5)+.09*i+.04*Math.sin(t*3)+u)
       r.position.y=.05+i*.037+(end?1.3+Math.sin(t*2+i):0)
     }
     const n=cfg.fx===0?0:end?144:a.life?54:12
     for(let i=0;i<n&&count<144;i++){
       const h=(i*.618+t*(end?.5:.38))%1,r=(end?1.5:.46)+u*1.2
       tmp.position.copy(anchor.position)
       tmp.position.x+=Math.sin(i*7+t)*r;tmp.position.z+=Math.cos(i*7+t)*r
       tmp.position.y+=h*(end?4:1.55)+u
       tmp.scale.setScalar(Math.sin(h*Math.PI)*(end?2:i%3?.52:1));tmp.updateMatrix()
       sparks.setMatrixAt(count++,tmp.matrix)
     }
   }
   sparks.count=count;sparks.instanceMatrix.needsUpdate=true
   beacon.position.fromArray(current?.at||beaconAt);beacon.position.y+=1.75
   beacon.color.setHex(phase===actionPhase?0xff133a:phase===finalPhase?0xff9a32:0xff513b)
   beacon.intensity=(phase===actionPhase?68:phase===finalPhase?90:12)*(1+(cfg.fx?.15:0)*Math.sin(t*4))
 }
 function dispose(){
   reset();root.removeFromParent();root.clear();pools.clear();pool.clear();sparks.dispose()
   const geometries=new Set([halo,sparks.geometry]),materials=new Set([brass,ice]),textures=new Set()
   models.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of [].concat(o.material??[]))materials.add(m)})
   for(const m of materials){for(const value of Object.values(m))if(value?.isTexture)textures.add(value);m.dispose()}
   for(const g of geometries)g.dispose()
   for(const t of textures)t.dispose()
 }
 select(def)
 return {root,reset,select,update,dispose,take(id){const a=pool.get(id);if(a)a.life=.68}}
}
