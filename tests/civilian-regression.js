import assert from 'node:assert/strict'
import {civilianEncounters,hasCivilianScene} from '../src/interactions/civilian.js'
let writes=0;globalThis.localStorage={setItem(){writes++}}
const encounter=civilianEncounters();assert(!hasCivilianScene('vale'));assert(!hasCivilianScene('__proto__'));assert(!encounter.begin('unknown'));assert.equal(encounter.current(),null)
for(const [id,first,second,outcome] of [
 ['inez','listen','company','Company offered'],['inez','listen','steward','Help accepted'],['inez','space','respect','Space respected'],['inez','space','option','Help available'],
 ['kit','art','time','Choice respected'],['kit','art','together','Company accepted'],['kit','company','listen','Memory shared'],['kit','company','friends','Support offered']
]){
 assert(encounter.begin(id));const a=encounter.current();assert.equal(a.state,'Concerned');assert.equal(a.id,id)
 assert(!encounter.choose(first,second));assert(!encounter.choose(a.node,'invalid'));assert(encounter.choose(a.node,first));const b=encounter.current();assert.notEqual(b.state,'Concerned')
 assert(!encounter.choose(a.node,first));assert(encounter.choose(b.node,second));const c=encounter.current();assert.equal(c.state,'Settled');assert.equal(c.outcome,outcome);assert.deepEqual(c.choices,[])
 assert(!encounter.choose(b.node,second));encounter.cancel();assert.equal(encounter.current(),null)
}
assert.equal(encounter.outcomes().length,2);const prior=encounter.outcomes();assert(encounter.begin('inez'));assert(encounter.choose('concern','listen'));encounter.cancel();assert.deepEqual(encounter.outcomes(),prior)
encounter.reset();assert.deepEqual(encounter.outcomes(),[]);assert.equal(encounter.current(),null);assert.equal(writes,0)
console.log('Civilian encounters: eight nonviolent outcomes, consent-based branches, invalid/duplicate choice rejection, cancellation/replay and save isolation passed')
