import assert from 'node:assert/strict'
import {gameModes,modeRegistry} from '../src/game/modes.js'
import {definitions} from '../src/missions/definitions.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {rewardLedger} from '../src/missions/rewards.js'
import {operationHistory} from '../src/missions/operation-history.js'
import {assignments} from '../src/missions/assignments.js'
import {storyLedger} from '../src/interactions/story-ledger.js'
import {tutorialPreference} from '../src/interactions/first-tutorial.js'
import {foundryRecords} from '../src/training/records.js'
import {waitForLandscape} from '../src/ui/orientation-gate.js'
import {loadSettings} from '../src/settings.js'

// Pin the actual v1 read surface including all per-operation keys.
const keys=['meridian-settings','meridian.mission.selection.v1','meridian.operation-history.v1',
 'meridian.operation-outcomes.v1','meridian.rewards.v1','meridian.field.v1','meridian.story.v1',
 'meridian.foundry.v1','meridian.first-tutorial.v1',
 ...definitions.flatMap(d=>['checkpoint','best'].map(s=>'meridian.mission.v1.'+d.id+'.'+s))]
assert.equal(new Set(keys).size,33)
const bytes=new Map(keys.map(key=>[key,'  {"version":99}  ']))
const original=new Map(bytes),reads=new Set(),writes=[]
globalThis.localStorage={
 getItem(key){reads.add(key);return bytes.get(key)??null},
 setItem(key,value){writes.push(key);bytes.set(key,String(value))}
}
const queue=new Map()
let serial=0,boots=0,draws=0
const clock={
 requestAnimationFrame(fn){queue.set(++serial,fn);return serial},
 cancelAnimationFrame(id){queue.delete(id)}
}
function tick(){
 assert.equal(queue.size,1)
 const [[id,fn]]=queue
 queue.delete(id);fn(123)
}
const releases=[]
const game=gameModes(async({own})=>{
 boots++
 own({dispose:()=>releases.push('view')})
 own({dispose:()=>releases.push('world')})
 loadSettings(0);assignments();storyLedger();tutorialPreference();foundryRecords()
 const catalog=missionCatalog(definitions)
 operationHistory(definitions);rewardLedger(definitions.map(d=>d.id)).recover(catalog.entries)
 return ()=>draws++
},clock)
assert.deepEqual([...reads],[])
assert.throws(()=>modeRegistry([{id:'test',enabled:false},{id:'test',enabled:false}]),/Duplicate/)
await assert.rejects(game.start('story'),/disabled/)
await assert.rejects(game.start('unknown'),/Unknown/)
assert.equal(boots,0)
await Promise.all(Array.from({length:20},()=>game.start('legacy')))
assert.equal(boots,1)
assert.deepEqual(reads,new Set([...keys,...definitions.flatMap(d=>['finish.v1','replay.v1'].map(s=>'meridian.mission.v1.'+d.id+'.'+s))]))
assert.deepEqual(bytes,original)
assert.deepEqual(writes,[])
for(let i=0;i<20;i++){await game.start('legacy');tick()}
assert.equal(boots,1)
assert.equal(draws,21) // first draw precedes ready
await assert.rejects(game.start('story'),/disabled/)
const [stale]=queue.values()
game.dispose();game.dispose();stale(456)
assert.equal(draws,21)
assert.equal(queue.size,0)
await assert.rejects(game.start('legacy'),/disposed/)
assert.deepEqual(releases,['world','view'])
assert.deepEqual(bytes,original)
assert.deepEqual(writes,[])

// A final page exit may race an async resource or a failed first frame.
let finish
const pending=gameModes(async({own})=>{
 own({dispose:()=>releases.push('early')})
 const late=await new Promise(resolve=>{finish=resolve})
 own(late)
 return ()=>draws++
},clock)
const boot=pending.start('legacy')
await Promise.resolve()
pending.dispose()
finish({dispose:()=>releases.push('late')})
assert.equal(await boot,false)
assert.deepEqual(releases.slice(-2),['early','late'])
assert.equal(queue.size,0)
for(const fault of ['load','frame']){
 const broken=gameModes(async({own})=>{
   own({dispose:()=>releases.push(fault)})
   if(fault==='load')throw Error('load')
   return ()=>{throw Error('frame')}
 },clock)
 await assert.rejects(broken.start('legacy'),new RegExp(fault))
 broken.dispose()
 assert.equal(releases.filter(r=>r===fault).length,1)
 assert.equal(queue.size,0)
}
const rotationListeners=new Set()
const portrait={matches:true,addEventListener:(key,f)=>rotationListeners.add(f),removeEventListener:(key,f)=>rotationListeners.delete(f)}
const waiting=gameModes(async({signal})=>{
 await waitForLandscape(portrait,signal)
 signal.throwIfAborted()
 throw Error('unexpected boot')
},clock)
const gate=waiting.start('legacy')
await Promise.resolve()
assert.equal(rotationListeners.size,1)
waiting.dispose()
assert.equal(await gate,false)
assert.equal(rotationListeners.size,0)
assert.equal(queue.size,0)
console.log('PASS mode registry, disabled story, single boot/loop, partial failure, late cleanup and 33 protected legacy keys')
