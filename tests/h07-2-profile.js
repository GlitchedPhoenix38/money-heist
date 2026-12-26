// Independent H07.2 contract and owner-edge regression.
// Run: node tests/h07-2-profile.js. H07.1 is expected to fail new profile/aim checks.
import assert from 'node:assert/strict'
import * as device from '../src/ui/device-profile.js'
import {defaultSettings,loadSettings,saveSettings} from '../src/settings.js'
import {actionOwners} from '../src/input/actions.js'

let failures=0
let runtimeProfile,createMouseActions
try{({inputProfile:runtimeProfile}=await import('../src/input/profile.js'))}catch(e){if(e.code!=='ERR_MODULE_NOT_FOUND')throw e}
try{({mouseActions:createMouseActions}=await import('../src/input/mouse.js'))}catch(e){if(e.code!=='ERR_MODULE_NOT_FOUND')throw e}
function check(name,fn){
 try{fn();console.log('PASS',name)}
 catch(e){failures++;console.error('FAIL',name,e.message)}
}
const desk={primaryCoarse:false,anyCoarse:false,maxTouchPoints:0,lastPointerType:'mouse'}
const phone={primaryCoarse:true,anyCoarse:true,maxTouchPoints:5,lastPointerType:''}
const hybrid={primaryCoarse:false,anyCoarse:true,maxTouchPoints:10,lastPointerType:''}
const resolve=(mode,signals)=>{
 assert.equal(typeof device.resolveTouchProfile,'function','expected public resolveTouchProfile export')
 return device.resolveTouchProfile(mode,signals)
}
check('legacy media exports remain available',()=>{
 assert.equal(device.touchQuery,'(pointer: coarse)')
 assert.equal(device.landscapeQuery,device.touchQuery+' and (orientation: landscape)')
 assert.equal(device.portraitQuery,device.touchQuery+' and (orientation: portrait)')
 assert.equal(typeof device.touchFirst,'function')
})
check('forced Touch and Keyboard & mouse win regardless of pointer signals',()=>{
 for(const profile of [desk,phone,hybrid,{...hybrid,lastPointerType:'touch'}]){
   assert.equal(resolve(1,profile),true)
   assert.equal(resolve(2,profile),false)
 }
})
check('Auto chooses desktop or primary touch and follows actual hybrid pointer',()=>{
 assert.equal(resolve(0,desk),false)
 assert.equal(resolve(0,phone),true)
 assert.equal(resolve(0,hybrid),true,'unobserved hybrid uses touch capability')
 assert.equal(resolve(0,{...hybrid,lastPointerType:'pen'}),false)
 assert.equal(resolve(0,{...phone,lastPointerType:'mouse'}),true,'primary touch remains touch with a mouse connected')
 assert.equal(resolve(0,{...hybrid,anyCoarse:false}),true,'touch points support Auto before a pointer is observed')
 assert.equal(resolve(99,desk),false,'invalid override falls back to Auto')
 assert.equal(resolve(99,phone),true,'invalid override falls back to Auto')
 assert.equal(resolve(0,{...hybrid,lastPointerType:'touch'}),true)
 assert.equal(resolve(0,{...hybrid,lastPointerType:'mouse'}),false)
})
check('absence of coarse/touch capabilities does not invent touch on narrow keyboard devices',()=>{
 assert.equal(resolve(0,{primaryCoarse:false,anyCoarse:false,maxTouchPoints:0,lastPointerType:''}),false)
})
check('integrated profile adapter defers while any contact is owned and does not reacquire media queries every frame',()=>{
 assert.equal(typeof runtimeProfile,'function','expected integrated runtime inputProfile export')
 const cfg={controlProfile:0},primary={matches:false},any={matches:true}
 let queries=0
 const adapter=runtimeProfile(cfg,{match:q=>{queries++;return q.includes('any-pointer')?any:primary},touchPoints:()=>5})
 const pointer=(pointerId,pointerType)=>({pointerId,pointerType})
 assert.equal(adapter.touch,true,'agreed default for unobserved fine-primary hybrid')
 adapter.down(pointer(1,'mouse'))
 assert.equal(adapter.refresh(),false);assert.equal(adapter.touch,true)
 adapter.end(pointer(1,'mouse'));assert.equal(adapter.refresh(),true);assert.equal(adapter.touch,false)
 adapter.down(pointer(2,'touch'));adapter.down(pointer(3,'touch'))
 adapter.end(pointer(2,'touch'));assert.equal(adapter.refresh(),false);assert.equal(adapter.touch,false)
 adapter.end(pointer(3,'touch'));assert.equal(adapter.refresh(),true);assert.equal(adapter.touch,true)
 adapter.down(pointer(4,'touch'));adapter.down(pointer(5,'mouse'))
 cfg.controlProfile=2;adapter.end(pointer(5,'mouse'));assert.equal(adapter.refresh(),false)
 assert.equal(adapter.touch,true)
 adapter.clear();assert.equal(adapter.held,0);assert.equal(adapter.refresh(),true);assert.equal(adapter.touch,false)
 cfg.controlProfile=0;primary.matches=true;assert.equal(adapter.refresh(),true);assert.equal(adapter.touch,true)
 adapter.down(pointer(6,'mouse'));adapter.end(pointer(6,'mouse'));assert.equal(adapter.refresh(),false)
 for(let i=0;i<100;i++)assert.equal(adapter.refresh(),false)
 assert.equal(queries,2,'only the two capability media objects are created for all frame refreshes')
})
check('normal locked pointer motion cannot erase a genuine mouse hold; chord transitions and cancel still release',()=>{
 assert.equal(typeof createMouseActions,'function','expected integrated mouseActions export')
 const edges=[],actions=actionOwners(a=>edges.push('+'+a),(a,c)=>edges.push('-'+a+(c?':cancel':'')))
 let enabled=true
 const mouse=createMouseActions(actions,()=>enabled)
 const evt=(button,buttons,pointerType='mouse',pointerId=5)=>({button,buttons,pointerType,pointerId})
 mouse.down(evt(2,2));mouse.move(evt(-1,0));mouse.move(evt(-1,2))
 assert.deepEqual(edges,['+aim'])
 mouse.move(evt(0,3));mouse.move(evt(-1,0));mouse.move(evt(0,2))
 assert.deepEqual(edges,['+aim','+fire','-fire'])
 mouse.up(evt(2,0));assert.deepEqual(edges.splice(0),['+aim','+fire','-fire','-aim'])
 mouse.down(evt(2,2,'touch'));assert.deepEqual(edges,[])
 mouse.down(evt(2,2));mouse.cancel(evt(-1,0,'touch',8));assert.deepEqual(edges,['+aim'])
 mouse.cancel(evt(-1,0));assert.deepEqual(edges.splice(0),['+aim','-aim:cancel'])
 mouse.down(evt(0,1));enabled=false;mouse.move(evt(-1,0))
 assert.deepEqual(edges.splice(0),['+fire','-fire:cancel'])
 enabled=true;mouse.move(evt(-1,1));assert.deepEqual(edges,[],'need fresh down after disable')
})
const settingsKey='meridian-settings'
function fakeStorage(old){
 const map=new Map([[settingsKey,JSON.stringify(old)],['meridian.mission.v1.crimson-dawn.best','12345'],['other','unchanged']])
 return {map,store:{getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}}
}
check('legacy settings default to Auto/Hold without losing previous preferences',()=>{
 const {store,map}=fakeStorage({quality:0,scale:.65,volume:0,mouse:1.5,subtitles:true,guides:false})
 const old=loadSettings(2,()=>store)
 assert.equal(old.controlProfile,0);assert.equal(old.touchAimMode,0)
 assert.equal(old.quality,0);assert.equal(old.scale,.65);assert.equal(old.volume,0)
 assert.equal(old.mouse,1.5);assert.equal(old.subtitles,1);assert.equal(old.guides,0)
 assert.equal(map.get('meridian.mission.v1.crimson-dawn.best'),'12345')
 assert.equal(map.get('other'),'unchanged')
})
check('save and reload all persisted control combinations; retain unrelated keys',()=>{
 const {map,store}=fakeStorage({mouse:1.4,volume:0,quality:1,missionLevel:0})
 for(const controlProfile of [0,1,2])for(const touchAimMode of [0,1]){
   const cfg=loadSettings(2,()=>store)
   saveSettings({...cfg,controlProfile,touchAimMode},()=>store)
   const saved=JSON.parse(map.get(settingsKey)),next=loadSettings(2,()=>store)
   for(const obj of [saved,next]){
     assert.equal(obj.controlProfile,controlProfile);assert.equal(obj.touchAimMode,touchAimMode)
     assert.equal(obj.mouse,1.4);assert.equal(obj.volume,0);assert.equal(obj.missionLevel,0)
   }
 }
 assert.equal(map.get('meridian.mission.v1.crimson-dawn.best'),'12345')
 assert.equal(map.get('other'),'unchanged')
})
check('malformed numeric values and legacy unknown properties cannot enter settings',()=>{
 for(const bad of [-2,3,1.5,'1',null,true,{},[]]){
   const {map,store}=fakeStorage({controlProfile:bad,touchAimMode:bad,mouse:1.5,unrelated:'not a setting'})
   const cfg=loadSettings(1,()=>store)
   assert.equal(cfg.controlProfile,0);assert.equal(cfg.touchAimMode,0);assert.equal(cfg.mouse,1.5)
   assert(!Object.hasOwn(cfg,'unrelated'))
   saveSettings({...cfg,controlProfile:bad,touchAimMode:bad},()=>store)
   assert(!Object.hasOwn(JSON.parse(map.get(settingsKey)),'controlProfile'))
   assert(!Object.hasOwn(JSON.parse(map.get(settingsKey)),'touchAimMode'))
 }
})
check('100 cycles of independent keyboard/mouse/touch ownership and interruption',()=>{
 const edges=[],a=actionOwners(x=>edges.push('+'+x),x=>edges.push('-'+x))
 for(let i=0;i<100;i++){
   const touch='touch:'+i
   a.press('keyboard:KeyW','KeyW');a.press(touch,'fire');a.press('mouse:0','fire');a.press(touch,'fire')
   a.press('mouse:2','aim');a.press('touch:aim','aim')
   a.release('mouse:0');a.release('touch:aim')
   assert.deepEqual(edges,['+KeyW','+fire','+aim'])
   a.release(touch);a.clear();a.clear()
   a.release('mouse:2');a.release('keyboard:KeyW');a.release(touch)
   assert.deepEqual(edges.splice(0),['+KeyW','+fire','+aim','-fire','-KeyW','-aim'])
 }
})
if(failures){console.error(failures+' H07.2 assertions failed');process.exitCode=1}
