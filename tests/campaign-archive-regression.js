import assert from 'node:assert/strict'
import {definitions,finalHeistDefinition as final,masqueradeDefinition as legacy} from '../src/missions/definitions.js'
import {operationHistory} from '../src/missions/operation-history.js'
import {campaignArchive} from '../src/missions/epilogue.js'
import {campaign} from '../src/missions/campaign.js'
import {missionCatalog} from '../src/missions/catalog.js'
import {finishAndReward,rewardLedger,reconcileLegacyFinish} from '../src/missions/rewards.js'
import {kits} from '../src/training/config.js'
const store=new Map();globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
const firstKey='meridian.operation-history.v1',replaysKey='meridian.operation-outcomes.v1'
const start=def=>{const r=campaign(def);r.begin(0,{hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)});return r}
const finish=(r,choice)=>{while(r.current()){const o=r.current();assert(o.type==='choice'?r.choose(o.id,choice??o.options[0]):r.emit(o.type,o.id))}}
let history=operationHistory(definitions),ledger=rewardLedger(definitions.map(d=>d.id))
let view=campaignArchive(missionCatalog(definitions).entries,history);assert.equal(view.rows.length,12);assert.equal(view.completed,0);assert.match(view.epilogue,/Complete Final Heist/)
let run=start(final);assert(!history.recordOutcome(run));run.cancel();assert(!store.has(replaysKey))
run=start(final);finish(run,'shared');assert.equal(finishAndReward(run,ledger,history),3)
const first=store.get(firstKey);assert.equal(history.choice(final.id,'final-promise'),'shared');assert.deepEqual(history.outcomes(final.id),[{'final-promise':'shared'}])
run=start(final);finish(run,'personal');assert.equal(finishAndReward(run,ledger,history),0);assert.equal(store.get(firstKey),first)
assert.deepEqual(history.outcomes(final.id),[{'final-promise':'shared'},{'final-promise':'personal'}])
const replay=store.get(replaysKey);assert.equal(finishAndReward(run,ledger,history),0);assert.equal(store.get(replaysKey),replay)
history=operationHistory(definitions);view=campaignArchive(missionCatalog(definitions).entries,history)
assert.match(view.epilogue,/A city of art/);assert.equal(view.rows.at(-1).outcomes.length,2);assert.match(view.rows.at(-1).original,/shared city artwork/)
store.set('meridian.mission.v1.'+legacy.id+'.best','1234');run=start(legacy);finish(run);finishAndReward(run,ledger,history)
assert(!history.known(legacy.id));assert.equal(history.outcomes(legacy.id).length,1)
view=campaignArchive(missionCatalog(definitions).entries,history);assert.equal(view.rows.find(x=>x.id===legacy.id).original,'Original choice not recorded')
for(const raw of ['bad json','{"version":2,"operations":{}}','{"version":1,"operations":{"final-heist":[{"final-promise":"bad"}]}}']){
 store.set(replaysKey,raw);const bad=operationHistory(definitions);assert.equal(bad.outcomeMode,'protected');assert.equal(bad.choice(final.id,'final-promise'),'shared');run=start(final);finish(run,'personal');finishAndReward(run,ledger,bad);assert.equal(store.get(replaysKey),raw)
}
store.delete(firstKey);store.delete(replaysKey);history=operationHistory(definitions);view=campaignArchive(missionCatalog(definitions).entries,history);assert.match(view.epilogue,/not recorded/)
run=start(final);assert(run.recoverFinish(j=>reconcileLegacyFinish(run,j,ledger,history).ok));finish(run,'personal');finishAndReward(run,ledger,history);assert.equal(history.choice(final.id,'final-promise'),null);assert.deepEqual(history.outcomes(final.id),[{'final-promise':'personal'}])
view=campaignArchive(missionCatalog(definitions).entries,history);assert.match(view.epilogue,/not recorded/);assert.equal(view.rows.at(-1).outcomes.length,1)
console.log('Campaign archive: twelve rows, distinct replay outcomes, immutable first ending, unknown legacy, corrupt protection, epilogue and cancelled-run isolation passed')
