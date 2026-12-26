import assert from 'node:assert/strict'
import {showTouchEscape,touchEscape} from '../src/ui/touch-escape.js'
const desktop={playing:true,touchHUD:false,landscape:true,primaryCoarse:false,anyCoarse:false,maxTouchPoints:0}
assert.equal(showTouchEscape(desktop),false)
for(const capability of [{primaryCoarse:true},{anyCoarse:true},{maxTouchPoints:2}]){
 const hybrid={...desktop,...capability}
 assert.equal(showTouchEscape(hybrid),true)
 for(const blocker of [{playing:false},{touchHUD:true},{landscape:false}])assert.equal(showTouchEscape({...hybrid,...blocker}),false)
}
// Exercise the real event handler and update against a minimal DOM double.
class Button extends EventTarget{
 setAttribute(k,v){this[k]=v}
 remove(){this.removed=true}
}
let button
globalThis.document={createElement(){return button=new Button()}}
let playing=true,touchHUD=false,landscape=true,capability=2,pauses=0
const ctl=new AbortController()
const update=touchEscape({root:{append(el){assert.equal(el,button)}},signal:ctl.signal,
 pause(){pauses++;playing=false},playing:()=>playing,touchHUD:()=>touchHUD,
 match:q=>({get matches(){return q.includes('orientation')&&landscape}}),touchPoints:()=>capability})
update();assert.equal(button.hidden,false);assert.equal(button['aria-label'],'Pause game')
button.dispatchEvent(new Event('click',{cancelable:true}));assert.equal(pauses,1);assert.equal(button.hidden,true)
button.dispatchEvent(new Event('click'));assert.equal(pauses,1)
playing=true;update();assert.equal(button.hidden,false)
touchHUD=true;update();assert.equal(button.hidden,true)
touchHUD=false;landscape=false;update();assert.equal(button.hidden,true)
landscape=true;capability=0;update();assert.equal(button.hidden,true)
capability=2;update();assert.equal(button.hidden,false)
ctl.abort();assert.equal(button.removed,true)
button.dispatchEvent(new Event('click'));assert.equal(pauses,1)
delete globalThis.document
console.log('PASS keyboard-mode touch escape visibility, accessible activation, duplicate guard, rotation and teardown')
