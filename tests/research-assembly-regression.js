import assert from 'node:assert/strict'
import * as T from 'three'
import {researchAssembly,assemblyParts,assemblyCenter,assemblyZone} from '../src/interactions/research-assembly.js'
import {researchAssemblyView} from '../src/rendering/research-assembly.js'
import {campaign} from '../src/missions/campaign.js'
import {architectDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
import {physics} from '../src/physics/world.js'
import {architectAnnex} from '../src/environment/architect.js'
const phys=await physics(),scene=new T.Scene(),view=researchAssemblyView(scene),center=new T.Vector3(...assemblyCenter).add(new T.Vector3(0,.032,0))
try{
 const no=()=>{},m=new Proxy({}, {get:(_t,k)=>k==='p'?()=>({}):{}})
 architectAnnex({zone:no,m,box:no,solid:(_m,...a)=>phys.box(...a),put:no,shadow:no,sign:no,physics:phys})
 assert(phys.standingAt(center));assert(assemblyZone(center));assert(assemblyZone(center.clone().add(new T.Vector3(0,.5,0))));assert(!assemblyZone(center.clone().setY(0)));assert(!assemblyZone(center.clone().setX(-10)))
 const task=researchAssembly()
 for(const part of assemblyParts){
   const point=new T.Vector3(...part.at).add(new T.Vector3(0,.032,0));assert(phys.standingAt(point))
   assert.equal(task.act('wren',point,true),null);assert.equal(task.act(part.role,point,false),null)
   assert.equal(task.act(part.role,center,true),null)
   assert.equal(task.act(part.role,point,true),'carry');assert(task.state(part.role).carrying)
   view.update(task.state(part.role),point);assert(view.root.visible)
   assert.equal(task.act(part.role,point,true),null)
   assert(!task.state('wren').carrying);assert.equal(task.act(part.role,center,true),null)
   assert.equal(task.act(part.role,point,true),'carry')
   assert.equal(task.act(part.role,center,true),'installed')
 }
 assert.equal(task.act('lumen',center,true),null);assert.equal(task.act('wren',center,true),'complete');assert(task.state('wren').done);assert.equal(task.act('wren',center,true),null)
 view.update(task.state('wren'),center)
 const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}
 const old={...def,crewSwitches:def.crewSwitches.filter(x=>x.objective!=='paired'),runtime:{...def.runtime,puzzles:{paired:'paired',lattice:'lattice'}},objectives:def.objectives.map(o=>['paired','lattice'].includes(o.id)?{...o,type:'puzzle'}:o)}
 for(const choice of ['design','people'])for(const id of ['paired','archive-choice','lattice','return']){
   store.clear();const r=campaign(old);r.begin(1,{hp:old.levels[1].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
   while(r.current().id!==id){const o=r.current();assert(o.type==='choice'?r.choose(o.id,choice):r.emit(o.type,o.id))}
   assert(r.save(r.current().at,r.castPositions));const next=campaign(def);assert(next.saved);next.restore();assert.equal(next.current().id,id)
   if(id==='paired')assert(next.crewScope.allows('lumen')&&next.crewScope.allows('sable'))
 }
 console.log('PASS research construction: role-specific carrying/installing, interruption, real Rapier clearance, disposal, eight legacy saves')
}finally{view.dispose();assert(!scene.children.length);phys.dispose()}
