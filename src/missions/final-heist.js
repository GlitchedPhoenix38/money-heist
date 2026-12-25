import {levels} from '../training/config.js'
import {asterLandmarks} from '../environment/aster-layout.js'
import {workshopLandmarks} from '../environment/workshop-layout.js'
import {blackTideLandmarks} from '../environment/black-tide-layout.js'
import {glassEmpireLandmarks} from '../environment/glass-empire-layout.js'
import {belowMeridianLandmarks} from '../environment/below-meridian-layout.js'
import {architectLandmarks} from '../environment/architect-layout.js'
import {eclipseLandmarks,eclipseStage} from '../environment/eclipse-layout.js'
const point=(landmarks,id)=>landmarks.find(x=>x.id===id).point
export function finalHeistOperation(){
 const almanac=point(asterLandmarks,'almanac'),hours=point(asterLandmarks,'hours'),print=point(workshopLandmarks,'print')
 const terminal=point(blackTideLandmarks,'terminal'),orrery=point(glassEmpireLandmarks,'orrery')
 const memory=point(belowMeridianLandmarks,'carriage'),diagram=point(architectLandmarks,'diagram'),eclipse=point(eclipseLandmarks,'entry')
 const finale=(speaker,line)=>[
  [4,[-28.5,-2.7,-36],[-29.6,-2.5,-37.0],[-35.6,-2.25,-37],speaker,line],
  [5,[-22,51,-14],[-19,57,-11],[28,63,43],'vale','Meridian remembers. A story for every window, a color for every district, and room for every voice.']]
 return {
  id:'final-heist',after:'eclipse',title:'Operation: Final Heist',
  description:'Bring the crew’s journey together. Cross Meridian’s original public districts, restore the last constellation and reunite the memories in a final fictional light-chamber encounter. Earlier choices shape the crew’s story.',
  menu:{number:'12',name:'FINAL HEIST',location:'The Lantern / Meridian districts / Dream exhibition',plan:[
   'Gather the crew and choose a final memory promise','Return to the civic clock, print studio, waterfront and observatory','Revisit the dream laboratory and settle the final fictional echoes']},
  phaseIds:['briefing','crew','districts','archive','echo-swarm','return'],
  phases:['Briefing','Crew','Districts','Archive','Echo swarm','Return'],
  tension:['Calm','Reflection','Wonder','Reflection','Echoes','Finale'],
  levels:levels.map((l,i)=>({...l,count:[4,5,7][i],seconds:0,rings:i+2})),bonus:1000,
  rate:(run,n)=>n?'S  /  Exceptional':'A  /  Completed',
  objectives:[
   {id:'brief',phase:1,type:'speak',text:'Meet Vale at the Lantern',at:[9.94,0,11.42],line:['vale','We have one last memory to restore. Let us bring every district’s story together.']},
   {id:'rook',phase:1,type:'speak',text:'Revisit Rook’s promise',at:[14.04,0,11.52],line:['rook','We can disagree and still work together.']},
   {id:'sable',phase:1,type:'speak',text:'Revisit Sable’s promise',at:[13.92,0,9.36],line:['sable','Let us remember every artist who chose to share a story.']},
   {id:'final-promise',phase:1,type:'choice',text:'Choose Meridian’s final promise',at:[12.55,0,11.9],options:['shared','personal'],
    choicePrompt:'The crew has restored public works and personal memories throughout Meridian. Which promise will guide the final exhibition?',
    choiceLabels:{shared:'Celebrate the shared city artwork',personal:'Honor individual memories and consent'},
    choiceLines:{shared:['sable','The final exhibition can celebrate the art everyone agreed to share.'],personal:['rook','Every personal story belongs first to the person who tells it.']}},
   {id:'aster',phase:2,type:'reach',text:'Return to the Aster Court almanac',at:almanac,line:['sable','The civic clock remembers its seasons.']},
   {id:'shared-clue',optional:true,type:'collect',requires:['aster'],until:'hours',when:{choice:'final-promise',value:'shared'},text:'Preserve the city almanac',at:almanac,model:'Notes',value:1000},
   {id:'hours',phase:2,type:'puzzle',text:'Restore the House of Hours constellation',at:hours,model:'Prism',line:['lumen','The clock is ready for the final exhibition.']},
   {id:'workshop',phase:2,type:'reach',text:'Return to Copper Works',at:print,line:['rook','The workshop is part of our story.']},
   {id:'terminal',phase:2,type:'reach',text:'Return to Tide Terminal',at:terminal,line:['rook','The terminal welcomes every visitor.']},
   {id:'observatory',phase:2,type:'reach',text:'Climb to the observatory’s upper orrery',at:orrery,line:['lumen','Every district contributes a color.']},
   {id:'personal-clue',optional:true,type:'collect',requires:['observatory'],until:'upper-puzzle',when:{choice:'final-promise',value:'personal'},text:'Preserve the donated observatory note',at:[52.35,2.88,-20.0],model:'Letter',value:1000},
   {id:'upper-puzzle',phase:2,type:'puzzle',text:'Combine the final upper-gallery clues',at:[52.6,2.88,-18.4],model:'Orbit',line:['lumen','The paired constellation brings our perspectives together.']},
   {id:'atrium',phase:3,type:'reach',text:'Return to the Grand Atrium',at:[0,0,-3],line:['vale','The memory exhibition has one last journey.']},
   {id:'gallery',phase:3,type:'reach',text:'Descend to the dream gallery',at:[0,-4.5,-27.5],line:['sable','Return the memories from both the terminus and the research artists.']},
   {id:'terminus',phase:3,type:'collect',text:'Recover the final memory at the terminus',at:memory,model:'Notes',value:1500,line:['rook','The memories of all the travelers are safe.']},
   {id:'research',phase:3,type:'reach',text:'Revisit the research passage',at:diagram,line:['sable','The artists and their shared research will be remembered.']},
   {id:'chamber',phase:3,type:'reach',text:'Reach the eclipse light chamber',at:eclipse,line:['lumen','The final light is waiting.']},
   {id:'restore',phase:3,type:'interact',text:'Restore the final fictional light',at:[-30,-4.5,-37.5],model:'Orbit',value:2200,line:['lumen','The last echoes are returning. We can settle them together.']},
   {id:'echo',phase:4,type:'encounter',text:'Quiet the final fictional echoes',line:['rook','The final light is holding. The story is ready to return.']},
   {id:'return',phase:5,type:'finish',text:'Return the complete memory to Meridian',at:[-33,-4.5,-37.5],model:'Sun',value:1000}
  ],
  runtime:{spawn:[12.9,.032,12.85],lead:'vale',doorAfter:'brief',puzzles:{hours:'lattice','upper-puzzle':'paired'},
   encounters:{echo:{stage:eclipseStage,angle:Math.PI/2,afterAngle:Math.PI/2}},phaseEntryFilms:{'echo-swarm':'complication'},actionPhase:4,finalPhase:5,
   finalObject:'return',beaconAt:[-30,-4.5,-37.5],skyline:[0,0,10],skylineShot:1,
   historyLines:{
    rook:{mission:'broken-allegiance',choice:'promise',lines:{collaborate:['rook','We chose to restore the workshop art together. I remember that promise.'],reflect:['rook','We chose to listen to the workshop artists first. I remember that promise.']},unknown:['rook','Our earlier promise is not recorded, but everyone can still be heard.']},
    sable:{mission:'masquerade',choice:'record',lines:{catalogue:['sable','At Rose Salon we preserved the public catalogue. The artists will have a place today.'],letter:['sable','At Rose Salon we returned the private letter. The author’s consent still matters.']},unknown:['sable','Our Rose Salon choice is not recorded. We will respect every contributor.']},
    aster:{mission:'silent-vault',choice:'promise',lines:{public:['sable','The civic clock remembers the artwork we chose to preserve.'],personal:['rook','The clock reminds us of the private remembrance we respected.']},unknown:['sable','The earlier clock choice is unknown. Both memories matter.']},
    workshop:{mission:'broken-allegiance',choice:'promise',lines:{collaborate:['sable','Copper Works remembers our shared restoration.'],reflect:['rook','Copper Works remembers the stories we listened to.']},unknown:['sable','The workshop’s earlier choice is unknown, but its art lives on.']},
    terminal:{mission:'black-tide',choice:'protection',lines:{listen:['rook','The visitors remember being heard at Tide Terminal.'],welcome:['sable','The waterfront mosaic welcomes every visitor.']},unknown:['rook','The earlier waterfront response is unknown. Everyone is welcome.']},
    observatory:{mission:'glass-empire',choice:'memory-choice',lines:{sky:['lumen','The stars remember the constellation we chose.'],city:['sable','The observatory remembers every city district.']},unknown:['lumen','The previous constellation choice is unknown. Both can be remembered.']},
    terminus:{mission:'below-meridian',choice:'choice',lines:{traveler:['rook','The traveler’s donated memory has found its way home.'],artist:['sable','The artist’s shared memory has found its way home.']},unknown:['rook','The previous terminus choice is unknown. Both stories can be welcomed.']},
    research:{mission:'architect',choice:'archive-choice',lines:{design:['lumen','The public research design is restored.'],people:['sable','The artists who created the research are remembered.']},unknown:['sable','The research choice is unknown. Every contributor can still be honored.']},
    chamber:{mission:'eclipse',choice:'choice',lines:{light:['lumen','The eclipse remembers the light returning.'],memory:['sable','The eclipse remembers the stories that carried us through darkness.']},unknown:['lumen','The earlier eclipse choice is not recorded. The chamber still welcomes us.']}
   },
   choiceFinale:{objective:'final-promise',films:{shared:'finale-shared',personal:'finale-personal'}}},
  captions:{briefing:'The Lantern / One last promise',arrival:'Meridian / Every district',complication:'Eclipse Chamber / Final echoes',finale:'Final Heist / Meridian remembers','finale-shared':'Final Heist / A city of art','finale-personal':'Final Heist / A city of stories'},
  films:{
   briefing:[[4.5,[11.7,1.7,7.5],[10.7,1.55,8.8],[9.94,1.56,11.42],'vale','Every district has a memory. Our crew can help those memories find a home together.']],
   arrival:[[4.2,[7.8,3.3,7.4],[12.2,2.5,9.2],[10.5,1.2,11.4],'vale','Hear the crew and choose the final promise.']],
   complication:[[4,[-28.2,-2.6,-35.8],[-29.1,-2.4,-36.1],[-35.6,-2.25,-37],'lumen','The last echoes are returning. The city is waiting for its light.']],
   finale:finale('vale','Meridian remembers every district.'),
   'finale-shared':finale('sable','The shared exhibition is ready, with art that its contributors chose to offer.'),
   'finale-personal':finale('rook','The personal memories have a home with the people who chose to share them.')
  },
  radio:{brief:['vale','Meet me at the Lantern.'],rook:['rook','Remember the workshop promise.'],sable:['sable','Remember the artists at Rose Salon.'],'final-promise':['vale','Choose a final promise.'],aster:['sable','Visit Aster Court.'],hours:['lumen','Restore the civic constellation.'],workshop:['rook','Copper Works is on the west avenue.'],terminal:['rook','Tide Terminal is on the east avenue.'],observatory:['lumen','Follow the observatory stairs to the upper orrery.'],'upper-puzzle':['lumen','Ask both crew members and arrange the symbols.'],atrium:['vale','Return to the public exhibition.'],gallery:['sable','Follow the descent to the dream gallery.'],terminus:['rook','Visit the memory terminus on the east side.'],research:['sable','Visit the research passage on the west side.'],chamber:['lumen','Follow the research laboratory into the eclipse chamber.'],restore:['lumen','Restore the fictional final light.'],return:['vale','The completed memory is waiting at the marked artwork.']}
 }
}
