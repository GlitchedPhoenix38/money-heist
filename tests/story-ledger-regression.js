import assert from 'node:assert/strict'
import {storyLedger} from '../src/interactions/story-ledger.js'
const key='meridian.story.v1',legacy='meridian.mission.v1.crimson-dawn.checkpoint'
const make=(initial=[])=>{const data=new Map([[legacy,'untouched'],...initial]);let writes=0;return {data,storage:()=>({getItem:k=>data.get(k)??null,setItem:(k,v)=>{writes++;data.set(k,v)}}),get writes(){return writes}}}
for(const [priority,node,choice,ending] of [['people','rook-promise','names','Every name'],['memory','sable-promise','context','Every fragment']]){
 const s=make(),ledger=storyLedger(s.storage)
 assert.equal(ledger.current().id,'lantern-priority');assert.deepEqual(ledger.history(),[]);assert(!ledger.choose(node,choice));assert(!ledger.choose('lantern-priority','bad'));assert.equal(s.writes,0)
 assert(ledger.choose('lantern-priority',priority));assert.equal(ledger.current().id,node);assert.equal(s.writes,1)
 const resumed=storyLedger(s.storage);assert.equal(resumed.current().id,node);assert.equal(resumed.history().length,1);assert(!resumed.choose('lantern-priority',priority))
 assert(!resumed.choose(node,'bad'));assert(resumed.choose(node,choice));assert.equal(resumed.current(),null);assert(resumed.ending.includes(ending))
 assert.equal(resumed.history().length,2);assert(!resumed.choose(node,choice));assert.equal(s.writes,2)
 const reloaded=storyLedger(s.storage);assert.equal(reloaded.ending,resumed.ending);assert.equal(reloaded.history().length,2)
 const copy=reloaded.history();copy[0].choice='bad';assert.equal(reloaded.history()[0].choice,priority)
 assert.equal(s.data.get(legacy),'untouched')
}
for(const raw of ['not json',JSON.stringify({version:2,decisions:[]}),JSON.stringify({version:1,decisions:[{node:'rook-promise',choice:'names'}]}),JSON.stringify({version:1,decisions:[{node:'lantern-priority',choice:'people'},{node:'sable-promise',choice:'context'}]}),JSON.stringify({version:1,decisions:[],newer:true})]){
 const s=make([[key,raw]]),ledger=storyLedger(s.storage);assert.equal(ledger.current().id,'lantern-priority');assert.notEqual(ledger.mode,'persistent')
 assert(ledger.choose('lantern-priority','people'));assert.equal(s.data.get(key),raw);assert.equal(s.writes,0)
}
const s=make(),one=storyLedger(s.storage),two=storyLedger(s.storage);assert(one.choose('lantern-priority','people'));assert(!two.choose('lantern-priority','memory'));assert.equal(two.current().id,'rook-promise');assert(two.choose('rook-promise','journey'));assert.equal(one.current(),null)
const denied=storyLedger(()=>({getItem:()=>null,setItem:()=>{throw Error('denied')}}));assert(denied.choose('lantern-priority','memory'));assert.equal(denied.mode,'session');assert(denied.choose('sable-promise','details'));assert(denied.ending.includes('smallest'))
console.log('Story ledger: both distinct branches, history, validated reload, duplicate/early rejection, protected malformed/future data, stale view and denied storage passed')
