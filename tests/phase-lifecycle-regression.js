// Deterministic route/presentation contract using real campaign, definitions
// and director with a minimal DOM fixture. Not a rendered game playthrough.
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {phaseLifecycle} from '../src/missions/lifecycle.js'
import {director} from '../src/missions/director.js'
import {definitions} from '../src/missions/definitions.js'
import {campaign} from '../src/missions/campaign.js'
import {kits} from '../src/training/config.js'

const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
const position=[0,.032,10],crew=[['vale',1.36,0,4.6,.18]]
const initial=def=>({hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
const begin=def=>{const run=campaign(def);run.begin(0,initial(def));return run}
const step=run=>{const o=run.current();assert(o.type==='choice'?run.choose(o.id,o.options[0]):run.emit(o.type,o.id));return o}
const key=def=>'meridian.mission.v1.'+def.id+'.checkpoint'

for(const def of definitions){
 const run=begin(def),events=[]
 const lifecycle=phaseLifecycle(e=>events.push(e))
 assert.equal(lifecycle.advance(run),false)
 lifecycle.start(run)
 assert.equal(events[0].kind,'begin')
 assert.equal(events[0].enteredPhase,run.phaseId)
 assert.equal(events[0].entryFilm,null)
 let enterFilms=0,exitPhases=0,optionals=0
 while(run.current()){
   const oldPhase=run.phaseId
   step(run)
   assert(lifecycle.advance(run))
   const event=events.at(-1)
   assert.equal(event.from.phaseId,oldPhase)
   assert.equal(event.to.phaseId,run.phaseId)
   assert.equal(event.exitedPhase,oldPhase===run.phaseId?null:oldPhase)
   if(event.exitedPhase)exitPhases++
   assert.equal(event.enteredPhase,oldPhase===run.phaseId?null:run.phaseId)
   if(event.entryFilm){
     enterFilms++
     assert.equal(event.entryFilm,def.runtime.phaseEntryFilms[event.to.phaseId])
     if(event.entryFilm==='complication')assert.equal(event.to.objectiveType,['silent-vault','broken-allegiance'].includes(def.id)?'interact':'encounter')
   }
   assert.equal(lifecycle.advance(run),false)
   for(const opt of def.objectives.filter(o=>o.optional&&run.available(o))){
     assert(run.emit(opt.type,opt.id));optionals++
     assert.equal(lifecycle.advance(run),false,'optional completion does not replay phase effects')
   }
   if(run.current()){
     assert(run.save(position,crew))
     const before=storage.get(key(def))
     const restored=campaign(def);restored.restore()
     const restoredEvents=[],resume=phaseLifecycle(e=>restoredEvents.push(e))
     resume.start(restored,true)
     assert.equal(restoredEvents.length,1)
     assert.equal(restoredEvents[0].kind,'restore')
     assert.equal(restoredEvents[0].entryFilm,null)
     assert.equal(restoredEvents[0].enteredPhase,null)
     assert.equal(restoredEvents[0].to.objectiveId,run.current().id)
     assert.equal(resume.advance(restored),false)
     assert.equal(storage.get(key(def)),before,'presentation does not modify save')
   }
 }
 assert.equal(optionals,run.stats().optional)
 assert.equal(enterFilms,Object.keys(def.runtime.phaseEntryFilms).length)
 assert.equal(exitPhases,def.phaseIds.length-1)
 assert.equal(events.at(-1).kind,'complete')
 assert.equal(events.at(-1).to.objectiveId,null)
 assert.equal(lifecycle.advance(run),false)
 run.finish()
 assert(run.best>0&&!run.saved)
 assert.throws(()=>lifecycle.start(run),/completed mission/)
 const invalid=begin({...def,runtime:{...def.runtime,transit:undefined,phaseEntryFilms:{missing:'complication'}}})
 assert.throws(()=>lifecycle.start(invalid),/phase entry film/)
}

const [dawn,echo]=definitions
const events=[],lifecycle=phaseLifecycle(e=>events.push(e))
let calls=0
let run=begin(dawn)
lifecycle.start(run)
const initialCallback=lifecycle.once(()=>calls++)
initialCallback();initialCallback()
assert.equal(calls,1)
const oldObjective=lifecycle.once(()=>calls++)
step(run);lifecycle.advance(run);oldObjective()
assert.equal(calls,1,'stale objective callback')
const oldRetry=lifecycle.once(()=>calls++)
assert(run.save(position,crew))
run.restore();lifecycle.start(run,true);oldRetry()
assert.equal(calls,1,'stale callback on retry of same operation/objective')
const oldReset=lifecycle.once(()=>calls++)
lifecycle.reset();oldReset()
assert.equal(lifecycle.advance(run),false)
assert.equal(lifecycle.current,null)
assert.equal(calls,1,'reset invalidates pending callbacks')
lifecycle.start(run,true)
const oldSwitch=lifecycle.once(()=>calls++)
const other=begin(echo)
lifecycle.start(other)
oldSwitch()
assert.equal(calls,1,'cross-operation callback')
assert.equal(lifecycle.advance(run),false)

// Real director against stubbed DOM and real camera: all authored films in
// normal/reduced motion, natural and skipped completion, stop/reset handling.
let reduced=false
const panels=[]
globalThis.window={matchMedia:()=>({get matches(){return reduced}})}
globalThis.document={
 createElement:()=>({hidden:false,dataset:{},firstChild:{textContent:''},lastChild:{style:{}}}),
 body:{append:e=>panels.push(e)}
}
const camera=new PerspectiveCamera(60,16/9,.1,1000)
const lines=[],film=director(camera,(...line)=>lines.push(line))
const panel=panels[0]
const finite=()=>[...camera.position.toArray(),...camera.quaternion.toArray(),camera.fov].every(Number.isFinite)
let natural=0,skipped=0
for(reduced of [false,true]){
 for(const def of definitions){
   for(const [name,path] of Object.entries(def.films)){
     const run=begin(def),life=phaseLifecycle(()=>{})
     life.start(run)
     let finished=0
     const play=()=>film.play(name,def.captions[name],path,life.once(()=>finished++))
     lines.length=0;play()
     assert.equal(panel.dataset.film,name)
     assert.equal(panel.firstChild.textContent,def.captions[name])
     for(const [i,[duration]] of path.entries()){
       assert.equal(film.index,i)
       film.frame(duration/2)
       assert(finite())
       if(reduced)assert.equal(Number(panel.lastChild.style.opacity),0)
       film.frame(duration/2+.001)
     }
     assert.equal(finished,1);assert(panel.hidden&&!film.active)
     assert.deepEqual(lines,path.map(s=>[s[4],s[5],s[0]]))
     film.skip();assert.equal(finished,1);natural++
     for(const framed of [false,true]){
       play()
       if(framed)film.frame(.2)
       film.skip();film.skip();film.release(.1)
       assert(finite());assert(panel.hidden&&!film.active)
       skipped++
     }
     assert.equal(finished,3)
     play();film.stop();film.skip()
     assert.equal(finished,3)
     play();life.reset();film.skip()
     assert.equal(finished,3,'canceled continuation cannot fire even if director finishes')
   }
 }
}
// The actual director can start arrival in the briefing continuation without
// losing the new callback when the previous shot is stopped.
run=begin(dawn);lifecycle.start(run)
const chained=[]
film.play('briefing',dawn.captions.briefing,dawn.films.briefing,lifecycle.once(()=>{
 chained.push('briefing')
 film.play('arrival',dawn.captions.arrival,dawn.films.arrival,lifecycle.once(()=>chained.push('arrival')))
}))
film.skip()
assert.equal(panel.dataset.film,'arrival');assert(film.active)
film.skip();film.skip()
assert.deepEqual(chained,['briefing','arrival'])
const filmCount=definitions.reduce((n,d)=>n+Object.keys(d.films).length,0);assert.equal(natural,filmCount*2);assert.equal(skipped,filmCount*4)
assert.throws(()=>film.play('bad','Invalid',[[NaN,[0,0,0],[0,0,0],[0,0,0],'vale','test']],()=>{}),/Invalid authored cinematic path/)
assert.throws(()=>film.play('bad','Invalid',[],()=>{}),/Invalid authored cinematic path/)
console.log('Phase lifecycle: all missions, optional/phase boundaries, restore, restart/reset and stale callback isolation passed')
console.log('Director fixture:',natural,'natural and',skipped,'skip sequences, reduced motion, cancellation and briefing/arrival chaining passed')
