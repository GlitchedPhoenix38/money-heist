import {consequenceLine} from './operation-history.js'
export const finaleDesk=Object.freeze([10.7,0,12.3])
export const finaleSkyDesk=Object.freeze([13.35,0,12.4])
export const finaleRecapIds=Object.freeze(['hours','workshop','terminal'])
const hub=p=>Math.abs(p[1])<.3&&p[0]>8.3&&p[0]<15.7&&p[2]>8&&p[2]<13.45
// Existing v1 saves keep all choices, scores and completed IDs. Only the
// physical spawn for an old, now-relocated objective is mapped to safe ground.
export function finaleResumePosition(id,position){
 if(['hours','workshop','terminal','observatory','upper-puzzle','aster'].includes(id)&&!hub(position))return [12.9,.032,12.85]
 if(id==='atrium'&&position[1]>2)return [12.9,.032,12.85]
 if(id==='research'&&position[0]>10)return [-7,-4.468,-37.5]
 return position.slice()
}
export function finaleRecapFrames(run,history){
 const index=finaleRecapIds.indexOf(run.current()?.id)
 if(run.def.id!=='final-heist'||index<0)return []
 const views=[
  [[11.7,1.7,7.5],[10.7,1.55,8.8],[9.94,1.56,11.42]],
  [[12.2,2.0,8.6],[11.8,1.65,9.1],[14.04,1.55,11.52]],
  [[12.1,2.1,8.2],[11.8,1.65,8.8],[13.92,1.55,9.36]]
 ]
 return finaleRecapIds.slice(index).map((id,i)=>{
   const key=id==='hours'?'aster':id, [speaker,line]=consequenceLine(history,run.def,key,['vale','Every memory belongs in the exhibition.'])
   return [4.7,...views[index+i],speaker,line]
 })
}
// A single confirmation after the grouped causal recap advances the remaining
// consecutive legacy IDs; it never skips choices, optional awards or phases.
export function completeFinaleRecap(run){
 const start=finaleRecapIds.indexOf(run.current()?.id)
 if(run.def.id!=='final-heist'||start<0)return []
 const ids=finaleRecapIds.slice(start),route=run.route.slice(run.route.indexOf(run.current()),run.route.indexOf(run.current())+ids.length)
 if(route.length!==ids.length||route.some((o,i)=>o.id!==ids[i]||o.type!=='interact'||o.phase!==2))return []
 const done=[]
 for(const id of ids){const o=run.current();if(o?.id!==id||!run.available(o)||!run.emit(o.type,id))throw Error('Finale recap order changed');done.push(o)}
 return done
}
// Distinct visible exhibition arrangements reflect the current promise and
// authentic earlier decisions; unknown history is neutral, never fabricated.
const memories=[
 ['silent-vault','promise','public','personal',0xffca7f,0xacb7ff],
 ['broken-allegiance','promise','collaborate','reflect',0xf2a87e,0xc3d4e0],
 ['black-tide','protection','welcome','listen',0x76e1dd,0x8ea8ff],
 ['glass-empire','memory-choice','sky','city',0xa2bfff,0xffd7a6],
 ['architect','archive-choice','design','people',0x9ae6b8,0xf4b9d9],
 ['eclipse','choice','light','memory',0xffec96,0xb7a8ff]
]
export function finaleArtwork(promise,history){
 if(!['shared','personal'].includes(promise))return null
 return {promise,tiles:memories.map(([id,key,a,b,colorA,colorB],i)=>{
   const value=history?.choice(id,key),color=value===a?colorA:value===b?colorB:0xced2d6
   const angle=i*Math.PI/3
   return {color,known:value===a||value===b,offset:promise==='shared'?[Math.sin(angle)*.78,1.48+Math.cos(angle)*.78,0]:[(i%3-1)*1.02,1.05+Math.floor(i/3)*.92,0],shape:promise==='shared'?'diamond':'frame'}
 })}
}
