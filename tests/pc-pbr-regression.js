import assert from 'node:assert/strict'
import * as T from 'three'
import {surfacePixels,limestoneSurfacePixels,instanceSurfaceUV} from '../src/rendering/materials.js'
import {spatialBatches,instanceTint} from '../src/rendering/spatial-batches.js'
import {builder} from '../src/environment/builder.js'
import {city,vegetation} from '../src/environment/city.js'
import {bank} from '../src/environment/bank.js'
import {lantern} from '../src/environment/lantern.js'
import {facility} from '../src/training/facility.js'
import {meridian} from '../src/environment/meridian.js'
import {asterCourt} from '../src/environment/aster.js'
import {dawnwaterWalk} from '../src/environment/dawnwater.js'
import {roseCourt} from '../src/environment/masquerade.js'
import {glassEmpireTower} from '../src/environment/glass-empire.js'
import {belowMeridianAnnex} from '../src/environment/below-meridian.js'
import {copperWorks} from '../src/environment/workshop.js'
import {tideTerminal} from '../src/environment/black-tide.js'
import {architectAnnex} from '../src/environment/architect.js'
import {eclipseAnnex} from '../src/environment/eclipse.js'
import {architectureDetails} from '../src/environment/architecture-detail.js'

function validateNormals(data){
 for(let p=0;p<data.length;p+=4){
   const length=Math.hypot(...Array.from(data.subarray(p,p+3),v=>v/127.5-1))
   assert(Math.abs(length-1)<.012,'tangent normal is normalized after 8-bit encoding')
   assert(data[p+2]>=127&&data[p+3]===255)
 }
}
for(const kind of ['stone','wood','marble','cloth','metal']){
 const one=surfacePixels(kind,128),two=surfacePixels(kind,128)
 assert.deepEqual(one,two,'asset pixels must be reproducible independently of world random draw order')
 assert.equal(one.rgb.length,128*128*4)
 validateNormals(one.normal)
 const ao=new Set(),roughness=new Set(),metalness=new Set()
 for(let p=0;p<one.orm.length;p+=4){
   ao.add(one.orm[p]);roughness.add(one.orm[p+1]);metalness.add(one.orm[p+2])
   assert.equal(one.orm[p+3],255)
   assert.equal(one.rgb[p+3],255)
 }
 assert(ao.size>1,kind+' AO varies spatially')
 assert(roughness.size>1,kind+' roughness varies spatially')
 if(kind==='metal')assert([...metalness].every(v=>v>=190)&&metalness.size>1)
 else assert.deepEqual([...metalness],[0],kind+' is dielectric, not incorrectly metallic')
}
const image=new Uint8ClampedArray(5*5*4).fill(180)
for(let i=3;i<image.length;i+=4)image[i]=255
image[(2*5+2)*4]=image[(2*5+2)*4+1]=image[(2*5+2)*4+2]=70
const limestone=limestoneSurfacePixels(image,5,5)
validateNormals(limestone.normal)
assert(limestone.orm[(2*5+2)*4]<limestone.orm[0])
assert(limestone.orm[(2*5+2)*4+1]>limestone.orm[1])
assert.equal(limestone.orm[(2*5+2)*4+2],0)
const shader={vertexShader:T.ShaderLib.standard.vertexShader};instanceSurfaceUV(shader)
for(const [name,key] of [['Map','MAP'],['NormalMap','NORMALMAP'],['RoughnessMap','ROUGHNESSMAP'],['MetalnessMap','METALNESSMAP'],['AoMap','AOMAP'],['EmissiveMap','EMISSIVEMAP']])
 assert(shader.vertexShader.includes('#ifdef USE_'+key+'\n  v'+name+'Uv*=tiles;'))

// Sparse geometry previously drew one broad batch even if left/right
// neighborhoods were behind the camera. Revised grouping keeps them local.
const sparse=Array.from({length:120},(_,i)=>{
 const j=i%12,g=Math.floor(i/12),col=g%5,row=Math.floor(g/5)
 return new T.Matrix4().makeTranslation((col-2)*40+j*.3,0,row*110)
})
const batches=spatialBatches(sparse)
assert(batches.length>=2&&batches.length<=8)
assert.equal(batches.flat().length,sparse.length)
assert.deepEqual(new Set(batches.flat()),new Set(sparse))
const shades=sparse.map(m=>instanceTint(m,.11))
assert(shades.every(x=>x>=.89&&x<=1))
assert(new Set(shades).size>100)
assert.deepEqual([...sparse].reverse().map(m=>instanceTint(m,.11)).reverse(),shades)

