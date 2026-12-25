// A purely fictional archive-light discovery exercise: alternate public art
// trails, magical resonance and an optional observation. No guard avoidance,
// security bypass, physical penalties, timed score or saved rewards.
const routes=Object.freeze([
 Object.freeze({id:'sun',title:'Sunlight echoes',steps:Object.freeze([['square-sun','Examine the sun mosaic in the square'],['atrium-rings','Examine the atrium rings']].map(Object.freeze)),clue:'meridian-seal',clueText:'Optional: inspect the Meridian seal',ending:'The concentric sun motifs connect the city’s public artwork.'}),
 Object.freeze({id:'ink',title:'Ink echoes',steps:Object.freeze([['collection-poster','Read the exhibition poster'],['first-series','Inspect the first-series notes']].map(Object.freeze)),clue:'cast-gold',clueText:'Optional: inspect the cast gold display',ending:'The same golden light links the printed archive and its exhibits.'})
])
const known=new Set(routes.flatMap(r=>[r.clue,...r.steps.map(s=>s[0])]))
export function echoTrail(){
 let route=null,index=0,resonance=0,clue=false
 function cancel(){route=null;index=0;resonance=0;clue=false}
 function start(id){const next=routes.find(r=>r.id===id);if(!next)return false;cancel();route=next;return true}
 function tick(dt){if(Number.isFinite(dt)&&dt>0)resonance=Math.max(0,resonance-dt)}
 function inspect(id){
   if(!route||!known.has(id)||route.steps.slice(0,index).some(step=>step[0]===id))return false
   if(index===route.steps.length){if(id!==route.clue||clue)return false;clue=true;return true}
   if(resonance>0)return false
   if(route.steps[index][0]!==id){resonance=3;return false}
   index++;return true
 }
 function goal(){
   if(!route)return null
   const name=route.title+' · '+index+'/'+route.steps.length+' · '
   if(resonance>0)return name+'Echo unsettled. Let the light settle.'
   if(index<route.steps.length)return name+route.steps[index][1]
   return name+(clue?route.ending:route.clueText)
 }
 return {routes,start,cancel,tick,inspect,goal,get active(){return !!route},get progress(){return index},get resonance(){return resonance},get clue(){return clue}}
}
