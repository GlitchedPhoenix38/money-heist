import {levels} from '../training/config.js'
import {dawnwaterLandmarks} from '../environment/dawnwater-layout.js'

// The Phantom Express is a memory of a fantasy tram, not a simulated rail vehicle.
export function phantomExpress(gallery){
 const mosaic=dawnwaterLandmarks.find(x=>x.id==='river-mosaic').point,pavilion=dawnwaterLandmarks.find(x=>x.id==='glassleaf').point
 const finale=(speaker,line)=>[
  [4,[2.8,-2.88,-37.4],[1.8,-2.31,-38.5],[0,-2.68,-42.2],speaker,line],
  [5,[-22,51,-14],[-19,57,-11],[28,63,43],'vale','Meridian remembers the journey. Tomorrow, the river will shine again.']]
 return {
  id:'phantom-express',after:'silent-vault',title:'Operation: Phantom Express',
  description:'Follow an impossible memory carriage from Meridian Square to Dawnwater Walk, collect the garden’s memories and return its lost colors to the dream archive.',
  menu:{number:'04',name:'PHANTOM EXPRESS',location:'Meridian / Dawnwater Walk / Dream Archive',plan:[
   'Choose a memory and stabilize three images during the moving carriage ride','Follow the garden’s river mosaic and glassleaf sculpture','Restore the river colors in the archive and settle its imaginary echoes']},
  phaseIds:['briefing','boarding','memory-ride','archive','echo-swarm','return'],
  phases:['Briefing','Boarding','Dawnwater','Archive','Echo swarm','Return'],
  tension:['Calm','Wonder','Reflection','Reflection','Echoes','Finale'],
  levels:levels.map((l,i)=>({...l,count:[2,3,4][i],seconds:0,rings:i+2})),bonus:650,
  rate:(run,n)=>n&&run.elapsed<280?'S  /  Exceptional':n?'A  /  Excellent':'C  /  Completed',
  objectives:[
   {id:'lantern-brief',phase:1,type:'speak',text:'Meet Vale at the Lantern',at:[9.94,0,11.42],line:['vale','The garden has forgotten its colors. An old phantom carriage can take our memory there.']},
   {id:'memory-choice',phase:1,type:'choice',text:'Choose a memory to carry',at:[12.55,0,11.9],options:['river','garden'],
    choicePrompt:'The carriage can carry a memory of the river mosaic or a memory of the garden sculpture. Which one should return with us?',
    choiceLabels:{river:'Remember the river',garden:'Remember the garden'},
    choiceLines:{river:['sable','Look for a blue tile when we reach Dawnwater.'],garden:['rook','Look for a little bronze leaf near the pavilion.']}},
   {id:'board-memory',phase:1,type:'interact',text:'Ride the phantom memory carriage',prompt:'Begin the memory ride',at:[22,0,-8.55],radius:1.45,model:'Letter',line:['vale','The images held together. Dawnwater is waiting.']},
   {id:'mosaic',phase:2,type:'reach',text:'Find the Dawnwater river mosaic',at:mosaic,line:['sable','Every tile recalls a different stretch of our river.']},
   {id:'river-tile',optional:true,type:'collect',requires:['mosaic'],until:'pavilion',when:{choice:'memory-choice',value:'river'},text:'Preserve the blue river tile',at:mosaic,model:'Notes',value:650,line:['sable','One little tile can hold an entire river.']},
   {id:'pavilion',phase:2,type:'reach',text:'Visit the Glassleaf Pavilion',at:pavilion,line:['rook','The bronze leaves still remember the summer.']},
   {id:'garden-leaf',optional:true,type:'collect',requires:['pavilion'],until:'colors',when:{choice:'memory-choice',value:'garden'},text:'Preserve a garden illustration',at:pavilion,model:'Letter',value:650,line:['rook','The garden has its memory back.']},
   {id:'colors',phase:2,type:'interact',text:'Reunite the two colors at the pavilion',at:[48.3,0,13.95],model:'Orbit',line:['lumen','The colors are ready to return to the archive.']},
   {id:'atrium',phase:3,type:'reach',text:'Return to the Grand Atrium',at:[0,0,-3],line:['vale','The city will remember what we found.']},
   {id:'gallery',phase:3,type:'reach',text:'Descend to the dream archive',at:[0,-4.5,-27.5],line:['sable','The last color is waiting in the gallery.']},
   {id:'restore',phase:3,type:'interact',text:'Restore the archive’s river colors',at:[0,-4.5,-40.8],model:'Orbit',value:1900,line:['lumen','The colors are returning, with a few restless echoes.']},
   {id:'echo',phase:4,type:'encounter',text:'Quiet the imaginary river echoes',line:['rook','The colors are holding. Return the memory to the seal.']},
   {id:'return',phase:5,type:'finish',text:'Return the memory at the seal',at:[0,-4.5,-41.65],model:'Sun'}
  ],
  runtime:{spawn:[12.9,.032,12.85],lead:'vale',doorAfter:'lantern-brief',puzzles:{},
   encounters:{echo:{stage:gallery,angle:Math.PI,afterAngle:0}},phaseEntryFilms:{'memory-ride':'transit','echo-swarm':'complication'},
   transit:{boarding:'board-memory',film:'transit',start:[18,0,5],end:[32,0,5],arrival:[39.5,.032,7.5],yaw:-Math.PI/2},
   actionPhase:4,finalPhase:5,finalObject:'return',beaconAt:[0,-4.5,-38],skyline:[0,0,10],skylineShot:1,
   choiceFinale:{objective:'memory-choice',films:{river:'finale-river',garden:'finale-garden'}}},
  captions:{briefing:'The Lantern / A vanished color',arrival:'Meridian / Before the journey',transit:'Phantom Express / A dream of the city',complication:'Dream archive / River echoes',finale:'Phantom Express / A new morning','finale-river':'Phantom Express / River memory','finale-garden':'Phantom Express / Garden memory'},
  films:{
   briefing:[[4.6,[11.7,1.7,7.5],[10.7,1.55,8.8],[9.94,1.56,11.42],'vale','Dawnwater’s colors have faded, but we can remember them.']],
   arrival:[[4.3,[7.8,3.3,7.4],[12.2,2.5,9.2],[10.5,1.2,11.4],'rook','Choose what the garden means to you before we go.']],
   transit:[[5,[15,12,21],[21,12,22],[23,1,5],'vale','A memory carriage passes through a city of light.'],[5,[25,12,22],[34,12,21],[31,1,5],'sable','There, beyond the square: Dawnwater Walk.']],
   complication:[[4,[2.55,-2.3,-36.3],[1.38,-2.48,-37.66],[0,-2.68,-42.2],'lumen','The archive remembers the river. Let the last echoes settle.']],
   finale:finale('vale','The colors have returned.'),
   'finale-river':finale('sable','We remember the river, tile by tile.'),
   'finale-garden':finale('rook','We remember the garden, leaf by leaf.')
  },
  radio:{'lantern-brief':['vale','Meet me at the Lantern.'],'memory-choice':['rook','Choose a memory to carry.'],'board-memory':['sable','Look for the marked dream carriage memory at the East Tram Shelter.'],mosaic:['sable','The river mosaic is in Dawnwater Walk.'],pavilion:['rook','Follow the garden around the basin to the pavilion.'],colors:['lumen','Bring the remembered colors together at the pavilion.'],atrium:['vale','Return to the public exhibition.'],gallery:['sable','The dream archive holds the missing colors.'],restore:['lumen','Restore the river colors.'],return:['rook','Return the memory at the seal.']}
 }
}
