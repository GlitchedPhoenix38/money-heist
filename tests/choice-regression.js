// Synthetic, non-shipped operation exercises the bounded branch contract.
// No dialogue UI, real mission authoring or browser playthrough is implied.
import assert from 'node:assert/strict'
import {campaign} from '../src/missions/campaign.js'
import {missionRoute} from '../src/missions/route.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {definitions} from '../src/missions/definitions.js'
import {phaseLifecycle} from '../src/missions/lifecycle.js'
import {kits} from '../src/training/config.js'

const store=new Map(),writes=[]
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>{store.set(k,v);writes.push(k)}}
const [dawn,echo]=definitions
const fixture={...dawn,id:'choice-fixture',runtime:{},objectives:[
 {id:'start',phase:1,type:'interact'},
 {id:'intent',phase:2,type:'choice',options:['help','investigate']},
 {id:'assist',optional:true,type:'collect',when:{choice:'intent',value:'help'},until:'resolve',value:150},
 {id:'detail',optional:true,type:'collect',requires:['assist'],when:{choice:'intent',value:'help'},until:'resolve',value:50},
 {id:'clue',optional:true,type:'collect',when:{choice:'intent',value:'investigate'},until:'resolve',value:300},
 {id:'resolve',phase:3,type:'interact'},
 {id:'tone',phase:3,type:'choice',options:['calm','direct']},
 {id:'message',optional:true,type:'collect',when:{choice:'tone',value:'calm'},until:'finish',value:25},
 {id:'finish',phase:5,type:'finish'}
]}
const other={...fixture,id:'other-choice-fixture'}
const key=(def,s='.checkpoint')=>'meridian.mission.v1.'+def.id+s
const position=[0,.032,10],crew=[['vale',1.36,0,4.6,.18]]
const initial=(def,level=0)=>({hp:def.levels[level].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
const begin=(run,level=0)=>run.begin(level,initial(run.def,level))
const checkpoint=run=>assert(run.save(position,crew))
const emit=(run,id)=>{
 const o=run.def.objectives.find(o=>o.id===id)
 return run.emit(o.type,id)
}

for(const legacy of [dawn,echo]){
 const run=campaign(legacy)
 begin(run);checkpoint(run)
 assert(!Object.hasOwn(JSON.parse(store.get(key(legacy))),'choices'))
 assert.deepEqual(run.choices,{})
 assert(!run.choose('intent','help'))
}
const oldBytes=[dawn,echo].map(def=>store.get(key(def)))
let catalog=missionCatalog([dawn,echo,fixture,other])
assert(catalog.select(fixture.id))
let run=catalog.selected
begin(run)
assert.deepEqual(run.choices,{})
assert(!run.choose('intent','help'),'out of order choice')
assert(!emit(run,'clue'))
assert(emit(run,'start'))
checkpoint(run)
const before=store.get(key(fixture))
assert(!run.choose('intent','unknown'))
assert(!run.choose('tone','direct'))
assert(!emit(run,'intent'),'generic emit must not bypass decision')
assert(run.choose('intent','help'))
assert.deepEqual(run.choices,{intent:'help'})
assert.throws(()=>{run.choices.intent='investigate'},TypeError)
assert(!run.choose('intent','investigate'),'immutable selection per attempt')
assert(!emit(run,'clue'),'unselected branch blocked')
assert(!emit(run,'detail'),'optional dependency respected')
assert(emit(run,'assist'));assert(!emit(run,'assist'))
assert(emit(run,'detail'))
assert.equal(store.get(key(fixture)),before,'unsaved progress cannot change checkpoint')
run.restore()
assert.equal(run.current().id,'intent')
assert.deepEqual(run.choices,{})
const lifecycle=phaseLifecycle(()=>{})
lifecycle.start(run,true)
assert(run.choose('intent','help'));assert(lifecycle.advance(run))
assert(emit(run,'assist'));assert(emit(run,'detail'))
checkpoint(run)
const afterHelp=store.get(key(fixture))
const helpState=JSON.parse(afterHelp)
assert.deepEqual(helpState.choices,{intent:'help'})
assert.equal(helpState.version,1)
assert(catalog.select(other.id))
let alternate=catalog.selected
begin(alternate);assert(emit(alternate,'start'));assert(alternate.choose('intent','investigate'))
assert(emit(alternate,'clue'));checkpoint(alternate)
const alternateBytes=store.get(key(other))
catalog=missionCatalog([dawn,echo,fixture,other])
assert(catalog.select(fixture.id))
run=catalog.selected
assert.deepEqual(run.restore(),helpState)
assert.deepEqual(run.choices,{intent:'help'})
assert(!emit(run,'clue'))
assert(emit(run,'resolve'));assert(!emit(run,'assist'))
assert(run.choose('tone','calm'));assert(emit(run,'message'))
assert.equal(run.stats().optional,3);assert.equal(run.stats().opts,3)
assert(emit(run,'finish'))
const helpScore=run.stats().total
assert(run.finish())
const writeCount=writes.length
assert.equal(run.finish(),false,'completion is idempotent')
assert.equal(writes.length,writeCount)
assert.equal(run.best,helpScore);assert(!run.saved)
assert.equal(store.get(key(other)),alternateBytes)

// Replay with different choices. The shared required path stays finishable,
// and conditional goals/score differ without counting unreachable goals.
begin(run,1);assert.deepEqual(run.choices,{})
assert(emit(run,'start'));assert(run.choose('intent','investigate'))
assert(!emit(run,'assist'));assert(emit(run,'clue'))
assert(emit(run,'resolve'));assert(run.choose('tone','direct'))
assert(!emit(run,'message'));assert.equal(run.stats().optional,1)
assert.equal(run.stats().opts,1);assert(emit(run,'finish'))
const otherScore=run.stats().total
assert.notEqual(otherScore,helpScore)
assert(run.finish());assert.equal(run.best,Math.max(helpScore,otherScore))

// Corrupt choice fields are rejected without overwriting either operation's
// raw save or completed score; valid earlier boundary remains recoverable.
for(const choices of [undefined,null,[],{}, {intent:'unknown'},{intent:'investigate'},
 {intent:'help',tone:'direct'},{intent:'help',foreign:'help'},
 JSON.parse('{"intent":"help","__proto__":"help"}')]){
 const bad=JSON.stringify({...helpState,choices})
 store.set(key(fixture),bad)
 const invalidRun=campaign(fixture)
 assert(!invalidRun.saved,'invalid choice checkpoint accepted: '+bad)
 assert.equal(invalidRun.best,Math.max(helpScore,otherScore))
 assert.equal(store.get(key(fixture)),bad)
 assert.equal(store.get(key(other)),alternateBytes)
}
const early=JSON.stringify({...JSON.parse(before),choices:{intent:'help'}})
store.set(key(fixture),early);assert(!campaign(fixture).saved)
store.set(key(fixture),afterHelp)
run=campaign(fixture);assert.deepEqual(run.restore(),helpState)
run.cancel()
assert(!run.saved);assert.deepEqual(run.choices,{})
assert.equal(run.current(),undefined);assert(!run.choose('tone','direct'))
assert.equal(store.get(key(fixture)),'null')
assert.equal(store.get(key(other)),alternateBytes)
assert.equal(run.best,Math.max(helpScore,otherScore))
assert.deepEqual([dawn,echo].map(def=>store.get(key(def))),oldBytes)
begin(run);assert.equal(run.current().id,'start');assert.deepEqual(run.choices,{})

const modify=(id,patch)=>fixture.objectives.map(o=>o.id===id?{...o,...patch}:o)
const invalid=objectives=>assert.throws(()=>missionRoute({...fixture,objectives}),/Invalid mission graph/)
invalid(modify('intent',{options:['help','help']}))
invalid(modify('intent',{options:['help']}))
invalid(modify('intent',{options:[,'help']}))
invalid(modify('intent',{options:['help',null]}))
invalid(modify('intent',{optional:true}))
invalid(modify('start',{options:['a','b']}))
invalid(modify('resolve',{when:{choice:'intent',value:'help'}}))
invalid(modify('assist',{when:{choice:'missing',value:'help'}}))
invalid(modify('assist',{when:{choice:'intent',value:'unknown'}}))
invalid(modify('assist',{until:'intent'}))
invalid(modify('detail',{when:{choice:'intent',value:'investigate'}}))
invalid(modify('detail',{when:undefined}))

// In-memory retry/cancel still works when storage is denied.
globalThis.localStorage={getItem(){throw Error('disabled')},setItem(){throw Error('disabled')}}
run=campaign(fixture);begin(run);assert(emit(run,'start'))
assert(run.choose('intent','investigate'));checkpoint(run)
assert(emit(run,'clue'));run.restore()
assert.deepEqual(run.choices,{intent:'investigate'})
assert(!run.data.done.includes('clue'));run.cancel();assert(!run.saved)
console.log('Choice contract: alternate optional goals and scores',helpScore,otherScore,
 'checkpoint/retry/replay/cancel, invalid state recovery, operation isolation and idempotent finish passed (synthetic definition)')