function oldBatches(matrices,cellSize=24,minCount=96){
 if(matrices.length<minCount)return [matrices]
 const cells=new Map()
 for(const matrix of matrices){
   const e=matrix.elements,key=Math.floor(e[12]/cellSize)+'/'+Math.floor(e[14]/cellSize)
   if(!cells.has(key))cells.set(key,[])
   cells.get(key).push(matrix)
 }
 if(cells.size<3)return [matrices]
 const result=[],sparse=[]
 for(const cell of cells.values())if(cell.length>=16)result.push(cell);else sparse.push(...cell)
 if(sparse.length)result.push(sparse)
 return result.length>=2?result:[matrices]
}
// Exercise the actual geometry authoring entry point for all districts,
// using an inert canvas to avoid GPU dependence for this geometry unit test.
const emptyGradient={addColorStop(){}}
globalThis.document={
 createElement(tag){
   assert.equal(tag,'canvas')
   return {width:1,height:1,getContext(){return new Proxy({createLinearGradient:()=>emptyGradient,createRadialGradient:()=>emptyGradient,getImageData:(_,__,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:()=>({width:100})},{get:(o,k)=>k in o?o[k]:()=>{}})}}
 },
 createElementNS(_,tag){assert.equal(tag,'img');return {addEventListener(){},removeEventListener(){}}}
}
const scene=new T.Scene(),colliders=[]
const phys={box(...args){assert(args.every(Number.isFinite));colliders.push(args);return {setTranslation(){}}}}
const start=performance.now()
const b=builder(scene,phys);vegetation(b.m);city(b);bank(b);lantern(b);facility(b);meridian(b)
asterCourt(b);dawnwaterWalk(b);roseCourt(b);glassEmpireTower(b);belowMeridianAnnex(b);copperWorks(b);tideTerminal(b);architectAnnex(b);eclipseAnnex(b);architectureDetails(b)
const groups=b.finish()
assert(Object.keys(groups).length>=10)
const elapsed=performance.now()-start
assert(colliders.length>100)
let matrices=0,tinted=0
const merged=new Map(),newMeshes=[]
for(const [zone,group] of Object.entries(groups))for(const mesh of group.children){
 if(!mesh.isInstancedMesh)continue
 newMeshes.push({zone,mesh})
 const key=[zone,mesh.geometry.id,mesh.material.id].join('/')
 if(!merged.has(key))merged.set(key,{zone,geo:mesh.geometry,mat:mesh.material,ms:[]})
 for(let i=0;i<mesh.count;i++){
   const m=new T.Matrix4();mesh.getMatrixAt(i,m);merged.get(key).ms.push(m);matrices++
   const tint=mesh.material.userData.instanceTint
   if(tint){
     assert(mesh.instanceColor);assert.equal(mesh.instanceColor.count,mesh.count)
     const c=new T.Color();mesh.getColorAt(i,c);assert(Math.abs(c.r-instanceTint(m,tint))<.000001)
     assert.equal(c.r,c.g);assert.equal(c.g,c.b);tinted++
   }
 }
}
assert(tinted>1000)
for(const m of [b.m.stone,b.m.marble,b.m.wood,b.m.sofa,b.m.steel,b.m.gold]){
 assert.equal(m.map.colorSpace,T.SRGBColorSpace)
 assert.equal(m.normalMap.colorSpace,T.NoColorSpace)
 assert.equal(m.roughnessMap.colorSpace,T.NoColorSpace)
 assert.equal(m.aoMap,m.roughnessMap);assert.equal(m.metalnessMap,m.roughnessMap)
 assert.equal(m.map.anisotropy,8)
 assert.deepEqual(m.map.repeat.toArray(),m.roughnessMap.repeat.toArray())
}
const oldMeshes=[]
for(const {zone,geo,mat,ms} of merged.values())for(const cell of oldBatches(ms)){
 const mesh=new T.InstancedMesh(geo,mat,cell.length);cell.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere()
 oldMeshes.push({zone,mesh})
}
assert.equal(oldMeshes.reduce((n,{mesh})=>n+mesh.count,0),matrices)
assert.equal(newMeshes.reduce((n,{mesh})=>n+mesh.count,0),matrices)
const camera=new T.PerspectiveCamera(57,16/9,.038,172),frustum=new T.Frustum(),matrix=new T.Matrix4()
const records=[]
for(const [name,from,to] of [
 ['plaza-north',[0,2,13],[0,1,-8]],['square-east',[0,2,10],[30,2,10]],
 ['square-west',[0,2,10],[-30,2,10]],['atrium',[0,2,-8],[0,2,-25]],
 ['gallery',[0,-2,-35],[5,-2,-40]],['street-south',[0,2,0],[0,2,25]]
]){
 camera.position.fromArray(from);camera.lookAt(...to);camera.updateMatrixWorld()
 frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 function metrics(meshes){
   let draws=0,triangles=0
   for(const {mesh,zone} of meshes){
     if(zone==='hall'||zone==='horizon')continue
     if(!frustum.intersectsObject(mesh))continue
     draws++;triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3*mesh.count
   }
   return {draws,triangles}
 }
 records.push({name,before:metrics(oldMeshes),after:metrics(newMeshes)})
}
const tri=(arr,key)=>arr.reduce((n,v)=>n+v[key].triangles,0)
assert(tri(records,'after')<=tri(records,'before')*1.03,'aggregate triangle budget must remain bounded')
const draws=(arr,key)=>arr.reduce((n,v)=>n+v[key].draws,0)
assert(draws(records,'after')<draws(records,'before')*.95,'actual authored scene should submit fewer instanced draws across six camera views')
assert(newMeshes.length<oldMeshes.length*.95,'fewer persistent instanced render objects')
console.log(JSON.stringify({matrices,tinted,colliders:colliders.length,oldBatches:oldMeshes.length,newBatches:newMeshes.length,fixtureMs:Math.round(elapsed),samples:records},null,2))
console.log('PASS deterministic color-managed PBR maps, normalized tangents, shared packed ORM, physical metalness, authored scene instances/colliders and local sparse culling')
