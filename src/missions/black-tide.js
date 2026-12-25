import {levels} from '../training/config.js'
import {blackTideLandmarks} from '../environment/black-tide-layout.js'
export function blackTideOperation(){
 const terminal=blackTideLandmarks.find(x=>x.id==='terminal').point,beacon=blackTideLandmarks.find(x=>x.id==='beacon').point,quay=blackTideLandmarks.find(x=>x.id==='quay').point
 const finale=(speaker,line)=>[
  [4,[42.8,3.1,.2],[43.4,2.6,-.4],[45,1.5,-2],speaker,line],
  [5,[32,18,10],[26,23,13],[47,1,-4],'vale','The imagined tide is quiet. The visitors and their memories are welcome here.']]
 return {
  id:'black-tide',after:'broken-allegiance',title:'Operation: Black Tide',
  description:'The fictional memory tide has unsettled the waterfront visitors. Listen, choose a protective response and restore the tide beacon and balance the shared light. A bonus countdown adds pressure, never blocks the story.',
  menu:{number:'09',name:'BLACK TIDE',location:'Lantern / Tide Terminal / Waterfront Quay',plan:[
   'Meet the concerned visitors through Rook and choose your response','Awaken the beacon and share light between two shifting memories','Return the restored memories to the terminal reception']},
  phaseIds:['briefing','reception','beacon','quay','restoration','return'],
  phases:['Briefing','Reception','Beacon','Quay','Restoration','Return'],
  tension:['Calm','Reflection','Wonder','Pressure','Reflection','Finale'],
  levels:levels.map((l,i)=>({...l,count:0,seconds:[45,36,28][i],rings:i+2})),bonus:700,
  rate:(run,n)=>n===2?'S  /  Exceptional':n?'A  /  Excellent':'C  /  Completed',
  objectives:[
   {id:'brief',phase:1,type:'speak',text:'Meet Vale at the Lantern',at:[9.94,0,11.42],line:['vale','The waterfront’s imagined tide has disturbed its memories. Let’s help the visitors feel welcome again.']},
   {id:'terminal',phase:1,type:'reach',text:'Arrive at Tide Terminal',at:terminal,line:['rook','The quay path is clear. The memory tide is only an exhibition, but a few visitors are worried.']},
   {id:'listen',phase:1,type:'speak',text:'Hear Rook’s concern for the visitors',at:[42.2,0,-1.5],line:['rook','We can listen to the visitors or share a welcoming message. Both responses respect their choices.']},
   {id:'protection',phase:1,type:'choice',text:'Choose how to support the visitors',at:[43.2,0,-2.0],options:['listen','welcome'],
    choicePrompt:'The exhibition’s fictional tide has worried some visitors. How do you want to support them while the crew restores its memory?',
    choiceLabels:{listen:'Listen to their concerns',welcome:'Share a welcoming artwork'},
    choiceLines:{listen:['rook','A donated note is waiting nearby if you want to hear another memory.'],welcome:['sable','The quay mosaic carries a welcoming story. Look for it when you reach the quay.']}},
   {id:'visitor-note',optional:true,type:'collect',requires:['protection'],until:'beacon',when:{choice:'protection',value:'listen'},text:'Read the visitor’s shared note',at:[42.0,0,-3.0],model:'Letter',value:700},
   {id:'beacon',phase:2,type:'interact',text:'Awaken the fictional tide beacon',at:beacon,model:'Prism',line:['lumen','The memory tide begins its cycle. There is an optional bonus if you balance the two memories before it settles; no hurry otherwise.']},
   {id:'tide-bonus',optional:true,type:'bonus',requires:['beacon'],until:'rings',text:'Settle the tide before the memory fades'},
   {id:'quay',phase:3,type:'reach',text:'Follow the clear path to the quay',at:quay,line:['sable','The mosaic is waiting. The countdown is only for the extra memory bonus.']},
   {id:'welcome-art',optional:true,type:'collect',requires:['quay'],until:'rings',when:{choice:'protection',value:'welcome'},text:'Preserve the waterfront welcome art',at:[51.2,0,-1.1],model:'Notes',value:700},
   {id:'rings',phase:3,type:'interact',text:'Balance the two waterfront memories',at:[49.2,0,-1.2],model:'Orbit',line:['lumen','Both memories share the light. The memory tide has settled. The visitors can choose to enjoy the exhibition again.']},
   {id:'memory',phase:4,type:'collect',text:'Recover the shared waterfront memory',at:[50.6,0,-1.15],model:'Notes',value:1400,line:['sable','One more memory has returned to its home.']},
   {id:'return',phase:5,type:'interact',text:'Return the memory to the terminal board',at:terminal,model:'Star',value:800,line:['rook','Everyone is welcome to share the story at their own pace.']},
   {id:'debrief',phase:5,type:'finish',text:'Finish at the public terminal entrance',at:[40.3,0,-2],model:'Sun',value:400}
  ],
  runtime:{spawn:[12.9,.032,12.85],lead:'vale',doorAfter:'brief',
   cast:[['rook',42.2,0,-1.5,Math.PI],['sable',52.2,0,-1.6,Math.PI],['lumen',48.1,0,-1.8,Math.PI/2]],
   puzzles:{},tideBalance:'rings',timer:{start:'beacon',end:'rings',bonus:'tide-bonus'},
   encounters:{},phaseEntryFilms:{},actionPhase:-1,finalPhase:5,finalObject:'debrief',beaconAt:terminal,skyline:[0,0,10],skylineShot:1,
   choiceFinale:{objective:'protection',films:{listen:'finale-listen',welcome:'finale-welcome'}}},
  captions:{briefing:'The Lantern / A worried waterfront',arrival:'Tide Terminal / The memory tide',finale:'Black Tide / A calm waterfront','finale-listen':'Black Tide / Heard and remembered','finale-welcome':'Black Tide / A welcoming shore'},
  films:{briefing:[[4.5,[11.7,1.7,7.5],[10.7,1.55,8.8],[9.94,1.56,11.42],'vale','The imagined waterfront needs us. Help its visitors and restore their shared stories.']],
   arrival:[[4.5,[40,4,1],[43,4,-.5],[49.5,.8,-5.4],'rook','The tide terminal is open. No one is in danger; the memory is the only thing we need to restore.']],
   finale:finale('vale','The waterfront remembers its visitors.'),'finale-listen':finale('rook','We listened. Each visitor’s concern mattered.'),'finale-welcome':finale('sable','The mosaic welcomes everyone who wants to share its story.')},
  radio:{brief:['vale','Meet me at the Lantern.'],terminal:['rook','The terminal is on the east waterfront avenue.'],listen:['rook','Hear the visitor concerns.'],protection:['rook','Choose the kind response you want to carry.'],beacon:['lumen','Awaken the fictional beacon. The countdown is optional.'],quay:['sable','Follow the clear quay path. The timer never blocks the story.'],rings:['lumen','Share light between both memories. Give the larger crystal priority, then use shared light when both are bright. No deadline.'],memory:['sable','Recover the returned waterfront memory.'],return:['rook','Return the memory to the public board.'],debrief:['vale','The terminal entrance is ready for the debrief.']}
 }
}
