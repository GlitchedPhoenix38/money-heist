import {clinicRoster} from './flood-clinic.js'

// Fictional consent emblems; no logistical or real-world procedural details.
// The thirteen protected occupants remain one conserved population. Cal
// stays; the two offers partition the other twelve. Birn independently
// volunteers for Sena's group without giving up witness protection.
const groups=Object.freeze({
 sena:Object.freeze(['sena','birn','worker-3','worker-4','claimant-4','visitor-3']),
 omi:Object.freeze(['omi','claimant-5','worker-5','lute','visitor-4','visitor-5'])
})
export const sixSymbols=Object.freeze(['Wave','Star','Leaf','Sun','Ring','Cloud'])
export const sixGroupIds=group=>Object.hasOwn(groups,group)?[...groups[group]]:[]
export const sixGroup=state=>['sena','omi'].find(g=>state.effects.some(e=>e.id==='six-'+g+'-selected'&&e.value===true))??null
export const sixPrivacy=state=>state.effects.some(e=>e.id==='six-statement-consented'&&e.value===true)?'redacted':state.effects.some(e=>['six-sena-sealed','six-omi-sealed','six-statement-refused'].includes(e.id)&&e.value===true)?'sealed':null
export const sixStatement='Six people are leaving by their own choice.'
export function sixPhase(state){
 const has=id=>state.effects.some(e=>e.id===id&&e.value===true)
 return has('six-receipts-verified')?'received':has('six-handover')?'pending':has('six-manifest-verified')?'staged':'waiting'
}
export function sixCards(group){
 return sixGroupIds(group).map((id,i)=>({id,name:clinicRoster.find(p=>p.id===id).name,symbol:sixSymbols[(i+(group==='omi'?2:0))%6],consent:id==='birn'?'I choose to leave with Sena; keep my witness account protected.':'I choose to leave with '+(group==='sena'?'Sena.':'Omi.'),
  stage:[-27-(i%3)*1.8,1.03,i<3?-87.6:-81.4],destination:[i<3?-5.2:5.2,.03,-143.5-(i%3)*2.4]}))
}
export function createSeatBoard(group){
 return {group,selected:null,matched:[],attempts:0,solved:false}
}
export function stepSeatBoard(board,action){
 if(board.solved)return board
 const cards=sixCards(board.group)
 if(action.type==='select'&&cards.some(c=>c.id===action.id)&&!board.matched.includes(action.id))return {...board,selected:action.id}
 if(action.type==='match'&&board.selected&&sixSymbols.includes(action.symbol)){
  const correct=cards.find(c=>c.id===board.selected)?.symbol===action.symbol
  return {...board,attempts:board.attempts+1,selected:correct?null:board.selected,matched:correct?[...board.matched,board.selected]:board.matched}
 }
 if(action.type==='confirm'&&cards.length===6&&cards.every(c=>board.matched.includes(c.id)))return {...board,solved:true}
 return board
}
