import assert from 'node:assert/strict'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {environmentLOD,triangleCount,setEnvironmentLOD} from '../src/rendering/environment-lod.js'
import {tour} from '../src/interactions/tour.js'
const round=new RoundedBoxGeometry(1,1,1,2,.12),cyl=new T.CylinderGeometry(.5,.5,1,32),ball=new T.IcosahedronGeometry(.5,1)
const lods=environmentLOD({round,cyl,ball})
const mat=new T.MeshStandardMaterial()
for(const [full,low] of lods){
 assert(triangleCount(low)<triangleCount(full)*.5)
 const m=new T.InstancedMesh(full,mat,2);m.material=mat;m.userData.environmentLOD={full,low}
 const a=new T.Matrix4().makeTranslation(2,3,4);m.setMatrixAt(0,a);m.setMatrixAt(1,new T.Matrix4().makeScale(2,3,4))
 setEnvironmentLOD(m,0);assert.equal(m.geometry,low);assert.equal(m.material,mat)
 const actual=new T.Matrix4();m.getMatrixAt(0,actual);assert.deepEqual(actual.elements,a.elements)
 for(const quality of [1,2,3]){setEnvironmentLOD(m,quality);assert.equal(m.geometry,full)}
 m.dispose()
}
let writes=0
const panels=[-1,1].map(s=>({s,g:{position:{x:s}},c:{setTranslation(){writes++}}}))
const explore=tour(panels,{door(){}})
explore.reset();assert.equal(writes,2)
for(let i=0;i<900;i++)explore.admit(1/90)
assert(writes<130,'only moving doors update colliders')
const stopped=writes
for(let i=0;i<900;i++)explore.admit(1/90)
assert.equal(writes,stopped)
assert.equal(panels[0].g.position.x,-3.04)
explore.reset();assert.equal(writes,stopped+2);assert.equal(panels[0].g.position.x,-1)
console.log('PASS static low-poly 3D shapes reduce triangles without transforming instances; 900 idle door steps cause zero collider writes')
