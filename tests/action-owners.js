import assert from 'node:assert/strict'
import {actionOwners} from '../src/input/actions.js'

const edges=[]
const actions=actionOwners(code=>edges.push('+'+code),code=>edges.push('-'+code))
for(let i=0;i<100;i++){
  actions.press('mouse:0','fire')
  actions.press('touch:1','fire')
  actions.press('touch:1','fire')
  actions.press('touch:2','aim')
  actions.release('mouse:0')
  actions.release('touch:1')
  actions.clear()
  actions.release('touch:2')
  assert.deepEqual(edges.splice(0),['+fire','+aim','-fire','-aim'])
}
// A pause can clear its own contact synchronously from inside the handler.
const pause=actionOwners(()=>pause.clear(),code=>edges.push(code))
pause.press('touch:2','Escape')
pause.release('touch:2')
pause.press('touch:2','Escape')
assert.deepEqual(edges,['Escape','Escape'])
console.log('PASS shared action edges, independent owners, 100 interruptions and synchronous pause')
