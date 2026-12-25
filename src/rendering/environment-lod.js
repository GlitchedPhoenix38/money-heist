import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
// Lower-cost alternatives retain the same 3D volume, surface materials and
// instance matrices. Only Low uses them; Medium/High/Ultra stay unchanged.
export function environmentLOD({round,cyl,ball}){
 return new Map([
  [round,new RoundedBoxGeometry(1,1,1,1,.12)],
  [cyl,new T.CylinderGeometry(.5,.5,1,12)],
  [ball,new T.IcosahedronGeometry(.5,0)]
 ])
}
export function triangleCount(geo){return (geo.index?.count??geo.attributes.position.count)/3}
export function setEnvironmentLOD(mesh,quality){
 const lod=mesh.userData.environmentLOD
 if(!lod)return
 const next=quality===0?lod.low:lod.full
 if(mesh.geometry===next)return
 mesh.geometry=next;mesh.computeBoundingSphere()
}
