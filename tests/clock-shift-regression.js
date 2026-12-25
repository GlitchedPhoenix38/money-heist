import assert from 'node:assert/strict'
import * as T from 'three'
import {clockShift,clockRoom} from '../src/interactions/clock-shift.js'
import {clockField} from '../src/rendering/clock-field.js'
import {physics} from '../src/physics/world.js'
import {asterCourt} from '../src/environment/aster.js'
import {citySideBoundary} from '../src/environment/city-limits.js'
import {campaign} from '../src/missions/campaign.js'
import {silentVaultDefinition} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const phys=await physics(),scene=new T.Scene(),view=clockField(scene)
try{
 phys.box(-37,-.27,-22,40,.52,50);citySideBoundary(phys,-1)
 const no=()=>{},mat=new Proxy({}, {get:(_t,k)=>k==='p'?()=>({}):{}})
 asterCourt({zone:no,m:mat,box:no,solid:(_,...args)=>phys.box(...args),put:no,shadow:no,sign:no,physics:phys})
 for(const level of [0,1,2])for(const still of [false,true]){
   const game=clockShift(level)
   let s=game.state(still);assert.equal(s.index,0)
   const outside=new T.Vector3(-44,0,-18)
   assert(!clockRoom(outside));assert.equal(game.tick(.1,outside,true,still).charge,0)
   const initial=s.at.slice(),seen=new Set()
   for(let i=0;i<160&&!s.done;i++){
     const p=new T.Vector3().fromArray(s.at);assert(clockRoom(p));assert(phys.standingAt(p),'field in accessible real room '+p.toArray())
     seen.add(s.index);view.update(s);assert(view.root.visible);assert.deepEqual(view.root.position.toArray(),s.at)
     // A player above the floor or outside cannot charge. Grounded continuous
     // follow samples a bounded target path rather than teleporting the runtime.
     if(i===0){assert.equal(game.tick(.1,p,false,still).charge,0);s=game.state(still)}
     const next=game.tick(.1,p,true,still)
     if(!still&&s.index===1&&!next.done&&next.index===1)assert.notDeepEqual(s.at,next.at)
     if(still&&s.index===1&&next.index===1)assert.deepEqual(s.at,next.at)
     s=next
   }
   assert(s.done);assert.equal(seen.size,3);view.update(s);assert(!view.root.visible)
 }
 // Old lattice-era checkpoint at hours or afterward remains valid because
 // the objective ID and order are unchanged.
 const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
 const old={...silentVaultDefinition,objectives:silentVaultDefinition.objectives.map(o=>o.id==='echo'?{...o,type:'encounter'}:o),runtime:{...silentVaultDefinition.runtime,puzzles:{hours:'lattice'}}}
 for(const target of ['hours','atrium','echo','return']){
   storage.clear();const run=campaign(old);run.begin(1,{hp:old.levels[1].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
   while(run.current().id!==target){const o=run.current();assert(o.type==='choice'?run.choose(o.id,o.options[0]):run.emit(o.type,o.id))}
   assert(run.save([-49.75,.08,-18],[]));const previous=storage.get('meridian.mission.v1.silent-vault.checkpoint')
   const updated=campaign(silentVaultDefinition);assert(updated.saved);updated.restore();assert.equal(updated.current().id,target)
   assert.equal(storage.get('meridian.mission.v1.silent-vault.checkpoint'),previous)
 }
 assert.equal(Object.keys(silentVaultDefinition.runtime.encounters).length,0);assert.equal(silentVaultDefinition.objectives.find(o=>o.id==='echo').type,'interact')
 console.log('PASS six moving/static clock-field variants, actual Rapier standing clearance, grounded charge, visual lifetime and old lattice/encounter checkpoint compatibility')
}finally{view.dispose();phys.dispose();assert(!scene.children.includes(view.root))}
