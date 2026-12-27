import {compileStoryGraph} from './graph.js'

/** First playable vertical slice, independent of Meridian's legacy saves.
 * No real-world criminal methods. The fictional venue and rescue rehearsal
 * are about people and consequences, not access or security techniques. */
export const floodGraph=compileStoryGraph({
 id:'flood-dividend-campaign',version:2,actors:['nell','tamsin'],
 chapters:[{id:'c01',entry:'claim'},{id:'c02-opening',entry:'ferry-arrival'}],
 endings:['cal-safe','nell-safe'],
 beats:[
  {id:'claim',chapter:'c01',actors:['nell'],outcomes:[{id:'read',next:'ivo',effects:[{id:'claim-read',value:true}]}]},
  {id:'ivo',chapter:'c01',actors:['nell'],outcomes:[{id:'agree',next:'rescue-kit'}]},
  {id:'rescue-kit',chapter:'c01',actors:['nell'],outcomes:[{id:'lift',next:'rescue-delivery'}]},
  {id:'rescue-delivery',chapter:'c01',actors:['nell'],outcomes:[{id:'deliver',next:'tamsin',effects:[{id:'helped-volunteer',value:true}]}]},
  {id:'tamsin',chapter:'c01',actors:['nell'],outcomes:[{id:'listen',next:'pledge'}]},
  {id:'pledge',chapter:'c01',actors:['nell'],join:'drill-start',outcomes:[
    {id:'public-first',next:'public-reply',effects:[{id:'public-first',value:true}]},
    {id:'crew-first',next:'crew-reply',effects:[{id:'crew-first',value:true}]}
  ]},
  {id:'public-reply',chapter:'c01',actors:['nell'],outcomes:[{id:'acknowledge',next:'drill-start'}]},
  {id:'crew-reply',chapter:'c01',actors:['nell'],outcomes:[{id:'acknowledge',next:'drill-start'}]},
  {id:'drill-start',chapter:'c01',actors:['nell'],outcomes:[{id:'begin',next:'drill-stop'}]},
  {id:'drill-stop',chapter:'c01',actors:['nell'],outcomes:[{id:'stop',next:'rooftop',effects:[{id:'safe-stop',value:true}]}]},
  {id:'rooftop',chapter:'c01',actors:['nell'],outcomes:[{id:'board',next:'ferry-arrival'}]},
  {id:'ferry-arrival',chapter:'c02-opening',actors:['nell'],outcomes:[{id:'public',next:'delegation'},{id:'crew',next:'delegation'}]},
  {id:'delegation',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'offer',next:'reunion'}]},
  {id:'reunion',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'gather',next:'escort',effects:[{id:'delegation-reunited',value:true}]}]},
  {id:'escort',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'arrived',next:'brace-intro',effects:[{id:'delegation-in-hall',value:true}]}]},
  {id:'brace-intro',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'steady',next:'brace'}]},
  {id:'brace',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'braced',next:'headcount',effects:[{id:'partition-safe',value:true}]}]},
  {id:'headcount',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'eighteen',next:'handoff',effects:[{id:'occupants-accounted',value:18}]}]},
  {id:'handoff',chapter:'c02-opening',actors:['tamsin'],outcomes:[{id:'nell',next:'speaker-choice',effects:[{id:'nell-returned',value:true}]}]},
  {id:'speaker-choice',chapter:'c02-opening',actors:['nell'],join:'hall-stabilized',outcomes:[
   {id:'cal',next:'cal-reply',effects:[{id:'cal-floor',value:true}]},
   {id:'nell',next:'nell-reply',effects:[{id:'nell-account',value:true}]}
  ]},
  {id:'cal-reply',chapter:'c02-opening',actors:['nell'],outcomes:[{id:'acknowledge',next:'hall-stabilized'}]},
  {id:'nell-reply',chapter:'c02-opening',actors:['nell'],outcomes:[{id:'acknowledge',next:'hall-stabilized'}]},
  {id:'hall-stabilized',chapter:'c02-opening',actors:['nell'],outcomes:[{id:'cal',ending:'cal-safe'},{id:'nell',ending:'nell-safe'}]}
 ]
})
export const beatPresentation=Object.freeze({
 claim:{target:'letter',goal:'Read the rejected claim on the auction table.',speaker:'NELL ORIS',line:'They rejected a whole neighborhood. My neighbors have nowhere left to go. If I can bring this record into the Mutual Reserve, they cannot pretend it never existed.',choices:[['Read the list','read']]},
 ivo:{target:'ivo',goal:'Speak to Ivo near the demonstration press.',speaker:'IVO PELL',line:'The presses are closing. A public issue could help those families, but the crew needs to know what they are risking. Before anything else, someone hurt their leg by the loading bench.',choices:[['I will help first.','agree']]},
 'rescue-kit':{target:'kit',goal:'Collect the rescue supply case.',direct:'lift'},
 'rescue-delivery':{target:'volunteer',goal:'Carry the case to the seated volunteer.',direct:'deliver'},
 tamsin:{target:'tamsin',goal:'Check in with Tamsin by the volunteer.',speaker:'TAMSIN BRECK',line:'Thank you. He can move now, but not far. I will go with you on one condition: when someone asks for help, no promise about money outranks a person.',choices:[['You have my word.','listen']]},
 pledge:{target:'radio',goal:'Meet the crew at the planning table and make your pledge.',speaker:'ADA VENN / RADIO',line:'The families will hear about this tomorrow. Ivo needs his pay, Nell needs the money for the neighborhood. Which promise comes first if our plans collide?',choices:[['Public issue first','public-first'],['Guarantee the crew a share first','crew-first']]},
 'public-reply':{target:'radio',goal:'Hear Ivo’s response.',speaker:'IVO PELL',line:'Then I will put the neighborhood first. But we still owe the people walking into danger an honest answer. I will hold you to that.',choices:[['We will tell them the truth.','acknowledge']]},
 'crew-reply':{target:'radio',goal:'Hear Ada’s response.',speaker:'ADA VENN / RADIO',line:'I understand the promise, but there may not be enough for everyone. If it comes to that, you will have to answer to the families yourself.',choices:[['I understand.','acknowledge']]},
 'drill-start':{target:'press',goal:'Begin the crew’s safe-stop rehearsal at the demonstration stand.',speaker:'TAMSIN BRECK',line:'Just a rehearsal. Stay by the training stand, and stop the moving demonstration when I call. No one gets left behind.',choices:[['Start the rehearsal','begin']]},
 'drill-stop':{target:'press',goal:'Stop the rehearsal when Tamsin calls.',direct:'stop'},
 rooftop:{target:'exit',goal:'Walk out to the ferry landing. The closing bell is approaching.',speaker:'NELL ORIS',line:'Four people. One promise. We take the same ferry, together. From here we do not get to turn this into a different story.',choices:[['Continue to the ferry','board']]},
 'ferry-arrival':{target:'landing',goal:'Walk to the ferry rail and look toward the Mutual Reserve.',speaker:'ADA VENN / RADIO',line:'There it is. The Reserve closes at the next bell. When you reach the hall, remember what you promised.',choices:[['Continue','public'],['Continue','crew']]},
 delegation:{target:'delegation',goal:'As Tamsin, find Omi at the arcade. Listen before moving anyone.',speaker:'OMI RELL',line:'Sena was with me at the ferry, but the crowd split us. She has the other half of the list. I cannot leave until I find her.',choices:[['We will find her together.','offer']]},
 reunion:{target:'sena',goal:'Find Sena by the arcade windows and reunite the delegation.',speaker:'SENA MOSS',line:'Omi! I thought the ferry had taken you. Tamsin, walk with us to the hall. We need to see the director before the bell.',choices:[['Stay close. We go together.','gather']]},
 escort:{target:'assembly',goal:'Escort Omi and Sena into the customer hall. Wait if they fall behind.',direct:'arrived'},
 'brace-intro':{target:'partition',goal:'Help the queue by the unstable exhibition panel.',speaker:'CAL DEY',line:'The storm has shifted the exhibition stand. People are waiting to get past. Tamsin, can you keep it steady while I move them clear?',choices:[['I will hold until everyone is clear.','steady']]},
 brace:{target:'partition',goal:'Hold E at the exhibition panel until Cal calls clear. Release to retry safely.',direct:'braced'},
 headcount:{target:'roster',goal:'Check the three witness groups on the occupancy board. Confirm the full count.',speaker:'SENA MOSS',line:'Six claimants, six night-shift workers, six visitors and staff. We checked each group. How many people are here?',choices:[['18 people accounted for','eighteen']]},
 handoff:{target:'handoff',goal:'Meet Nell by the raised hearing dais. Hand over the verified count.',speaker:'TAMSIN BRECK',line:'The delegation is safe and all eighteen are accounted for. Nell, you promised us an honest hearing. It is your turn.',choices:[['Switch to Nell','nell']]},
 'speaker-choice':{target:'spokesperson',goal:'Decide who will address the room before the bell.',speaker:'NELL ORIS',line:'No one came here for another closed door. Cal knows the people and the flood. I know why we came and what we promised. Who should speak first?',choices:[['Give Cal the floor','cal'],['Nell admits why she came','nell']]},
 'cal-reply':{target:'spokesperson',goal:'Hear Cal’s public commitment.',speaker:'CAL DEY',line:'I will explain the danger and help the night shift get upstairs. I am doing this for the people in this room, not endorsing anyone’s plan.',choices:[['We accept your help.','acknowledge']]},
 'nell-reply':{target:'spokesperson',goal:'Give Ada a clear, honest statement.',speaker:'ADA VENN / RADIO',line:'I heard every word, Nell. No false account, no anonymous accusation. I can repeat your promise to the families outside.',choices:[['Tell them exactly what I said.','acknowledge']]},
 'hall-stabilized':{target:'balcony',goal:'Walk to the safe hearing area. The closing bell has stopped the crowd.',speaker:'SENA MOSS',line:'Eighteen people. No one was left behind. The flood has cut off the lower arcade, and the night shift needs shelter. We face the next decision together.',choices:[['Continue to the next chapter preview boundary','cal'],['Continue to the next chapter preview boundary','nell']]}
})
export const hasEffect=(state,id)=>state.effects.some(x=>x.id===id&&x.value===true)
export function endingForPledge(state){return hasEffect(state,'public-first')?'public':'crew'}
export function storyTarget(state){return state.status==='playing'?beatPresentation[state.beatId]?.target:null}
export const storyAnchors=Object.freeze({
 letter:[-3.7,0.03,5.5],ivo:[4.7,.03,-5.1],kit:[-6.6,.03,-3.1],volunteer:[-5.5,.03,-10],tamsin:[-3.7,.03,-10.8],
 radio:[4.05,.03,-10.8],press:[4.9,.03,-5.6],exit:[0,.03,-17.2],landing:[0,.03,-26.5],
 delegation:[0,.03,-39.5],sena:[-5,.03,-43.3],assembly:[0,.03,-48.5],partition:[4.7,.03,-53.5],
 roster:[-5,.03,-57.8],handoff:[3,.03,-57],spokesperson:[0,.03,-59.2],balcony:[0,.03,-63.1]
})

// Resume near an authored interaction, never at the legacy spawn (outside
// the club). The controller still validates the physical capsule placement.
export function floodSpawn(state){
 const target=storyTarget(state)
 if(!target&&state.chapterId==='c02-opening')return [0,.03,-62.1]
 if(!target||target==='letter')return [0,.03,4.7]
 const [x,y,z]=storyAnchors[target]
 return [x,y,Math.min(4.7,z+1.3)]
}

export function activeFloodActor(state){
 return state.status==='playing'?floodGraph.beat(state.beatId).actors[0]:'nell'
}
export function endingForSpeaker(state){return hasEffect(state,'cal-floor')?'cal':'nell'}
export function occupancyCount(state){return state.effects.find(x=>x.id==='occupants-accounted')?.value??0}
