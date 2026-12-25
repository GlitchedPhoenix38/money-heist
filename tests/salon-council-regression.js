import assert from 'node:assert/strict'
import {salonCouncil} from '../src/interactions/salon-council.js'
import {campaign} from '../src/missions/campaign.js'
import {masqueradeDefinition as def} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
for(const record of ['catalogue','letter'])for(const approach of ['listen','review'])for(const clue of [false,true]){
 const c=salonCouncil(record,approach,clue)
 assert.equal(c.state.people[0].id,approach==='listen'?'artist':'curator')
 assert.equal(c.state.message.includes('optional record'),clue)
 assert(!c.finish());assert(!c.reply('credit'));assert(!c.speak('invalid'))
 c.speak('curator');assert(!c.reply('confirm'))
 c.speak('author');assert(!c.reply('display'));assert(c.state.message.includes('private'));assert(c.reply('return'))
 c.speak('artist');assert(!c.reply('assume'));assert(c.reply('credit'))
 c.speak('curator');assert(c.reply('confirm'));assert(c.state.ready)
 c.speak('artist');assert(c.reply('private'));assert(!c.state.ready);assert(!c.finish())
 c.speak('curator');assert(c.reply('review'));assert(c.state.ready);assert(c.finish());assert(!c.finish())
}
const storage=new Map();globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
const old={...def,runtime:{...def.runtime,puzzles:{constellation:'lattice'}}}
for(const record of ['catalogue','letter'])for(const approach of ['listen','review'])for(const target of ['constellation','return']){
 storage.clear();const run=campaign(old);run.begin(1,{hp:old.levels[1].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
 while(run.current().id!==target){const o=run.current();assert(o.type==='choice'?run.choose(o.id,o.id==='record'?record:approach):run.emit(o.type,o.id))}
 assert(run.save([-49.4,.032,12.8],[]));const key='meridian.mission.v1.'+def.id+'.checkpoint',saved=storage.get(key)
 const next=campaign(def);assert(next.saved);next.restore();assert.equal(next.current().id,target);assert.deepEqual(next.choices,{record,clarify:approach});assert.equal(storage.get(key),saved)
}
console.log('PASS eight branching salon variants, rejected presumptive offers, changed terms invalidate curator, eight legacy checkpoint cases')
