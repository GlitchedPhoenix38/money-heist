// Actual Rapier/player route through the new non-linear east district.
// Original city floor/limits plus both district geometry builders; no WebGL.
import assert from 'node:assert/strict'
import * as T from 'three'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
import {asterCourt} from '../src/environment/aster.js'
import {dawnwaterWalk} from '../src/environment/dawnwater.js'
import {citySideBoundary} from '../src/environment/city-limits.js'
import {dawnwater,dawnwaterArea,dawnwaterLandmarks,dawnwaterInspection} from '../src/environment/dawnwater-layout.js'
import {tour} from '../src/interactions/tour.js'
import {routes} from '../src/missions/assignments.js'
import {phantomExpressDefinition} from '../src/missions/definitions.js'
const noOp=()=>{},audio={step:noOp,click:noOp,door:noOp}
const storage=new Map([
 ['meridian.field.v1',JSON.stringify({print:1,tram:0,issue:0,completed:[],relayBest:31})],
 ['meridian.mission.v1.crimson-dawn.best','5678'],['meridian.mission.v1.lantern-echo.best','4300']
])
const before=[...storage]
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const phys=await physics()
try{
 phys.box(0,-.27,14,110,.52,50)
 phys.box(-37,-.27,-22,40,.52,50);phys.box(37,-.27,-22,40,.52,50)
 citySideBoundary(phys,-1);citySideBoundary(phys,1)
 const mat=new Proxy({}, {get:(_target,k)=>k==='p'?()=>({}):{}})
 const builder={zone:noOp,m:mat,box:noOp,solid:(_m,...args)=>phys.box(...args),put:noOp,shadow:noOp,sign:noOp,physics:phys}
 asterCourt(builder);dawnwaterWalk(builder)
 const hero=player(new T.Scene(),{root:new T.Group(),animate:noOp},phys,{blob:new T.MeshBasicMaterial()})
 const place=(x,z)=>{
   hero.reset();hero.p.set(x,.09,z);phys.reset(hero.p)
   for(let i=0;i<20;i++)hero.update(1/90,new Set(),0,audio,null)
   assert(hero.ground,'ground support '+x+','+z)
 }
 const step=(key,yaw,n=90)=>{
   for(let i=0;i<n;i++)hero.update(1/90,new Set([key]),yaw,audio,null)
 }
 const walk=(key,yaw,condition,max=410)=>{
   for(let i=0;i<max;i++){
     hero.update(1/90,new Set([key]),yaw,audio,null)
     if(condition())return
   }
   assert.fail('route timed out at '+hero.p.toArray())
 }
 // Real movement from original eastern street, east through gate, south
 // around the basin, east into the glass pavilion, and back out.
 assert(phys.standingAt(new T.Vector3(...phantomExpressDefinition.runtime.transit.arrival)),'authored transit arrival clearance')
 place(39.5,7.5)
 assert.equal(dawnwaterArea(hero.p),'Dawnwater Walk')
 place(36.6,7.75)
 walk('KeyW',-Math.PI/2,()=>hero.p.x>41.4)
 assert.equal(dawnwaterArea(hero.p),'Dawnwater Walk')
 walk('KeyS',0,()=>hero.p.z>13.85)
 walk('KeyW',-Math.PI/2,()=>hero.p.x>50.05)
 assert.equal(dawnwaterArea(hero.p),'Glassleaf Pavilion')
 assert.equal(dawnwaterInspection(hero.p)?.id,'glassleaf')
 assert(hero.p.distanceTo(new T.Vector3(...phantomExpressDefinition.objectives.find(o=>o.id==='colors').at))<2.26,'pavilion puzzle reachable on foot')
 walk('KeyS',-Math.PI/2,()=>hero.p.x<41.8)
 walk('KeyW',0,()=>hero.p.z<7.95)
 walk('KeyS',-Math.PI/2,()=>hero.p.x<37)
 assert.equal(dawnwaterArea(hero.p),'')
 // No pass-through the intact original boundary, basin, or outer walls.
 place(36.8,-4);step('KeyW',-Math.PI/2);assert(hero.p.x<38)
 place(36.8,14);step('KeyW',-Math.PI/2);assert(hero.p.x<38)
 place(41.75,7.6);step('KeyW',-Math.PI/2);assert(hero.p.x<43.55)
 place(41.95,3.5);step('KeyW',0);assert(hero.p.z>dawnwater.far)
 place(42,16);step('KeyS',0);assert(hero.p.z<dawnwater.near)
 place(52.6,7.7);step('KeyW',-Math.PI/2);assert(hero.p.x<dawnwater.east)
 const exploration=tour([],audio),hud={place:{},goal:{},prompt:{}}
 for(const landmark of dawnwaterLandmarks){
   const [x,y,z]=landmark.point
   place(x,z)
   assert.equal(dawnwaterInspection(hero.p)?.id,landmark.id)
   const p={x,y:y+.045,z}
   exploration.update(1/90,p,hud)
   assert(hud.prompt.textContent.includes(landmark.action))
   exploration.interact(p);exploration.update(1/90,p,hud)
   assert.equal(hud.prompt.textContent,landmark.message)
   exploration.update(3.2,p,hud);assert(hud.prompt.textContent.includes(landmark.action))
   assert.equal(dawnwaterInspection({...p,y:-4.5}),null)
 }
 exploration.journal.choose(routes[0])
 const p={x:50.3,y:.045,z:13.95}
 exploration.interact(p);exploration.update(1/90,p,hud)
 assert.equal(exploration.journal.count(routes[0]),1)
 assert.match(hud.goal.textContent,/The missing print/)
 assert.equal(exploration.notes.count,0)
 exploration.reset()
 assert.deepEqual([...storage],before)
 console.log('Dawnwater Walk: real player L-route, pavilion and return, basin/boundary collision, inspection routing and unchanged saves passed')
}finally{phys.dispose()}
