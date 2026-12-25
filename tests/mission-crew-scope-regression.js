// Synthetic, non-shipped preparation opportunity. Legacy missions remain Wren-only.
import assert from 'node:assert/strict'
import {campaign} from '../src/missions/campaign.js'
import {definitions} from '../src/missions/definitions.js'
import {kits} from '../src/training/config.js'
const saves=new Map();globalThis.localStorage={getItem:k=>saves.get(k)??null,setItem:(k,v)=>saves.set(k,v)}
const [dawn,echo]=definitions
const initial=def=>({hp:def.levels[0].tolerance,slot:0,ammo:kits.map(k=>k.capacity)})
for(const def of definitions.slice(0,2)){const run=campaign(def);run.begin(0,initial(def));assert.equal(run.crewScope,null)}
const entry={objective:'prep',members:['lumen','rook'],bounds:[8.2,15.6,8,13.45,0]}
const def={...dawn,id:'temporary-crew-scope-fixture',runtime:{},objectives:[
 {id:'prep',phase:1,type:'interact'}, {id:'next',phase:2,type:'reach'}, {id:'finish',phase:5,type:'finish'}],crewSwitches:[entry]}
for(const invalid of [
 {...entry,objective:'missing'},{...entry,objective:'finish'},{...entry,members:['wren']},
 {...entry,members:['vale','vale']},{...entry,bounds:[1,0,0,1,0]},{...entry,bounds:[0,1,0,1,NaN]}
])assert.throws(()=>campaign({...def,crewSwitches:[invalid]}),/Invalid mission crew switch scope/)
assert.throws(()=>campaign({...def,crewSwitches:[entry,entry]}),/Invalid mission crew switch scope/)
assert.throws(()=>campaign({...def,runtime:{escort:{objective:'prep'}}}),/Invalid mission crew switch scope/)
assert.throws(()=>campaign({...def,runtime:{timer:{start:'prep',end:'next'}}}),/Invalid mission crew switch scope/)
let run=campaign(def);assert.equal(run.crewScope,null);run.begin(0,initial(def));
const scope=run.crewScope;assert(scope);assert(scope.allows('lumen'));assert(scope.allows('rook'));assert(!scope.allows('vale'))
assert(scope.contains({x:12,y:.032,z:10}));assert(!scope.contains({x:12,y:1,z:10}));assert(!scope.contains({x:1,y:0,z:10}))
assert(run.save([12,.032,10],[]));const key='meridian.mission.v1.'+def.id+'.checkpoint',saved=JSON.parse(saves.get(key));
assert(!Object.hasOwn(saved,'crewScope'));assert(!Object.hasOwn(saved,'playerIdentity'))
run=campaign(def);assert(run.restore());assert(run.crewScope.allows('lumen'));assert(run.emit('interact','prep'));assert.equal(run.crewScope,null)
assert(run.save([0,.032,10],[]));run=campaign(def);assert(run.restore());assert.equal(run.crewScope,null)
run.cancel();assert.equal(run.crewScope,null)
console.log('Mission crew scope: explicit temporary objective gates, invalid/escort/timer/final rejection, v1 retry and isolation passed')
