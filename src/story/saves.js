import {isStoryGraph,storyId} from './graph.js'
import {createStorySession,completeStoryBeat,consumeStoryResult} from './session.js'

const schema=1,maxBytes=262144
const safeJSON=value=>{
 try{const text=JSON.stringify(value);return typeof text==='string'&&text.length<=maxBytes?text:null}catch{return null}
}
function canonical(value){
 if(Array.isArray(value))return value.map(canonical)
 if(value!==null&&typeof value==='object')return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]))
 return value
}
const same=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b))
const fail=reason=>({ok:false,reason})
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype

// Validate imported/restored state by replaying the authored graph and exact
// event revisions. Stored effects/choices/anchors are derived, not trusted.
// This is the H03 logical state only; future world entities need validators.
export function validateStoryState(graph,candidate){
 if(!isStoryGraph(graph)||!record(candidate)||!safeJSON(candidate)||!Array.isArray(candidate.events)||candidate.events.length>4096)return null
 try{
   let state=createStorySession(graph,{runId:candidate.runId,intent:candidate.intent,difficulty:candidate.difficulty,
     chapterId:candidate.intent==='story'?undefined:candidate.events[0]?.chapterId??candidate.chapterId})
   for(const event of candidate.events){
     if(state.status==='result'&&event.revision===state.revision+1){
       const transition=consumeStoryResult(graph,state,state.pending.key)
       if(!transition.applied)return null
       state=transition.state
     }
     const transition=completeStoryBeat(graph,state,event)
     if(!transition.applied)return null
     state=transition.state
   }
   if(state.status==='result'&&candidate.revision===state.revision+1){
     const transition=consumeStoryResult(graph,state,state.pending.key)
     if(!transition.applied)return null
     state=transition.state
   }
   return same(state,candidate)?state:null
 }catch{return null}
}
const slotMatches=(slot,state)=>slot==='story'?state.intent==='story':
 (slot.startsWith('replay-')&&state.intent==='replay')||(slot.startsWith('standalone-')&&state.intent==='standalone')
