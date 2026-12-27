import {isStoryGraph,storyId,storyOutcomeAllowed} from './graph.js'

// H03 in-memory contract. Persistence, recovery and protected entry snapshots
// are H04; consuming a result here never starts a renderer or writes a save.
export const storyIntents=Object.freeze(['story','standalone','replay'])
export const validIntent=value=>storyIntents.includes(value)
const freeze=value=>Object.freeze(value)
const reject=(state,reason)=>freeze({state,applied:false,reason})
const accept=state=>freeze({state:freeze(state),applied:true,reason:null})
const owns=(graph,state)=>isStoryGraph(graph)&&state?.campaignId===graph.id&&state.contentVersion===graph.version
export function createStorySession(graph,{runId,intent='story',chapterId,difficulty=1}={}){
 if(!isStoryGraph(graph)||!storyId(runId)||!validIntent(intent)||
    !Number.isInteger(difficulty)||difficulty<0||difficulty>2)throw Error('Invalid story session')
 const chapter=chapterId===undefined?graph.chapters[0]:graph.chapter(chapterId)
 if(!chapter||intent==='story'&&chapter!==graph.chapters[0])throw Error('Invalid story start')
 return freeze({campaignId:graph.id,contentVersion:graph.version,runId,intent,difficulty,
   revision:0,status:'playing',chapterId:chapter.id,beatId:chapter.entry,ending:null,pending:null,
   completedChapters:freeze([]),effects:freeze([]),events:freeze([])})
}
const eventKey=state=>[state.campaignId,state.contentVersion,state.runId,state.chapterId,state.beatId,state.revision].join(':')
export function completionEvent(state,actor,outcome){
 if(state?.status!=='playing')throw Error('No active story beat')
 return freeze({key:eventKey(state),runId:state.runId,revision:state.revision,chapterId:state.chapterId,beatId:state.beatId,actor,outcome})
}
export function completeStoryBeat(graph,state,event){
 if(!owns(graph,state)||!event||event.runId!==state.runId)return reject(state,'invalid-session')
 const prior=state.events.find(e=>e.key===event.key)
 if(prior){
   const exact=['runId','revision','chapterId','beatId','actor','outcome'].every(k=>prior[k]===event[k])
   return reject(state,exact?'duplicate':'conflicting-event')
 }
 if(state.status!=='playing'||event.revision!==state.revision||event.chapterId!==state.chapterId||
    event.beatId!==state.beatId||event.key!==eventKey(state))return reject(state,'stale-event')
 const beat=graph.beat(state.beatId)
 if(!beat||beat.chapter!==state.chapterId||!beat.actors.includes(event.actor))return reject(state,'actor-gate')
 const outcome=beat.outcomes.find(o=>o.id===event.outcome)
 if(!outcome)return reject(state,'invalid-outcome')
 if(!storyOutcomeAllowed(graph,state,event.outcome))return reject(state,'outcome-guard')
 if(outcome.effects.some(e=>state.effects.some(prior=>prior.id===e.id)))return reject(state,'duplicate-effect')
 const next=outcome.next?graph.beat(outcome.next):null
 const boundary=!next||next.chapter!==state.chapterId
 const entry=freeze({key:event.key,runId:event.runId,revision:event.revision,chapterId:event.chapterId,
   beatId:event.beatId,actor:event.actor,outcome:event.outcome})
 const updated={...state,revision:state.revision+1,events:freeze([...state.events,entry]),effects:freeze([...state.effects,...outcome.effects])}
 if(!boundary)return accept({...updated,beatId:next.id})
 const continuation=state.intent==='story'&&next?freeze({chapterId:next.chapter,beatId:next.id}):null
 const ending=outcome.ending??(continuation?null:'chapter-complete')
 return accept({...updated,status:'result',completedChapters:freeze([...state.completedChapters,state.chapterId]),
   pending:freeze({key:event.key,chapterId:state.chapterId,next:continuation,ending})})
}
// The caller may consume only the exact acknowledged result. Invalid/stale
// requests preserve it, so a failed load can leave the same result actionable.
export function consumeStoryResult(graph,state,key){
 if(!owns(graph,state))return reject(state,'invalid-session')
 if(state.status!=='result'||state.pending?.key!==key)return reject(state,'stale-result')
 const {next,ending}=state.pending
 if(next)return accept({...state,revision:state.revision+1,status:'playing',chapterId:next.chapterId,beatId:next.beatId,pending:null})
 return accept({...state,revision:state.revision+1,status:'ended',beatId:null,ending,pending:null})
}
