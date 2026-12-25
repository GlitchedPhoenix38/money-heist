import assert from 'node:assert/strict'
import {waitForLandscape} from '../src/ui/orientation-gate.js'
import {touchQuery,portraitQuery,landscapeQuery,touchFirst} from '../src/ui/device-profile.js'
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
console.log('PASS first portrait waits; landscape and desktop proceed, listeners released, touch capability profile consistent')
