// Test the actual exploration interaction routing, optional puzzle, radio and
// standalone lifecycle without WebGL. Positions are fixtures, not a traversal test.
import assert from 'node:assert/strict'
import {tour} from '../src/interactions/tour.js'
import {createAwareness} from '../src/cast/awareness.js'
import {studyPoint} from '../src/interactions/sunriseStudy.js'
import {routes} from '../src/missions/assignments.js'
import {campaign} from '../src/missions/campaign.js'
import {crewReport} from '../src/missions/coordination.js'
import {dawn} from '../src/missions/dawn.js'
import {kits} from '../src/training/config.js'
import {Standalone} from '../src/platform/index.js'

const store=new Map()
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const audio={click(){},door(){}}
const exploration=tour([],audio)
const hud={place:{},goal:{},prompt:{}}
const position=([x,y,z])=>({x,y:y+.032,z})
const landmarks={
 'collection-poster':[-12.88,0,1.9], 'square-sun':[0,0,5.8], 'atrium-rings':[0,0,-8],
 proof:[-22,0,-8.55], ledger:[22,0,-8.55], 'first-series':[-5,-4.5,-35],
 'cast-gold':[5,-4.5,-35], 'meridian-seal':[0,-4.5,-42]
}
const inspect=id=>exploration.interact(position(landmarks[id]))
assert.equal(exploration.study.available,false)
assert.equal(exploration.interact(position(studyPoint)),undefined)
exploration.journal.choose(routes[0])
// A stale prompt and an inspection point on the wrong floor cannot advance a chapter.
exploration.update(1/90,position(landmarks['collection-poster']),hud)
exploration.interact(position([0,0,10]))
assert.equal(exploration.journal.count(routes[0]),0)
exploration.interact(position([-12.88,-4.5,1.9]))
assert.equal(exploration.journal.count(routes[0]),0)
for(const route of routes){
 assert(exploration.journal.unlocked(route))
 exploration.journal.choose(route)
 for(const [id] of route.steps)inspect(id)
 assert.equal(exploration.journal.count(route),route.steps.length,route.id)
}
assert.equal(exploration.notes.count,6)
assert.equal(exploration.journal.rewards().length,3)
assert.equal(exploration.study.available,true)
inspect('square-sun');assert.equal(exploration.notes.count,6)
assert.equal(exploration.interact(position([studyPoint[0],0,studyPoint[2]])),undefined)
assert.equal(exploration.interact(position(studyPoint)),'study')
const study=exploration.study
assert.equal(study.pick(-1),false)
study.pick(0);study.pick(8)
assert.equal(study.state.moves,0,'only adjacent swaps count')
study.restart()
for(const [a,b] of [[4,7],[2,5],[1,2],[3,0],[6,3],[7,6],[8,7],[5,8],[4,5],[1,4],[0,1]]){
 assert(study.pick(a));assert(study.pick(b))
}
assert(study.state.solved&&study.state.completed)
assert.deepEqual(study.state.tiles,[0,1,2,3,4,5,6,7,8])
study.restart();assert(study.state.completed&&!study.state.solved)
exploration.reset()
assert.equal(exploration.notes.count,0)
assert.equal(study.available,false)
assert.equal(study.state.completed,false)
assert.equal(exploration.journal.rewards().length,3)
assert.equal(tour([],audio).journal.rewards().length,3)
// Route timer uses simulation time; no time accrues before start or after finish.
exploration.journal.trial();exploration.update(4,position([0,0,10]),hud)
inspect('square-sun')
exploration.update(2,position([0,0,10]),hud)
for(const id of ['proof','ledger','atrium-rings','meridian-seal'])inspect(id)
exploration.update(5,position([0,0,10]),hud)
assert.match(exploration.journal.record(),/2\.0 s/)
assert.deepEqual([...store.keys()],['meridian.field.v1'])
console.log('Field interaction routes, floor checks, journal persistence, relay and Sunrise Study passed')

const awareness=createAwareness()
awareness.update(1/90,'startled');assert.equal(awareness.state,'alert')
for(let i=0;i<90*5;i++){awareness.update(1/90,'');assert(awareness.value>=0&&awareness.value<=1)}
assert.equal(awareness.state,'calm')
awareness.update(1,'curious');assert.equal(awareness.state,'curious')
awareness.reset();assert.equal(awareness.value,0)
console.log('Bounded steward awareness, settling and reset passed')

const run=campaign(dawn)
run.begin(1,{hp:dawn.levels[1].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
const simulated={ending:'',ammo:[0,36,5],slot:0,remaining:3}
for(const obj of run.route){
 const before=structuredClone(run.data)
 const report=crewReport(run,simulated,position([0,0,10]))
 assert(report&&['vale','lumen','rook','sable'].includes(report[0]),obj.id)
 assert.deepEqual(run.data,before,'radio must not advance or mutate the mission')
 assert(run.emit(obj.type,obj.id))
}
assert.equal(crewReport(run,simulated,position([0,0,10])),null)
console.log('Crew radio for all required objectives is read-only')

globalThis.document=Object.assign(new EventTarget(),{hidden:false})
const hostEvents=[]
for(const type of ['ready','play','pause'])document.addEventListener('meridian:'+type,()=>hostEvents.push(type))
const platform=new Standalone()
platform.playing(true);platform.ready();platform.ready();platform.playing(true);platform.playing(true)
document.hidden=true;platform.playing(true);platform.playing(false)
document.hidden=false;platform.playing(true);platform.playing(false);platform.playing(false)
assert.deepEqual(hostEvents,['ready','play','pause','play','pause'])
console.log('Standalone ready/play/pause ordering and deduplication passed')
