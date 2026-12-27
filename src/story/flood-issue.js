// Original fictional exhibition mosaic. No machinery or physical power
// procedure is represented. Symbols are independently rotated.
export const issueSymbols=Object.freeze(['WAVE','LANTERN','BOAT','STAR'])
export const issueReference=publicFirst=>publicFirst?[2,0,3]:[1,3,0]
export function createIssueMosaic(publicFirst){
 const target=issueReference(publicFirst)
 return {selected:0,rings:target.map((v,i)=>(v+i+1)%4),target:[...target],attempts:0,solved:false}
}
export function stepIssueMosaic(state,action){
 const next={...state,rings:[...state.rings],target:[...state.target]}
 if(state.solved)return next
 if(action==='left'||action==='right')next.selected=(state.selected+(action==='left'?2:1))%3
 else if(action==='up'||action==='down')next.rings[next.selected]=(state.rings[next.selected]+(action==='up'?1:3))%4
 else if(action==='check'){next.attempts++;next.solved=next.rings.every((v,i)=>v===next.target[i])}
 return next
}
export function issueResult(state){
 const two=state.effects.some(e=>e.id==='double-lot'&&e.value===true),one=state.effects.some(e=>e.id==='single-lot'&&e.value===true)
 const publicFirst=state.effects.some(e=>e.id==='public-first'&&e.value===true)
 return {lots:two?2:one?1:0,lift:two?'idle':one?'available':'undecided',ivo:two||one&&publicFirst?'helps':one?'withdraws':'undecided'}
}
