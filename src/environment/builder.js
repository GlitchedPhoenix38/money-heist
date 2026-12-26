import * as T from 'three'
import {environmentLOD,triangleCount} from '../rendering/environment-lod.js'
import {spatialBatches,instanceTint} from '../rendering/spatial-batches.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {materials,canvas,rand,instanceSurfaceUV} from '../rendering/materials.js'
export function builder(scene,physics){
 const m=materials(), batches=new Map(),dummy=new T.Object3D()
 const cube=new T.BoxGeometry(),round=new RoundedBoxGeometry(1,1,1,2,.12),cyl=new T.CylinderGeometry(.5,.5,1,32),ball=new T.IcosahedronGeometry(.5,1),plane=new T.PlaneGeometry()
 const lods=environmentLOD({round,cyl,ball})
 const groups={}
 let group
 function zone(name){
   if(!groups[name]){groups[name]=new T.Group();scene.add(groups[name])}
   group=groups[name]
 }
 function put(geo,mat,x,y,z,w,h,d,ry=0,rx=0,rz=0){
   const key=[geo.id,mat.id,group.id].join('/')
   if(!batches.has(key))batches.set(key,{geo,mat,group,ms:[]})
   dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix()
   batches.get(key).ms.push(dummy.matrix.clone())
 }
 function box(mat,...a){put(cube,mat,...a)}
 function solid(mat,x,y,z,w,h,d){box(mat,x,y,z,w,h,d);return physics.box(x,y,z,w,h,d)}
 function shadow(x,y,z,w,d){put(plane,m.blob,x,y+.013,z,w,d,1,0,-Math.PI/2)}
 function sign(txt,x,y,z,w,h,ry=0,color='#ffdda2'){
   const map=canvas(1024,Math.round(1024*h/w),(c,W,H)=>{
    c.fillStyle=color;c.font='bold '+Math.round(H*.83)+'px Bahnschrift, Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(txt,W/2,H*.55,W)
   })
   put(plane,new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false}),x,y,z,w,h,1,ry)
 }
 function emblem(x,y,z,s){
   for(const a of [-1,1])for(let i=0;i<3;i++)
    box(m.bronze,x+a*s*(.22+i*.17),y-i*s*.12,z,s*.092,s*.89,.085,0,0,a*.53)
 }
 const leaf=new T.PlaneGeometry(1,1,4,9)
 const pos=leaf.attributes.position
 for(let i=0;i<pos.count;i++){
   const u=pos.getX(i),h=pos.getY(i)+.5
   pos.setXYZ(i,u*Math.sin(Math.PI*h)**.8,h-.51*h**3,.76*h**2+.059*Math.abs(u))
 }
 leaf.computeVertexNormals()
 const greens=[0x356535,0x728239,0x294d34].map(color=>new T.MeshStandardMaterial({color,roughness:.59,side:T.DoubleSide}))
 function plant(x,y,z,s=1){
   put(cyl,m.onyx,x,y+.32*s,z,.7*s,.64*s,.7*s)
   put(cyl,m.bronze,x,y+.61*s,z,.72*s,.045,.72*s)
   shadow(x,y,z,1.7*s,1.7*s);physics.box(x,y+.38*s,z,.65*s,.76*s,.65*s)
   for(let i=0;i<22;i++){
    let a=i*2.4,r=(.07+rand()*.29)*s
    put(leaf,greens[i%3],x+Math.sin(a)*r*.38,y+s*.64,z+Math.cos(a)*r*.38,.23*s,(1+rand()*1.64)*s,.19*s+r*2,a,-.11)
   }
 }
 function finish(){
   for(let {geo,mat,group,ms} of batches.values()){
    // Three's Material.clone copies userData but not onBeforeCompile;
    // restore the standard world UV transform for such authored clones.
    if(mat.userData.worldSurfaceUV&&mat.onBeforeCompile===T.Material.prototype.onBeforeCompile)mat.onBeforeCompile=instanceSurfaceUV
    // Dense tiny opaque boxes are much cheaper per instance than extra draw
    // calls. Keep them in coarser neighborhoods, and reserve sparse splits
    // for geometry/foliage expensive enough to benefit from tighter bounds.
    const triangles=triangleCount(geo)
    const cheap=triangles<=12&&!mat.transparent&&mat.alphaTest===0
    for(const cell of spatialBatches(ms,cheap?36:24,cheap?144:96,triangles>=64||mat.alphaTest>0)){
     const o=new T.InstancedMesh(geo,mat,cell.length)
     // Preserve authored transforms/colliders; static material variation
     // stays within this one instanced draw instead of singleton material IDs.
     const tint=mat.userData.instanceTint??0
     const color=tint?new T.Color():null
     cell.forEach((v,i)=>{
       o.setMatrixAt(i,v)
       if(color){const shade=instanceTint(v,tint);o.setColorAt(i,color.setRGB(shade,shade,shade))}
     })
     o.instanceMatrix.needsUpdate=true
     if(o.instanceColor)o.instanceColor.needsUpdate=true
     if(lods.has(geo))o.userData.environmentLOD={full:geo,low:lods.get(geo)}
     o.computeBoundingSphere()
     o.castShadow=!mat.transparent&&!mat.isMeshBasicMaterial;o.receiveShadow=true;group.add(o)
    }
   }
   return groups
 }
 return {m,box,solid,put,round,cyl,ball,plane,shadow,sign,plant,emblem,zone,finish,physics,scene}
}