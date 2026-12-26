// First observed completion choices, separate from v1 checkpoint/best and
// earned-only rewards. Older completed saves have unknown outcomes forever;
// replay never fabricates or overwrites the original campaign decision.
const key='meridian.operation-history.v1',outcomeKey='meridian.operation-outcomes.v1'
const blank=()=>({version:1,operations:{}})
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype
export function operationHistory(definitions,storage=()=>globalThis.localStorage){
 const defs=new Map(definitions.map(d=>[d.id,d]))
 const options=new Map(definitions.map(d=>[d.id,new Map(d.objectives.filter(o=>o.type==='choice').map(o=>[o.id,new Set(o.options)]))]))
 const validChoices=(id,v)=>{
   const choices=options.get(id)
   return !!choices&&record(v)&&Object.keys(v).length===choices.size&&
    [...choices].every(([k,allowed])=>Object.hasOwn(v,k)&&allowed.has(v[k]))
 }
 function valid(v){
   return record(v)&&v.version===1&&Object.keys(v).length===2&&record(v.operations)&&
    Object.entries(v.operations).every(([id,choices])=>validChoices(id,choices))
 }
 function read(){
   try{
     const raw=storage().getItem(key)
     if(raw===null)return {data:blank(),mode:'persistent'}
     let v;try{v=JSON.parse(raw)}catch{return {data:blank(),mode:'protected'}}
     return valid(v)?{data:v,mode:'persistent'}:{data:blank(),mode:'protected'}
   }catch{return {data:blank(),mode:'session'}}
 }
 let {data,mode}=read()
 function refresh(){if(mode==='persistent'){const next=read();if(next.mode==='persistent')data=next.data;else mode=next.mode}}
 function save(){if(mode==='persistent')try{const raw=JSON.stringify(data),s=storage();s.setItem(key,raw);if(s.getItem(key)!==raw)mode='session'}catch{mode='session'}}
 function completed(run,first){
   refresh()
   const id=run?.def?.id,choices=run?.choices
   if(!first||!run?.finished||run.current()||defs.get(id)!==run.def||Object.hasOwn(data.operations,id)||!validChoices(id,choices))return false
   Object.defineProperty(data.operations,id,{value:{...choices},enumerable:true,writable:true,configurable:true});save();return true
 }
 // Replay outcomes use an independent versioned key; first observed
 // campaign choices remain immutable and unknown legacy choices stay unknown.
 const canonical=(id,v)=>Object.fromEntries([...options.get(id).keys()].map(k=>[k,v[k]]))
 const signature=(id,v)=>JSON.stringify(canonical(id,v))
 function readOutcomes(){
   try{
     const raw=storage().getItem(outcomeKey)
     if(raw===null)return {data:blank(),mode:'persistent'}
     let v;try{v=JSON.parse(raw)}catch{return {data:blank(),mode:'protected'}}
     const valid=record(v)&&v.version===1&&Object.keys(v).length===2&&record(v.operations)&&
       Object.entries(v.operations).every(([id,list])=>Array.isArray(list)&&list.length>0&&list.every(ch=>validChoices(id,ch))&&new Set(list.map(ch=>signature(id,ch))).size===list.length)
     return valid?{data:v,mode:'persistent'}:{data:blank(),mode:'protected'}
   }catch{return {data:blank(),mode:'session'}}
 }
 let replay=readOutcomes()
 function refreshOutcomes(){if(replay.mode==='persistent'){const next=readOutcomes();if(next.mode==='persistent')replay=next;else replay.mode=next.mode}}
 function saveOutcomes(){if(replay.mode==='persistent')try{const raw=JSON.stringify(replay.data),s=storage();s.setItem(outcomeKey,raw);if(s.getItem(outcomeKey)!==raw)replay.mode='session'}catch{replay.mode='session'}}
 function outcomesFromState(id){
   if(!options.has(id))return []
   const list=[...(Object.hasOwn(data.operations,id)?[data.operations[id]]:[]),...(Object.hasOwn(replay.data.operations,id)?replay.data.operations[id]:[])]
   const unique=new Map(list.map(ch=>[signature(id,ch),canonical(id,ch)]))
   return [...unique.values()]
 }
 function outcomes(id){refresh();refreshOutcomes();return outcomesFromState(id)}
 function snapshot(){refresh();refreshOutcomes();return Object.fromEntries([...options.keys()].map(id=>[id,{first:Object.hasOwn(data.operations,id)?canonical(id,data.operations[id]):null,outcomes:outcomesFromState(id)}]))}
 function recordOutcome(run){
   const id=run?.def?.id,ch=run?.choices
   if(!run?.finished||run.current()||defs.get(id)!==run.def||!validChoices(id,ch))return false
   const list=outcomes(id),sig=signature(id,ch)
   if(list.some(x=>signature(id,x)===sig))return false
   Object.defineProperty(replay.data.operations,id,{value:[...list,canonical(id,ch)],enumerable:true,writable:true,configurable:true});saveOutcomes();return true
 }
 return {
   completed,recordOutcome,outcomes,snapshot,
   get outcomeMode(){return replay.mode},
   get mode(){return mode},
   choice(id,objective){refresh();const choices=Object.hasOwn(data.operations,id)?data.operations[id]:null;return choices&&Object.hasOwn(choices,objective)?choices[objective]:null},
   known(id){refresh();return Object.hasOwn(data.operations,id)}
 }
}
// The earlier choice can change an explicitly authored later conversation.
// Unavailable legacy history returns the authored neutral fallback, never a
// guessed answer. Current mission choices and progression remain independent.
export function consequenceLine(history,def,objective,fallback){
 const spec=def.runtime?.historyLines?.[objective]
 if(!spec)return fallback
 const value=history?.choice(spec.mission,spec.choice)
 const line=value!==null&&value!==undefined&&Object.hasOwn(spec.lines??{},value)?spec.lines[value]:spec.unknown
 return Array.isArray(line)&&line.length===2&&line.every(x=>typeof x==='string'&&x.length)?line:fallback
}
