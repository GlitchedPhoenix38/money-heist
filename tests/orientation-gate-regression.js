import assert from 'node:assert/strict'
import {waitForLandscape} from '../src/ui/orientation-gate.js'
import {touchQuery,portraitQuery,landscapeQuery,touchFirst,resolveTouchProfile} from '../src/ui/device-profile.js'
assert.equal(touchQuery,'(pointer: coarse)')
assert.match(portraitQuery,/portrait/);assert.match(landscapeQuery,/landscape/)
let listeners=new Set()
const media={matches:true,addEventListener(type,fn){assert.equal(type,'change');listeners.add(fn)},removeEventListener(type,fn){listeners.delete(fn)}}
let resolved=false
const wait=waitForLandscape(media).then(()=>resolved=true)
await Promise.resolve();assert.equal(resolved,false);assert.equal(listeners.size,1)
for(const f of listeners)f();await Promise.resolve();assert.equal(resolved,false)
media.matches=false;for(const f of listeners)f();await wait;assert.equal(resolved,true);assert.equal(listeners.size,0)
await waitForLandscape(media);assert.equal(listeners.size,0)
globalThis.matchMedia=q=>({matches:q===touchQuery});assert(touchFirst())
globalThis.matchMedia=()=>({matches:false});assert(!touchFirst())
const phone={primaryCoarse:true,anyCoarse:true,maxTouchPoints:5}
const hybrid={primaryCoarse:false,anyCoarse:true,maxTouchPoints:10}
const desktop={primaryCoarse:false,anyCoarse:false,maxTouchPoints:0}
assert.equal(resolveTouchProfile(0,phone),true)
assert.equal(resolveTouchProfile(0,{...phone,lastPointerType:'mouse'}),true,'mouse on a touch-first device does not remove touch exits')
assert.equal(resolveTouchProfile(0,hybrid),true)
assert.equal(resolveTouchProfile(0,{...hybrid,lastPointerType:'mouse'}),false)
assert.equal(resolveTouchProfile(0,{...hybrid,lastPointerType:'pen'}),false)
assert.equal(resolveTouchProfile(0,{...hybrid,lastPointerType:'touch'}),true)
assert.equal(resolveTouchProfile(0,desktop),false)
assert.equal(resolveTouchProfile(0,{...desktop,lastPointerType:'touch'}),true,'actual touch is stronger evidence than media queries')
assert.equal(resolveTouchProfile(0,{anyCoarse:true}),true)
assert.equal(resolveTouchProfile(0,{maxTouchPoints:5}),true)
assert.equal(resolveTouchProfile(0,{maxTouchPoints:'5'}),false)
for(const device of [phone,hybrid,desktop]){
 assert.equal(resolveTouchProfile(1,device),true)
 assert.equal(resolveTouchProfile(2,device),false)
 assert.equal(resolveTouchProfile(4,device),resolveTouchProfile(0,device))
}
assert.equal(resolveTouchProfile(0),false)
console.log('PASS first portrait waits; landscape and desktop proceed, listeners released, touch capability profile and hybrid overrides consistent')
