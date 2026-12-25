// Fictional, consent-based story encounters. Qualitative narrative states
// only: no real-world control tactics, numerical manipulation or rewards.
const scenes=Object.freeze({
 inez:Object.freeze({start:'concern',nodes:Object.freeze({
  concern:{state:'Concerned',line:'The archive lights flickered again. I hoped the square would feel familiar, but everything seems a little strange today.',choices:[
   {id:'listen',text:'Would you like to talk about it?',next:'listen'},
   {id:'space',text:'Would you prefer some quiet?',next:'space'}]},
  listen:{state:'Listening',line:'I used to come here for the street concerts. I think I just needed someone to hear me.',choices:[
   {id:'company',text:'Stay and share a quiet moment.',outcome:'Company offered',reply:'Thank you. I think I can enjoy the square again.'},
   {id:'steward',text:'Would you like to speak with the square steward?',outcome:'Help accepted',reply:'Yes, I know Erin. I’ll ask them when I’m ready.'}]},
  space:{state:'Considering',line:'A little quiet would be good. I can choose where to sit.',choices:[
   {id:'respect',text:'Of course. Take your time.',outcome:'Space respected',reply:'I appreciate that. I’ll take a moment for myself.'},
   {id:'option',text:'Let me know if you would like help.',outcome:'Help available',reply:'I will. Thank you for leaving that decision to me.'}]}
 })}),
 kit:Object.freeze({start:'concern',nodes:Object.freeze({
  concern:{state:'Concerned',line:'I can remember a tune from the old square, but not the words. The strange lights brought that feeling back.',choices:[
   {id:'art',text:'Would looking at the festival art help?',next:'art'},
   {id:'company',text:'Would you rather talk for a while?',next:'company'}]},
  art:{state:'Considering',line:'The posters might remind me. I’ll look when I feel ready.',choices:[
   {id:'time',text:'There is no rush.',outcome:'Choice respected',reply:'That makes it easier. I’ll enjoy the art at my own pace.'},
   {id:'together',text:'Would you like someone to accompany you?',outcome:'Company accepted',reply:'Perhaps later. It helps to know the offer is there.'}]},
  company:{state:'Listening',line:'My friend and I came here for the musicians. It was good to remember that much.',choices:[
   {id:'listen',text:'Thank you for sharing that memory.',outcome:'Memory shared',reply:'It feels a little more like home now.'},
   {id:'friends',text:'Would you like to reconnect with your friend?',outcome:'Support offered',reply:'I think I will. Thank you.'}]}
 })})
})
export const hasCivilianScene=id=>Object.hasOwn(scenes,id)
export function civilianEncounters(){
 let active=null;const outcomes=new Map()
 function begin(id){if(!hasCivilianScene(id))return false;active={id,node:scenes[id].start};return true}
 function current(){
  if(!active)return null
  const result=outcomes.get(active.id)
  if(active.node===null)return {id:active.id,state:'Settled',line:result.reply,choices:[],outcome:result.outcome}
  const n=scenes[active.id].nodes[active.node]
  return {id:active.id,node:active.node,state:n.state,line:n.line,choices:n.choices.map(({id,text})=>({id,text}))}
 }
 function choose(node,id){
  if(!active||active.node!==node||!node)return false
  const option=scenes[active.id].nodes[node].choices.find(c=>c.id===id)
  if(!option)return false
  if(option.next)active.node=option.next
  else{outcomes.set(active.id,{outcome:option.outcome,reply:option.reply});active.node=null}
  return true
 }
 return {begin,current,choose,cancel(){active=null},reset(){active=null;outcomes.clear()},outcomes:()=>[...outcomes].map(([id,v])=>({id,...v}))}
}
