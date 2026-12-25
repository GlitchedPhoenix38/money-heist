// Branching fictional contributors, not a quiz or persuasion/minigame.
// Their individual terms are respected, and a declined offer never advances.
export function salonCouncil(record,approach,hasClue=false){
 if(!['catalogue','letter'].includes(record)||!['listen','review'].includes(approach))throw Error('Invalid salon context')
 const people=[
 {id:'artist',name:'Celia · Illustrator',line:'I drew the masks, but the label lost my name. I want to decide whether visitors see my work.'},
 {id:'author',name:'Nadiya · Letter author',line:'The letter is for my family. I never agreed to put it on display.'},
 {id:'curator',name:'Tarin · Curator',line:'I want the exhibition to tell the truth. We cannot finalize our record without both contributors agreeing.'}
 ]
 const order=approach==='listen'?people:[people[2],people[0],people[1]]
 const agreements=new Map()
 let speaker=null,message=(record==='catalogue'?'You promised to restore the public catalogue. ':'You promised to return the private letter. ')+(hasClue?'Your optional record helps establish the original attribution. ':'')+'Speak to the contributors in any order.',done=false
 function options(id){
   if(id==='artist')return [
     {id:'credit',text:'Offer a named public credit, if Celia approves.'},
     {id:'private',text:'Offer to keep the illustration privately until she is ready.'},
     {id:'assume',text:'Keep the original unnamed label.'}]
   if(id==='author')return [
     {id:'return',text:'Return the letter directly to Nadiya.'},
     {id:'sealed',text:'Keep it sealed until Nadiya collects it.'},
     {id:'display',text:'Display the letter without a new agreement.'}]
   if(id==='curator')return [
     {id:'confirm',text:record==='catalogue'?'Prepare the agreed catalogue, with only approved works.':'Arrange the private return, with no public letter.'},
     {id:'review',text:'Invite both contributors to review the final arrangement.'},
     {id:'rush',text:'Finalize the record before checking with the contributors.'}]
   return []
 }
 function speak(id){
   const p=people.find(p=>p.id===id)
   if(!p||done)return false
   speaker=id;message=p.line
   if(agreements.has(id))message+=' Current agreement: '+agreements.get(id)+'.'
   return true
 }
 function reply(id){
   if(!speaker||done||!options(speaker).some(o=>o.id===id))return false
   const who=speaker
   if(who==='artist'&&id==='assume'){message='Celia: I cannot agree to an unnamed label. Please give me the choice.';return false}
   if(who==='author'&&id==='display'){message='Nadiya: No. I am keeping that letter private. Please honor my wish.';return false}
   if(who==='curator'&&(id==='rush'||!agreements.has('artist')||!agreements.has('author'))){message='Tarin: Let us hear both people first. No exhibit will be finalized without their agreement.';return false}
   const terms={credit:'Named credit, public display approved',private:'Illustration kept private',return:'Letter returned to its author',sealed:'Letter sealed for its author',confirm:record==='catalogue'?'Approved catalogue only':'Private return confirmed',review:'Contributors review the agreed arrangement'}
   // Reopening a contributor invalidates the curator’s earlier confirmation
   // if the terms change; old agreements never silently authorize new ones.
   if(who!=='curator'&&agreements.get(who)!==terms[id])agreements.delete('curator')
   agreements.set(who,terms[id])
   message=(who==='artist'?'Celia':who==='author'?'Nadiya':'Tarin')+': Thank you. '+terms[id]+'.'
   speaker=null
   return true
 }
 return {get state(){return {people:order.map(p=>({id:p.id,name:p.name,agreement:agreements.get(p.id)??null})),speaker,options:options(speaker),message,ready:agreements.size===3,done}},
 speak,reply,finish(){if(done||agreements.size!==3)return false;done=true;return true}}
}
