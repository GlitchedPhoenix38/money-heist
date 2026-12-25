import assert from 'node:assert/strict'
import * as T from 'three'
import {observatoryLink,observatoryStations} from '../src/interactions/observatory-link.js'
import {observatoryView} from '../src/rendering/observatory-link.js'
import {campaign} from '../src/missions/campaign.js'
import {glassEmpireDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const scene=new T.Scene(),view=observatoryView(scene)
for(const choice of ['sky','city']){
 const link=observatoryLink(choice),[a,b]=observatoryStations
 const p=new T.Vector3(...a.at),q=new T.Vector3(...b.at)
 view.update(link.state());assert(view.root.visible)
 assert(!link.activate('lumen',p,true));assert(!link.activate('wren',q,true));assert(!link.activate('wren',p,false))
 assert(!link.activate('wren',new T.Vector3(p.x,0,p.z),true))
 assert(link.activate('wren',p,true));view.update(link.state())
 assert(!link.activate('wren',q,true));assert(link.activate('lumen',q,true))
 assert(link.state().done);view.update(link.state());assert(!view.root.visible)
}
view.dispose();assert(!scene.children.includes(view.root))
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
const old={...def,crewSwitches:def.crewSwitches.filter(s=>s.objective!=='constellation'),runtime:{...def.runtime,puzzles:{constellation:'lattice'}},objectives:def.objectives.map(o=>o.id==='constellation'?{...o,type:'puzzle'}:o)}
for(const choice of ['sky','city'])for(const target of ['constellation','descend']){
 storage.clear();const run=campaign(old);run.begin(0,{hp:old.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
 while(run.current().id!==target){const o=run.current();assert(o.type==='choice'?run.choose(o.id,choice):run.emit(o.type,o.id))}
 assert(run.save([52.5,2.912,-20.2],run.castPositions));const key='meridian.mission.v1.'+def.id+'.checkpoint',saved=storage.get(key)
 const next=campaign(def);assert(next.saved);next.restore();assert.equal(next.current().id,target);assert.equal(next.choices['memory-choice'],choice);assert.equal(storage.get(key),saved)
 if(target==='constellation')assert(next.crewScope.allows('lumen'))
}
console.log('PASS two cooperative observatory variants, role/floor/position rejection, world geometry disposal and four legacy checkpoints')