const validRevision=n=>Number.isSafeInteger(n)&&n>=1
const entryState=(graph,state)=>state.status==='playing'&&graph.chapter(state.chapterId)?.entry===state.beatId
function validEnvelope(graph,slot,data){
 return record(data)&&data.schema===schema&&data.contentVersion===graph.version&&data.campaignId===graph.id&&data.slot===slot&&validRevision(data.revision)
}
function validateGeneration(graph,slot,generation){
 if(!record(generation)||!validRevision(generation.revision))return null
 const state=validateStoryState(graph,generation.state)
 return state&&slotMatches(slot,state)?{revision:generation.revision,state}:null
}
function inspect(graph,slot,data){
 if(data===undefined)return {ok:true,kind:'empty',revision:null,state:null}
 if(!validEnvelope(graph,slot,data))return fail('protected-schema')
 const current=validateGeneration(graph,slot,data.current),previous=validateGeneration(graph,slot,data.previous)
 if(current&&current.revision===data.revision)return {ok:true,kind:'saved',revision:data.revision,state:current.state}
 if(previous&&previous.revision<data.revision)return {ok:true,kind:'previous',revision:data.revision,state:previous.state}
 return fail('invalid-generation')
}
function validateEntries(graph,entries){
 if(!record(entries))return null
 const out={}
 for(const [chapter,value] of Object.entries(entries)){
   const state=validateStoryState(graph,value)
   if(!state||state.intent!=='story'||state.chapterId!==chapter||!entryState(graph,state))return null
   out[chapter]=state
 }
 return out
}
function entryBelongs(entry,state){
 return entry.runId===state.runId&&entry.difficulty===state.difficulty&&entry.revision<=state.revision&&entry.events.every((event,i)=>same(event,state.events[i]))
}
function extendsState(before,next){
 if(before.runId!==next.runId||before.intent!==next.intent||before.difficulty!==next.difficulty||next.revision<=before.revision||
    next.events.length<before.events.length)return false
 return before.events.every((event,i)=>same(event,next.events[i]))
}
function openDatabase(factory,name){
 return new Promise((resolve,reject)=>{
   if(!factory){reject(Error('IndexedDB unavailable'));return}
   const request=factory.open(name,1)
   request.onupgradeneeded=()=>{
     const db=request.result
     if(!db.objectStoreNames.contains('slots'))db.createObjectStore('slots')
     if(!db.objectStoreNames.contains('quarantine'))db.createObjectStore('quarantine')
   }
   request.onerror=()=>reject(request.error)
   request.onblocked=()=>reject(Error('database blocked'))
   request.onsuccess=()=>{const db=request.result;db.onversionchange=()=>db.close();resolve(db)}
 })
}
function transaction(db,mode,key,work){
 return new Promise((resolve,reject)=>{
   let result,tx
   try{
     tx=db.transaction(mode==='readwrite'?['slots','quarantine']:['slots'],mode)
     const store=tx.objectStore('slots'),request=store.get(key)
     request.onsuccess=()=>{
       try{result=work(request.result,store,tx)}catch(e){try{tx.abort()}catch{};reject(e)}
     }
     tx.oncomplete=()=>resolve(result)
     tx.onabort=()=>reject(tx.error??Error('transaction aborted'))
     tx.onerror=()=>reject(tx.error??Error('transaction failed'))
   }catch(e){reject(e)}
 })
}
// A logical slot uses one atomic read/write transaction for comparison,
// current pointer and prior generation, plus protected entry copies. A
// previous-generation restore requires an explicit recovery transaction.
export async function openStorySaves(graph,{factory=globalThis.indexedDB,name='grand-heist-story-v1'}={}){
 if(!isStoryGraph(graph))throw Error('Invalid story graph')
 let db
 try{db=await openDatabase(factory,name)}catch{return {available:false,reason:'session-only',close(){}}}
 const keyFor=slot=>graph.id+':'+slot
 const validSlot=slot=>storyId(slot)&&(slot==='story'||slot.startsWith('replay-')||slot.startsWith('standalone-'))
 async function load(slot){
   if(!validSlot(slot))return fail('invalid-slot')
   try{return await transaction(db,'readonly',keyFor(slot),data=>inspect(graph,slot,data))}
   catch{return fail('session-only')}
 }
 async function write(slot,candidate,expected,{recover=false,importing=false,importEntries=null}={}){
   if(!validSlot(slot))return fail('invalid-slot')
   const state=validateStoryState(graph,candidate)
   if(!state||!slotMatches(slot,state))return fail('invalid-state')
   const portable=importEntries===null?{}:validateEntries(graph,importEntries)
   if(!portable||Object.values(portable).some(entry=>slot!=='story'||!entryBelongs(entry,state)))return fail('invalid-entry')
   try{
     const result=await transaction(db,'readwrite',keyFor(slot),(data,store,tx)=>{
       const old=inspect(graph,slot,data)
       if(!old.ok)return old
       if(old.revision!==expected)return fail('stale-revision')
       if(old.kind==='previous'&&!recover)return fail('recovery-required')
       if(recover&&(old.kind!=='previous'||!same(old.state,state)))return fail('invalid-recovery')
       if(old.kind==='saved'&&same(old.state,state))return {ok:true,kind:'duplicate',revision:old.revision,state:old.state}
       if(old.kind==='saved'&&!extendsState(old.state,state))return fail('nonmonotonic-state')
       // Imports into an existing slot must extend that exact run; a copy
       // uses an empty separate slot. Unknown versions never get overwritten.
       const entries=data?validateEntries(graph,data.entries):{}
       if(!entries)return fail('protected-entry')
       if(recover)for(const [chapter,entry] of Object.entries(entries))if(!entryBelongs(entry,state))delete entries[chapter]
       if(Object.values(entries).some(entry=>!entryBelongs(entry,state)))return fail('protected-entry')
       for(const [chapter,entry] of Object.entries(portable)){
         if(Object.hasOwn(entries,chapter)&&!same(entries[chapter],entry))return fail('conflicting-entry')
         entries[chapter]=entry
       }
       if(slot==='story'&&entryState(graph,state)&&!Object.hasOwn(entries,state.chapterId))entries[state.chapterId]=state
       const revision=(old.revision??0)+1
       if(!validRevision(revision))return fail('revision-limit')
       const previous=old.state?{revision:old.kind==='previous'?old.revision-1:old.revision,state:old.state}:null
       const next={schema,contentVersion:graph.version,campaignId:graph.id,slot,revision,
         current:{revision,state},previous,entries}
       if(!safeJSON(next))return fail('size-limit')
       if(recover)tx.objectStore('quarantine').put(data,keyFor(slot)+':'+old.revision)
       store.put(next,keyFor(slot))
       return {ok:true,kind:recover?'recovered':importing?'imported':'saved',revision,state}
     })
     if(!result.ok||result.kind==='duplicate')return result
     const acknowledged=await load(slot)
     return acknowledged.ok&&acknowledged.kind==='saved'&&acknowledged.revision===result.revision&&same(acknowledged.state,result.state)?result:fail('unverified-save')
   }catch{return fail('session-only')}
 }
 async function entry(chapterId){
   try{return await transaction(db,'readonly',keyFor('story'),data=>{
     if(!validEnvelope(graph,'story',data))return fail('no-entry')
     const entries=validateEntries(graph,data.entries)
     const found=inspect(graph,'story',data),copy=entries?.[chapterId]
     return found.ok&&found.state&&Object.hasOwn(entries??{},chapterId)&&entryBelongs(copy,found.state)?{ok:true,state:copy}:fail('no-entry')
   })}catch{return fail('session-only')}
 }
 return {
   available:true,load,save:(slot,state,expected)=>write(slot,state,expected),
   async recover(slot,expected){const found=await load(slot);return found.ok&&found.kind==='previous'&&found.revision===expected?
      write(slot,found.state,expected,{recover:true}):fail('invalid-recovery')},
   entry,
   async replay(chapterId,runId){
     const copy=await entry(chapterId)
     if(!copy.ok)return copy
     try{return {ok:true,entry:copy.state,state:createStorySession(graph,{runId,intent:'replay',chapterId,difficulty:copy.state.difficulty})}}
     catch{return fail('invalid-replay')}
   },
   async export(slot){
     if(!validSlot(slot))return fail('invalid-slot')
     try{return await transaction(db,'readonly',keyFor(slot),data=>{
       const found=inspect(graph,slot,data)
       if(!found.ok||found.kind!=='saved')return fail('no-verified-save')
       const entries=validateEntries(graph,data.entries)
       if(!entries||Object.values(entries).some(entry=>!entryBelongs(entry,found.state)))return fail('protected-entry')
       const json=safeJSON({schema,contentVersion:graph.version,campaignId:graph.id,state:found.state,entries})
       return json?{ok:true,json}:fail('size-limit')
     })}catch{return fail('session-only')}
   },
   async import(slot,json,expected){
     if(typeof json!=='string'||json.length>maxBytes)return fail('invalid-import')
     let data;try{data=JSON.parse(json)}catch{return fail('invalid-import')}
     if(!record(data)||data.schema!==schema||data.contentVersion!==graph.version||data.campaignId!==graph.id)return fail('protected-schema')
     return write(slot,data.state,expected,{importing:true,importEntries:data.entries??{}})
   },
   close(){db.close()}
 }
}
