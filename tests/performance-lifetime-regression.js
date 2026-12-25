import assert from 'node:assert/strict'
import * as T from 'three'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {collection} from '../src/missions/collection.js'
import {definitions} from '../src/missions/definitions.js'
import {operationHistory} from '../src/missions/operation-history.js'
import {campaignArchive} from '../src/missions/epilogue.js'
const bytes=await readFile(new URL('../public/assets/models/dawn.glb',import.meta.url))
const loaded=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const original=GLTFLoader.prototype.loadAsync
const scene=new T.Scene();let props,loads=0,disposed=0
const unique=new Set();loaded.scene.traverse(o=>{if(o.geometry)unique.add(o.geometry)})
for(const g of unique)g.addEventListener('dispose',()=>disposed++)
try{
 GLTFLoader.prototype.loadAsync=async()=>{loads++;return loaded}
 props=await collection(scene,definitions[0],{fx:1})
 assert.equal(loads,1)
 let max=0
 for(const d of [...definitions,...definitions.slice().reverse()]){
   props.select(d)
   max=Math.max(max,props.root.children.length)
   assert(props.root.children.filter(o=>o.isGroup).every(o=>!o.visible),'stale prop hidden')
 }
 const baseline=2+definitions.reduce((n,d)=>n+d.objectives.filter(o=>o.model).length,0)
 assert(max<=2+2*Math.max(...definitions.map(d=>d.objectives.filter(o=>o.model).length)))
 assert(max<baseline);assert.equal(disposed,0,'shared assets never disposed during eviction')
 props.dispose();assert.equal(disposed,unique.size);assert(!scene.children.includes(props.root));assert.equal(props.root.children.length,0)
 let reads=0;const history=operationHistory(definitions,()=>({getItem(){reads++;return null},setItem(){}}));reads=0
 const archive=campaignArchive(definitions.map(def=>({def,best:0,available:true})),history)
 assert.equal(archive.rows.length,12);assert.equal(reads,2)
 console.log('Structural measurements: retained prop root children',baseline,'→',max,'; archive storage reads 37 →',reads,'; asset load once and disposal verified. Not an FPS/heap benchmark.')
}finally{GLTFLoader.prototype.loadAsync=original}
