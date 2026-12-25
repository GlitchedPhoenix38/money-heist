import {levels} from '../training/config.js'
import {belowMeridianLandmarks} from '../environment/below-meridian-layout.js'
export function belowMeridianOperation(){
 const guide=belowMeridianLandmarks.find(x=>x.id==='guide').point,carriage=belowMeridianLandmarks.find(x=>x.id==='carriage').point,archive=belowMeridianLandmarks.find(x=>x.id==='archive').point
 const finale=(speaker,line)=>[
  [4,[2.8,-2.88,-37.4],[1.8,-2.31,-38.5],[0,-2.68,-42.2],speaker,line],
  [5,[-22,51,-14],[-19,57,-11],[28,63,43],'vale','The stories of every traveler belong to the city. We helped them find their way home.']]
 return {
  id:'below-meridian',after:'glass-empire',title:'Operation: Below Meridian',
  description:'Explore the dream gallery’s forgotten memory terminus. Help the crew rescue two scattered memories, restore their lights and guide the lost stories home.',
  menu:{number:'07',name:'BELOW MERIDIAN',location:'Meridian / Dream Gallery / Memory Terminus',plan:[
   'Meet the crew and descend to the public dream exhibition','Follow the memory passage and choose a story to restore','Guide both floating memories to the mural together and wait for their reunion']},
  phaseIds:['briefing','descent','passage','restoration','return','debrief'],
  phases:['Briefing','Descent','Passage','Restoration','Return','Debrief'],
  tension:['Calm','Wonder','Reflection','Wonder','Reflection','Finale'],
  levels:levels.map((l,i)=>({...l,count:0,seconds:0,rings:i+2})),bonus:750,
  rate:(run,n)=>n?'S  /  Exceptional':'A  /  Completed',
  objectives:[
   {id:'brief',phase:1,type:'speak',text:'Meet Vale at the Lantern',at:[9.94,0,11.42],line:['vale','A few stories were left behind in the dream gallery. Sable and Lumen are waiting below. Let’s bring them home.']},
   {id:'atrium',phase:1,type:'reach',text:'Enter the Grand Atrium',at:[0,0,-3],line:['vale','The forgotten memory passage is part of the public dream exhibition.']},
   {id:'gallery',phase:1,type:'reach',text:'Descend to the dream gallery',at:[0,-4.5,-27.5],line:['sable','Follow the memory signs to the annex. The gallery is still open.']},
   {id:'guide',phase:2,type:'interact',text:'Read the passage memory guide',prompt:'Read the memory guide',at:guide,model:'Notes',line:['lumen','The dream passage remembers the way. Keep following its lights.']},
   {id:'carriage',phase:2,type:'reach',text:'Find the phantom carriage mural',at:carriage,line:['sable','This painting remembers every traveler who shared a story. Two memories have faded from it.']},
   {id:'choice',phase:2,type:'choice',text:'Choose a story to carry',at:[17.2,-4.5,-31.05],options:['traveler','artist'],
    choicePrompt:'One shared memory belongs to a traveler who watched the river at dawn. The other belongs to the artist who painted the old carriage. Which story will guide the restoration?',
    choiceLabels:{traveler:'Remember the traveler',artist:'Remember the artist'},
    choiceLines:{traveler:['rook','Look for the traveler’s donated postcard.'],artist:['sable','Look for the painted study beside the archive.']}},
   {id:'traveler-note',optional:true,type:'collect',requires:['choice'],until:'fragment-one',when:{choice:'choice',value:'traveler'},text:'Read the traveler’s postcard',at:[16.4,-4.5,-30.2],model:'Letter',value:750},
   {id:'fragment-one',phase:3,type:'collect',text:'Rescue the first fictional memory fragment',at:[17.2,-4.5,-35.0],model:'Notes',value:800,line:['sable','One memory is following your light. Move gently; the archive holds its missing companion.']},
   {id:'archive',phase:3,type:'reach',text:'Visit the forgotten archive',at:archive,line:['lumen','The pages keep the memories together. Awaken the archive to find the missing light.']},
   {id:'artist-note',optional:true,type:'collect',requires:['archive'],until:'archive-rings',when:{choice:'choice',value:'artist'},text:'Read the artist’s donated study',at:[20.6,-4.5,-34.2],model:'Letter',value:750},
   {id:'archive-rings',phase:3,type:'interact',text:'Awaken the archive’s memory light',at:[20.7,-4.5,-35.6],model:'Orbit',line:['lumen','The pages are shining again. The second fragment is ready to return.']},
   {id:'fragment-two',phase:4,type:'collect',text:'Rescue the second fictional memory fragment',at:[20.6,-4.5,-30.0],model:'Notes',value:900,line:['rook','Both memories are now following you. Guide them back to the mural and wait for them together.']},
   {id:'unite',phase:4,type:'interact',text:'Guide both memories home',prompt:'Reunite the memories',at:[17.2,-4.5,-32.5],model:'Star',value:1200,line:['sable','The carriage remembers its travelers and its artist. Thank you.']},
   {id:'return',phase:5,type:'reach',text:'Return through the public gallery passage',at:[0,-4.5,-32.5],line:['vale','The memories are safe. The seal is ready.']},
   {id:'debrief',phase:5,type:'finish',text:'Return the rescued memories at the seal',at:[0,-4.5,-41.65],model:'Sun',value:500}
  ],
  runtime:{spawn:[12.9,.032,12.85],lead:'vale',doorAfter:'brief',
   cast:[['sable',17.8,-4.5,-33.5,Math.PI],['lumen',21,-4.5,-36.4,Math.PI/2]],
   puzzles:{},memoryRescue:true,encounters:{},phaseEntryFilms:{return:'restoration'},actionPhase:-1,finalPhase:5,
   finalObject:'debrief',beaconAt:[0,-4.5,-38],skyline:[0,0,10],skylineShot:1,
   choiceFinale:{objective:'choice',films:{traveler:'finale-traveler',artist:'finale-artist'}}},
  captions:{briefing:'The Lantern / Forgotten stories',arrival:'Meridian / The dream exhibition',restoration:'Memory terminus / Light returned',finale:'Below Meridian / Stories reunited','finale-traveler':'Below Meridian / Traveler memory','finale-artist':'Below Meridian / Artist memory'},
  films:{
   briefing:[[4.5,[11.7,1.7,7.5],[10.7,1.55,8.8],[9.94,1.56,11.42],'vale','Some memories never arrived home. The gallery is waiting for us.']],
   arrival:[[4.2,[7.8,3.3,7.4],[12.2,2.5,9.2],[10.5,1.2,11.4],'vale','Meet Sable in the dream exhibition. Follow the memory passage.']],
   restoration:[[4.5,[19,-2.5,-32.0],[19.3,-2.4,-33.2],[21,-3.1,-35.6],'lumen','The archive is shining. One last fragment waits beside the pages.']],
   finale:finale('vale','Both stories have returned.'),
   'finale-traveler':finale('rook','The traveler’s donated memory shines in the city again.'),
   'finale-artist':finale('sable','The artist and the travelers are remembered together.')
  },
  radio:{brief:['vale','Meet me at the Lantern.'],atrium:['vale','Enter the public exhibition.'],gallery:['sable','Follow the descent into the dream gallery.'],guide:['lumen','Read the guide to awaken the passage.'],carriage:['sable','Follow the lit memory passage to the carriage mural.'],choice:['sable','Choose which memory to carry.'],'fragment-one':['sable','The first fragment is marked near the mural.'],archive:['lumen','The forgotten archive is at the far side of the annex.'],'archive-rings':['lumen','Awaken the pages; the second memory can then follow.'],'fragment-two':['rook','Find the second fragment near the archive.'],unite:['sable','Walk with both memories to the mural. Wait for them to catch up, then let both settle.'],return:['vale','Return through the same public passage.'],debrief:['vale','The gallery seal is waiting.']}
 }
}
