import assert from 'node:assert/strict'
import {campaign} from '../src/missions/campaign.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {definitions,silentVaultDefinition as def} from '../src/missions/definitions.js'
import {rewardLedger,finishAndReward,reconcileLegacyFinish} from '../src/missions/rewards.js'
import {operationHistory} from '../src/missions/operation-history.js'
import {kits} from '../src/training/config.js'
import {saveWarning} from '../src/ui/recovery.js'
const key='meridian.mission.v1.'+def.id,checkpoint=key+'.checkpoint',journal=key+'.finish.v1',replay=key+'.replay.v1',best=key+'.best'
const ids=definitions.map(d=>d.id),historyKey='meridian.operation-history.v1',outcomesKey='meridian.operation-outcomes.v1',rewardKey='meridian.rewards.v1'
let map,fail,writeCount,trace
function setup(bytes=[]){
 map=new Map(bytes);fail=null;writeCount=0;trace=[]
 globalThis.localStorage={getItem:k=>map.get(k)??null,setItem(k,v){
   trace.push(k);writeCount++
   if(fail?.(k,v,writeCount))throw Error('injected write failure')
   map.set(k,v)
 }}
}
function start(opts={}){const r=campaign(def);r.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)},opts);return r}
function toEnd(r,stop=false,value='personal'){
 while(r.current()){
   const o=r.current()
   if(stop&&o===r.route.at(-1))break
   assert(o.type==='choice'?r.choose(o.id,value):r.emit(o.type,o.id))
 }
}
function participants(){return {history:operationHistory(definitions),ledger:rewardLedger(ids)}}
function prepare(){
 setup();let r=start();toEnd(r,true)
 assert(r.save(def.runtime.spawn,r.castPositions));const prior=map.get(checkpoint)
 toEnd(r);return {r,prior,...participants()}
}
function recover(){
 const c=missionCatalog(definitions),p=participants()
 c.recoverFinishes((r,j)=>reconcileLegacyFinish(r,j,p.ledger,p.history).ok)
 return {entry:c.entries.find(e=>e.def===def),...p}
}
// Capture normal write order, including history, rewards and checkpoint clear.
let {r,prior,history,ledger}=prepare();writeCount=0;trace=[]
assert.equal(finishAndReward(r,ledger,history),3)
const sequence=[...trace]
assert.deepEqual(sequence,[journal,best,historyKey,rewardKey,checkpoint,journal])
assert.equal(map.get(checkpoint),'null');assert.equal(map.get(journal),'null')
assert.equal(history.choice(def.id,'promise'),'personal')
// Every write boundary: throw before persistence, recreate objects as after a
// forced close. The first fault has no durable journal, so retry old checkpoint.
for(let step=1;step<=sequence.length;step++){
 ({r,prior,history,ledger}=prepare());writeCount=0;fail=(_k,_v,n)=>n===step
 finishAndReward(r,ledger,history)
 assert.notEqual(r.saveStatus,'saved')
 if(step<sequence.length)assert.equal(map.get(checkpoint),prior)
 fail=null
 if(step===1){
   assert(!map.has(journal));const next=campaign(def);assert(next.restore());toEnd(next)
   const p=participants();finishAndReward(next,p.ledger,p.history)
 }
 const p=recover()
 assert.equal(map.get(checkpoint),'null');assert.equal(map.get(journal),'null')
 assert.equal(p.history.choice(def.id,'promise'),'personal')
 assert.equal(p.ledger.claims.filter(id=>id===def.id).length,1)
 assert.equal(p.entry.recoveryPending,false)
 recover();assert.equal(p.ledger.claims.filter(id=>id===def.id).length,1)
}
// Interrupt immediately after the underlying write: the caller sees a fault,
 // but the durable journal/checkpoint may already have changed.
