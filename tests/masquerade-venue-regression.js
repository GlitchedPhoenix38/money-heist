import assert from 'node:assert/strict'
import * as T from 'three'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
import {roseCourt} from '../src/environment/masquerade.js'
import {citySideBoundary} from '../src/environment/city-limits.js'
import {masquerade as d,masqueradeArea,masqueradeLandmarks,masqueradeInspection} from '../src/environment/masquerade-layout.js'
import {tour} from '../src/interactions/tour.js'
import {masqueradeDefinition} from '../src/missions/definitions.js'
const noOp=()=>{},audio={step:noOp,click:noOp,door:noOp}
const storage=new Map([['meridian.mission.v1.crimson-dawn.best','5678']]),before=[...storage]
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const phys=await physics()
try{
 phys.box(0,-.27,14,110,.52,50)
 phys.box(-37,-.27,-22,40,.52,50);phys.box(37,-.27,-22,40,.52,50)
 citySideBoundary(phys,-1);citySideBoundary(phys,1)
 const mat=new Proxy({}, {get:(_target,k)=>k==='p'?()=>({}):{}})
 const builder={zone:noOp,m:mat,box:noOp,solid:(_m,...args)=>phys.box(...args),put:noOp,shadow:noOp,sign:noOp,physics:phys}
 roseCourt(builder)
 const hero=player(new T.Scene(),{root:new T.Group(),animate:noOp},phys,{blob:new T.MeshBasicMaterial()})
 const place=(x,z)=>{
   hero.reset();hero.p.set(x,.09,z);phys.reset(hero.p)
   for(let i=0;i<20;i++)hero.update(1/90,new Set(),0,audio,null)
   assert(hero.ground,'ground support '+x+','+z)
 }
 const push=(key,yaw,n=90)=>{for(let i=0;i<n;i++)hero.update(1/90,new Set([key]),yaw,audio,null)}
 const walk=(key,yaw,condition,max=520)=>{
   for(let i=0;i<max;i++){hero.update(1/90,new Set([key]),yaw,audio,null);if(condition())return}
   assert.fail('route timed out at '+hero.p.toArray())
 }
 place(-36.6,7.75)
 walk('KeyW',Math.PI/2,()=>hero.p.x<-41)
 assert.equal(masqueradeArea(hero.p),'Rose Court')
 assert.equal(masqueradeInspection(hero.p)?.id,'invitation')
 walk('KeyW',Math.PI/2,()=>hero.p.x<-49.2)
 assert.equal(masqueradeArea(hero.p),'Rose Salon')
 assert.equal(masqueradeInspection(hero.p)?.id,'mask')
 walk('KeyS',0,()=>hero.p.z>12.7)
 assert.equal(masqueradeInspection(hero.p)?.id,'portrait')
 walk('KeyW',0,()=>hero.p.z<7.95)
 walk('KeyS',Math.PI/2,()=>hero.p.x>-37)
 assert.equal(masqueradeArea(hero.p),'')
 // The new aperture does not open the other west boundary segments or wall.
 place(-36.8,-5);push('KeyW',Math.PI/2);assert(hero.p.x>-38)
 place(-36.8,14);push('KeyW',Math.PI/2);assert(hero.p.x>-38)
 place(-44.2,13.2);push('KeyW',Math.PI/2);assert(hero.p.x>d.salon.east)
 place(-40.1,3.1);push('KeyW',0);assert(hero.p.z>d.far)
 for(const [id,x,y,z] of masqueradeDefinition.runtime.cast){assert(!phys.blocked(x,y,z),'clear cast placement '+id);place(x,z)}
 for(const o of masqueradeDefinition.objectives.filter(o=>o.at?.[0]<-38)){const [x,y,z]=o.at;assert(!phys.blocked(x,y,z),'clear objective '+o.id);place(x,z)}
 const exploration=tour([],audio),hud={place:{},goal:{},prompt:{}}
 for(const landmark of masqueradeLandmarks){
   const [x,y,z]=landmark.point
   place(x,z)
   assert.equal(masqueradeInspection(hero.p)?.id,landmark.id)
   const p={x,y:y+.045,z}
   exploration.update(1/90,p,hud);assert.match(hud.place.textContent,/Rose Court|Rose Salon/)
   assert(hud.prompt.textContent.includes(landmark.action))
   exploration.interact(p);exploration.update(1/90,p,hud);assert.equal(hud.prompt.textContent,landmark.message)
   exploration.update(3.2,p,hud);assert(hud.prompt.textContent.includes(landmark.action))
   assert.equal(masqueradeInspection({...p,y:-4.5}),null)
 }
 exploration.reset();assert.deepEqual([...storage],before)
 console.log('Rose Court and Salon: real Rapier entrance, interior passage, three inspections, return, closed boundary and save isolation passed')
}finally{phys.dispose()}
