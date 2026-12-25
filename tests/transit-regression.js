import assert from 'node:assert/strict'
import * as T from 'three'
import {memoryTram,transitPlan} from '../src/missions/transit.js'
import {campaign} from '../src/missions/campaign.js'
import {phaseLifecycle} from '../src/missions/lifecycle.js'
import {definitions} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const original=definitions[0],route=[{id:'board',phase:1,type:'interact'},{id:'arrive',phase:2,type:'reach'},{id:'finish',phase:5,type:'finish'}]
const raw={boarding:'board',film:'ride',start:[0,0,1],end:[20,0,1],arrival:[39.5,.032,7.5],yaw:0}
const def={...original,id:'transit-fixture',objectives:route,runtime:{phaseEntryFilms:{resonance:'ride'},transit:raw},films:{...original.films,ride:[[4,[0,0,0],[1,0,0],[0,1,0],'vale','Memory ride']]},captions:{...original.captions,ride:'Ride'}}
assert.equal(transitPlan(original,original.objectives),null)
for(const patch of [{boarding:'finish'},{film:'bad'},{arrival:[NaN,0,0]},{end:raw.start},{yaw:Infinity}])assert.throws(()=>transitPlan({...def,runtime:{...def.runtime,transit:{...raw,...patch}}},route),/Invalid fictional transit/)
const run=campaign(def);assert.equal(run.transit.duration,4);assert(Object.isFrozen(run.transit.arrival));run.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});let events=[];const life=phaseLifecycle(e=>events.push(e));life.start(run);assert(run.emit('interact','board'))
// The mission controller checks the authored on-foot arrival, places the
// player and saves before starting the transitional film.
assert(run.save(run.transit.arrival,[]));assert(life.advance(run));assert.equal(events.at(-1).entryFilm,'ride')
const restored=campaign(def);assert.deepEqual(restored.restore().position,raw.arrival);events=[];life.start(restored,true);assert.equal(events[0].entryFilm,null)
const scene=new T.Scene(),tram=memoryTram(scene);assert(!tram.active);assert(scene.children.includes(tram.root));assert(tram.root.children.length>20)
tram.start(run.transit);assert(tram.active);assert.deepEqual(tram.subject.p.toArray(),raw.start);tram.tick(2);assert.deepEqual(tram.subject.p.toArray(),[10,0,1]);tram.tick(10);assert.deepEqual(tram.subject.p.toArray(),raw.end);tram.stop();assert(!tram.active)
tram.start(run.transit,true);assert.deepEqual(tram.subject.p.toArray(),[10,0,1]);tram.tick(4);assert.deepEqual(tram.subject.p.toArray(),[10,0,1]);tram.stop();tram.start(run.transit);assert.deepEqual(tram.subject.p.toArray(),raw.start);tram.dispose();assert(!scene.children.includes(tram.root))
console.log('Fictional transit: safe authored phase contract, arrival checkpoint and restore, procedural carriage motion, reduced-motion midpoint and disposal passed (non-rendered fixture)')
