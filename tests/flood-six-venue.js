// Actual authored geometry + player controller + Rapier, with inert
// canvas texture fixture (not a rendered or hardware test).
import assert from 'node:assert/strict'
import * as T from 'three'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
import {floodVenue} from '../src/story/flood-venue.js'
import {occupantPositions,insideCount,releasedCount} from '../src/story/flood-release.js'
import {sixCards} from '../src/story/flood-six.js'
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
const effects=[{id:'released-count',value:5}]
const state={chapterId:'c07-six-seats',beatId:'six-call',effects}
const npcs=occupantPositions(state).map(p=>phys.addNPC(new T.Vector3(...p.position),false))
function sync(state){occupantPositions(state).forEach((p,i)=>npcs[i].setTranslation({x:p.position[0],y:p.position[1]+.85,z:p.position[2]}))}
phys.addNPC(new T.Vector3(6.4,.03,-122.6),false)
phys.addNPC(new T.Vector3(2.8,.03,-125.4),false)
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
 place(4.7,.03,-121.7);walk(0,-123,.03);walk(-3,-123,.03);walk(-3,-129,.03);walk(0,-132.6,.03)
 for(const group of ['sena','omi']){
  state.beatId='six-sena-offer';state.effects=[...effects,{id:'six-'+group+'-selected',value:true}];sync(state)
  place(-6.7,1.03,-84.5);walk(-12,-84.5,1.03);walk(-15,-84.5,1.03);walk(-17.8,-84.5,1.03);walk(-21,-84.5,1.03)
  state.effects.push({id:'six-manifest-verified',value:true});state.beatId='six-pier';sync(state);walk(-30,-84.5,1.03)
  // Walk back through the same real doorway, with all six left at the pier.
  walk(-6.7,-84.5,1.03)
  state.effects.push({id:'six-handover',value:true});state.beatId='six-receipt';sync(state);assert.equal(insideCount(state),13);assert.equal(releasedCount(state),5)
  place(0,.03,-142.5);walk(0,-146.5,.03);walk(0,-149,.03)
  for(const card of sixCards(group)){
   const pos=occupantPositions(state).find(p=>p.id===card.id)
   assert.deepEqual(pos.position,card.destination)
  }
  state.effects.push({id:'six-receipts-verified',value:true});assert.equal(insideCount(state),7);assert.equal(releasedCount(state),11)
  // Earlier receiving room has a real connecting doorway, not a visual cut.
  walk(0,-139,.03);walk(-7.5,-138.5,.03);walk(-7.5,-132.8,.03)
  console.log('PASS actual Rapier '+group+' clinic doorway, waiting room, pier there/back, new/old receiving connection and six physical receipt positions')
 }
}finally{venue.dispose();phys.dispose()}
