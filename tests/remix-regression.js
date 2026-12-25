import assert from 'node:assert/strict'
import {foundryRemix} from '../src/training/remix.js'
import {combat} from '../src/training/combat.js'
import {physics} from '../src/physics/world.js'
import {levels} from '../src/training/config.js'
const result={ending:'Training complete',remaining:0,hp:100}
const r=foundryRemix();assert(!r.begin(-1,1));assert(!r.begin(1,9));assert(r.begin(1,0));assert(!r.startWave(2));assert(r.startWave(1));assert.equal(r.count,levels[1].count-1);assert(!r.finish({ending:'',remaining:1,hp:100},1));assert(!r.finish(result,2))
r.note('unknown');assert(!r.view().goal);r.note('swap');assert(r.view().goal);assert(r.finish(result,1));assert(!r.finish(result,1));assert.equal(r.view().completed,1);assert(r.startWave(2));assert.equal(r.count,levels[1].count);assert(!r.view().goal);r.note('swap');assert(!r.view().goal);r.note('full');assert(r.finish(result,2));assert(r.startWave(3));assert.equal(r.count,levels[1].count+1);r.note('full');assert(!r.view().goal);r.note('swap');assert(r.finish(result,3));assert.equal(r.view().status,'complete');assert.equal(r.view().goals,3);assert(!r.startWave(4))
const copy=r.view();copy.results[0].goal=false;assert.equal(r.view().goals,3)
assert(r.begin(0,1));assert(r.startWave(1));assert.equal(r.count,1);assert(!r.finish({ending:'Simulation failed',remaining:1,hp:0},1));assert.equal(r.view().status,'failed');assert(!r.startWave(2));r.reset();assert.equal(r.view().status,'idle')
assert(r.begin(2,8));assert(r.startWave(1));assert.equal(r.count,7);assert(r.finish(result,1));assert(r.startWave(2));assert.equal(r.count,8);assert(r.finish(result,2));assert(r.startWave(3));assert.equal(r.count,8);assert(r.finish(result,3));assert.equal(r.view().goals,0,'optional goals never block completion')
// Actual existing fictional simulation event hook; no changes to targeting,
// damage, or ordinary arena rules. Completion cases above are controller fixtures.
const phys=await physics();let writes=0;globalThis.localStorage={setItem(){writes++}}
try{r.begin(1,2);r.startWave(1);const sim=combat(phys,[],type=>r.note(type));sim.start({difficulty:1,count:r.count});assert.equal(sim.remaining,1);const hp=sim.hp,score=sim.score;sim.select(1);assert(r.view().goal);assert.equal(sim.hp,hp);assert.equal(sim.score,score);sim.stop();r.reset();sim.start({difficulty:1,count:2});assert.equal(sim.remaining,2);assert.equal(sim.hp,levels[1].tolerance);sim.stop();assert.equal(writes,0)}finally{phys.dispose()}
console.log('Echo remix: varied bounded phases, optional resonance events, success/failure/retry, actual swap event and ordinary simulation isolation passed')
