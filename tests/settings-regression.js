import assert from 'node:assert/strict'
import {defaultSettings,loadSettings,saveSettings} from '../src/settings.js'

const key='meridian-settings',map=new Map(),storage=()=>({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)})
assert.deepEqual(loadSettings(0,storage),defaultSettings(0))
assert.equal(defaultSettings(2).scale,1)
assert.equal(defaultSettings(3).scale,1.15)
assert.equal(defaultSettings(3).fx,2)
assert.deepEqual(defaultSettings(NaN),defaultSettings(1))
const valid={adaptive:0,quality:3,scale:1.15,shadow:0,density:2,mouse:2.2,volume:0,music:.34,effects:.12,ambient:0,dialogue:.2,aimSpeed:1.2,shake:0,fov:82,fx:0,difficulty:2,count:8,subtitles:0,guides:0,missionLevel:0}
map.set(key,JSON.stringify(valid))
assert.deepEqual(loadSettings(0,storage),{...valid,controlProfile:0,touchAimMode:0,leftHanded:0,textScale:100},'legacy controls retain their values and receive safe new defaults')
for(const controlProfile of [0,1,2])for(const touchAimMode of [0,1]){
 const hybrid={...valid,controlProfile,touchAimMode}
 saveSettings(hybrid,storage)
 assert.deepEqual(loadSettings(0,storage),{...hybrid,leftHanded:0,textScale:100},'new input preferences round-trip together')
}
for(const bad of [-1,3,1.5,'1',true,null,{},[]]){
 map.set(key,JSON.stringify({...valid,controlProfile:bad,touchAimMode:bad}))
 assert.deepEqual(loadSettings(0,storage),{...valid,controlProfile:0,touchAimMode:0,leftHanded:0,textScale:100})
}
map.set(key,JSON.stringify({...valid,controlProfile:2,touchAimMode:2}))
assert.deepEqual(loadSettings(0,storage),{...valid,controlProfile:2,touchAimMode:0,leftHanded:0,textScale:100})
saveSettings({...valid,controlProfile:'Touch',touchAimMode:true},storage)
assert.deepEqual(JSON.parse(map.get(key)),valid,'invalid new preferences must not enter storage')
const malformed={adaptive:2,quality:99,shadow:-1,scale:0,density:2.5,mouse:'2',volume:0,music:null,effects:-1,ambient:1.1,dialogue:0,aimSpeed:0,shake:-1,fov:999,fx:3,difficulty:99,count:-2,subtitles:true,guides:false,missionLevel:1.5,preset:{count:99},stage:{},unexpected:'data'}
map.set(key,JSON.stringify(malformed))
const recovered=loadSettings(0,storage)
assert.deepEqual(recovered,{...defaultSettings(0),volume:0,dialogue:0,subtitles:1,guides:0})
assert.deepEqual(JSON.parse(map.get(key)),malformed,'loading does not destroy the original data until settings are saved')
map.set('meridian.field.v1','field save');map.set('meridian.mission.v1.crimson-dawn.best','5000')
saveSettings({...valid,preset:{},stage:{},unknown:12},storage)
assert.deepEqual(JSON.parse(map.get(key)),valid)
assert.equal(map.get('meridian.field.v1'),'field save');assert.equal(map.get('meridian.mission.v1.crimson-dawn.best'),'5000')
map.set(key,'{"__proto__":{"polluted":true},"difficulty":0,"scale":0.5,"volume":0}')
assert.deepEqual(loadSettings(1,storage),{...defaultSettings(1),difficulty:0,scale:.5,volume:0})
assert.equal({}.polluted,undefined)
for(const json of ['{','null','[]','true','"legacy"','{"quality": 1e999}']){
 map.set(key,json);assert.deepEqual(loadSettings(2,storage),defaultSettings(2))
}
const blocked=()=>{throw Error('Storage unavailable')}
assert.deepEqual(loadSettings(0,blocked),defaultSettings(0));assert.doesNotThrow(()=>saveSettings(valid,blocked))
console.log('Settings recovery: GPU defaults, valid legacy values, enum/range/type checks, unknown fields, corrupted JSON, unrelated saves and storage fallback passed')
