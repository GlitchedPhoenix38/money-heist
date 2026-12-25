import {levels} from '../training/config.js'

export const dawn={
 id:'crimson-dawn',title:'Operation: Crimson Dawn',
 description:'Meridian’s dream archive has swallowed the city’s first sunrise. Play as Wren and steal it back before the last witness forgets.',
 phaseIds:['briefing','arrival','resonance','collection','echo-swarm','extraction'],
 phases:['Briefing','Arrival','Resonance','Collection','Echo swarm','Extraction'],
 tension:['Calm','Calm','Suspense','High tension','Action','Finale'],
 levels:levels.map((l,i)=>({...l,count:[2,3,5][i],seconds:[60,38,24][i],rings:i+2})),
 bonus:600,
 rate:(run,n)=>n===2&&run.elapsed<180?'S  /  Exceptional':n===2||n===1&&run.elapsed<180?'A  /  Excellent':n?'B  /  Good':'C  /  Completed',
 objectives:[
  {id:'vale',phase:1,type:'speak',text:'Meet Vale in Meridian Square',prompt:'Speak with Vale',at:[1.36,0,4.6],line:['vale','That glow inside? My father painted it from memory. Bring it home, Wren.']},
  {id:'atrium',phase:1,type:'reach',text:'Enter the Grand Atrium',at:[0,0,-3],line:['lumen','I built a Prism that plays with light. Try it under the chandelier.']},
  {id:'prism',phase:2,type:'puzzle',text:'Match the Prism symbols',at:[1.47,0,-8],model:'Prism',prompt:'Play Prism',line:['lumen','Those notes belong together. Now tune the rings until they all face up.']},
  {id:'tide',phase:2,type:'puzzle',text:'Align the energy rings',at:[-1.38,0,-14],model:'Orbit',prompt:'Tune the rings',line:['sable','The exhibition is downstairs. Look for fragments hovering between the cases.']},
  {id:'tempo',optional:true,type:'bonus',requires:['prism'],until:'tide',text:'Tune before the last beat'},
  {id:'gallery',phase:3,type:'reach',text:'Descend to the Gold Gallery',at:[0,-4.5,-27.5],line:['rook','See that paper? My tram ticket used to have that same little sun on it.']},
  {id:'notes',phase:3,type:'collect',text:'Collect the sky notes',at:[-1.62,-4.5,-30],model:'Notes',value:750},
  {id:'gold',phase:3,type:'collect',text:'Collect the solar ingots',at:[1.64,-4.5,-33],model:'Ingots',value:1250},
  {id:'jewel',phase:3,type:'collect',text:'Collect the evening star',at:[-1.6,-4.5,-36],model:'Star',value:1500,line:['sable','The astrolabe is the artist’s signature. There’s only one like it.']},
  {id:'dial',phase:3,type:'collect',text:'Collect the astrolabe',at:[1.68,-4.5,-38.7],model:'Orbit',value:2000},
  {id:'letter',optional:true,type:'collect',requires:['gallery'],until:'sun',text:'Find the lost letter',at:[2.22,-4.5,-29.25],model:'Letter',value:900,line:['vale','That’s his handwriting. “For all the kids who sleep through dawn.”']},
  {id:'sun',phase:3,type:'interact',text:'Lift the dawn core',prompt:'Lift the dawn core',at:[0,-4.5,-40.8],model:'Sun',line:['rook','The archive is dreaming up company. Watch the pulsing rings!']},
  {id:'echo',phase:4,type:'encounter',text:'Clear the echo drones',line:['lumen','Silence. Beautiful. Carry the core back into the light.']},
  {id:'seal',phase:5,type:'finish',text:'Extract the sunrise at the seal',at:[0,-4.5,-41.65],model:'Sun'}
 ]
}

// Seconds, camera start and end, look target, speaker and line
export const films={
 briefing:[
  [4.7,[11.9,1.6,6.25],[11.15,1.55,8.1],[11.86,1.56,11.63],'vale','Yesterday my father forgot what sunrise looked like. Today the whole square did.'],
  [4.2,[12.95,1.48,9.3],[12.49,1.59,10.1],[11.75,1.46,12.32],'lumen','Meridian’s dream archive caught the light. I can make it sing again.'],
  [3.8,[12.4,1.67,10],[12.67,1.59,10.5],[14.04,1.55,11.5],'rook','I promised the night shift a view. No pressure.'],
  [3.9,[12.3,1.6,10.9],[12.48,1.53,10.27],[13.92,1.48,9.36],'sable','Four fragments, one core. Wren, let’s steal back the dawn.']
 ],
 arrival:[
  [4.5,[-5,3.6,12],[3,2.2,14],[0,2.25,1.7],'vale','Meridian Square. I’m by the glass doors.']
 ],
 complication:[
  [3.9,[2.55,-2.3,-36.3],[1.38,-2.48,-37.66],[0,-2.68,-42.2],'rook','The painting just blinked. Wren, turn around! Echo swarm!']
 ],
 finale:[
  [4,[2.8,-2.88,-37.4],[1.8,-2.31,-38.5],[0,-2.28,-42.3],'sable','Every scratch in the gold is a street. Look, they’re lighting up.'],
  [5,[-22,51,-14],[-19,57,-11],[28,63,43],'vale','He remembers. He just called to tell me the sky is on fire. Thank you, Wren.']
 ]
}