for(let step=1;step<=sequence.length;step++){
 ({r,prior,history,ledger}=prepare());let n=0
 const original=globalThis.localStorage.setItem
 globalThis.localStorage.setItem=(k,v)=>{original(k,v);if(++n===step)throw Error('interrupted after write')}
 finishAndReward(r,ledger,history)
 globalThis.localStorage.setItem=original
 const p=recover()
 assert.equal(map.get(checkpoint),'null');assert.equal(map.get(journal),'null')
 assert.equal(p.history.choice(def.id,'promise'),'personal')
 assert.equal(p.ledger.claims.filter(id=>id===def.id).length,1)
}
// An already-open tab cannot write over the slot while another tab owns a journal.
({r,prior,history,ledger}=prepare());const stale=campaign(def);assert(stale.restore())
fail=k=>k===best;finishAndReward(r,ledger,history);fail=null
assert(stale.save(def.runtime.spawn,r.castPositions));assert.equal(stale.saveStatus,'stale-save')
assert.equal(map.get(checkpoint),prior);recover();
// Replay outcome is separate and must also survive a failure of its own write.
({r,history,ledger}=prepare());finishAndReward(r,ledger,history)
r=start({replay:true});toEnd(r,true,'public');assert(r.save(def.runtime.spawn,r.castPositions))
const mainBytes=map.get(checkpoint);const replayBytes=map.get(replay)
toEnd(r,false,'public');fail=k=>k===outcomesKey;finishAndReward(r,ledger,history)
assert.equal(map.get(checkpoint),mainBytes);assert.equal(map.get(replay),replayBytes)
fail=null;let p=recover()
assert.deepEqual(p.history.outcomes(def.id),[{promise:'personal'},{promise:'public'}])
assert.equal(map.get(replay),'null');assert.equal(map.get(checkpoint),mainBytes)
// A selected replay may save, retry, be resumed after reload, and cancel, but
// never touches an existing main checkpoint byte.
setup([[best,'1234']]);r=start();toEnd(r,true);assert(r.save(def.runtime.spawn,r.castPositions))
const protectedBytes=map.get(checkpoint)
r.begin(1,{hp:def.levels[1].tolerance,slot:0,ammo:kits.map(k=>k.capacity)},{replay:true})
assert(r.save(def.runtime.spawn,r.castPositions))
let loaded=campaign(def);assert(loaded.mainSaved&&loaded.replaySaved)
assert.equal(loaded.restore({replay:true}).level,1);loaded.cancel()
assert.equal(map.get(checkpoint),protectedBytes)
assert(loaded.restore({replay:false}));assert.equal(loaded.data.level,0)
// Stale second tab is not allowed to overwrite or clear a newer main save.
setup();let a=start(),b=start();assert(a.save(def.runtime.spawn,r.castPositions))
assert(b.save(def.runtime.spawn,r.castPositions));assert.equal(b.saveStatus,'stale-save')
let bytes=map.get(checkpoint);toEnd(b);finishAndReward(b,participants().ledger,participants().history)
assert.equal(map.get(checkpoint),bytes);assert(saveWarning(b.saveStatus).includes('another tab'))
// Unknown versions stay byte-identical, even when playing a session.
for(const k of [checkpoint,best,journal,replay]){
 setup([[k,'{"version":99,"keep":true}']]);r=start({replay:k===replay})
 assert(r.save(def.runtime.spawn,r.castPositions));toEnd(r)
 finishAndReward(r,participants().ledger,participants().history)
 assert.equal(map.get(k),'{"version":99,"keep":true}')
 assert.notEqual(r.saveStatus,'saved')
}
// A silent dropped best write must be detected by readback.
({r,prior,history,ledger}=prepare());const original=globalThis.localStorage.setItem
globalThis.localStorage.setItem=(k,v)=>{if(k!==best)original(k,v)}
finishAndReward(r,ledger,history);assert.equal(r.saveStatus,'unverified-save');assert.equal(map.get(checkpoint),prior)
globalThis.localStorage.setItem=original;recover();assert.equal(map.get(checkpoint),'null')
console.log('PASS H04 legacy journal: six pre-write and six post-write faults, replay outcome fault, dropped write, exact original checkpoint protection, stale tab, future schemas and idempotent recovery')
