import {levels} from '../training/config.js'
import {asterLandmarks} from '../environment/aster-layout.js'
// Original fiction: the public House of Hours and the dream archive share a
// memory. Reuse existing authored world and fantasy props; no real lock,
// security bypass, coercion, or instructions for committing a crime.
export function silentVault(gallery){
 const courtyard=asterLandmarks.find(x=>x.id==='almanac').point,hours=asterLandmarks.find(x=>x.id==='hours').point
 const finale=(speaker,line)=>[
   [4,[2.8,-2.88,-37.4],[1.8,-2.31,-38.5],[0,-2.68,-42.2],speaker,line],
   [5,[-22,51,-14],[-19,57,-11],[28,63,43],'vale','The bells remember a new morning. We kept our promise.']]
 return {
  id:'silent-vault',after:'lantern-echo',title:'Operation: Silent Vault',
  description:'The House of Hours has fallen silent. Decide which memories to preserve, awaken the clock’s shifting light fields and carry the last echo back to Meridian’s dream archive.',
  menu:{number:'03',name:'SILENT VAULT',location:'Lantern / Aster Court / Dream Archive',plan:[
    'Prepare at the Lantern and make a promise', 'Follow three shifting memory fields inside the House of Hours', 'Return the living clock memory and hear its missing voices'
  ]},
  phaseIds:['briefing','preparation','constellation','archive','echo-swarm','return'],
  phases:['Briefing','Preparation','Time shift','Archive','Reunion','Return'],
  tension:['Calm','Calm','Wonder','Reflection','Reflection','Finale'],
  levels:levels.map((l,i)=>({...l,count:0,seconds:0,rings:i+2})),bonus:600,
  rate:(run,n)=>n&&run.elapsed<260?'S  /  Exceptional':n?'A  /  Excellent':'C  /  Completed',
  objectives:[
   {id:'lantern-brief',phase:1,type:'speak',text:'Meet Vale at the Lantern',prompt:'Speak with Vale',at:[9.94,0,11.42],line:['vale','The clock at the House of Hours has stopped singing. Choose what we should remember before we leave.']},
   {id:'promise',phase:1,type:'choice',text:'Choose which memories to preserve',prompt:'Make a promise',at:[12.55,0,11.9],options:['public','personal'],
     choicePrompt:'Some of Meridian’s stories are shared in the city’s public art; others belong to the people who tell them. Which promise will guide this operation?',
     choiceLabels:{public:'Preserve the public artwork',personal:'Honor the personal remembrance'},
     choiceLines:{public:['sable','Then we keep the almanac in our story. Look for it when we reach Aster Court.'],personal:['rook','A personal memory belongs to its owner. Take the postcard here as a reminder of our promise.']}},
   {id:'postcard',optional:true,type:'collect',requires:['promise'],until:'courtyard',when:{choice:'promise',value:'personal'},text:'Read the remembrance postcard at the Lantern',at:[13.92,0,9.36],model:'Letter',value:600,line:['rook','The return belongs to the person who shared it. We’ll honor that.']},
   {id:'courtyard',phase:1,type:'reach',text:'Visit Aster Court',at:courtyard,line:['sable','The courtyard is filled with little signs of time. The civic clock is inside the House of Hours.']},
   {id:'almanac-memory',optional:true,type:'collect',requires:['courtyard'],until:'hours',when:{choice:'promise',value:'public'},text:'Preserve the almanac illustration',at:courtyard,model:'Notes',value:600,line:['sable','Four brass petals, each a season. The public artwork carries a shared version of time.']},
   {id:'hours',phase:2,type:'puzzle',text:'Awaken the clock’s three time fields',prompt:'Begin the time shift',at:hours,model:'Orbit',line:['lumen','Dawn, dusk and night remember their rhythm again. Bring that living memory to the archive.']},
   {id:'atrium',phase:3,type:'reach',text:'Return to Meridian’s Grand Atrium',at:[0,0,-3],line:['vale','The public exhibition is waiting. The archive has one last fragment.']},
   {id:'gallery',phase:3,type:'reach',text:'Descend to the dream archive gallery',at:[0,-4.5,-27.5],line:['sable','The old memory is still glowing. We can restore it without erasing the other stories.']},
   {id:'fragment',phase:3,type:'collect',text:'Collect the constellation fragment',at:[-1.62,-4.5,-31],model:'Notes',value:1800},
   {id:'restore',phase:3,type:'interact',text:'Restore the archive’s silent clock',prompt:'Restore the memory',at:[0,-4.5,-40.8],model:'Orbit',value:1700,line:['lumen','The memory is returning. We can hear a voice that was missing from the clock.']},
   {id:'echo',phase:4,type:'interact',text:'Recover the clock’s last voice',prompt:'Listen to the memory',at:[0,-4.5,-38.2],model:'Star',line:['rook','The clock remembers the people who kept it. Return their story to the seal.']},
   {id:'return',phase:5,type:'finish',text:'Return the restored memory at the seal',at:[0,-4.5,-41.65],model:'Sun'}
  ],
  crewSwitches:[{objective:'lantern-brief',members:['lumen','rook','sable'],bounds:[8.2,15.6,8,13.45,0]}],
  runtime:{spawn:[12.9,.032,12.85],lead:'vale',doorAfter:'lantern-brief',puzzles:{hours:'clock-shift'},
   encounters:{},phaseEntryFilms:{'echo-swarm':'complication'},
   actionPhase:-1,finalPhase:5,finalObject:'return',beaconAt:[0,-4.5,-38],skyline:[0,0,10],skylineShot:1,
   choiceFinale:{objective:'promise',films:{public:'finale-public',personal:'finale-personal'}}},
  captions:{briefing:'The Lantern / A quiet clock',arrival:'Meridian / Before the bell',complication:'Dream archive / The missing voice',finale:'Silent Vault / A new morning','finale-public':'Silent Vault / Public record','finale-personal':'Silent Vault / Personal remembrance'},
  films:{
   briefing:[
    [4.6,[11.7,1.7,7.5],[10.7,1.55,8.8],[9.94,1.56,11.42],'vale','The House of Hours has stopped. The city is waiting for a bell that never comes.'],
    [4.2,[13.4,1.5,9],[13.05,1.55,10.2],[11.68,1.5,12.35],'lumen','Time has fractured in the hall. Find each light field, follow the moving dusk, and hold your ground until it returns.']
   ],arrival:[[4.3,[7.8,3.3,7.4],[12.2,2.5,9.2],[10.5,1.2,11.4],'vale','Before we go, choose the promise we want to keep.']],
   complication:[[4,[2.55,-2.3,-36.3],[1.38,-2.48,-37.66],[0,-2.68,-42.2],'lumen','The archive remembers the clockkeepers. Listen to the last voice before we leave.']],
   finale:finale('sable','The House of Hours remembers its light.'),
   'finale-public':finale('sable','The public artwork is alive again. The courtyard has a story everyone can share.'),
   'finale-personal':finale('rook','The postcard carries a memory that belongs to its owner. We kept it safe.')
  },
  radio:{'lantern-brief':['vale','I’m here at the Lantern. The crew can exchange perspectives before we leave.'],promise:['vale','Make the promise you want to carry. Both stories can be restored.'],courtyard:['sable','Aster Court holds the public artwork and the House of Hours.'],hours:['lumen','Step inside the dawn field, follow dusk as it drifts, then steady night. Leaving the room resets the unfinished field.'],atrium:['vale','Return to the public exhibition.'],gallery:['sable','The dream archive holds the final fragment.'],fragment:['sable','The glowing fragment is marked in the gallery.'],restore:['lumen','Restore the living memory.'],echo:['rook','Listen to the last voice in the gallery.'],return:['rook','The restored memory is ready at the seal.']}
 }
}
