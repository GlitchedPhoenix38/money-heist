import assert from 'node:assert/strict'
import * as T from 'three'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
import {glassEmpireTower} from '../src/environment/glass-empire.js'
import {citySideBoundary} from '../src/environment/city-limits.js'
import {glassEmpire as d,glassEmpireArea,glassEmpireLandmarks,glassEmpireInspection} from '../src/environment/glass-empire-layout.js'
import {tour} from '../src/interactions/tour.js'
import {follow} from '../src/camera/follow.js'
import {glassEmpireDefinition} from '../src/missions/definitions.js'
import {missionCrewPlan} from '../src/missions/crew-scope.js'
import {crewSwitch} from '../src/player/crew-switch.js'
import {observatoryLink} from '../src/interactions/observatory-link.js'
import {createCrowd} from '../src/cast/crowd.js'
import {roster} from '../src/cast/roster.js'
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
 glassEmpireTower(builder)
 const scene=new T.Scene(),shadow=new T.MeshBasicMaterial(),wren={root:new T.Group(),animate:noOp},hero=player(scene,wren,phys,{blob:shadow})
 const place=(x,y,z)=>{
   hero.reset();hero.p.set(x,y+.09,z);phys.reset(hero.p)
   for(let i=0;i<20;i++)hero.update(1/90,new Set(),0,audio,null)
   assert(hero.ground,'ground support '+[x,y,z])
 }
 const push=(key,yaw,n=90)=>{for(let i=0;i<n;i++)hero.update(1/90,new Set([key]),yaw,audio,null)}
 const walk=(key,yaw,condition,max=720)=>{
   for(let i=0;i<max;i++){hero.update(1/90,new Set([key]),yaw,audio,null);if(condition())return}
   assert.fail('route timed out at '+hero.p.toArray())
 }
 place(36.6,0,-18)
 walk('KeyW',-Math.PI/2,()=>hero.p.x>41.3)
 assert.equal(glassEmpireArea(hero.p),'Glass Empire · Court')
 assert.equal(glassEmpireInspection(hero.p)?.id,'foundation')
 walk('KeyW',-Math.PI/2,()=>hero.p.x>52.5)
 assert.equal(glassEmpireArea(hero.p),'Glass Empire · Upper Gallery')
 assert(hero.ground&&Math.abs(hero.p.y-d.deck.y)<.12,'automatic stair ascent '+hero.p.y)
 walk('KeyW',0,()=>hero.p.z<-21.5)
 assert.equal(glassEmpireInspection(hero.p)?.id,'orrery')
 walk('KeyS',0,()=>hero.p.z>-14.2)
 assert.equal(glassEmpireInspection(hero.p)?.id,'view')
 const cam=new T.PerspectiveCamera(65,16/9,.1,1000),camera=follow(cam,phys)
 for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){camera.reset();camera.face(angle);for(let i=0;i<20;i++)camera.update(1/60,hero,null,{fov:65,shake:0});const from=hero.p.clone().add(new T.Vector3(0,1.52,0)),offset=cam.position.clone().sub(from);assert(cam.position.toArray().every(Number.isFinite));assert(phys.clearance(from,offset)>.96,'upper gallery camera clearance')}
 // No walking off the elevated edge, even if repeatedly pushing against it.
 push('KeyW',-Math.PI/2,90);assert(hero.p.x<d.deck.east&&hero.p.y>d.deck.y-.12)
 walk('KeyW',0,()=>hero.p.z<-17.9)
 walk('KeyS',-Math.PI/2,()=>hero.p.x<41)
 assert(hero.p.y<.12,'automatic stair descent')
 walk('KeyS',-Math.PI/2,()=>hero.p.x<37)
 assert.equal(glassEmpireArea(hero.p),'')
 place(36.8,0,-27);push('KeyW',-Math.PI/2);assert(hero.p.x<38)
 place(36.8,0,-6);push('KeyW',-Math.PI/2);assert(hero.p.x<38)
 for(const o of glassEmpireDefinition.objectives.filter(o=>o.at?.[0]>38)){const [x,y,z]=o.at;assert(!phys.blocked(x,y,z),'clear objective '+o.id);place(x,y,z)}
 const cfg={density:2,quality:1,fov:65,shake:0},cast=createCrowd({scene},{make:()=>({root:new T.Group(),animate:noOp}),dispose:noOp},roster().filter(d=>d.crew),phys,shadow,cfg)
 try{
   cast.direct(true,glassEmpireDefinition.runtime.cast)
   const scope=missionCrewPlan(glassEmpireDefinition,glassEmpireDefinition.objectives.filter(o=>!o.optional)).forObjective('consult')
   const control=crewSwitch(hero,cast,phys,camera,new Set(),cfg)
   place(52.5,2.88,-20.2)
   assert.equal(control.target(true,scope)?.d.id,'lumen')
   assert(control.toggle(true,scope),'safe upper-floor crew handoff')
   assert.equal(control.id,'lumen');assert(Math.abs(hero.p.y-2.912)<.05);assert(control.toggle(true,scope),'safe return to Wren')
   assert.equal(hero.actor,wren);assert.equal(control.id,'wren')
   const cooperative=missionCrewPlan(glassEmpireDefinition,glassEmpireDefinition.objectives.filter(o=>!o.optional)).forObjective('constellation')
   const link=observatoryLink('sky')
   place(52.6,2.88,-14.8);assert(cooperative.contains(hero.p));assert(link.activate(control.id,hero.p,hero.ground))
   walk('KeyW',0,()=>hero.p.z<-19.95)
   assert.equal(control.target(true,cooperative)?.d.id,'lumen');assert(control.toggle(true,cooperative))
   assert(link.activate(control.id,hero.p,hero.ground));assert(link.state().done);control.reset()
   assert.equal(hero.actor,wren);assert.equal(control.id,'wren');assert(cooperative.contains(hero.p))
 }finally{cast.dispose()}
 const exploration=tour([],audio),hud={place:{},goal:{},prompt:{}}
 for(const landmark of glassEmpireLandmarks){
   const [x,y,z]=landmark.point
   place(x,y,z)
   assert.equal(glassEmpireInspection(hero.p)?.id,landmark.id)
   const p={x,y:y+.045,z};exploration.update(1/90,p,hud)
   assert.match(hud.place.textContent,/Glass Empire/);assert(hud.prompt.textContent.includes(landmark.action))
   exploration.interact(p);exploration.update(1/90,p,hud);assert.equal(hud.prompt.textContent,landmark.message)
   exploration.update(3.2,p,hud);assert(hud.prompt.textContent.includes(landmark.action))
   assert.equal(glassEmpireInspection({...p,y:y>1?0:3}),null)
 }
 exploration.reset();assert.deepEqual([...storage],before)
 console.log('Glass Empire: actual player stair ascent/descent, bounded elevated gallery, camera clearance, upper crew handoff, floor-aware inspections, original boundary and save isolation passed')
}finally{phys.dispose()}
