import {waterLedger,waterRemainingIds} from './flood-water.js'
import {sixPhase} from './flood-six.js'

const has=(state,id)=>state.effects.some(e=>e.id===id&&e.value===true)
// Dry-terrace rehearsal of an EMPTY lantern carriage. No passenger, cargo,
// actual crossing or operational rescue procedure is depicted.
export const guideLane=Object.freeze({startX:-22.2,endX:-16.4,z:-117.3,y:2.33,guideZ:-115.6,half:2.9,length:5.8})
export const createGuide=()=>({distance:0,armed:false,checked:false})
export const guideComplete=g=>g.checked&&g.distance>=guideLane.length
export const guidePosition=g=>[guideLane.startX+g.distance,guideLane.y,guideLane.z]
export const guideInspection=g=>g.distance>=guideLane.half&&!g.checked
export function pauseGuide(g){return g.armed?{...g,armed:false}:g}
export function toggleGuide(g){
 if(guideComplete(g))return g
 if(g.armed)return pauseGuide(g)
 return {...g,armed:true,checked:g.checked||guideInspection(g)}
}
export function guideReason(g,p,grounded,speed){
 if(guideComplete(g))return 'complete'
 if(guideInspection(g))return 'inspection'
 if(!g.armed)return 'stopped'
 if(!grounded||Math.abs(p.y-guideLane.y)>.27)return 'floor'
 if(Math.abs(p.z-guideLane.guideZ)>.78)return 'lane'
 if(speed>4.2)return 'pace'
 const lead=p.x-(guideLane.startX+g.distance)
 if(lead<.62)return 'ahead'
 if(lead>2.25)return 'wait'
 return 'moving'
}
export function stepGuide(g,dt,p,grounded,speed){
 if(!Number.isFinite(dt)||dt<=0||guideReason(g,p,grounded,speed)!=='moving')return g
 const stop=g.checked?guideLane.length:guideLane.half
 const distance=Math.min(stop,g.distance+Math.min(.06,dt)*1.35)
 return {...g,distance,armed:distance<stop}
}
export const guideMessages=Object.freeze({
 complete:'Empty carriage at the marker. E / Confirm rehearsal.',
 inspection:'Inspection stop. Look back, then G / E to continue.',
 stopped:'Carriage stopped. G / E to guide; Space to brake.',
 floor:'Safe stop: return to the dry raised terrace.',
 lane:'Safe stop: return to the marked guide lane.',
 pace:'Safe stop: walk, do not run.',
 ahead:'Walk a little ahead of the empty carriage.',
 wait:'Too far ahead: step back toward the carriage.',
 moving:'Guiding the empty carriage. Keep walking with it; Space to stop.'
})
export function crossingOutcomeAllowed(state,outcome){
 if(state.chapterId!=='c09-crossing')return true
 const l=waterLedger(state)
 if(!has(state,'water-plan-ready')||!l.valid||!l.allocated||waterRemainingIds(state).length!==7||sixPhase(state)!=='received')return false
 if(l.route!=='lift'&&l.route!=='ramp')return false
 switch(state.beatId){
  case 'cross-guide-brief':return outcome===l.route
  case 'cross-guide':return has(state,'cross-route-'+l.route)&&outcome==='guided-'+l.support
  case 'cross-berth':return has(state,'cross-guided-'+l.support)&&outcome==='reserved'
  case 'cross-ready':return has(state,'cross-berth-reserved')&&outcome==='ready'
  default:return false
 }
}
