import {levels} from '../training/config.js'
import {glassEmpireLandmarks} from '../environment/glass-empire-layout.js'
export function glassEmpireOperation(){
 const base=glassEmpireLandmarks.find(x=>x.id==='foundation').point,orrery=glassEmpireLandmarks.find(x=>x.id==='orrery').point,panorama=glassEmpireLandmarks.find(x=>x.id==='view').point
 const finale=(speaker,line)=>[
  [4,[40.9,2.2,-16.1],[41.1,2.05,-17.1],[41.4,1.45,-18],speaker,line],
  [5,[37,17,-7],[32,19,-2],[51.5,6,-18],'vale','Each district has its own color. Together, they make a city.']]
 return {
  id:'glass-empire',after:'masquerade',title:'Operation: Glass Empire',
  description:'Climb Meridian’s original civic observatory with Lumen and Sable. Link the upper gallery’s two optical stations and return a shared memory to the court.',
  menu:{number:'06',name:'GLASS EMPIRE',location:'Lantern / Glass Empire Court / Upper Gallery',plan:[
   'Meet Vale and visit the observatory court','Climb to the upper gallery, consult Lumen and choose a memory','Link Wren’s viewpoint to Lumen’s orrery and descend to restore the court']},
  phaseIds:['briefing','court','ascent','constellation','descent','return'],
  phases:['Briefing','Court','Ascent','Constellation','Descent','Return'],
  tension:['Calm','Wonder','Reflection','Wonder','Reflection','Finale'],
  levels:levels.map((l,i)=>({...l,count:0,seconds:0,rings:i+2})),bonus:700,
  rate:(run,n)=>n?'S  /  Exceptional':'A  /  Completed',
  objectives:[
   {id:'brief',phase:1,type:'speak',text:'Meet Vale at the Lantern',at:[9.94,0,11.42],line:['vale','The civic observatory has lost its constellation. Lumen and Sable are waiting at the tower.']},
   {id:'court',phase:1,type:'reach',text:'Reach the observatory court',at:base,line:['sable','The model holds a memory of Meridian. The real constellation is upstairs.']},
   {id:'model',phase:1,type:'speak',text:'Consult Sable at the observatory model',at:[41.4,0,-16.9],line:['sable','Every district has a color. You can see them all from the upper gallery.']},
   {id:'upper',phase:2,type:'reach',text:'Climb to the upper gallery',at:[52.6,2.88,-18],line:['lumen','The balcony is open. Take your time coming up the steps.']},
   {id:'consult',phase:2,type:'speak',text:'Consult Lumen at the upper orrery',at:orrery,line:['lumen','Look through my eyes for a moment if you like. We can explore the upper gallery together before tuning the memory.']},
   {id:'memory-choice',phase:3,type:'choice',text:'Choose a constellation memory',at:[52.5,2.88,-20.1],options:['sky','city'],
    choicePrompt:'The observatory remembers the ancient stars and the colors of the city below. Which story should guide the new constellation?',
    choiceLabels:{sky:'Preserve the memory of the stars',city:'Preserve the memory of Meridian'},
    choiceLines:{sky:['lumen','The star illustration is waiting just beside the orrery.'],city:['sable','The city panorama remembers the colors of every district.']}},
   {id:'star-clue',optional:true,type:'collect',requires:['memory-choice'],until:'panorama',when:{choice:'memory-choice',value:'sky'},text:'Preserve the star illustration',at:[52.6,2.88,-21.1],model:'Notes',value:700},
   {id:'panorama',phase:3,type:'reach',text:'Inspect the city panorama',at:panorama,line:['sable','Each district contributes a color. Return those colors to the constellation.']},
   {id:'city-clue',optional:true,type:'collect',requires:['panorama'],until:'constellation',when:{choice:'memory-choice',value:'city'},text:'Preserve the painted panorama',at:[52.6,2.88,-14.2],model:'Letter',value:700},
   {id:'constellation',phase:3,type:'interact',text:'Link the two observatory stations',prompt:'Begin the optical link',at:[52.35,2.88,-20.0],line:['lumen','The viewpoint and orrery agree. Carry the linked memory down to the court.']},
   {id:'descend',phase:4,type:'reach',text:'Return down the stairs to the court',at:base,line:['vale','The observatory remembers the city again.']},
   {id:'restore',phase:5,type:'interact',text:'Restore the observatory model',at:[41.4,0,-18.1],model:'Orbit',value:1700,line:['sable','The colors are back. We will share them with every visitor.']},
   {id:'debrief',phase:5,type:'finish',text:'Finish at the court entrance',at:[40.25,0,-18],model:'Sun',value:500}
  ],
  crewSwitches:[{objective:'consult',members:['lumen'],bounds:[51.8,53.4,-22.3,-18.5,2.88]},{objective:'constellation',members:['lumen'],bounds:[51.7,53.55,-23.1,-13.1,2.88]}],
  runtime:{spawn:[12.9,.032,12.85],lead:'vale',doorAfter:'brief',
   cast:[['sable',41.4,0,-16.9,Math.PI],['lumen',53.0,2.88,-21.6,-Math.PI/2]],puzzles:{},observatoryLink:'constellation',
   encounters:{},phaseEntryFilms:{},actionPhase:-1,finalPhase:5,finalObject:'debrief',beaconAt:base,skyline:[0,0,10],skylineShot:1,
   choiceFinale:{objective:'memory-choice',films:{sky:'finale-sky',city:'finale-city'}}},
  captions:{briefing:'The Lantern / A missing constellation',arrival:'Glass Empire / The civic observatory',finale:'Glass Empire / A city of colors','finale-sky':'Glass Empire / Star memory','finale-city':'Glass Empire / City memory'},
  films:{
   briefing:[[4.5,[11.7,1.7,7.5],[10.7,1.55,8.8],[9.94,1.56,11.42],'vale','The observatory needs our help. The constellation is waiting at the upper gallery.']],
   arrival:[[4.5,[39,5,-13],[41.7,5.5,-14],[52.6,4.8,-18],'sable','The court welcomes visitors. Follow the stairs all the way to the upper gallery.']],
   finale:finale('vale','The observatory shines again.'),
   'finale-sky':finale('lumen','The stars have their old names and their colors again.'),
   'finale-city':finale('sable','The city remembers every district and everyone who calls it home.')
  },
  radio:{brief:['vale','Meet me at the Lantern.'],court:['sable','Find the open east observatory entrance.'],model:['sable','Meet me near the observatory model.'],upper:['lumen','Climb the public stairs to the upper gallery.'],consult:['lumen','Meet me by the upper orrery. You can try a temporary crew perspective here.'],'memory-choice':['lumen','Choose which memory will guide the new constellation.'],panorama:['sable','The panorama is at the far end of the upper deck.'],constellation:['lumen','Wren links the city viewpoint. Return to me and switch crew perspective to align the upper orrery.'],descend:['vale','Return through the same stairs to the courtyard.'],restore:['sable','Restore the observatory model.'],debrief:['vale','Return to the marked court entrance.']}
 }
}
