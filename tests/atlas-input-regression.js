import assert from 'node:assert/strict'
import {actionOwners} from '../src/input/actions.js'
import {mouseActions} from '../src/input/mouse.js'

const event=(pointerId,pointerType,buttons=0,button=-1)=>({pointerId,pointerType,buttons,button})
const edges=[]
const actions=actionOwners(code=>edges.push([code,'down']),(code,cancelled)=>edges.push([code,'up',cancelled]))
let active=true
const mouse=mouseActions(actions,()=>active)
mouse.down(event(1,'touch',1));mouse.up(event(1,'touch'));assert.deepEqual(edges,[])

mouse.down(event(2,'mouse',2,2));mouse.move(event(2,'mouse',0));mouse.move(event(2,'mouse',3,0));mouse.move(event(2,'mouse',3))
mouse.move(event(2,'mouse',1,2));mouse.up(event(2,'mouse',0,0))
assert.deepEqual(edges.splice(0),[['aim','down'],['fire','down'],['aim','up',false],['fire','up',false]])
// Pointer-lock may dispatch trusted ordinary motion carrying a stale zero mask.
mouse.down(event(2,'mouse',2,2));mouse.move(event(2,'mouse',0))
assert.deepEqual(edges.splice(0),[['aim','down']],'stale normal motion must not end held aim')
mouse.move(event(2,'mouse',3,0));mouse.move(event(2,'mouse',2,0));mouse.up(event(2,'mouse',0,2))
assert.deepEqual(edges.splice(0),[['fire','down'],['fire','up',false],['aim','up',false]])
mouse.down(event(2,'mouse',1));mouse.cancel(event(5,'touch'));assert.deepEqual(edges.splice(0),[['fire','down']])
mouse.cancel(event(2,'mouse'));assert.deepEqual(edges.splice(0),[['fire','up',true]])
mouse.down(event(2,'mouse',1));active=false;mouse.move(event(2,'mouse',1))
assert.deepEqual(edges.splice(0),[['fire','down'],['fire','up',true]])
active=true;mouse.move(event(2,'mouse',1));assert.deepEqual(edges,[],'fresh press needed after interruption')
console.log('PASS Desktop mouse ownership, button chords, cancellation and fresh press')
