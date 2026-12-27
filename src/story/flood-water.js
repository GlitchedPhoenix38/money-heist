import {issueResult} from './flood-issue.js'
import {clinicRoster} from './flood-clinic.js'
import {sixGroup,sixGroupIds} from './flood-six.js'

// The allocation ledger is fiction: lots are abstract authored issue tokens,
// never cash, real equipment, or a person. Every accepted promise is unique.
const has=(state,id)=>state.effects.some(e=>e.id===id&&e.value===true)
const priorCare=Object.freeze(['mara','eli','claimant-3','worker-2','visitor-2'])
export function waterRemainingIds(state){
 const group=sixGroup(state)
 if(!group)return []
 const gone=new Set([...priorCare,...sixGroupIds(group)])
 return clinicRoster.filter(p=>!gone.has(p.id)).map(p=>p.id)
}
export const waterLead=state=>sixGroup(state)==='sena'?'omi':sixGroup(state)==='omi'?'sena':null
export const waterGallerySlots=Object.freeze([[-23,1.03,-97],[-23,1.03,-99],[-23,1.03,-101],[-15.4,1.03,-97],[-15.4,1.03,-99],[-15.4,1.03,-101],[-23,1.03,-102.7]].map(Object.freeze))
export function waterGalleryPositions(state){
 const ids=waterRemainingIds(state),lead=waterLead(state)
 // The protected witness, if still inside, has the quieter end slot.
 const ordered=[lead,...ids.filter(id=>id!==lead&&id!=='birn'),...ids.filter(id=>id==='birn')]
 return ordered.filter(Boolean).map((id,i)=>({id,position:waterGallerySlots[i]}))
}
export function waterLedger(state){
 const earlier=issueResult(state),produced=earlier.lots
 const publicLot=has(state,'water-public-reserved')?1:0,transfer=has(state,'water-share-transferred')?1:0,ballast=has(state,'water-lift-lot')?1:0
 const allocated=publicLot===1||has(state,'water-crew-reserved')
 const route=has(state,'water-lift-lot')?'lift':has(state,'water-ramp-reached')||has(state,'water-ramp-selected')||has(state,'water-lift-deferred')?'ramp':null
 const intent=has(state,'water-lift-selected')?'lift':has(state,'water-ramp-selected')?'ramp':null
 const crew=produced-publicLot-transfer-ballast
 const apologized=has(state,'water-promise-acknowledged')||transfer===1
 const support=transfer===1||apologized&&earlier.ivo==='helps'?'ivo':'tamsin'
 return {produced,publicLot,transfer,ballast,crew,allocated,intent,route,support,valid:produced>=1&&produced<=2&&crew>=0&&!(publicLot&&has(state,'water-crew-reserved'))&&(!ballast||produced===2&&intent==='lift')}
}
// Guarded graph choices are evaluated against authentic replayed facts, so
// a stale/forged save cannot allocate the same token twice or select a lift
// using a second lot that does not exist. Earlier archived graphs are unchanged.
export function waterOutcomeAllowed(state,outcome){
 if(state.chapterId!=='c08-water')return true
 const ledger=waterLedger(state)
 if(!ledger.valid||waterRemainingIds(state).length!==7)return false
 switch(state.beatId){
  case 'water-allocation':return !ledger.allocated&&['public','crew'].includes(outcome)
  case 'water-restitution':return ledger.allocated&&(outcome==='apology'||outcome==='transfer'&&ledger.crew>=1)
  case 'water-route-choice':return ledger.allocated&&(outcome==='ramp'||outcome==='lift'&&ledger.produced===2&&ledger.crew>=1)
  case 'water-lift-check':return ledger.intent==='lift'&&(outcome==='defer'||outcome==='ready'&&ledger.produced===2&&ledger.crew>=1)
  case 'water-buddies':return ledger.route==='ramp'
  case 'water-ramp':return ledger.route==='ramp'&&has(state,'water-buddy-plan')
  case 'water-terrace':return ledger.route==='lift'&&ledger.ballast===1||ledger.route==='ramp'&&has(state,'water-ramp-reached')
  default:return true
 }
}
export function waterBuddyPairs(state){
 const ids=waterRemainingIds(state),lead=waterLead(state)
 if(ids.length!==7)return []
 const others=ids.filter(id=>id!=='cal'&&id!==lead&&id!=='birn')
 return [{person:others[0],buddy:'cal'},{person:others[1],buddy:lead}]
}
export const waterName=id=>clinicRoster.find(p=>p.id===id)?.name??''
