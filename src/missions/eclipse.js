import {levels} from '../training/config.js'
import {eclipseLandmarks} from '../environment/eclipse-layout.js'
export function eclipseOperation(){
 const entry=eclipseLandmarks.find(x=>x.id==='entry').point,core=eclipseLandmarks.find(x=>x.id==='core').point
 const finale=(speaker,line)=>[
  [4,[-28.5,-2.7,-36],[-29.6,-2.5,-37.0],[-35.6,-2.25,-37],'lumen',line],
  [5,[-22,51,-14],[-19,57,-11],[28,63,43],speaker,'Even after the eclipse, every district has its own light.']]
 return {
  id:'eclipse',after:'architect',title:'Operation: Eclipse',
  description:'A fictional art chamber has lost its light. Remember the research artists’ choice, decide how to restore the eclipse and walk the changing light and shadow artwork.',
  menu:{number:'11',name:'ECLIPSE',location:'Lantern / Research Laboratory / Light Chamber',plan:[
   'Review the crew’s prior research memory and descend to the chamber','Choose a restoration promise and follow the changing light and shadow ribbons','Reunite the last memories as the light returns']},
  phaseIds:['briefing','descent','chamber','restoration','echo-swarm','return'],
  phases:['Briefing','Descent','Chamber','Restoration','Reunion','Return'],
  tension:['Calm','Wonder','Reflection','Suspense','Reflection','Finale'],
  levels:levels.map((l,i)=>({...l,count:0,seconds:0,rings:i+2})),bonus:900,
  rate:(run,n)=>n&&run.elapsed<280?'S  /  Exceptional':n?'A  /  Excellent':'C  /  Completed',
  objectives:[
   {id:'brief',phase:1,type:'speak',text:'Meet Vale at the Lantern',at:[9.94,0,11.42],line:['vale','The eclipse chamber has forgotten the light. Let’s carry the research artists’ memory into this new story.']},
   {id:'memory',phase:1,type:'speak',text:'Consult Sable about the research memory',at:[13.92,0,9.36],line:['sable','The art remembers different perspectives. We can honor both.']},
   {id:'atrium',phase:1,type:'reach',text:'Enter the Grand Atrium',at:[0,0,-3],line:['vale','The research exhibition is waiting below.']},
   {id:'gallery',phase:1,type:'reach',text:'Descend to the dream gallery',at:[0,-4.5,-27.5],line:['lumen','Follow the research passage to the eclipse chamber.']},
   {id:'entry',phase:2,type:'reach',text:'Reach the eclipse light chamber',at:entry,line:['sable','The eclipse remembers darkness and the return of light. We can restore both.']},
   {id:'choice',phase:2,type:'choice',text:'Choose the eclipse restoration promise',at:[-25.9,-4.5,-37.5],options:['light','memory'],
    choicePrompt:'Should this restored artwork celebrate the return of light or the stories people preserved while it was dark?',
    choiceLabels:{light:'Celebrate the returning light',memory:'Preserve the shared memories'},
    choiceLines:{light:['lumen','The donated eclipse diagram is beside the passage.'],memory:['sable','The shared remembrance is marked inside the chamber.']}},
   {id:'light-clue',optional:true,type:'collect',requires:['choice'],until:'core',when:{choice:'choice',value:'light'},text:'Read the eclipse diagram',at:[-27,-4.5,-36.1],model:'Notes',value:900},
   {id:'memory-clue',optional:true,type:'collect',requires:['choice'],until:'core',when:{choice:'choice',value:'memory'},text:'Read the shared eclipse remembrance',at:[-27,-4.5,-39.0],model:'Letter',value:900},
   {id:'core',phase:3,type:'interact',text:'Walk the eclipse light and shadow ribbons',at:core,model:'Prism',line:['lumen','Both ribbons are restored. Their light and shadow belong to the same artwork.']},
   {id:'restore',phase:3,type:'interact',text:'Set the fictional light sculpture in harmony',at:[-30.0,-4.5,-37.5],model:'Orbit',value:1800,line:['lumen','The light is holding. The final memory is waiting at the sculpture.']},
   {id:'echo',phase:4,type:'interact',text:'Welcome the last memory into the restored light',at:[-33.8,-4.5,-36.6],model:'Star',line:['rook','The chamber is quiet. Bring the restored memory to the artwork.']},
   {id:'return',phase:5,type:'finish',text:'Return the eclipse memory',at:[-33.0,-4.5,-37.5],model:'Sun',value:600}
  ],
  runtime:{spawn:[12.9,.032,12.85],lead:'vale',doorAfter:'brief',puzzles:{},eclipsePath:'core',
   encounters:{},phaseEntryFilms:{},
   actionPhase:-1,finalPhase:5,finalObject:'return',beaconAt:[-30,-4.5,-37.5],skyline:[0,0,10],skylineShot:1,
   historyLines:{memory:{mission:'architect',choice:'archive-choice',lines:{design:['sable','At the research laboratory we celebrated the shared design. That design can guide the eclipse.'],people:['sable','At the research laboratory we celebrated the contributing artists. Their stories can guide the eclipse.']},unknown:['sable','The earlier research choice is not remembered. We can honor both the design and its artists.']}},
   choiceFinale:{objective:'choice',films:{light:'finale-light',memory:'finale-memory'}}},
  captions:{briefing:'The Lantern / A missing light',arrival:'Meridian / The dream exhibition',complication:'Eclipse Chamber / Restless echoes',finale:'Eclipse / First light','finale-light':'Eclipse / Light returned','finale-memory':'Eclipse / Memories returned'},
  films:{
   briefing:[[4.5,[11.7,1.7,7.5],[10.7,1.55,8.8],[9.94,1.56,11.42],'vale','The eclipse chamber is waiting. Remember what we learned at the research exhibit.']],
   arrival:[[4.2,[7.8,3.3,7.4],[12.2,2.5,9.2],[10.5,1.2,11.4],'vale','Meet Sable before you descend.']],
   complication:[[4,[-28.2,-2.6,-35.8],[-29.1,-2.4,-36.1],[-35.6,-2.25,-37],'lumen','The chamber remembers its old echoes. Let them settle.']],
   finale:finale('vale','The eclipse light returns.'),
   'finale-light':finale('lumen','We celebrate the return of light.'),
   'finale-memory':finale('sable','We celebrate the stories that carried us through the dark.')
  },
  radio:{brief:['vale','Meet me at the Lantern.'],memory:['sable','Recall the research exhibit with me.'],atrium:['vale','Enter the public exhibition.'],gallery:['lumen','Follow the research passage below.'],entry:['sable','Continue through the research laboratory to the light chamber.'],choice:['sable','Choose the promise that will guide the artwork.'],core:['lumen','Return to the last lit corner if you leave the illuminated path. Press E at its start to alternate light and shadow; follow the full ribbon.'],restore:['lumen','Set the fictional sculpture in harmony.'],return:['rook','Return the eclipse memory to the marked artwork.']}
 }
}
