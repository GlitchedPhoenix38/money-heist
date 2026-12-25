import assert from 'node:assert/strict'
import {safehouse,lanternNear,lanternSpawns,preparations} from '../src/interactions/safehouse.js'
const session=safehouse(),original=new Map([['meridian.mission.v1.crimson-dawn.checkpoint','preserve']])
let writes=0;globalThis.localStorage={getItem:k=>original.get(k)??null,setItem:()=>writes++}
assert.equal(session.choice,null);assert(!session.choose('nonexistent'));assert.equal(session.choice,null)
for(const prep of preparations){assert(session.choose(prep.id));assert.equal(session.choice,prep);assert(prep.text.length>0)}
assert(!session.choose('invalid'));assert.equal(session.choice.id,'foundry');session.reset();assert.equal(session.choice,null)
const hero={p:{x:12,y:.032,z:12},ground:true,crouch:false}
assert(lanternNear(hero,true));assert(!lanternNear(hero,false));assert(!lanternNear({...hero,ground:false},true));assert(!lanternNear({...hero,crouch:true},true));assert(!lanternNear({...hero,p:{x:12,y:-4.5,z:12}},true));assert(!lanternNear({...hero,p:{x:6,y:0,z:12}},true));assert(!lanternNear(null,true));
for(const [x,y,z] of lanternSpawns)assert(lanternNear({...hero,p:{x,y,z}},true))
assert.equal(writes,0);assert.equal(original.get('meridian.mission.v1.crimson-dawn.checkpoint'),'preserve')
console.log('Safehouse: session-only distinct preparation, invalid choice, safe area and relay/mode gating, legacy save isolation passed')
