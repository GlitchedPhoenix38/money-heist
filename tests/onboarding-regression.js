import assert from 'node:assert/strict'
import {definitions,dawnDefinition} from '../src/missions/definitions.js'
import {openingHint,compactOpening} from '../src/missions/onboarding.js'
import {linkedGreeting,linkedBriefing} from '../src/missions/story-flow.js'
import {campaign} from '../src/missions/campaign.js'
import {kits} from '../src/training/config.js'
const first=dawnDefinition.films.briefing,compact=compactOpening(first)
assert.equal(first.length,4);assert.equal(compact.length,2);assert(compact.reduce((n,s)=>n+s[0],0)<first.reduce((n,s)=>n+s[0],0))
assert(compact.every(a=>a.length===6));assert.match(openingHint('crimson-dawn','vale'),/WASD/);assert.match(openingHint('crimson-dawn','vale',true),/Use/);assert.match(openingHint('crimson-dawn','tide'),/only a bonus/);assert.match(openingHint('crimson-dawn','echo',true),/Pulse/);assert.equal(openingHint('crimson-dawn','vale',false,false),'');assert.equal(openingHint('crimson-dawn','gold'),'');assert.equal(openingHint('lantern-echo','witness'),'')
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v))}
for(const d of definitions){
 const r=campaign(d);r.begin(0,{hp:d.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
 const first=r.current();assert(!linkedGreeting(r,false,true));assert(!linkedGreeting(r,true,false))
 const greeting=linkedGreeting(r,true,true)
 if(d.after){
   assert.equal(greeting,first);const frames=linkedBriefing(d,d.films.briefing);assert.equal(frames.length,d.films.briefing.length);assert(frames[0][5].includes(d.films.briefing[0][5]));assert(frames[0][0]<=10)
   assert(r.emit(greeting.type,greeting.id));assert(!linkedGreeting(r,true,true));assert(r.save(d.runtime.spawn,r.castPositions));const resumed=campaign(d);assert(resumed.saved);resumed.restore();assert(!linkedGreeting(resumed,true,true))
 }else assert.equal(greeting,null)
}
const before=definitions.reduce((n,d)=>n+Object.keys(d.runtime.encounters).length,0)
assert.equal(before,3,'only three distinct remaining combat chapter set pieces')
console.log('PASS opening hints desktop/touch/guide-off, compact opening, eleven linked causal greetings, original resume and three remaining combat chapters')
