import assert from 'node:assert/strict'
import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {architectureDetails} from '../src/environment/architecture-detail.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const texture=await readFile(new URL('../public/assets/textures/meridian-limestone.png',import.meta.url))
assert.equal(texture.subarray(1,4).toString(),'PNG');assert.equal(texture.readUInt32BE(16),512);assert.equal(texture.readUInt32BE(20),512)
assert(texture.length>30000&&texture.length<400000)
const scene=new T.Scene(),cube=new T.BoxGeometry(),round=new RoundedBoxGeometry(1,1,1,2,.12),cyl=new T.CylinderGeometry(.5,.5,1,16)
const m={limestone:new T.MeshStandardMaterial({color:0xe0d8c9}),detailBronze:new T.MeshStandardMaterial({color:0xb99a62}),detailInk:new T.MeshStandardMaterial({color:0x324455}),bronze:new T.MeshStandardMaterial({color:0xc39859})}
m.detailBronze.userData.minQuality=m.detailInk.userData.minQuality=1
const batches=new Map(),counts=new Map(),dummy=new T.Object3D();let zone
const put=(geo,material,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>{
 assert([x,y,z,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);assert([cube,round,cyl].includes(geo));assert(Object.values(m).includes(material))
 const key=[zone,geo.id,material.id].join('/');if(!batches.has(key))batches.set(key,{geo,material,matrices:[]})
 dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix();batches.get(key).matrices.push(dummy.matrix.clone());counts.set(zone,(counts.get(zone)??0)+1)
 // The new ornament is surface detail only: ground below movement clearance,
 // existing façade/pier surfaces, overhead coffers or attached to case faces.
 if(zone==='city')assert(y+h/2<.05)
 if(zone==='lobby')assert(y-h/2>4.9)
 if(zone==='gallery')assert(Math.abs(x)>3.5||y>-1.5)
}
try{
 architectureDetails({zone:n=>zone=n,m,box:(mat,...a)=>put(cube,mat,...a),put,round,cyl,
   solid(){assert.fail('visual pass must not introduce new collision')},
   plane(){assert.fail('no flat scene planes')}})
 assert.deepEqual([...counts.keys()],['city','tower','lobby','gallery'])
 assert([...counts.values()].every(n=>n>15));assert(batches.size<=30,'bounded extra instanced batches '+batches.size)
 for(const {geo,material,matrices} of batches.values()){
   const mesh=new T.InstancedMesh(geo,material,matrices.length);matrices.forEach((v,i)=>mesh.setMatrixAt(i,v));mesh.computeBoundingBox();assert(mesh.boundingBox.min.toArray().every(Number.isFinite));scene.add(mesh)
 }
 assert(scene.children.some(o=>o.material===m.limestone&&o.geometry===round))
 const visibleLow=scene.children.filter(o=>!o.material.userData.minQuality),visibleMedium=scene.children.length
 assert(visibleLow.length>0&&visibleLow.length<visibleMedium)
 assert(visibleLow.some(o=>o.material===m.limestone))
 console.log('PASS generated 512px albedo, original 3D geometry in four zones, low-quality fallback, no collision edits, '+[...counts.values()].reduce((a,b)=>a+b,0)+' instances in '+batches.size+' extra batches, SHA256 '+createHash('sha256').update(texture).digest('hex'))
}finally{for(const o of scene.children)o.dispose();for(const mtl of Object.values(m))mtl.dispose();cube.dispose();round.dispose();cyl.dispose();scene.clear()}
