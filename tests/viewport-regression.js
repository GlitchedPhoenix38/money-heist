import assert from 'node:assert/strict'
import {availableBounds,viewportController} from '../src/platform/viewport.js'
import {fullscreenController} from '../src/platform/fullscreen.js'
const layout={width:780,height:430}
assert.deepEqual(availableBounds(layout,{width:760,height:390,offsetLeft:10,offsetTop:20,scale:1}),{left:10,top:20,width:760,height:390})
assert.deepEqual(availableBounds(layout,{width:390,height:215,offsetLeft:200,offsetTop:60,scale:2}),{left:0,top:0,...layout})
assert.equal(availableBounds(layout,{width:0,height:1}),null)
assert.equal(availableBounds({width:1,height:0}),null)
assert.deepEqual(availableBounds(layout,null),{left:0,top:0,...layout})
const doc=Object.assign(new EventTarget(),{fullscreenEnabled:true,fullscreenElement:null})
const win=Object.assign(new EventTarget(),{innerWidth:780,innerHeight:430,visualViewport:Object.assign(new EventTarget(),{width:780,height:430,scale:1,offsetLeft:0,offsetTop:0}),setTimeout,clearTimeout})
const frames=new Map();let sequence=0
win.requestAnimationFrame=fn=>{frames.set(++sequence,fn);return sequence}
win.cancelAnimationFrame=id=>frames.delete(id)
function flush(){for(const [id,fn] of [...frames]){frames.delete(id);fn()}}
let updates=0,fit=0
const root={style:{},getBoundingClientRect(){return Object.fromEntries(['left','top','width','height'].map(k=>[k,parseFloat(this.style[k])]))}}
const viewport=viewportController(root,win,doc)
viewport.subscribe(()=>updates++)
assert.equal(updates,1)
for(let i=0;i<50;i++){win.visualViewport.height=390;win.dispatchEvent(new Event('resize'))}
assert.equal(frames.size,1);flush()
assert.equal(updates,2);assert.equal(viewport.bounds.height,390)
win.visualViewport.height=0;win.dispatchEvent(new Event('resize'));flush();assert.equal(updates,2)
win.visualViewport.height=390;win.visualViewport.offsetTop=20;win.visualViewport.dispatchEvent(new Event('scroll'));flush()
assert.equal(updates,3);assert.equal(viewport.bounds.top,20)
win.dispatchEvent(new Event('orientationchange'));flush();assert.equal(updates,3)
root.requestFullscreen=()=>Promise.reject(Error('denied'))
doc.exitFullscreen=()=>Promise.resolve()
const screen=fullscreenController(root,{doc,win,fit:()=>fit++,timeout:20})
assert.equal(screen.state,'enter')
screen.request();assert.equal(screen.state,'requesting')
await Promise.resolve();assert.equal(screen.state,'fit')
screen.request();assert.equal(screen.state,'fit')
root.requestFullscreen=()=>new Promise(()=>{})
screen.request(true);assert.equal(screen.state,'requesting')
await new Promise(r=>setTimeout(r,30));assert.equal(screen.state,'fit')
doc.fullscreenElement=root;doc.dispatchEvent(new Event('fullscreenchange'));assert.equal(screen.state,'exit')
screen.request();assert.equal(screen.state,'requesting')
await Promise.resolve();assert.equal(screen.state,'requesting')
doc.fullscreenElement=null;doc.dispatchEvent(new Event('fullscreenchange'));assert.equal(screen.state,'enter')
screen.request();win.dispatchEvent(new Event('blur'));assert.equal(screen.state,'fit')
doc.fullscreenElement=root;doc.dispatchEvent(new Event('fullscreenchange'));assert.equal(screen.state,'exit')
doc.fullscreenElement=null;doc.dispatchEvent(new Event('fullscreenchange'));doc.fullscreenEnabled=false;assert.equal(screen.state,'fit')
assert(fit>5);screen.dispose();viewport.dispose()
assert.equal(frames.size,0)
console.log('PASS visual bounds, zoom, transient zero, resize coalescing, rejection, timeout, late enter/exit, blur and teardown')
