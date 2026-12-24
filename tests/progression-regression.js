// Persistent local replay records, separate from mission and session progress.
import assert from 'node:assert/strict'
import {foundryRecords,recordTime} from '../src/training/records.js'
import {assignments,routes} from '../src/missions/assignments.js'

const map=new Map(),storage=()=>({getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value)})
const foundryKey='meridian.foundry.v1',fieldKey='meridian.field.v1',missionKey='meridian.mission.v1.crimson-dawn.best'
map.set(missionKey,'12345')
const victory=(score,time)=>({ending:'Training complete',remaining:0,hp:72,score,time})
let records=foundryRecords(storage)
assert.equal(records.get('training',1),null)
records.begin('training',1)
assert.equal(records.finish({...victory(100,5),remaining:1},1),null)
assert.equal(records.finish(victory(1200,35.5),1).newScore,true)
assert.equal(records.finish(victory(2000,10),1),null,'one finish per run')
assert.deepEqual(records.get('training',1,5),{bestScore:1200,fastest:35.5,completed:1})
assert.equal(records.get('training',1,4),null)
assert.equal(records.get('training',0,5),null)
assert.equal(records.get('survival',1,5),null)
records=foundryRecords(storage)
assert.deepEqual(records.get('training',1),{bestScore:1200,fastest:35.5,completed:1})
records.begin('training',1,5)
assert.deepEqual(records.finish(victory(1800,48),1),{bestScore:1800,fastest:35.5,completed:2,newScore:true,newTime:false})
records.begin('training',1,0)
assert.deepEqual(records.finish(victory(900,22),1),{bestScore:1800,fastest:22,completed:3,newScore:false,newTime:true})
records.begin('training',1)
assert.deepEqual(records.finish(victory(1800,22),1),{bestScore:1800,fastest:22,completed:4,newScore:false,newTime:false})
records.begin('survival',1)
assert.equal(records.finish(victory(500,12),1),null)
assert.equal(records.finish(victory(1000,24),2),null)
assert.equal(records.get('survival',1),null,'incomplete survival never records a clear')
records.finish(victory(5000,48),3)
assert.deepEqual(records.get('survival',1),{bestScore:5000,fastest:48,completed:1})
records.begin('survival',1)
records.finish({ending:'Simulation failed',hp:0},3)
assert.equal(records.finish(victory(9000,1),3),null)
records.begin('training',1);records.cancel()
assert.equal(records.finish(victory(9000,1),1),null)
records.begin('training',1);records.begin('training',2,8)
records.finish(victory(900,60),1)
assert.equal(records.get('training',2,8).fastest,60)
assert.equal(records.get('training',1).completed,4)
for(const [score,time] of [[NaN,1],[-1,2],[3.1,4],[1,0],[1,Infinity]]){
 records.begin('training',0,1);assert.equal(records.finish(victory(score,time),1),null)
}
assert.equal(records.get('training',0,1),null)
for(const args of [['training',3,0],['training',1,9],['bad',1,0],['training',0,-1]]){
 records.begin(...args);assert.equal(records.finish(victory(1,1),1),null)
}
assert.equal(recordTime(59.96),'01:00.0')
assert.equal(recordTime(125.35),'02:05.4')
assert.equal(map.get(missionKey),'12345')
const valid=JSON.parse(map.get(foundryKey))
valid.records['training:0:1']={bestScore:999,fastest:-2,completed:1}
valid.records['survival:0:1']={bestScore:'999',fastest:2,completed:1}
valid.records['training:0:2']={bestScore:999,fastest:2,completed:0}
map.set(foundryKey,JSON.stringify(valid))
records=foundryRecords(storage)
assert.equal(records.get('training',0,1),null)
assert.equal(records.get('survival',0,1),null)
assert.equal(records.get('training',0,2),null)
assert.equal(records.get('training',1).bestScore,1800)
map.set(foundryKey,'{');assert.equal(foundryRecords(storage).get('training',1),null)
records=foundryRecords(()=>{throw Error('storage blocked')})
records.begin('training',0);records.finish(victory(100,5),1);assert.equal(records.get('training',0).completed,1)
console.log('Foundry records: category isolation, independent bests, completion-only, retry/cancel, validation and memory fallback passed')

// Existing field saves remain compatible, and later chapter writes preserve the relay best.
map.set(fieldKey,JSON.stringify({print:3,tram:0,issue:0,completed:['print']}))
let book=assignments(storage)
assert(book.unlocked(routes[1]));assert.equal(book.record(),'')
function relay(book,duration){
 book.trial();book.tick(10);book.inspect('proof');book.inspect('square-sun')
 book.tick(duration);book.inspect('ledger');book.inspect('proof');book.inspect('ledger');book.inspect('atrium-rings');book.inspect('meridian-seal')
 book.tick(20)
}
relay(book,25)
book=assignments(storage);assert.match(book.record(),/25\.0 s/)
relay(book,35);assert.match(book.record(),/25\.0 s/)
relay(book,18.2);book=assignments(storage);assert.match(book.record(),/18\.2 s/)
book.trial();book.inspect('square-sun');book.tick(1);book.choose(routes[1]);book.inspect('proof')
book=assignments(storage);assert.match(book.record(),/18\.2 s/);assert.equal(book.count(routes[1]),1)
assert(book.unlocked(routes[1]));assert.equal(book.rewards().length,1)
const persisted=JSON.parse(map.get(fieldKey))
for(const bad of [-1,0,'15',null,1e100]){
 map.set(fieldKey,JSON.stringify({...persisted,relayBest:bad}));assert.equal(assignments(storage).record(),'')
}
book=assignments(()=>{throw Error('storage blocked')});relay(book,12);assert.match(book.record(),/12\.0 s/)
assert.equal(map.get(missionKey),'12345')
console.log('Relay records: legacy saves, ordered stops, persistent personal best, abandonment, unrelated progress and memory fallback passed')
