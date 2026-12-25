import {levels} from '../training/config.js'
import {architectLandmarks} from '../environment/architect-layout.js'
export function architectOperation(){
 const diagram=architectLandmarks.find(x=>x.id==='diagram').point,prism=architectLandmarks.find(x=>x.id==='prism').point,lattice=architectLandmarks.find(x=>x.id==='lattice').point
 const finale=(speaker,line)=>[
  [4,[-18.7,-2.8,-36.0],[-19.3,-2.5,-35.1],[-20.8,-3.1,-34.5],speaker,line],
  [5,[-22,51,-14],[-19,57,-11],[28,63,43],'vale','When we share perspectives, the city becomes a little easier to understand.']]
 return {
  id:'architect',after:'black-tide',title:'Operation: Architect',
  description:'Explore the public dream laboratory. Combine two crew perspectives to build an original research sculpture, restore the research art and choose a memory to share.',
  menu:{number:'10',name:'ARCHITECT',location:'Lantern / Dream Gallery / Research Laboratory',plan:[
   'Find the research passage and consult Lumen and Sable','Carry and join two complementary art pieces as Lumen, Sable and Wren','Choose the memory to preserve, restore the final artwork and return']},
  phaseIds:['briefing','descent','research','constellation','restoration','return'],
  phases:['Briefing','Descent','Research','Constellation','Restoration','Return'],
  tension:['Calm','Wonder','Reflection','Wonder','Reflection','Finale'],
  levels:levels.map((l,i)=>({...l,count:0,seconds:0,rings:i+2})),bonus:750,
  rate:(run,n)=>n?'S  /  Exceptional':'A  /  Completed',
  objectives:[
   {id:'brief',phase:1,type:'speak',text:'Meet Vale at the Lantern',at:[9.94,0,11.42],line:['vale','The dream laboratory’s artists asked us to help restore their research exhibit. Lumen and Sable have different clues.']},
   {id:'atrium',phase:1,type:'reach',text:'Enter the Grand Atrium',at:[0,0,-3],line:['vale','The laboratory is part of the public dream exhibition.']},
   {id:'gallery',phase:1,type:'reach',text:'Descend to the dream gallery',at:[0,-4.5,-27.5],line:['sable','Follow the research passage signs on the west side.']},
   {id:'diagram',phase:2,type:'reach',text:'Find the research diagram',at:diagram,line:['lumen','The diagram remembers three symbols. We each have one clue.']},
   {id:'lumen',phase:2,type:'speak',text:'Consult Lumen at the prism sculpture',at:prism,line:['lumen','I can carry and align the optical prism. Meet me when we build the exhibit.']},
   {id:'sable',phase:2,type:'speak',text:'Consult Sable at the research table',at:lattice,line:['sable','I can bring the story frame. Together we will build a home for both perspectives.']},
   {id:'paired',phase:3,type:'interact',text:'Build the cooperative research sculpture',at:[-19.2,-4.5,-35.6],model:'Prism',line:['lumen','The prism and frame are joined. Both perspectives are part of the same artwork.']},
   {id:'archive-choice',phase:3,type:'choice',text:'Choose a research memory to share',at:[-18.3,-4.5,-34],options:['design','people'],
    choicePrompt:'The research constellation carries the memory of an original design and the memory of the artists who created it. Which should guide the exhibit?',
    choiceLabels:{design:'Celebrate the shared design',people:'Celebrate the contributing artists'},
    choiceLines:{design:['lumen','Preserve the original donated diagram.'],people:['sable','Preserve the contributing artists’ shared note.']}},
   {id:'diagram-clue',optional:true,type:'collect',requires:['archive-choice'],until:'lattice',when:{choice:'archive-choice',value:'design'},text:'Preserve the donated diagram',at:[-17.3,-4.5,-34.2],model:'Notes',value:750},
   {id:'people-clue',optional:true,type:'collect',requires:['archive-choice'],until:'lattice',when:{choice:'archive-choice',value:'people'},text:'Preserve the artists’ shared note',at:[-20.1,-4.5,-33.5],model:'Letter',value:750},
   {id:'lattice',phase:4,type:'interact',text:'Dedicate the completed artwork',at:lattice,model:'Orbit',line:['sable','Every symbol and every contributor has a place.']},
   {id:'return',phase:5,type:'interact',text:'Return the restored research art',at:[-17.4,-4.5,-37.5],model:'Star',value:1600,line:['lumen','The art is ready to share with the city.']},
   {id:'debrief',phase:5,type:'finish',text:'Return through the research passage',at:[0,-4.5,-37.5],model:'Sun',value:500}
  ],
  crewSwitches:[{objective:'lumen',members:['lumen'],bounds:[-19,-15.5,-38.8,-35.2,-4.5]},{objective:'sable',members:['sable'],bounds:[-22,-19,-36,-33,-4.5]},{objective:'paired',members:['lumen','sable'],bounds:[-22.6,-14.2,-41,-32.4,-4.5]}],
  runtime:{spawn:[12.9,.032,12.85],lead:'vale',doorAfter:'brief',
   cast:[['lumen',-17.7,-4.5,-38.1,Math.PI],['sable',-20.8,-4.5,-34.0,Math.PI]],
   puzzles:{},researchAssembly:'paired',encounters:{},phaseEntryFilms:{},actionPhase:-1,finalPhase:5,
   finalObject:'debrief',beaconAt:diagram,skyline:[0,0,10],skylineShot:1,
   choiceFinale:{objective:'archive-choice',films:{design:'finale-design',people:'finale-people'}}},
  captions:{briefing:'The Lantern / Two perspectives',arrival:'Meridian / A research exhibit',finale:'Architect / A shared design','finale-design':'Architect / The design','finale-people':'Architect / The artists'},
  films:{
   briefing:[[4.5,[11.7,1.7,7.5],[10.7,1.55,8.8],[9.94,1.56,11.42],'vale','A constellation is waiting for both crew perspectives.']],
   arrival:[[4.2,[7.8,3.3,7.4],[12.2,2.5,9.2],[10.5,1.2,11.4],'vale','Meet Lumen and Sable in the dream laboratory.']],
   finale:finale('vale','A shared design is ready.'),
   'finale-design':finale('lumen','The donated design remembers all three symbols.'),
   'finale-people':finale('sable','The art remembers the people who created it.')
  },
  radio:{brief:['vale','Meet me at the Lantern.'],atrium:['vale','Enter the public exhibition.'],gallery:['sable','Descend to the dream gallery.'],diagram:['lumen','Find the research passage on the west side.'],lumen:['lumen','Meet me at the prism sculpture; temporary perspective is available.'],sable:['sable','Meet me by the research table.'],paired:['lumen','Switch to Lumen and carry the prism, then switch to Sable and carry the frame. Join both as Wren.'],'archive-choice':['sable','Choose the memory that will guide the art.'],lattice:['lumen','Dedicate the artwork to the memory you chose.'],return:['sable','Return the restored artwork to the prism display.'],debrief:['vale','Return through the public research passage.']}
 }
}
