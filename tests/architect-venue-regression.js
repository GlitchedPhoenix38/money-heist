import assert from 'node:assert/strict'
import * as T from 'three'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
import {architectAnnex} from '../src/environment/architect.js'
import {architect as d,architectArea,architectLandmarks,architectInspection} from '../src/environment/architect-layout.js'
import {gallerySideWall} from '../src/environment/below-meridian-layout.js'
import {tour} from '../src/interactions/tour.js'
import {follow} from '../src/camera/follow.js'
import {architectDefinition} from '../src/missions/definitions.js'
import {missionCrewPlan} from '../src/missions/crew-scope.js'
import {crewSwitch} from '../src/player/crew-switch.js'
import {createCrowd} from '../src/cast/crowd.js'
import {roster} from '../src/cast/roster.js'
import {researchAssembly,assemblyZone,assemblyCenter} from '../src/interactions/research-assembly.js'
const noOp=()=>{},audio={step:noOp,click:noOp,door:noOp}
const storage=new Map([['meridian.mission.v1.crimson-dawn.best','5678']]),before=[...storage]
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const phys=await physics()
try{
 // Actual public gallery slab, end walls and display-case dimensions with
 // shared side-wall contract used by the full environment builder.
 phys.box(0,-4.66,-35,20,.32,18);phys.box(0,-.16,-35,20,.32,18);phys.box(0,-2.25,-44,20,4.5,.32)
 for(const s of [-1,1]){
   gallerySideWall(s,(...args)=>phys.box(...args))
   phys.box(s*6,-2.25,-26,8,4.52,.25)
   for(const z of [-30,-35,-40]){phys.box(s*5,-3.94,z,3.69,1.12,2.18);phys.box(s*5,-2.86,z,3.7,.98,2.2)}
 }
 const mat=new Proxy({}, {get:(_target,k)=>k==='p'?()=>({}):{}})
 architectAnnex({zone:noOp,m:mat,box:noOp,solid:(_m,...args)=>phys.box(...args),put:noOp,sign:noOp,physics:phys})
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
 place(0,-4.5,-37.5)
 walk('KeyW',Math.PI/2,()=>hero.p.x<-11.9)
 assert.equal(architectArea(hero.p),'Architect · Research Passage')
 assert.equal(architectInspection(hero.p)?.id,'diagram')
 walk('KeyW',Math.PI/2,()=>hero.p.x<-17.3)
 assert.equal(architectInspection(hero.p)?.id,'prism')
 walk('KeyS',0,()=>hero.p.z>-34.6)
 walk('KeyW',Math.PI/2,()=>hero.p.x<-20.7)
 assert.equal(architectArea(hero.p),'Architect · Dream Laboratory')
 assert.equal(architectInspection(hero.p)?.id,'lattice')
 const cam=new T.PerspectiveCamera(65,16/9,.1,1000),camera=follow(cam,phys)
 for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
   camera.reset();camera.face(angle)
   for(let i=0;i<20;i++)camera.update(1/60,hero,null,{fov:65,shake:0})
   const from=hero.p.clone().add(new T.Vector3(0,1.52,0)),offset=cam.position.clone().sub(from)
   assert(cam.position.toArray().every(Number.isFinite));assert(phys.clearance(from,offset)>.96)
 }
 walk('KeyS',Math.PI/2,()=>hero.p.x>-17.5)
 walk('KeyW',0,()=>hero.p.z<-37.4)
 walk('KeyS',Math.PI/2,()=>hero.p.x>-1)
 assert.equal(architectArea(hero.p),'')
 assert(Math.abs(hero.p.y-d.floor)<.12)
 place(-8.5,-4.5,-32.5);push('KeyW',Math.PI/2);assert(hero.p.x>-10)
 place(8.5,-4.5,-37.5);push('KeyW',-Math.PI/2);assert(hero.p.x<10)
 place(-21.0,-4.5,-39.5);push('KeyW',Math.PI/2);assert(hero.p.x>-23)
 for(const [id,x,y,z] of architectDefinition.runtime.cast){assert(!phys.blocked(x,y,z),'clear cast '+id);place(x,y,z)}
 for(const o of architectDefinition.objectives.filter(o=>o.at?.[0]<-10&&o.at?.[1]<-4)){const [x,y,z]=o.at;assert(!phys.blocked(x,y,z),'clear objective '+o.id);place(x,y,z)}
 const cfg={density:2,quality:1,fov:65,shake:0},cast=createCrowd({scene},{make:()=>({root:new T.Group(),animate:noOp}),dispose:noOp},roster().filter(d=>d.crew),phys,shadow,cfg)
 try{
   cast.direct(true,architectDefinition.runtime.cast)
   const plan=missionCrewPlan(architectDefinition,architectDefinition.objectives.filter(o=>!o.optional)),control=crewSwitch(hero,cast,phys,camera,new Set(),cfg)
   for(const [role,x,z] of [['lumen',-16.6,-37.4],['sable',-19.5,-34.8]]){place(x,-4.5,z);const scope=plan.forObjective(role);assert.equal(control.target(true,scope)?.d.id,role);assert(control.toggle(true,scope));assert.equal(control.id,role);assert(control.toggle(true,scope));assert.equal(hero.actor,wren)}

   cast.direct(true,architectDefinition.runtime.cast)
   const assembly=researchAssembly(),scope=plan.forObjective('paired')
   const approach=(at,condition)=>{
     for(let i=0;i<650;i++){
       if(condition())return
       const dx=at[0]-hero.p.x,dz=at[2]-hero.p.z,yaw=Math.atan2(-dx,-dz)
       hero.update(1/90,new Set([Math.hypot(dx,dz)>.3?'KeyW':'']),yaw,audio,null)
       assert(assemblyZone(hero.p),'construction movement stays in lab '+hero.p.toArray())
     }
     assert.fail('assembly route timed out '+hero.p.toArray())
   }
   place(-16.6,-4.5,-37.4)
   for(const role of ['lumen','sable']){
     if(role==='sable')approach([-19.5,-4.5,-34.8],()=>control.target(true,scope)?.d.id==='sable')
     assert.equal(control.target(true,scope)?.d.id,role);assert(control.toggle(true,scope))
     approach(assembly.state(role).at,()=>assembly.nearby(role,hero.p,hero.ground));assert.equal(assembly.act(role,hero.p,hero.ground),'carry')
     approach(assemblyCenter,()=>assembly.nearby(role,hero.p,hero.ground));assert.equal(assembly.act(role,hero.p,hero.ground),'installed')
     control.reset();assert.equal(hero.actor,wren)
   }
   approach(assemblyCenter,()=>assembly.nearby('wren',hero.p,hero.ground));assert.equal(assembly.act('wren',hero.p,hero.ground),'complete')
 }finally{cast.dispose()}
 const exploration=tour([],audio),hud={place:{},goal:{},prompt:{}}
 for(const landmark of architectLandmarks){
   const [x,y,z]=landmark.point;place(x,y,z)
   assert.equal(architectInspection(hero.p)?.id,landmark.id)
   const p={x,y:y+.045,z};exploration.update(1/90,p,hud)
   assert.match(hud.place.textContent,/Architect/);assert(hud.prompt.textContent.includes(landmark.action))
   exploration.interact(p);exploration.update(1/90,p,hud);assert.equal(hud.prompt.textContent,landmark.message)
   exploration.update(3.2,p,hud);assert(hud.prompt.textContent.includes(landmark.action))
   assert.equal(architectInspection({...p,y:0}),null)
 }
 exploration.reset();assert.deepEqual([...storage],before)
 console.log('Architect: actual gallery-to-laboratory route and return, camera clearance, actual two-role carry/install/Wren join, both crew handoffs, closed perimeter, floor-aware inspections and save isolation passed')
}finally{phys.dispose()}
