// Actual authored geometry + player controller + Rapier, with inert
// canvas texture fixture (not a rendered or hardware test).
import assert from 'node:assert/strict'
import * as T from 'three'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
import {floodVenue} from '../src/story/flood-venue.js'
import {occupantPositions,insideCount,releasedCount} from '../src/story/flood-release.js'
import {sixCards} from '../src/story/flood-six.js'
import {waterGalleryPositions,waterRemainingIds} from '../src/story/flood-water.js'
const emptyGradient={addColorStop(){}}
globalThis.document={
 createElement(tag){
  assert.equal(tag,'canvas')
  return {width:1,height:1,getContext(){return new Proxy({createLinearGradient:()=>emptyGradient,createRadialGradient:()=>emptyGradient,getImageData:(_,__,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:()=>({width:100})},{get:(o,k)=>k in o?o[k]:()=>{}})}}
 },
 createElementNS(_,tag){assert.equal(tag,'img');return {addEventListener(){},removeEventListener(){}}}
}
const scene=new T.Scene(),phys=await physics(),venue=floodVenue(scene,phys),noop=()=>{},audio={step:noop,click:noop,door:noop}
const hero=player(scene,{root:new T.Group(),animate:noop},phys,{blob:new T.MeshBasicMaterial()})
const effects=[{id:'released-count',value:5},{id:'six-handover',value:true},{id:'six-receipts-verified',value:true},{id:'single-lot',value:true}]
const state={chapterId:'c08-water',beatId:'water-lamp',effects}
const npcs=occupantPositions(state).map(p=>phys.addNPC(new T.Vector3(...p.position),false))
function sync(state){occupantPositions(state).forEach((p,i)=>npcs[i].setTranslation({x:p.position[0],y:p.position[1]+.85,z:p.position[2]}))}
const ivo=phys.addNPC(new T.Vector3(-15.65,1.03,-102.5),false)
const nell=phys.addNPC(new T.Vector3(-17.65,1.03,-100.9),false)
function place(x,y,z){
 hero.place([x,y,z],Math.PI,{preferNearby:false})
 for(let i=0;i<20;i++)hero.update(1/90,new Set(),0,audio,null)
 assert(hero.ground&&Math.hypot(hero.p.x-x,hero.p.z-z)<.1,'exact grounded spawn '+[x,y,z]+' got '+hero.p.toArray())
}
function walk(x,z,y){
 for(let i=0;i<900;i++){
  const dx=x-hero.p.x,dz=z-hero.p.z
  if(Math.hypot(dx,dz)<.24){assert(Math.abs(hero.p.y-y)<.12);return}
  const keys=new Set()
  if(Math.abs(dx)>.08)keys.add(dx<0?'KeyA':'KeyD')
  if(Math.abs(dz)>.08)keys.add(dz<0?'KeyW':'KeyS')
  hero.update(1/90,keys,0,audio,null)
 }
 assert.fail('route blocked at '+hero.p.toArray()+' toward '+[x,y,z])
}
try{
 for(const group of ['sena','omi']){
  state.effects=[...effects,{id:'six-'+group+'-selected',value:true}];state.beatId='water-lamp';sync(state);ivo.setEnabled(false);nell.setEnabled(true)
  place(-19.8,1.03,-84.5);walk(-22.7,-84.5,1.03);walk(-22.7,-92.8,1.03)
  const outside=occupantPositions(state).filter(p=>p.location==='reception')
  state.effects.push({id:'water-lamp-lit',value:true});state.beatId='water-stripe';sync(state)
  assert.equal(releasedCount(state),11);assert.equal(insideCount(state),7);assert.equal(waterRemainingIds(state).length,7)
  assert.deepEqual(occupantPositions(state).filter(p=>p.location==='reception'),outside)
  assert.deepEqual(occupantPositions(state).filter(p=>p.location==='gallery').map(p=>p.id).sort(),waterRemainingIds(state).sort())
  for(const p of waterGalleryPositions(state))assert.deepEqual(occupantPositions(state).find(x=>x.id===p.id).position,p.position)
  walk(-18.5,-95,1.03);walk(-19,-99.6,1.03);nell.setEnabled(false);ivo.setEnabled(true)
  walk(-19,-102.4,1.03);walk(-17.1,-102.4,1.03);walk(-19,-104.1,1.03)
  walk(-15.8,-104.2,1.03) // lower abstract lift alcove
  walk(-19,-104.1,1.03);walk(-22.25,-104.1,1.03)
  walk(-22.35,-108.5,1.65);walk(-22.35,-113.3,2.33);walk(-19,-116,2.33)
  // The lift option is an authored arrival cut, tested at its exact safe landing.
  place(-15.8,2.33,-113.4);walk(-19,-116,2.33)
  console.log('PASS C08 '+group+' real gallery doorway, illuminated gallery, seven unique positions, lower alcove, actual ramp ascent and upper lift arrival / terrace')
 }
}finally{venue.dispose();phys.dispose()}
