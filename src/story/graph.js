// H03: compile plain, authored data into a read-only, finite story graph.
// No renderer, storage, campaign enablement or side effects.
const idPattern=/^[a-z][a-z0-9-]{0,63}$/
export const storyId=value=>typeof value==='string'&&idPattern.test(value)
const fail=message=>{throw Error('Invalid story graph: '+message)}
const array=(value,name)=>{if(!Array.isArray(value)||!value.length)fail(name);return value}
const unique=(values,name)=>{
 if(values.some(v=>!storyId(v))||new Set(values).size!==values.length)fail(name)
 return new Set(values)
}
const compiled=new WeakSet(),outcomeGuards=new WeakMap()
export const isStoryGraph=graph=>compiled.has(graph)

export function storyOutcomeAllowed(graph,state,outcome){
 const guard=outcomeGuards.get(graph)
 return !guard||guard(state,outcome)===true
}

export function compileStoryGraph(source,{allowOutcome}={}){
 if(allowOutcome!==undefined&&typeof allowOutcome!=='function')fail('outcome guard')
 if(!storyId(source?.id)||!Number.isSafeInteger(source.version)||source.version<1)fail('identity')
 const actors=unique(array(source.actors,'actors'),'actor IDs')
 const chapters=array(source.chapters,'chapters')
 const chapterIds=unique(chapters.map(c=>c?.id),'chapter IDs')
 const chapterIndex=new Map(chapters.map((c,i)=>[c.id,i]))
 const beats=array(source.beats,'beats')
 unique(beats.map(b=>b?.id),'beat IDs')
 const endings=unique(array(source.endings,'endings'),'ending IDs')
 const byId=new Map(),effectIds=new Set()
 for(const b of beats){
   if(!chapterIds.has(b.chapter))fail('unknown chapter '+b.id)
   const gates=unique(array(b.actors,'actor gate '+b.id),'actor gate '+b.id)
   if([...gates].some(a=>!actors.has(a)))fail('unknown actor '+b.id)
   const outcomes=array(b.outcomes,'dead end '+b.id)
   unique(outcomes.map(o=>o?.id),'outcome IDs '+b.id)
   const edges=outcomes.map(o=>{
     if((o.next===undefined)===(o.ending===undefined)||
        (o.next!==undefined&&!storyId(o.next))||
        (o.ending!==undefined&&!endings.has(o.ending)))fail('ambiguous or unknown destination '+b.id)
     if(o.effects!==undefined&&!Array.isArray(o.effects))fail('effect list '+b.id)
     const effects=(o.effects??[]).map(e=>{
       if(!storyId(e?.id)||effectIds.has(e.id))fail('duplicate or invalid effect '+e?.id)
       if(!(typeof e.value==='boolean'||typeof e.value==='string'&&e.value.length<=256||
         Number.isSafeInteger(e.value)))fail('non-plain effect '+e.id)
       effectIds.add(e.id)
       return Object.freeze({id:e.id,value:e.value})
     })
     return Object.freeze({id:o.id,next:o.next??null,ending:o.ending??null,effects:Object.freeze(effects)})
   })
   if(b.join!==undefined&&!storyId(b.join))fail('invalid join '+b.id)
   byId.set(b.id,Object.freeze({id:b.id,chapter:b.chapter,actors:Object.freeze([...gates]),join:b.join??null,outcomes:Object.freeze(edges)}))
 }
 const chapterList=Object.freeze(chapters.map(c=>{
   if(!storyId(c.entry)||byId.get(c.entry)?.chapter!==c.id)fail('invalid chapter entry '+c.id)
   return Object.freeze({id:c.id,entry:c.entry})
 }))
 for(const b of byId.values())for(const o of b.outcomes){
   if(!o.next)continue
   const next=byId.get(o.next)
   if(!next)fail('missing beat '+o.next)
   const from=chapterIndex.get(b.chapter),to=chapterIndex.get(next.chapter)
   if(to!==from&&(to!==from+1||chapterList[to].entry!==next.id))fail('illegal chapter transition '+b.id)
 }
 // Deliberately acyclic in H03: retries belong to checkpoint recovery, not an
 // unbounded story edge. Visit every reachable beat, including alternate paths.
 const visiting=new Set(),reachable=new Set()
 function visit(id){
   if(visiting.has(id))fail('cycle at '+id)
   if(reachable.has(id))return
   visiting.add(id)
   for(const o of byId.get(id).outcomes)if(o.next)visit(o.next)
   visiting.delete(id);reachable.add(id)
 }
 visit(chapterList[0].entry)
 if(reachable.size!==byId.size)fail('unreachable beat')
 const usedEndings=new Set([...byId.values()].flatMap(b=>b.outcomes.filter(o=>o.ending).map(o=>o.ending)))
 if(usedEndings.size!==endings.size)fail('unreachable ending')
 // Multiple continuing destinations must reconverge at an explicit join;
 // direct ending choices are legitimate terminal branches, not fake joins.
 for(const b of byId.values()){
   const successors=[...new Set(b.outcomes.flatMap(o=>o.next?[o.next]:[]))]
   if(successors.length>1&&!b.join)fail('missing join '+b.id)
   if(!b.join)continue
   if(successors.length<2||!byId.has(b.join)||b.join===b.id)fail('invalid join '+b.id)
   const memo=new Map()
   function reachesJoin(id){
     if(id===b.join)return true
     if(!memo.has(id))memo.set(id,byId.get(id).outcomes.every(o=>o.next!==null&&reachesJoin(o.next)))
     return memo.get(id)
   }
   if(!successors.every(reachesJoin))fail('branch bypasses join '+b.id)
 }
 const graph=Object.freeze({id:source.id,version:source.version,chapters:chapterList,
   actors:Object.freeze([...actors]),endings:Object.freeze([...endings]),
   beat:id=>byId.get(id),chapter:id=>chapterList[chapterIndex.get(id)]})
 compiled.add(graph)
 if(allowOutcome)outcomeGuards.set(graph,allowOutcome)
 return graph
}
