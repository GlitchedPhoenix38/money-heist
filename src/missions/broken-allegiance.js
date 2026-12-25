import {levels} from '../training/config.js'
import {workshopLandmarks} from '../environment/workshop-layout.js'
// A disagreement about how the crew restores shared art, not a real crime.
export function brokenAllegiance(gallery){
 const print=workshopLandmarks.find(x=>x.id==='print').point,study=workshopLandmarks.find(x=>x.id==='study').point
 const finale=(speaker,line)=>[
  [4,[2.8,-2.88,-37.4],[1.8,-2.31,-38.5],[0,-2.68,-42.2],speaker,line],
  [5,[-22,51,-14],[-19,57,-11],[28,63,43],'vale','A crew is more than one decision. We can disagree and still create a story together.']]
 return {
  id:'broken-allegiance',after:'below-meridian',title:'Operation: Broken Allegiance',
  description:'A disagreement has divided the crew over an old print workshop memory. Play as Rook and Sable, choose a restoration promise and reunite the crew in the dream archive.',
  menu:{number:'08',name:'BROKEN ALLEGIANCE',location:'Lantern / Copper Works / Dream Gallery',plan:[
   'Play both crew perspectives at the Lantern','Choose a promise and perform its distinct workshop restoration','Reunite the crew at the archive without another Echo battle']},
  phaseIds:['briefing','disagreement','workshop','archive','echo-swarm','return'],
  phases:['Briefing','Disagreement','Workshop','Archive','Reunion','Return'],
  tension:['Calm','Reflection','Wonder','Reflection','Reflection','Finale'],
  levels:levels.map((l,i)=>({...l,count:0,seconds:0,rings:i+2})),bonus:750,
  rate:(run,n)=>n?'S  /  Exceptional':'A  /  Completed',
  objectives:[
   {id:'brief',phase:1,type:'speak',text:'Meet Vale at the Lantern',at:[9.94,0,11.42],line:['vale','The crew disagrees about a workshop memory. Before we act, let us listen to everyone.']},
   {id:'rook',phase:1,type:'speak',text:'Play Rook’s perspective',at:[14.04,0,11.52],line:['rook','I want to respect the workshop artists. We should not erase the stories they left behind.']},
   {id:'sable',phase:1,type:'speak',text:'Play Sable’s perspective',at:[13.92,0,9.36],line:['sable','I want their art to survive, and I want their choice about sharing it to survive too.']},
   {id:'promise',phase:1,type:'choice',text:'Choose a shared restoration promise',at:[12.55,0,11.9],options:['collaborate','reflect'],
    choicePrompt:'Rook and Sable both care about preserving the workshop memory. How should the crew move forward?',
    choiceLabels:{collaborate:'Restore the public art together',reflect:'Pause and honor each personal story'},
    choiceLines:{collaborate:['sable','We will work together, with the artists’ permission.'],reflect:['rook','We will listen to the personal stories before restoring the exhibit.']}},
   {id:'workshop',phase:2,type:'reach',text:'Visit the old print workshop',at:print,line:['vale','The workshop’s dream memory is waiting.']},
   {id:'print',optional:true,type:'collect',requires:['workshop'],until:'symbols',when:{choice:'promise',value:'collaborate'},text:'Read the shared print study',at:study,model:'Notes',value:750},
   {id:'reflection',optional:true,type:'collect',requires:['promise'],until:'workshop',when:{choice:'promise',value:'reflect'},text:'Keep the crew remembrance note',at:[13.92,0,9.36],model:'Letter',value:750},
   {id:'symbols',phase:2,type:'interact',text:'Restore the chosen workshop memory',at:print,radius:1.45,line:['lumen','The chosen memory is ready to return to the archive.']},
   {id:'atrium',phase:3,type:'reach',text:'Return to the Grand Atrium',at:[0,0,-3],line:['vale','Let’s finish what we started together.']},
   {id:'gallery',phase:3,type:'reach',text:'Descend to the dream gallery',at:[0,-4.5,-27.5],line:['sable','The workshop memory belongs in the shared exhibition.']},
   {id:'restore',phase:3,type:'interact',text:'Restore the workshop memory',at:[0,-4.5,-40.8],model:'Orbit',value:1900,line:['lumen','The memory is returning. Let us hear what the crew learned.']},
   {id:'echo',phase:4,type:'interact',text:'Share the crew’s restored promise',prompt:'Reunite the crew',at:[0,-4.5,-38.2],line:['rook','I heard what Sable meant. We can hold different memories without forgetting one another.']},
   {id:'return',phase:5,type:'finish',text:'Reunite the crew’s memory at the seal',at:[0,-4.5,-41.65],model:'Sun',value:500}
  ],
  crewSwitches:[{objective:'rook',members:['rook'],bounds:[8.2,15.6,8,13.45,0]},{objective:'sable',members:['sable'],bounds:[8.2,15.6,8,13.45,0]}],
  runtime:{spawn:[12.9,.032,12.85],lead:'vale',doorAfter:'brief',puzzles:{},perspectiveScenes:['rook','sable'],workshopBranch:'symbols',
   encounters:{},phaseEntryFilms:{'echo-swarm':'complication'},
   actionPhase:-1,finalPhase:5,finalObject:'return',beaconAt:[0,-4.5,-38],skyline:[0,0,10],skylineShot:1,
   historyLines:{rook:{mission:'masquerade',choice:'record',
    lines:{catalogue:['rook','At Rose Salon we chose shared art. Let us honor that promise again, with permission.'],letter:['rook','At Rose Salon we returned a personal letter. I want us to keep respecting the owners of those memories.']},
    unknown:['rook','I do not know every choice we made before, but I want the workshop artists to be heard.']}},
   choiceFinale:{objective:'promise',films:{collaborate:'finale-collaborate',reflect:'finale-reflect'}}},
  captions:{briefing:'The Lantern / A disagreement',arrival:'Meridian / The workshop memory',complication:'Dream archive / A shared promise',finale:'Broken Allegiance / Reunited','finale-collaborate':'Broken Allegiance / Shared art','finale-reflect':'Broken Allegiance / Personal stories'},
  films:{
   briefing:[[4.5,[11.7,1.7,7.5],[10.7,1.55,8.8],[9.94,1.56,11.42],'vale','We can disagree about the workshop without forgetting why we came together.']],
   arrival:[[4.2,[7.8,3.3,7.4],[12.2,2.5,9.2],[10.5,1.2,11.4],'vale','Listen to Rook and Sable before making a promise.']],
   complication:[[4,[2.55,-2.3,-36.3],[1.38,-2.48,-37.66],[0,-2.68,-42.2],'lumen','The workshop is returning. Let the crew hear the promise together.']],
   finale:finale('vale','We remembered the workshop together.'),
   'finale-collaborate':finale('sable','The art is ready for everyone who agreed to share it.'),
   'finale-reflect':finale('rook','The personal stories have been returned to the people who shared them.')
  },
  radio:{brief:['vale','Meet me at the Lantern.'],rook:['rook','Switch to me and read my personal note before choosing.'],sable:['sable','Switch to me and review the restoration sketch.'],promise:['vale','Choose the promise you want to keep.'],workshop:['sable','Visit the Copper Works public print studio on the west avenue.'],symbols:['lumen','Follow the workshop restoration location that matches your promise.'],atrium:['vale','Return to the public exhibition.'],gallery:['sable','Descend to the dream gallery.'],restore:['lumen','Restore the workshop memory.'],return:['rook','Bring the memory to the seal.']}
 }
}
