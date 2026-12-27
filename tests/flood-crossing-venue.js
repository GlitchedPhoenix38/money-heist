// Actual authored geometry and Rapier/player/collision; inert canvas, not rendered.
import assert from 'node:assert/strict'
import * as T from 'three'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
import {floodVenue} from '../src/story/flood-venue.js'
import {occupantPositions,insideCount,releasedCount} from '../src/story/flood-release.js'
import {waterLedger} from '../src/story/flood-water.js'
import {migrateFloodPreview} from '../src/story/flood-migration.js'
import {floodGraph} from '../src/story/flood-dividend.js'
import {guideLane,createGuide,toggleGuide,pauseGuide,stepGuide,guideComplete,guidePosition} from '../src/story/flood-crossing.js'
import {crossingFixture,advance} from './flood-crossing-fixture.js'

const emptyGradient={addColorStop(){}}
globalThis.document={
 createElement(tag){assert.equal(tag,'canvas');return {width:1,height:1,getContext(){return new Proxy({createLinearGradient:()=>emptyGradient,createRadialGradient:()=>emptyGradient,getImageData:(_,__,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:()=>({width:100})},{get:(o,k)=>k in o?o[k]:()=>{}})}}},
 createElementNS(_,tag){assert.equal(tag,'img');return {addEventListener(){},removeEventListener(){}}}
}
const scene=new T.Scene(),phys=await physics(),venue=floodVenue(scene,phys),noop=()=>{},audio={step:noop,click:noop,door:noop}
const hero=player(scene,{root:new T.Group(),animate:noop},phys,{blob:new T.MeshBasicMaterial()})
const dt=1/90
function place(x,y,z){
 hero.place([x,y,z],Math.PI,{preferNearby:false})
 for(let i=0;i<20;i++)hero.update(dt,new Set(),0,audio,null)
 assert(hero.ground&&Math.hypot(hero.p.x-x,hero.p.z-z)<.1,'exact grounded spawn '+[x,y,z]+' got '+hero.p.toArray())
}
function walk(x,z,y){
 for(let i=0;i<1100;i++){
  const dx=x-hero.p.x,dz=z-hero.p.z
  if(Math.hypot(dx,dz)<.20){assert(Math.abs(hero.p.y-y)<.12);return}
  const keys=new Set()
  if(Math.abs(dx)>.07)keys.add(dx<0?'KeyA':'KeyD')
  if(Math.abs(dz)>.07)keys.add(dz<0?'KeyW':'KeyS')
  hero.update(dt,keys,0,audio,null)
 }
 assert.fail('route blocked at '+hero.p.toArray()+' toward '+[x,y,z])
}
let npcs=[]
try{
 for(const scenario of ['ramp','lift']){
  const {state:old}=crossingFixture(scenario),before=migrateFloodPreview(old),oldPeople=occupantPositions(old)
  if(npcs.length)npcs.forEach(c=>phys.removeNPC(c))
  npcs=occupantPositions(before).map(p=>phys.addNPC(new T.Vector3(...p.position),false))
  const l=waterLedger(before),state=advance(floodGraph,before,l.route)
  assert.equal(l.route,scenario);assert.deepEqual(occupantPositions(state),oldPeople)
  assert.equal(releasedCount(state),11);assert.equal(insideCount(state),7)
  let guide=createGuide()
  place(-19,2.33,-116);venue.updateCrossing(state,guide,hero)
  walk(-21.2,-115.6,2.33)
  assert.deepEqual(venue.carriage.position.toArray(),guidePosition(guide));assert(venue.carriage.visible)
  // The real carriage collider stops the player from walking through it.
  place(guideLane.startX,guideLane.y,guideLane.guideZ)
  for(let i=0;i<110;i++)hero.update(dt,new Set(['KeyW']),0,audio,null)
  assert(hero.p.z>guideLane.z-.15&&hero.p.z<guideLane.guideZ-.25,'carriage collision '+hero.p.toArray())
  place(-21.2,2.33,-115.6)
  guide=toggleGuide(guide)
  const drive=limit=>{
   for(let i=0;i<1800&&guide.distance<limit;i++){
    const lead=hero.p.x-guidePosition(guide)[0],keys=new Set()
    if(lead<1.58)keys.add('KeyD')
    else if(lead>1.95)keys.add('KeyA')
    hero.update(dt,keys,0,audio,null)
    guide=stepGuide(guide,dt,hero.p,hero.ground,hero.locomotion.actualSpeed)
    venue.updateCrossing(state,guide,hero)
   }
   assert.equal(guide.distance,limit,'guidance blocked '+JSON.stringify({guide,hero:hero.p.toArray()}))
  }
  drive(guideLane.half);assert(!guide.armed&&!guide.checked)
  const half=guide
  for(let i=0;i<20;i++)guide=stepGuide(guide,dt,hero.p,hero.ground,hero.locomotion.actualSpeed)
  assert.equal(guide,half)
  guide=toggleGuide(guide);drive(guideLane.length);assert(guideComplete(guide))
  walk(-15.4,-115.6,2.33)
  assert.deepEqual(venue.carriage.position.toArray(),guidePosition(guide))
  const ada=advance(floodGraph,state,'guided-'+l.support)
  venue.updateCrossing(ada,guide,hero);assert(!venue.carriage.visible)
  place(0,.03,-148.7);walk(2.9,-148.7,.03);walk(2.9,-155.6,.03);walk(2.9,-159,.03)
  // Closed readiness room cannot open onto water or start a crossing.
  for(let i=0;i<140;i++)hero.update(dt,new Set(['KeyW']),0,audio,null)
  assert(hero.ground&&hero.p.z>-160.8)
  assert.deepEqual(occupantPositions(ada),oldPeople)
  console.log('PASS C09 '+scenario+' / '+l.support+' actual grounded terrace path, solid carriage, midpoint stop, dry connected receiving doorway and enclosed readiness board')
 }
}finally{npcs.forEach(c=>phys.removeNPC(c));venue.dispose();phys.dispose()}
