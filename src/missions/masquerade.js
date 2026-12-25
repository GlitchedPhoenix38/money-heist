import {levels} from '../training/config.js'
import {masqueradeLandmarks} from '../environment/masquerade-layout.js'

export function masqueradeOperation(){
 const invitation=masqueradeLandmarks.find(x=>x.id==='invitation').point,mask=masqueradeLandmarks.find(x=>x.id==='mask').point,portrait=masqueradeLandmarks.find(x=>x.id==='portrait').point
 const finale=(speaker,line)=>[
   [4,[-48.6,2.4,10.1],[-48.9,2.3,9.1],[-49.8,1.45,7.15],speaker,line],
   [5,[-22,51,-14],[-19,57,-11],[28,63,43],'vale','No story is worth taking away from the person who tells it. Meridian will remember.']]
 return {
  id:'masquerade',after:'phantom-express',title:'Operation: Masquerade',
  description:'Visit the Rose Salon exhibition with the crew. A lost attribution has divided the artists; listen, reach an agreement with the artists and choose a respectful way to return the stories. No combat.',
  menu:{number:'05',name:'MASQUERADE',location:'Lantern / Rose Court / Rose Salon',plan:[
   'Join the public reception and listen to the artists','Choose a record, collect a clue and resolve a misunderstanding','Hear the artists’ wishes and confirm the agreed restoration']},
  phaseIds:['briefing','reception','exhibition','conversation','restoration','return'],
  phases:['Briefing','Reception','Exhibition','Conversation','Restoration','Return'],
  tension:['Calm','Wonder','Reflection','Reflection','Wonder','Finale'],
  levels:levels.map((l,i)=>({...l,count:0,seconds:0,rings:i+2})),bonus:650,
  rate:(run,n)=>n?'S  /  Exceptional':'A  /  Completed',
  objectives:[
   {id:'brief',phase:1,type:'speak',text:'Meet Vale at the Lantern',at:[9.94,0,11.42],line:['vale','Rose Salon is hosting an exhibition. The artists have lost a few memories, and they asked us for help.']},
   {id:'reception',phase:1,type:'reach',text:'Arrive at the Rose Court reception',at:invitation,line:['vale','We are guests here. Listen to the stories the artists choose to share.']},
   {id:'mask',phase:2,type:'speak',text:'Ask Sable about the ceremonial masks',at:mask,line:['sable','The masks honor the artists. A shared catalogue and a private remembrance both have a place here.']},
   {id:'record',phase:2,type:'choice',text:'Choose how to preserve the memory',at:[-48.25,0,7.75],options:['catalogue','letter'],
    choicePrompt:'One memory belongs in a public art catalogue; another was given as a personal letter. Which one will you preserve in this exhibit?',
    choiceLabels:{catalogue:'Restore the public catalogue',letter:'Return the private letter'},
    choiceLines:{catalogue:['sable','The shared catalogue is marked beside the masks.'],letter:['rook','A private letter belongs to its author. Find the copy near the portrait.']}},
   {id:'catalogue-clue',optional:true,type:'collect',requires:['record'],until:'portrait',when:{choice:'record',value:'catalogue'},text:'Read the exhibition catalogue',at:[-48.5,0,9.15],model:'Notes',value:650},
   {id:'portrait',phase:3,type:'reach',text:'Visit the portrait with Rook',at:portrait,line:['rook','Someone worries the exhibition might display a memory without permission. We can listen and clarify the mistake.']},
   {id:'letter-clue',optional:true,type:'collect',requires:['portrait'],until:'clarify',when:{choice:'record',value:'letter'},text:'Read the donated remembrance note',at:[-49.1,0,11.45],model:'Letter',value:650},
   {id:'clarify',phase:3,type:'choice',text:'Resolve the misunderstanding',at:[-48.5,0,13.6],options:['listen','review'],
    choicePrompt:'A contributor is worried their private story could be displayed. Both responses respect their consent. How do you want to make things right?',
    choiceLabels:{listen:'Listen first and honor their wishes',review:'Review the exhibit together'},
    choiceLines:{listen:['rook','We will honor the wishes of every contributor.'],review:['sable','We can review the exhibit together and ask before including a memory.']}},
   {id:'constellation',phase:4,type:'puzzle',text:'Convene the artists and agree on the restoration',prompt:'Open the artists’ table',at:[-49.4,0,12.8],model:'Notes',line:['lumen','Everyone has a voice in the exhibition. We have an arrangement the contributors agreed to.']},
   {id:'return',phase:5,type:'interact',text:'Return the restored exhibition record',at:[-49.2,0,9.1],model:'Notes',value:1600,line:['sable','Thank you. The artists have their own stories again.']},
   {id:'debrief',phase:5,type:'finish',text:'Return to the Rose Court reception',at:invitation,model:'Sun',value:400}
  ],
  runtime:{spawn:[12.9,.032,12.85],lead:'vale',doorAfter:'brief',
   cast:[['sable',-49.8,0,7.15,Math.PI/2],['rook',-48.1,0,12.65,Math.PI/2],['lumen',-50.55,0,12.75,Math.PI/2]],
   puzzles:{constellation:'salon-council'},encounters:{},phaseEntryFilms:{},
   actionPhase:-1,finalPhase:5,finalObject:'debrief',beaconAt:invitation,skyline:[0,0,10],skylineShot:1,
   choiceFinale:{objective:'record',films:{catalogue:'finale-catalogue',letter:'finale-letter'}}},
  captions:{briefing:'The Lantern / An invitation',arrival:'Meridian / A public reception',finale:'Masquerade / Stories returned','finale-catalogue':'Masquerade / Shared art','finale-letter':'Masquerade / Personal remembrance'},
  films:{
   briefing:[[4.5,[11.7,1.7,7.5],[10.7,1.55,8.8],[9.94,1.56,11.42],'vale','The artists of Rose Salon have a request. Let us help them remember.']],
   arrival:[[4.5,[-40.2,3.1,9.5],[-43,2.6,9.25],[-45.5,1.7,7.75],'sable','The Rose Salon welcomes every visitor. Meet me by the masks.']],
   finale:finale('vale','The exhibition is ready.'),
   'finale-catalogue':finale('sable','The catalogue is ready for the artists who agreed to share their art.'),
   'finale-letter':finale('rook','The letter has been returned to its author. Some stories belong to just one person.')
  },
  radio:{brief:['vale','Meet me at the Lantern.'],reception:['sable','Rose Court is on the west avenue. The reception is open.'],mask:['sable','Come through the open reception door and meet me by the masks.'],record:['sable','Choose how you want to preserve the memory.'],portrait:['rook','Meet me by the portrait.'],clarify:['rook','Hear out the contributor. Both replies honor their wishes.'],constellation:['lumen','Speak to Celia, Nadiya and Tarin. Respect each contributor’s wishes before confirming the restoration.'],return:['sable','Return the exhibition record inside the salon.'],debrief:['vale','The reception is ready for your debrief.']}
 }
}
