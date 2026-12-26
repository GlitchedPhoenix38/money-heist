import assert from 'node:assert/strict'
import {defaultSettings,loadSettings,saveSettings,applyUISettings} from '../src/settings.js'
const key='meridian-settings',old={controlProfile:2,touchAimMode:1,mouse:1.4,subtitles:0,volume:0,missionLevel:0}
const map=new Map([[key,JSON.stringify(old)],['meridian.field.v1','old field'],['meridian.mission.v1.crimson-dawn.best','12345']])
const storage=()=>({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)})
assert.equal(defaultSettings(0).leftHanded,0);assert.equal(defaultSettings(0).textScale,100)
assert.deepEqual(loadSettings(0,storage),{...defaultSettings(0),...old})
assert.equal(map.get(key),JSON.stringify(old),'reading old preferences must not rewrite values')
for(const leftHanded of [0,1])for(const textScale of [100,125,150,200]){
 const cfg={...loadSettings(0,storage),leftHanded,textScale}
 saveSettings(cfg,storage);assert.deepEqual(loadSettings(0,storage),cfg)
 const css=new Map(),root={dataset:{},style:{setProperty:(k,v)=>css.set(k,v)}}
 applyUISettings(cfg,root)
 assert.equal(root.dataset.leftHanded,String(leftHanded===1));assert.equal(root.dataset.textScale,String(textScale));assert.equal(css.get('--ui-text-scale'),String(textScale/100))
}
for(const bad of [-1,2,1.5,'1',true,null,{},[]]){
 map.set(key,JSON.stringify({...old,leftHanded:bad}))
 assert.equal(loadSettings(0,storage).leftHanded,0)
 saveSettings({...old,leftHanded:bad},storage)
 assert(!Object.hasOwn(JSON.parse(map.get(key)),'leftHanded'))
}
for(const bad of [99,101,124,126,175,199,201,'200',true,null,{},[]]){
 map.set(key,JSON.stringify({...old,textScale:bad}))
 assert.equal(loadSettings(0,storage).textScale,100)
 saveSettings({...old,textScale:bad},storage)
 assert(!Object.hasOwn(JSON.parse(map.get(key)),'textScale'))
}
const css=new Map(),root={dataset:{},style:{setProperty:(k,v)=>css.set(k,v)}}
applyUISettings({leftHanded:true,textScale:175},root)
assert.equal(root.dataset.leftHanded,'false');assert.equal(css.get('--ui-text-scale'),'1')
assert.equal(map.get('meridian.field.v1'),'old field');assert.equal(map.get('meridian.mission.v1.crimson-dawn.best'),'12345')
console.log('PASS H08 safe layout enums, all 8 preference combinations, stale input, root CSS/attributes, old preferences and protected saves')
