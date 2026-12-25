import assert from 'node:assert/strict'
import {investigationGame} from '../src/interactions/investigation.js'
import {campaign} from '../src/missions/campaign.js'
import {echoDefinition} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
let scenarios=0
for(const level of [0,1,2])for(const hasTicket of [false,true]){
 const g=investigationGame(level,hasTicket)
 assert.equal(g.state.cards.length,3+level+(hasTicket?1:0))
 assert.equal(g.state.options.length,2+level)
 assert(!g.pin('proof'));assert(!g.inspect('unknown'));assert(!g.conclude('unknown'))
 assert(!g.check())
 g.inspect('proof');g.pin('proof');g.inspect('dawn');g.pin('dawn')
 g.conclude('day');assert(!g.check())
 g.conclude('printer');assert(!g.check())
 g.inspect('ledger');assert(!g.pin('ledger'),'cannot pin a third record')
 g.pin('dawn');assert(g.pin('ledger'));assert(g.check());assert(g.state.solved);assert(!g.check())
 g.reset();assert.equal(g.state.inspected.length,0);assert.equal(g.state.selected.length,0)
 if(hasTicket){g.inspect('proof');g.pin('proof');g.inspect('ticket');g.pin('ticket');g.conclude('printer');assert(g.check())}
 else assert(!g.inspect('ticket'))
 scenarios++
}
const storage=new Map()
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))}
const old={...echoDefinition,objectives:echoDefinition.objectives.map(o=>o.id==='register-rings'?{...o,type:'puzzle'}:o),runtime:{...echoDefinition.runtime,puzzles:{tram:'prism','register-rings':'rings'}}}
for(const level of [0,1,2])for(const checkpoint of ['tram','register-rings','descent','remembrance']){
 storage.clear()
 const run=campaign(old)
 run.begin(level,{hp:old.levels[level].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
 while(run.current().id!==checkpoint){const o=run.current();assert(run.emit(o.type,o.id));if(o.id==='proof')assert(run.emit('collect','ticket'))}
 assert(run.save([0,.032,10],[]))
 const before=storage.get('meridian.mission.v1.lantern-echo.checkpoint')
 const newRun=campaign(echoDefinition)
 assert(newRun.saved);newRun.restore();assert.equal(newRun.current().id,checkpoint)
 assert.equal(storage.get('meridian.mission.v1.lantern-echo.checkpoint'),before)
 while(newRun.current()){const o=newRun.current();assert(newRun.emit(o.type,o.id))}
 newRun.finish();assert(newRun.best>0)
}
console.log('PASS six investigation difficulty/evidence variants, unsupported claims rejected, reset and 12 legacy objective-boundary saves retained')
