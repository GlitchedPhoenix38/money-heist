import assert from 'node:assert/strict'
import {rewardLedger,finishAndReward} from '../src/missions/rewards.js'
import {campaign} from '../src/missions/campaign.js'
import {definitions} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const ids=definitions.map(d=>d.id),key='meridian.rewards.v1',legacy='meridian.field.v1'
const make=initial=>{const data=new Map([[legacy,'legacy unchanged'],...(initial??[])]);let writes=0;return {data,storage:()=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>{writes++;data.set(k,v)}}),get writes(){return writes}}}
const s=make();globalThis.localStorage=s.storage();let ledger=rewardLedger(ids,s.storage)
assert.equal(ledger.tokens,0);assert.equal(ledger.preferredSlot,0);assert(!ledger.buy('ripple'));assert(!ledger.select('eclipse'));assert(!ledger.buy('unknown'));assert.equal(s.writes,0)
const begin=(run,slot=ledger.preferredSlot)=>run.begin(0,{hp:run.def.levels[0].tolerance,slot,ammo:kits.map(k=>k.capacity)})
const finish=run=>{for(const o of run.route)assert(run.emit(o.type,o.id));return finishAndReward(run,ledger)}
const dawn=campaign(definitions[0]);begin(dawn);assert.throws(()=>finishAndReward(dawn,ledger),/unfinished/);assert.equal(ledger.tokens,0)
assert.equal(finish(dawn),3);assert.equal(ledger.tokens,3);assert.equal(finishAndReward(dawn,ledger),0);assert.equal(ledger.tokens,3)
begin(dawn);assert.equal(finish(dawn),0);assert.equal(ledger.tokens,3)
assert(ledger.buy('ripple'));assert.equal(ledger.tokens,1);assert(!ledger.buy('ripple'));assert(ledger.select('ripple'));assert.equal(ledger.preferredSlot,1);assert(!ledger.buy('eclipse'))
const echo=campaign(definitions[1]);begin(echo);assert.equal(echo.data.slot,1);assert(echo.save([0,.032,10],[]));assert(ledger.select('halo'));assert.equal(ledger.preferredSlot,0)
const restored=campaign(definitions[1]);assert(restored.restore());assert.equal(restored.data.slot,1,'checkpoint keeps saved slot, not new preference')
assert.equal(finish(restored),3);assert.equal(ledger.tokens,4);assert(ledger.buy('eclipse'));assert(ledger.select('eclipse'))
ledger=rewardLedger(ids,s.storage);assert.equal(ledger.preferredSlot,2);assert.equal(ledger.tokens,1);assert.deepEqual(ledger.claims,ids.slice(0,2));assert.equal(s.data.get(legacy),'legacy unchanged')
assert.equal(ledger.recover(definitions.slice(0,2).map(def=>({def,best:300}))),0);assert.equal(ledger.claimCompleted('unknown'),0)
const old=make([['meridian.mission.v1.crimson-dawn.best','4200']]);const recovered=rewardLedger(ids,old.storage);assert.equal(recovered.recover([{def:definitions[0],best:4200},{def:definitions[1],best:0}]),3);assert.equal(recovered.tokens,3);assert.equal(recovered.recover([{def:definitions[0],best:4200}]),0);assert.equal(old.data.get('meridian.mission.v1.crimson-dawn.best'),'4200')
for(const raw of ['broken',JSON.stringify({version:2,claims:[],purchases:[],selected:'halo'}),JSON.stringify({version:1,claims:[],purchases:['eclipse'],selected:'eclipse'}),JSON.stringify({version:1,claims:[ids[0],ids[0]],purchases:[],selected:'halo'}),JSON.stringify({version:1,claims:[ids[0]],purchases:[],selected:'eclipse'})]){
 const t=make([[key,raw]]),l=rewardLedger(ids,t.storage);assert.notEqual(l.mode,'persistent');assert.equal(l.preferredSlot,0);assert.equal(l.recover([{def:definitions[0],best:9}]),3);assert.equal(t.data.get(key),raw);assert.equal(t.writes,0)
}
const multi=make(),a=rewardLedger(ids,multi.storage),b=rewardLedger(ids,multi.storage);assert.equal(a.recover([{def:definitions[0],best:10}]),3);assert(b.buy('ripple'));assert(!a.buy('ripple'));assert.equal(a.tokens,1)
const denied=rewardLedger(ids,()=>({getItem:()=>null,setItem:()=>{throw Error('denied')}}));assert.equal(denied.recover([{def:definitions[0],best:10}]),3);assert.equal(denied.mode,'session');assert(denied.buy('ripple'));assert(denied.select('ripple'));assert.equal(denied.preferredSlot,1)
console.log('Rewards: legitimate finish, no replay duplicates, legacy best recovery, earned-only purchases, fresh vs saved loadout, malformed/future and denied storage passed')
