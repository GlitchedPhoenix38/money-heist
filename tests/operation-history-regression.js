import assert from 'node:assert/strict'
import {operationHistory,consequenceLine} from '../src/missions/operation-history.js'
import {campaign} from '../src/missions/campaign.js'
import {definitions,silentVaultDefinition,masqueradeDefinition} from '../src/missions/definitions.js'
import {finishAndReward,rewardLedger} from '../src/missions/rewards.js'
import {kits} from '../src/training/config.js'
const key='meridian.operation-history.v1',store=new Map()
globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const begin=def=>{const r=campaign(def);r.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});return r}
const complete=(r,choices={})=>{while(r.current()){const o=r.current();assert(o.type==='choice'?r.choose(o.id,choices[o.id]??o.options[0]):r.emit(o.type,o.id))}}
const history=operationHistory(definitions),ledger=rewardLedger(definitions.map(d=>d.id)),def=silentVaultDefinition
assert.equal(history.choice(def.id,'promise'),null)
let r=begin(def);assert(!history.completed(r,true));assert(!store.has(key))
complete(r,{promise:'personal'});assert(!history.completed(r,true),'must finish')
assert.equal(finishAndReward(r,ledger,history),3);assert(r.finished);assert.equal(history.choice(def.id,'promise'),'personal')
const saved=store.get(key);assert.equal(finishAndReward(r,ledger,history),0);assert.equal(store.get(key),saved)
r=begin(def);complete(r,{promise:'public'});assert.equal(finishAndReward(r,ledger,history),0);assert.equal(store.get(key),saved)
assert.equal(operationHistory(definitions).choice(def.id,'promise'),'personal')
const unknown={runtime:{historyLines:{brief:{mission:def.id,choice:'promise',lines:{personal:['rook','Previous remembrance'],public:['sable','Previous art']},unknown:['vale','No remembered choice']}}}}
assert.deepEqual(consequenceLine(history,unknown,'brief',['vale','Fallback']),['rook','Previous remembrance'])
assert.deepEqual(consequenceLine(null,unknown,'brief',['vale','Fallback']),['vale','No remembered choice'])
assert.deepEqual(consequenceLine(history,unknown,'other',['vale','Fallback']),['vale','Fallback'])
// Legacy best records carry no invented story choice, even after replay.
const legacy=masqueradeDefinition;store.set('meridian.mission.v1.'+legacy.id+'.best','3000')
r=begin(legacy);complete(r);finishAndReward(r,ledger,history);assert(!history.known(legacy.id));assert.equal(store.get(key),saved)
for(const value of ['not-json',JSON.stringify({version:2,operations:{}}),JSON.stringify({version:1,operations:{[def.id]:{promise:'invalid'}}}),JSON.stringify({version:1,operations:{[def.id]:{}}})]){
 store.set(key,value);const bad=operationHistory(definitions);assert.equal(bad.mode,'protected');assert.equal(bad.choice(def.id,'promise'),null)
 const fresh=begin(definitions[0]);complete(fresh);fresh.finish();bad.completed(fresh,true);assert.equal(store.get(key),value)
}
const unavailable=operationHistory(definitions,()=>({getItem(){throw Error('denied')},setItem(){throw Error('denied')}}))
assert.equal(unavailable.mode,'session');r=begin(def);complete(r,{promise:'public'});r.finish();assert(unavailable.completed(r,true));assert.equal(unavailable.choice(def.id,'promise'),'public')
console.log('Operation history: legitimate first completion, replay isolation, unknown legacy, conditional dialogue, malformed/future protection and session fallback passed')
