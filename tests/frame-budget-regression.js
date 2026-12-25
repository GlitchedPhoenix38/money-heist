import assert from 'node:assert/strict'
import * as T from 'three'
import {initialQuality,pixelScale,frameBudget} from '../src/rendering/frame-budget.js'
import {spatialBatches} from '../src/rendering/spatial-batches.js'
import {defaultSettings} from '../src/settings.js'
assert.equal(initialQuality('RTX 4050'),2)
assert.equal(initialQuality('RTX 4050',true),0)
assert.equal(initialQuality('SwiftShader'),0)
assert.equal(initialQuality('Unknown renderer'),1)
assert.equal(defaultSettings(0).shadow,0)
assert.equal(defaultSettings(0).density,0)
assert.equal(pixelScale(1,1920,1080),1)
assert(pixelScale(1,3840,2160)<.52)
assert.equal(pixelScale(1,3840,2160,false),1)
const budget=frameBudget(),run=(ms,time,ceiling=1)=>{
 for(let elapsed=0;elapsed<time;elapsed+=ms)budget.sample(ms,ceiling)
}
budget.reset(1);run(16,9000);assert.equal(budget.scale,1)
run(1500,1500);assert.equal(budget.scale,1,'single stall cannot trigger target realloc')
run(50,5000);assert(budget.scale<1)
run(50,30000);assert.equal(budget.scale,.45)
run(16,9000);assert.equal(budget.scale,.45,'slow recovery avoids resize thrash')
run(16,60000);assert(budget.scale>.45&&budget.scale<=1)
budget.reset(.65);assert.equal(budget.sample(16,.65,false),.65)
budget.reset(.3);run(50,30000,.3);assert.equal(budget.scale,.3)
const transforms=Array.from({length:120},(_,i)=>new T.Matrix4().makeTranslation(Math.floor(i/40)*35,0,i%40*.2))
const batches=spatialBatches(transforms)
assert.equal(batches.length,3)
assert.equal(new Set(batches.flat()).size,transforms.length)
assert.deepEqual(new Set(batches.flat()),new Set(transforms))
assert.equal(spatialBatches(transforms.slice(0,50)).length,1)
const geometry=new T.BoxGeometry();const mat=new T.MeshBasicMaterial()
function mesh(ms){const o=new T.InstancedMesh(geometry,mat,ms.length);ms.forEach((m,i)=>o.setMatrixAt(i,m));o.computeBoundingSphere();return o}
const original=mesh(transforms),split=batches.map(mesh)
const camera=new T.PerspectiveCamera(55,1,.1,100);camera.position.set(0,2,-8);camera.lookAt(0,0,5);camera.updateMatrixWorld()
const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
assert(frustum.intersectsObject(original))
assert(split.filter(m=>frustum.intersectsObject(m)).reduce((n,m)=>n+m.count,0)<original.count)
console.log('PASS bounded adaptive resolution, safe mobile defaults, hysteresis, exact instance preservation and offscreen culling')
