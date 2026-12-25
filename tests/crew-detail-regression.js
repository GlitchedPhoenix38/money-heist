import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {attachCrewDetails} from '../src/player/crew-detail.js'
import {skeleton} from '../src/player/crew.js'
import {createWardrobe} from '../src/cast/wardrobe.js'
import {roster} from '../src/cast/roster.js'
async function glb(name){const a=await readFile(new URL('../public/assets/models/'+name+'.glb',import.meta.url));return (await new GLTFLoader().parseAsync(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength),'')).scene}
const root=await glb('wren'),citizen=await glb('citizen')
const joints=[],originalMaterials=new Set(),originalMeshes=[]
root.traverse(o=>{if(o.isBone)joints.push(o.name);if(o.isMesh){originalMaterials.add(o.material.name);originalMeshes.push(o)}})
const added=attachCrewDetails(root);assert.equal(added.length,4);assert.deepEqual(attachCrewDetails(root),[])
assert(added.every(m=>m.isMesh&&!m.isSkinnedMesh&&m.parent.isBone&&originalMaterials.has(m.material.name)&&m.geometry.boundingBox))
const triangles=added.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)
assert(triangles<2200,'bounded new mesh detail '+triangles)
const rest=root.getObjectByName('Meridian memory crest')
root.updateMatrixWorld(true);const before=new T.Vector3();rest.geometry.boundingBox.getCenter(before);rest.localToWorld(before)
assert(before.z<-.19&&before.y>1.21&&before.y<1.52)
const actor=skeleton(root,0,true)
for(let i=0;i<90;i++)actor.animate(1/90,3.28,false,true,0,.8,false)
root.updateMatrixWorld(true);const after=new T.Vector3();rest.geometry.boundingBox.getCenter(after);rest.localToWorld(after);assert(before.distanceTo(after)>.003)
for(const input of [[0,false,true,0,0,true],[3.28,false,true,0,1,false],[6.42,false,true,0,-1,false],[1.54,true,true,0,0,false],[2,false,false,4,0,false],[0,false,true,-3,0,false]]){
 for(let i=0;i<20;i++)actor.animate(1/90,...input)
 root.updateMatrixWorld(true);root.traverse(o=>{if(o.isBone||o.userData.crewDetail)assert(o.matrixWorld.elements.every(Number.isFinite))})
}
const actual=[];root.traverse(o=>{if(o.isBone)actual.push(o.name)});assert.deepEqual(actual,joints)
const wardrobe=createWardrobe(root,citizen),d=roster().find(x=>x.id==='lumen'),lumen=wardrobe.make(d)
try{
 const details=[];lumen.root.traverse(o=>{if(o.userData.crewDetail)details.push(o)})
 assert.equal(details.length,4);assert(details.filter(o=>o.material.name==='Champagne').every(o=>o.material.color.getHex()===d.edge))
 const civilian=wardrobe.make(roster().find(x=>!x.crew));let civilianDetails=0;civilian.root.traverse(o=>{if(o.userData.crewDetail)civilianDetails++});assert.equal(civilianDetails,0)
 console.log('PASS original skinned crew joints and role palette retained; '+triangles+' real accessory triangles in four mesh batches, animated finite poses, no civilian leakage')
}finally{wardrobe.dispose();for(const m of added)m.geometry.dispose()}
