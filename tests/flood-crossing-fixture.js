// Genuine archived v9 histories, produced by the same public session reducer.
import {floodPreviewGraphV9 as v9} from '../src/story/flood-preview-v9.js'
import {floodPreviewGraphV8 as v8} from '../src/story/flood-preview-v8.js'
import {createStorySession,completeStoryBeat,completionEvent,consumeStoryResult} from '../src/story/session.js'
import {signatureRoute} from '../src/story/flood-signature.js'
export function advance(g,s,outcome){
 const b=g.beat(s.beatId),r=completeStoryBeat(g,s,completionEvent(s,b.actors[0],outcome))
 if(!r.applied)throw Error(r.reason+' '+s.beatId+' '+outcome)
 return r.state
}
export function consume(g,s){
 const r=consumeStoryResult(g,s,s.pending.key)
 if(!r.applied)throw Error(r.reason)
 return r.state
}
export function beforeWater(opts,graph=v9,visit=()=>{}){
 const {pledge,speaker,board,disclosure,lots,admission,group,privacy}=opts
 let s=createStorySession(graph,{runId:'cross-'+Object.values(opts).join('-')})
 for(let i=0;i<100;i++){
  visit(s)
  if(s.beatId==='water-call'||s.status==='ended')return s
  if(s.status==='result'){s=consume(graph,s);continue}
  const b=graph.beat(s.beatId)
  const o=s.beatId==='pledge'?pledge+'-first':s.beatId==='ferry-arrival'?pledge:s.beatId==='speaker-choice'||s.beatId==='hall-stabilized'?speaker:s.beatId==='board-choice'||s.beatId==='discovery'?board:s.beatId==='rusk'||s.beatId==='medical-agreement'?disclosure:s.beatId==='issue-register'?pledge:s.beatId==='issue-choice'?lots:s.beatId==='signature-call'?signatureRoute(s):s.beatId==='admission-choice'||s.beatId==='witness-secure'?admission:s.beatId==='six-group-choice'?group:s.beatId.endsWith('-privacy')?privacy:b.outcomes[0].id
  s=advance(graph,s,o)
 }
 throw Error('prior route did not reach water')
}
export function crossingFixture(scenario,{result=false}={}){
 const ramp=scenario==='ramp'
 const opts={pledge:'crew',speaker:ramp?'cal':'nell',board:ramp?'sena':'nell',disclosure:ramp?'disclose':'observer',lots:ramp?'one':'two',admission:ramp?'public':'closed',group:ramp?'sena':'omi',privacy:'request'}
 const archived=beforeWater(opts,v8)
 let s=beforeWater(opts,v9)
 const choices={'water-allocation':ramp?'public':'crew','water-restitution':ramp?'apology':'transfer','water-route-choice':ramp?'ramp':'lift','water-lift-check':'ready'}
 for(let i=0;i<20;i++){
  if(s.status==='ended'||result&&s.status==='result')return {state:s,archived,opts}
  if(s.status==='result'){s=consume(v9,s);continue}
  s=advance(v9,s,choices[s.beatId]??v9.beat(s.beatId).outcomes[0].id)
 }
 throw Error('water route did not end')
}
