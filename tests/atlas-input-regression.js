import assert from 'node:assert/strict'
import {actionOwners} from '../src/input/actions.js'
import {inputProfile} from '../src/input/profile.js'
import {mouseActions} from '../src/input/mouse.js'

const event=(pointerId,pointerType,buttons=0,button=-1)=>({pointerId,pointerType,buttons,button})
const settings={controlProfile:0},primary={matches:false},any={matches:true}
const profile=inputProfile(settings,{match:q=>q.includes('any-pointer')?any:primary,touchPoints:()=>5})
assert.equal(profile.touch,true,'unobserved hybrid uses available touch capability')
profile.down(event(9,'mouse',1));assert.equal(profile.refresh(),false)
profile.end(event(9,'mouse'));assert.equal(profile.refresh(),true);assert.equal(profile.touch,false)
profile.down(event(1,'touch'));assert.equal(profile.refresh(),false)
profile.down(event(2,'touch'));profile.end(event(1,'touch'));assert.equal(profile.refresh(),false)
profile.end(event(2,'touch'));assert.equal(profile.refresh(),true);assert.equal(profile.touch,true)
profile.down(event(3,'mouse',1));settings.controlProfile=2
assert.equal(profile.refresh(),false);assert.equal(profile.touch,true)
profile.end(event(3,'mouse'));assert.equal(profile.refresh(),true);assert.equal(profile.touch,false)
settings.controlProfile=1;assert.equal(profile.refresh(),true)
settings.controlProfile=0;primary.matches=true;assert.equal(profile.refresh(),false)
profile.down(event(4,'touch'));profile.clear();assert.equal(profile.held,0)
const edges=[]
const actions=actionOwners(code=>edges.push([code,'down']),(code,cancelled)=>edges.push([code,'up',cancelled]))
let active=true
const mouse=mouseActions(actions,()=>active)
mouse.down(event(1,'touch',1));mouse.up(event(1,'touch'));assert.deepEqual(edges,[])
actions.press('touch:toggle-aim','aim')
mouse.down(event(2,'mouse',2,2));mouse.move(event(2,'mouse',0));mouse.move(event(2,'mouse',3,0));mouse.move(event(2,'mouse',3))
mouse.move(event(2,'mouse',1,2));mouse.up(event(2,'mouse',0,0))
assert.deepEqual(edges.splice(0),[['aim','down'],['fire','down'],['fire','up',false]])
actions.release('touch:toggle-aim',true);assert.deepEqual(edges.splice(0),[['aim','up',true]])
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
console.log('PASS Atlas profile deferral, hybrid ownership, mouse chords, cancellation and fresh press')
