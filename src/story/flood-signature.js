import {issueResult} from './flood-issue.js'
export const witnessPosition=Object.freeze([37.9,2.33,-85.6])
export const signatureRoute=state=>issueResult(state).lift==='available'?'lift':'ramp'
export const witnessLines=Object.freeze([
 {until:4.2,text:'Birn: I saw the missing district on the roster before the river rose.'},
 {until:8.4,text:'Birn: The directors’ mark was there. I cannot tell you why they signed.'},
 {until:12.6,text:'Birn: I will speak on the record, but please keep my personal details private.'}
])
export const witnessDuration=witnessLines.at(-1).until
export function witnessStep(time,dt,near,active){
 return Math.min(witnessDuration,Math.max(0,time)+(near&&active?Math.max(0,Math.min(dt,.06)):0))
}
export function signatureOutcome(state){
 const publicAdmission=state.effects.some(e=>e.id==='nell-public-admission'&&e.value===true)
 const closed=state.effects.some(e=>e.id==='sena-closed-review'&&e.value===true)
 return {review:publicAdmission?'public':closed?'closed':'undecided',route:signatureRoute(state),ivo:issueResult(state).ivo,observer:state.effects.some(e=>e.id==='observer-required'&&e.value===true)}
}
