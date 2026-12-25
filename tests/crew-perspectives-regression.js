import assert from 'node:assert/strict'
import * as T from 'three'
import {perspectiveScene,perspectiveReady,workshopBranch} from '../src/interactions/crew-perspectives.js'
import {campaign} from '../src/missions/campaign.js'
import {brokenAllegianceDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
import {physics} from '../src/physics/world.js'
import {copperWorks} from '../src/environment/workshop.js'
const phys=await physics()
try{
 phys.box(0,-.27,14,110,.52,50);phys.box(-37,-.27,-22,40,.52,50)
 const n=()=>{},m=new Proxy({}, {get:(_t,k)=>k==='p'?()=>({}):{}})
 copperWorks({zone:n,m,box:n,solid:(_m,...args)=>phys.box(...args),put:n,shadow:n,sign:n,physics:phys})
 for(const choice of ['collaborate','reflect'])assert(phys.standingAt(new T.Vector3(...workshopBranch(choice).at).add(new T.Vector3(0,.04,0))),'branch target reachable')
 assert.notDeepEqual(workshopBranch('collaborate').at,workshopBranch('reflect').at)
 for(const role of ['rook','sable']){
   const s=perspectiveScene(role),point=new T.Vector3(...s.at)
   assert(perspectiveReady(role,role,point,true));assert(!perspectiveReady(role,'wren',point,true));assert(!perspectiveReady(role,role,point,false))
   assert.equal(s.options.length,2);assert(s.options.every(o=>s.responses[o]))
 }
 // Earlier noninteractive chapter checkpoints remain valid at every changed
 // objective despite the new temporary roles and branch-specific position.
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
 const old={...def,crewSwitches:[],runtime:{...def.runtime,puzzles:{symbols:'lattice'}},objectives:def.objectives.map(o=>o.id==='symbols'?{...o,type:'puzzle'}:o.id==='echo'?{...o,type:'encounter'}:o)}
 for(const choice of ['collaborate','reflect'])for(const target of ['rook','sable','symbols','echo','return']){
   storage.clear();const run=campaign(old);run.begin(0,{hp:old.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
   while(run.current().id!==target){const o=run.current();assert(o.type==='choice'?run.choose(o.id,choice):run.emit(o.type,o.id))}
   assert(run.save(run.current().at??[0,-4.468,-38],[]));const key='meridian.mission.v1.'+def.id+'.checkpoint',saved=storage.get(key)
   const next=campaign(def);assert(next.saved);next.restore();assert.equal(next.current().id,target);assert.equal(storage.get(key),saved)
   if(['rook','sable'].includes(target))assert(next.crewScope.allows(target))
 }
 console.log('PASS distinct role notes, role/ground rejection, two different actual Rapier workshop targets, ten old checkpoint boundaries')
}finally{phys.dispose()}
