import assert from 'node:assert/strict'
import {echoTrail} from '../src/interactions/echo-trail.js'
import {tour} from '../src/interactions/tour.js'
let writes=0;const legacy=new Map([['meridian.mission.v1.crimson-dawn.checkpoint','untouched']]);globalThis.localStorage={getItem:k=>legacy.get(k)??null,setItem:()=>writes++}
const trail=echoTrail();assert.equal(trail.goal(),null);assert(!trail.start('invalid'));assert(trail.start('sun'));assert(trail.goal().includes('sun mosaic'))
assert(!trail.inspect('first-series'));assert.equal(trail.resonance,3);assert(!trail.inspect('square-sun'));trail.tick(-1);trail.tick(NaN);assert.equal(trail.resonance,3);trail.tick(3);assert.equal(trail.resonance,0)
assert(trail.inspect('square-sun'));assert(!trail.inspect('square-sun'));assert(trail.inspect('atrium-rings'));assert.equal(trail.progress,2);assert(trail.goal().includes('Optional'));assert(trail.inspect('meridian-seal'));assert(trail.clue);assert(!trail.inspect('meridian-seal'))
assert(trail.start('ink'));assert.equal(trail.progress,0);assert(!trail.clue);assert(trail.inspect('collection-poster'));assert(trail.inspect('first-series'));assert(trail.inspect('cast-gold'));assert(trail.goal().includes('printed archive'));trail.cancel();assert.equal(trail.goal(),null)
// Real field interaction dispatch, no renderer or input overrides. Fictitious
// observations are the existing public exhibit positions, not security routes.
const game=tour([], {click(){},door(){}}),element=()=>({textContent:'',hidden:false}),hud={place:element(),goal:element(),prompt:element()}
const at=(x,y,z)=>({x,y,z});const inspect=(x,y,z)=>{game.interact(at(x,y,z));game.update(.01,at(x,y,z),hud)}
assert(game.trail.start('sun'));inspect(0,0,5.8);assert(hud.goal.textContent.includes('1/2'));inspect(0,0,-8);assert(hud.goal.textContent.includes('Optional'));inspect(0,-4.5,-42);assert(hud.goal.textContent.includes('concentric sun'))
assert(game.trail.start('ink'));inspect(-12.88,0,1.9);assert(hud.goal.textContent.includes('1/2'));inspect(-5,-4.5,-35);assert(hud.goal.textContent.includes('Optional'));inspect(5,-4.5,-35);assert(hud.goal.textContent.includes('printed archive'))
assert(game.trail.start('sun'));game.journal.choose(game.journal.routes[0]);game.update(.01,at(0,0,10),hud);assert.equal(game.trail.goal(),null);assert(hud.goal.textContent.includes('missing print'))
game.journal.trial();assert(!game.trail.start('ink'));game.reset();assert.equal(game.trail.goal(),null);assert.equal(writes,0);assert.equal(legacy.get('meridian.mission.v1.crimson-dawn.checkpoint'),'untouched')
console.log('Echo trails: both public-art paths, recoverable magical resonance, distinct optional clues, real field dispatch, journal/relay and save isolation passed')
