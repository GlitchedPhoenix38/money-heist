import {witnessPosition} from './flood-signature.js'
import {clinicRoster} from './flood-clinic.js'

// Fictional authored conversations and durable identity transitions, not
// medical guidance. The receiving team handles the crossing off-camera.
export const releaseList=Object.freeze([
 {id:'mara',name:'Mara Doss',line:'I want to go, but Eli must be allowed to decide for himself.',answer:'Ask Eli separately',wrong:'Decide for Eli',receipt:'Mara arrived with her own consent.'},
 {id:'eli',name:'Eli Doss',line:'I want to go with Mara. Please keep us together.',answer:'Honor the request to stay together',wrong:'Separate them because it is faster',receipt:'Eli arrived with Mara by choice.'},
 {id:'claimant-3',name:'Lina (Claimant 3)',line:'I want help, but please do not tell the public why I asked.',answer:'Share arrival only, keep personal details private',wrong:'Read her private story to the public',receipt:'Lina arrived; personal details remain private.'},
 {id:'worker-2',name:'Pavel (Night shift 2)',line:'I want to leave. I still want my colleague to speak for our shift.',answer:'Keep his statement on record',wrong:'Erase his earlier statement',receipt:'Pavel arrived; his statement remains on record.'},
 {id:'visitor-2',name:'Ari (Visitor 2)',line:'I want to go. Can I say goodbye to the person sitting beside me first?',answer:'Let Ari finish the conversation',wrong:'Treat the request as a refusal',receipt:'Ari arrived after saying goodbye.'}
].map((p,i)=>Object.freeze({...p,destination:Object.freeze([-5.7+i*2.35,.03,-134.65])})))
export const releaseIds=releaseList.map(p=>p.id).join('/')
export const releasePhase=state=>state.effects.some(e=>e.id==='released-count'&&e.value===5)?'received':state.effects.some(e=>e.id==='release-handover'&&e.value===true)?'pending':'shelter'
export function occupantPositions(state){
 const phase=releasePhase(state)
 return clinicRoster.map(p=>{
  const transferred=phase!=='shelter'&&releaseList.find(r=>r.id===p.id)
  return {id:p.id,position:p.id==='birn'&&state.chapterId==='c06-signature'?witnessPosition:p.destination,location:transferred?'reception':'shelter'}
 }).map(p=>p.location==='reception'?{...p,position:releaseList.find(r=>r.id===p.id).destination}:p)
}
export function releasedCount(state){return releasePhase(state)==='received'?5:0}
export function insideCount(state){return releasePhase(state)==='shelter'?18:13}
