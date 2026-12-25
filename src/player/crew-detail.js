import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Original Art Deco memory crest and small decorative cuff inlays. These are
// actual bevelled meshes attached to the existing joints, not decals or
// billboard art. They reuse original material names so crew palette cloning,
// original wardrobe variations and the existing rig all remain authoritative.
export function attachCrewDetails(root){
 const bones=new Map(),materials=new Map()
 root.updateMatrixWorld(true)
 root.traverse(o=>{if(o.isBone)bones.set(o.name,o);if(o.isMesh&&o.material?.name)materials.set(o.material.name,o.material)})
 if(!['spine','foreL','foreR'].every(n=>bones.has(n))||!['Cordura','Champagne'].every(n=>materials.has(n)))return []
 if(root.getObjectByName('Meridian memory crest'))return []
 const batches=new Map(),q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3(1,1,1),matrix=new T.Matrix4()
 function add(boneName,materialName,geometry,position,rotation=[0,0,0],name=''){
   const bone=bones.get(boneName),material=materials.get(materialName)
   if(!bone||!material){geometry.dispose();return}
   p.fromArray(position);bone.worldToLocal(p);q.setFromEuler(new T.Euler(...rotation))
   // The original bone rest axes are identity in exported glTF.
   matrix.compose(p,q,s);geometry.applyMatrix4(matrix)
   const g=geometry.index?geometry.toNonIndexed():geometry
   if(g!==geometry)geometry.dispose()
   const key=boneName+'/'+materialName
   const batch=batches.get(key)??{bone,material,parts:[],name:name||'Meridian cuff detail'}
   batch.parts.push(g);batches.set(key,batch)
 }
 const shield=new T.Shape()
 shield.moveTo(0,.092);shield.lineTo(.079,.047);shield.lineTo(.073,-.047);shield.lineTo(0,-.085);shield.lineTo(-.073,-.047);shield.lineTo(-.079,.047);shield.closePath()
 const crest=scale=>{const g=new T.ExtrudeGeometry(shield,{depth:.008,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2,steps:1});g.scale(scale,scale,1);g.translate(0,0,-.004);return g}
 // Rear face is -Z in the model's rest space. Brass bevel plus dark recessed
 // core; the fan is three-dimensional and shares the original edge tint.
 add('spine','Champagne',crest(1),[0,1.36,-.205],[0,Math.PI,0],'Meridian memory crest')
 add('spine','Cordura',crest(.82),[0,1.36,-.218],[0,Math.PI,0],'Meridian crest inlay')
 for(let i=-2;i<=2;i++){
   const angle=i*.34,x=.035*Math.sin(angle),y=1.355+.035*Math.cos(angle)
   add('spine','Champagne',new T.BoxGeometry(.009,.064,.009),[x,y,-.231],[0,0,-angle],'Meridian memory crest')
 }
 add('spine','Champagne',new T.CylinderGeometry(.017,.017,.009,12),[0,1.333,-.231],[Math.PI/2,0,0],'Meridian memory crest')
 for(const [side,joint] of [[-1,'foreL'],[1,'foreR']]){
   // Thin decorative cuff piping is outside the suit surface, safely above
   // the glove hinge. No joints, equipment mounts or physical rules change.
   for(let i=0;i<3;i++)add(joint,'Champagne',new T.BoxGeometry(.007,.011,.043),[side*.385,.94+i*.015,.028],[0,0,side*.12])
 }
 const result=[]
 for(const {bone,material,parts,name} of batches.values()){
   const geometry=mergeGeometries(parts,false);parts.forEach(g=>g.dispose());if(!geometry)throw Error('Crew detail geometry merge failed')
   geometry.computeBoundingBox();geometry.computeBoundingSphere()
   const mesh=new T.Mesh(geometry,material);mesh.name=name;mesh.userData.crewDetail=true
   mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;bone.add(mesh);result.push(mesh)
 }
 return result
}
