// Original Lantern dialogue. Consequences are explicit choice IDs, never
// numerical friendship farming or modifications to legacy mission scores.
const key='meridian.story.v1'
const first='lantern-priority'
const nodes=Object.freeze({
 [first]:Object.freeze({speaker:'Vale',line:'Before we open another archive, what should remain at the heart of our work?',choices:Object.freeze([
  Object.freeze({id:'people',text:'Put the people of Meridian first.',reply:'Then we listen before we decide. Rook has a story about the night shift.',next:'rook-promise'}),
  Object.freeze({id:'memory',text:'Protect the memories in the archive.',reply:'Then every fragment matters. Sable knows why the little details last.',next:'sable-promise'})
 ])}),
 'rook-promise':Object.freeze({speaker:'Rook',line:'My old tram route carried people home at dawn. How should we remember them?',choices:Object.freeze([
  Object.freeze({id:'names',text:'Remember each person by name.',reply:'A name is more than a line on a ticket. I’ll remember that.',ending:'Rook · Every name deserves to be heard.'}),
  Object.freeze({id:'journey',text:'Preserve the journeys they shared.',reply:'A route is nothing without the people on it. I’ll bring that story to our next briefing.',ending:'Rook · Every journey deserves a home.'})
 ])}),
 'sable-promise':Object.freeze({speaker:'Sable',line:'The city leaves stories in the materials it keeps. What do we protect when we find a fragment?',choices:Object.freeze([
  Object.freeze({id:'details',text:'Keep the small original details.',reply:'A single scratch can carry a century. We will look closely.',ending:'Sable · The smallest marks may hold the biggest stories.'}),
  Object.freeze({id:'context',text:'Remember where it came from.',reply:'Good. An object without its story is just another object.',ending:'Sable · Every fragment belongs to a larger story.'})
 ])})
})
function replay(decisions){
 if(!Array.isArray(decisions)||decisions.length>2)return null
 const history=[];let next=first
 for(const row of decisions){
   if(!row||typeof row!=='object'||Object.keys(row).length!==2||row.node!==next)return null
   const node=nodes[next],choice=node?.choices.find(c=>c.id===row.choice)
   if(!choice)return null
   history.push({node:next,speaker:node.speaker,line:node.line,choice:choice.id,text:choice.text,reply:choice.reply,ending:choice.ending??null})
   next=choice.next??null
 }
 return {next,history,ending:history.at(-1)?.ending??null}
}
export function storyLedger(storage=()=>globalThis.localStorage){
 let decisions=[],mode='persistent'
 function read(){
   try{
     const raw=storage().getItem(key)
     if(raw===null)return {decisions:[],mode:'persistent'}
     const parsed=JSON.parse(raw)
     if(parsed?.version!==1||Object.keys(parsed).length!==2||!Object.hasOwn(parsed,'decisions')||!replay(parsed.decisions))return {decisions:[],mode:'protected'}
     return {decisions:parsed.decisions,mode:'persistent'}
   }catch{return {decisions:[],mode:'session'}}
 }
 function refresh(){
   if(mode!=='persistent')return
   const latest=read();if(latest.mode==='persistent')decisions=latest.decisions
   else mode=latest.mode
 }
 const initial=read();decisions=initial.decisions;mode=initial.mode
 return {
   get mode(){return mode},
   current(){refresh();const id=replay(decisions).next;return id?{id,...nodes[id]}:null},
   history(){refresh();return replay(decisions).history.map(row=>({...row}))},
   get ending(){refresh();return replay(decisions).ending},
   // Read the current origin state at explicit input time. No choice can be
   // submitted early, twice, or on the other branch; no old saves are touched.
   choose(node,choice){
     refresh();const live=replay(decisions)
     if(live.next!==node||!nodes[node]?.choices.some(c=>c.id===choice))return false
     decisions=[...decisions,{node,choice}]
     if(mode==='persistent')try{storage().setItem(key,JSON.stringify({version:1,decisions}))}catch{mode='session'}
     return true
   }
 }
}
