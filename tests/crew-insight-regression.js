import assert from 'node:assert/strict'
import {assignments,routes} from '../src/missions/assignments.js'
import {crewInsight} from '../src/player/crew-insight.js'
const data=new Map([['unrelated','keep']]);let writes=0
const journal=assignments(()=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>{writes++;data.set(k,v)}}))
const location=id=>({'collection-poster':[3,0,4],'square-sun':[1,0,2],'atrium-rings':[0,0,0]})[id]
const p={x:0,y:0,z:0},ability=crewInsight()
assert.equal(journal.roleContext(p,location),null)
journal.choose(routes[0]);const ctx=journal.roleContext(p,location)
assert.deepEqual(ctx,{route:'print',step:0,total:3,floor:0,distance:5,next:routes[0].steps[1][1]})
for(const [id,expected] of [['vale','Vale · 3 inspections left'],['lumen','Lumen · Ground level'],['rook','Rook · 5 m straight-line'],['sable','Sable · '+routes[0].steps[1][1]]]){
 const option=ability.resolve(id,ctx,true);assert.equal(option.text,expected)
 assert(ability.activate(option));assert.equal(ability.message,expected);assert(!ability.activate(option))
 ability.tick(2,option);assert(ability.cooling);ability.tick(2,option);assert.equal(ability.message,'')
 assert(ability.activate(option));ability.tick(.1,null);assert(!ability.cooling);assert.equal(ability.message,'')
}
assert.equal(ability.resolve('wren',ctx,true),null);assert.equal(ability.resolve('unknown',ctx,true),null)
assert.equal(ability.resolve('rook',ctx,false),null);assert.equal(ability.resolve('rook',{...ctx,distance:NaN},true),null)
assert.equal(ability.resolve('lumen',{...ctx,floor:-4.5},true).text,'Lumen · Lower level')
assert.equal(writes,0);assert.equal(journal.count(routes[0]),0);assert.deepEqual([...data],[['unrelated','keep']])
journal.toggleTools();assert.equal(journal.roleContext(p,location),null);journal.toggleTools()
const before=ability.resolve('vale',ctx,true);ability.activate(before);journal.inspect('collection-poster');const after=ability.resolve('vale',journal.roleContext(p,location),true)
assert.notEqual(before.key,after.key);ability.tick(.1,after);assert.equal(ability.message,'');assert(ability.activate(after))
journal.trial();assert.equal(journal.roleContext(p,location),null);ability.tick(0,null);assert(!ability.cooling)
assert.equal(data.get('unrelated'),'keep');assert.equal(writes,1)
console.log('Crew role insights: all four roles, no progress or save writes, cooldown, invalid context, assignment change and relay reset passed')
