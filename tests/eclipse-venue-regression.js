import assert from 'node:assert/strict'
import * as T from 'three'
import {physics} from '../src/physics/world.js'
import {player} from '../src/player/controller.js'
import {architectAnnex} from '../src/environment/architect.js'
import {gallerySideWall} from '../src/environment/below-meridian-layout.js'
import {tour} from '../src/interactions/tour.js'
import {follow} from '../src/camera/follow.js'
import {eclipseAnnex} from '../src/environment/eclipse.js'
import {eclipseChamber as chamber,eclipseLandmarks,eclipseArea,eclipseInspection,eclipseStage} from '../src/environment/eclipse-layout.js'
import {combat} from '../src/training/combat.js'
import {levels} from '../src/training/config.js'
import {eclipseDefinition} from '../src/missions/definitions.js'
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
 const builder={zone:noOp,m:mat,box:noOp,solid:(_m,...args)=>phys.box(...args),put:noOp,sign:noOp,physics:phys};architectAnnex(builder);eclipseAnnex(builder)
 const scene=new T.Scene(),shadow=new T.MeshBasicMaterial(),wren={root:new T.Group(),animate:noOp},hero=player(scene,wren,phys,{blob:shadow})
 const place=(x,y,z)=>{
   hero.reset();hero.p.set(x,y+.09,z);phys.reset(hero.p)
   for(let i=0;i<20;i++)hero.update(1/90,new Set(),0,audio,null)
   assert(hero.ground,'ground support '+[x,y,z])
 }
 const push=(key,yaw,n=90)=>{for(let i=0;i<n;i++)hero.update(1/90,new Set([key]),yaw,audio,null)}
 const walk=(key,yaw,condition,max=1100)=>{
   for(let i=0;i<max;i++){hero.update(1/90,new Set([key]),yaw,audio,null);if(condition())return}
   assert.fail('route timed out at '+hero.p.toArray())
 }
 place(0,-4.5,-37.5)
 walk('KeyW',Math.PI/2,()=>hero.p.x<-24.4)
 assert.equal(eclipseArea(hero.p),'Eclipse · Light Chamber')
 assert.equal(eclipseInspection(hero.p)?.id,'entry')
 walk('KeyW',Math.PI/2,()=>hero.p.x<-31.3)
 assert.equal(eclipseInspection(hero.p)?.id,'core')
 const cam=new T.PerspectiveCamera(65,16/9,.1,1000),camera=follow(cam,phys)
 for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2]){
   camera.reset();camera.face(angle)
   for(let i=0;i<20;i++)camera.update(1/60,hero,null,{fov:65,shake:0})
   const from=hero.p.clone().add(new T.Vector3(0,1.52,0)),offset=cam.position.clone().sub(from)
   assert(cam.position.toArray().every(Number.isFinite));assert(phys.clearance(from,offset)>.96)
 }
 walk('KeyS',Math.PI/2,()=>hero.p.x>-1)
 assert.equal(eclipseArea(hero.p),'')
 assert(Math.abs(hero.p.y-chamber.floor)<.12)
 place(-30.0,-4.5,-31.0);push('KeyS',0);assert(hero.p.z<chamber.near)
 place(-34.5,-4.5,-37.5);push('KeyW',Math.PI/2);assert(hero.p.x>chamber.west)
 // Real simulation instantiation for the authored fictional echo staging.
 for(const [x,z] of eclipseStage.points){assert(eclipseStage.clear(x,z,.65));assert(!phys.blocked(x,-4.5,z))}
 const sim=combat(phys,[],noOp)
 for(const preset of eclipseDefinition.levels){
   const count=preset.count
   sim.start({preset,stage:eclipseStage})
   assert.equal(sim.bots.pool.filter(b=>b.active).length,count)
   for(const b of sim.bots.pool.filter(b=>b.active)){assert(eclipseStage.clear(b.p.x,b.p.z,b.spec.size));assert.equal(b.floor,chamber.floor)}
   // Synthetic in-game down events exercise the real outcome state, not
   // continuous rendered action or a human difficulty acceptance claim.
   place(-30,-4.5,-37.5)
   for(const b of sim.bots.pool.filter(b=>b.active))sim.bots.hurt(b,b.hp+1)
   sim.tick(1/90,hero,cam,hero.p.clone());assert.equal(sim.ending,'Training complete')
   sim.stop();sim.start({preset,stage:eclipseStage});sim.hp=1
   const orb=sim.orbs[0];orb.live=true;orb.p.copy(hero.p).add(new T.Vector3(0,.8,0));orb.v.set(0,0,0);orb.power=1;orb.range=2;orb.speed=1
   sim.tick(1/90,hero,cam,hero.p.clone());assert.equal(sim.ending,'Simulation failed')
   sim.stop()
 }
 for(const o of eclipseDefinition.objectives.filter(o=>o.at?.[0]<-23)){const [x,y,z]=o.at;assert(!phys.blocked(x,y,z),'clear objective '+o.id);place(x,y,z)}
 const exploration=tour([],audio),hud={place:{},goal:{},prompt:{}}
 for(const landmark of eclipseLandmarks){
   const [x,y,z]=landmark.point;place(x,y,z)
   assert.equal(eclipseInspection(hero.p)?.id,landmark.id)
   const p={x,y:y+.045,z};exploration.update(1/90,p,hud)
   assert.match(hud.place.textContent,/Eclipse/);assert(hud.prompt.textContent.includes(landmark.action))
   exploration.interact(p);exploration.update(1/90,p,hud);assert.equal(hud.prompt.textContent,landmark.message)
   exploration.update(3.2,p,hud);assert(hud.prompt.textContent.includes(landmark.action))
   assert.equal(eclipseInspection({...p,y:0}),null)
 }
 exploration.reset();assert.deepEqual([...storage],before)
 console.log('Eclipse: actual gallery-to-chamber route and return, camera clearance, fictional echo spawn staging, closed perimeter, floor-aware inspections and save isolation passed')
}finally{phys.dispose()}
