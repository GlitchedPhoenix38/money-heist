import {levels,spawnPoints} from './training/config.js'

const key='meridian-settings'
// Match the existing menu ranges. Only known persistent preferences are
// accepted; runtime-only combat options such as preset/stage cannot enter cfg.
const limits={
 adaptive:[0,1,true],quality:[0,3,true],scale:[.5,1.5],shadow:[0,3,true],density:[0,2,true],
 mouse:[.2,3],volume:[0,1],music:[0,1],effects:[0,1],ambient:[0,1],dialogue:[0,1],
 aimSpeed:[.15,1.6],shake:[0,1],fov:[48,82,true],fx:[0,2,true],
 difficulty:[0,levels.length-1,true],count:[0,spawnPoints.length,true],
 subtitles:[0,1,true],guides:[0,1,true],missionLevel:[0,levels.length-1,true],
 controlProfile:[0,2,true],touchAimMode:[0,1,true],leftHanded:[0,1,true],textScale:[100,200,true]
}
function validated(data){
 const out={}
 if(!data||typeof data!=='object'||Array.isArray(data))return out
 for(const [name,[lo,hi,integer]] of Object.entries(limits)){
   if(!Object.hasOwn(data,name))continue
   let value=data[name]
   // Older/manual boolean preferences for the two on/off options are safe.
   if((name==='subtitles'||name==='guides')&&typeof value==='boolean')value=Number(value)
   if(name==='textScale'&&![100,125,150,200].includes(value))continue
   if(Number.isFinite(value)&&value>=lo&&value<=hi&&(!integer||Number.isInteger(value)))out[name]=value
 }
 return out
}
export function defaultSettings(quality){
 if(!Number.isInteger(quality)||quality<0||quality>3)quality=1
 return {adaptive:1,quality,scale:[.65,.85,1,1.15][quality],shadow:quality,density:quality>=2?2:quality===0?0:1,mouse:1,volume:.56,music:.64,effects:.85,ambient:.78,dialogue:.83,aimSpeed:.63,shake:.55,fov:57,fx:Math.min(quality,2),difficulty:1,count:0,subtitles:1,guides:1,missionLevel:1,controlProfile:0,touchAimMode:0,leftHanded:0,textScale:100}
}
export function loadSettings(quality,storage=()=>globalThis.localStorage){
 const cfg=defaultSettings(quality)
 try{Object.assign(cfg,validated(JSON.parse(storage().getItem(key))))}catch{}
 return cfg
}
export function saveSettings(cfg,storage=()=>globalThis.localStorage){
 try{storage().setItem(key,JSON.stringify(validated(cfg)))}catch{}
}

// The menu owns the two presentation preferences. Applying them does not
// write storage or change the world/canvas scale, input ownership or saves.
export function applyUISettings(cfg,root=globalThis.document?.getElementById?.('gameRoot')){
 if(!root)return
 const textScale=[100,125,150,200].includes(cfg?.textScale)?cfg.textScale:100
 root.dataset.leftHanded=String(cfg?.leftHanded===1)
 root.dataset.textScale=String(textScale)
 root.style.setProperty('--ui-text-scale',String(textScale/100))
}
