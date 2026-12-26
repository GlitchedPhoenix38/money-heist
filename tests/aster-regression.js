// Cloud geometry / interaction verification. Uses the actual player controller,
// Rapier, new district colliders and tour; fixture art builder avoids WebGL.
// Original city ground dimensions and side limits are reproduced here. The
// separate browser check exercises the full scene.
import assert from 'node:assert/strict'
import * as T from 'three'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
import {asterCourt} from '../src/environment/aster.js'
import {aster,asterArea,asterLandmarks,asterInspection} from '../src/environment/aster-layout.js'
import {citySideBoundary} from '../src/environment/city-limits.js'
import {tour} from '../src/interactions/tour.js'
import {routes} from '../src/missions/assignments.js'

const storage=new Map([['meridian.field.v1',JSON.stringify({print:2,tram:0,issue:0,completed:[],relayBest:22})],
 ['meridian.mission.v1.crimson-dawn.best','3210'],['meridian.mission.v1.lantern-echo.best','4300']])
const before=[...storage]
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const noOp=()=>{},audio={step:noOp,click:noOp,door:noOp}
const phys=await physics()
try{
 // The original west sidewalk/asphalt extends under the new district.
 phys.box(-37,-.27,-22,40,.52,50);phys.box(37,-.27,-22,40,.52,50)
 citySideBoundary(phys,-1);citySideBoundary(phys,1)
 const solid=(mat,...args)=>phys.box(...args)
 const mat=new Proxy({}, {get:(_target,k)=>k==='p'?()=>({}):{}})
 asterCourt({zone:noOp,m:mat,box:noOp,solid,put:noOp,shadow:noOp,sign:noOp,physics:phys})
 const scene=new T.Scene(),hero=player(scene,{root:new T.Group(),animate:noOp},phys,{blob:new T.MeshBasicMaterial()})
 const place=(x,z)=>{
   hero.reset();hero.p.set(x,.09,z);const restored=phys.reset(hero.p)
   assert(restored.accepted,'fixture must begin at collision-clear authored point '+x+','+z)
   for(let i=0;i<20;i++)hero.update(1/90,new Set(),0,audio,null)
   assert(hero.ground,'must stand on ground at '+x+','+z)
 }
 function walk(key,yaw,condition,max=520){
   const keys=new Set([key])
   for(let i=0;i<max;i++){
     hero.update(1/90,keys,yaw,audio,null)
     if(condition())return
   }
   assert.fail('route did not reach goal '+hero.p.toArray().join(','))
 }
 function push(key,yaw,n=90){
   for(let i=0;i<n;i++)hero.update(1/90,new Set([key]),yaw,audio,null)
 }
 // Both directions of the newly opened city wall and the hall threshold.
 place(-36.5,-18)
 walk('KeyW',Math.PI/2,()=>hero.p.x<-39.25)
 assert.equal(asterArea(hero.p),'Aster Court')
 walk('KeyW',Math.PI/2,()=>hero.p.x<-46.0)
 assert.equal(asterArea(hero.p),'House of Hours')
 walk('KeyW',Math.PI/2,()=>hero.p.x<-49.6)
 assert.equal(asterInspection(hero.p).id,'hours')
 walk('KeyS',Math.PI/2,()=>hero.p.x>-43.5)
 assert.equal(asterArea(hero.p),'Aster Court')
 walk('KeyS',Math.PI/2,()=>hero.p.x>-37)
 assert.equal(asterArea(hero.p),'')
 // Both old side boundaries and new perimeter still block walking, and
 // attempting the hall facade away from its entrance does not pass through.
 place(-36.8,-6);push('KeyW',Math.PI/2);assert(hero.p.x>-38)
 place(36.8,-28);push('KeyS',Math.PI/2);assert(hero.p.x<38)
 // The old point (-40.4,-24.9) overlapped the almanac collider.
 // Start beside it at the same north perimeter and actually walk into the wall.
 place(-43.5,-24.9);push('KeyW',0);assert(hero.p.z>aster.far)
 place(-40.4,-11);push('KeyS',0);assert(hero.p.z<aster.near)
 place(-43.35,-15.2);push('KeyW',Math.PI/2);assert(hero.p.x>aster.hall.east)
 // Reach both real inspection anchor positions with unmodified collisions.
 for(const landmark of asterLandmarks){
   const [x,,z]=landmark.point
   place(x,z)
   assert.equal(asterInspection(hero.p)?.id,landmark.id)
 }
 const exploration=tour([],audio),hud={place:{},goal:{},prompt:{}}
 for(const landmark of asterLandmarks){
   const [x,y,z]=landmark.point,p={x,y:y+.032,z}
   exploration.update(1/90,p,hud)
   assert.match(hud.place.textContent,/Aster Court|House of Hours/)
   assert(hud.prompt.textContent.includes(landmark.action))
   exploration.interact(p);exploration.update(1/90,p,hud)
   assert.equal(hud.prompt.textContent,landmark.message)
   exploration.update(3.2,p,hud);assert(hud.prompt.textContent.includes(landmark.action))
   assert.equal(asterInspection({...p,y:-4.5}),null)
   assert.equal(asterInspection({...p,y:4}),null)
 }
 exploration.journal.choose(routes[0]);const saved=[...storage]
 const p={x:-49.75,y:.032,z:-18}
 exploration.interact(p);exploration.update(1/90,p,hud)
 assert.match(hud.goal.textContent,/The missing print/)
 assert.equal(exploration.journal.count(routes[0]),2)
 assert.equal(exploration.notes.count,0)
 assert.deepEqual([...storage],saved)
 exploration.reset();assert.deepEqual([...storage],before)
 console.log('Aster Court: actual Rapier/player ingress, hall and exit, original/new boundaries, inspect routing, floor checks, journal and save isolation passed')
}finally{phys.dispose()}
