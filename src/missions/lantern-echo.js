import {levels} from '../training/config.js'

// The second operation is part of the same fictional archive story. Its
// route uses the two authored street rooms, atrium and gallery, not a new map.
export function lanternEcho(gallery){
 return {
  id:'lantern-echo',after:'crimson-dawn',title:'Operation: Lantern Echo',
  description:'The sunrise is back, but the night shift has vanished from the city’s memory. Follow their last tram home and restore the names erased from the archive.',
  menu:{number:'02',name:'LANTERN ECHO',location:'Meridian',plan:[
    'Investigate the printer’s last journey from contrasting records','Draw a supported conclusion and open the night register','Quiet the echoes and return the names to Meridian'
  ]},
  phaseIds:['briefing','street-trail','resonance','register','echo-swarm','remembrance'],
  phases:['Briefing','Street trail','Resonance','Register','Echo swarm','Remembrance'],
  tension:['Calm','Calm','Suspense','High tension','Action','Finale'],
  levels:levels.map((l,i)=>({...l,count:[2,4,5][i],seconds:0,rings:i+2})),
  bonus:600,
  rate:(run,n)=>n===2&&run.elapsed<210?'S  /  Exceptional':n===2?'A  /  Excellent':n?'B  /  Good':'C  /  Completed',
  objectives:[
   {id:'witness',phase:1,type:'speak',text:'Meet Vale in Meridian Square',prompt:'Speak with Vale',at:[1.36,0,4.6],line:['vale','The sky remembers us again. But the printers and tram crews have lost their names. Start with the west print room.']},
   {id:'proof',phase:1,type:'interact',text:'Read the west print proof',prompt:'Read the print proof',at:[-22,0,-8.55],radius:1.45,line:['sable','The proof names Iona, the printer of the final edition. The east tram ledger might tell us where she went.']},
   {id:'ticket',optional:true,type:'collect',requires:['proof'],until:'tram',text:'Keep the printer’s ticket',at:[-22,0,-6.75],model:'Letter',value:500,line:['rook','A return ticket. Someone was expecting to come home.']},
   {id:'tram',phase:2,type:'puzzle',text:'Reconstruct Iona’s missing night journey',prompt:'Open the investigation casebook',at:[22,0,-8.55],radius:1.45,model:'Notes',line:['lumen','The proof and tram record agree: Iona took the last tram. Her missing name is in the night register.']},
   {id:'entrance',phase:2,type:'reach',text:'Return to the Grand Atrium',at:[0,0,-3],line:['vale','The doors are open. Take your time with the register.']},
   {id:'register-rings',phase:2,type:'interact',text:'Open the night register using the conclusion',prompt:'Open the restored register',at:[-1.38,0,-14],model:'Orbit',line:['lumen','Iona’s record points to a name plate in the gallery below. We know where to look.']},
   {id:'descent',phase:3,type:'reach',text:'Descend to the Gold Gallery',at:[0,-4.5,-27.5],line:['sable','The typesetter kept a plate of everything that mattered. Find it in the display.']},
   {id:'dedication',optional:true,type:'collect',requires:['descent'],until:'register',text:'Recover the conductor’s postcard',at:[2.22,-4.5,-29.25],model:'Letter',value:800,line:['rook','He wrote, “See you when the city wakes.” Let’s make good on that.']},
   {id:'plate',phase:3,type:'collect',text:'Recover the name plate',at:[-1.62,-4.5,-31],model:'Notes',value:1800,line:['sable','The names are still there. Carry them to the register.']},
   {id:'register',phase:3,type:'interact',text:'Restore the night register',prompt:'Restore the names',at:[0,-4.5,-40.8],model:'Star',line:['lumen','It’s remembering. The archive’s echoes are restless.']},
   {id:'night-echo',phase:4,type:'encounter',text:'Quiet the archive echoes',line:['rook','That’s the last one. Let the names find their way back.']},
   {id:'remembrance',phase:5,type:'finish',text:'Return the names at the seal',at:[0,-4.5,-41.65],model:'Star'}
  ],
  runtime:{
   spawn:[0,.032,10],lead:'vale',doorAfter:'witness',
   puzzles:{tram:'investigation'},
   encounters:{'night-echo':{stage:gallery,angle:Math.PI,afterAngle:0}},
   phaseEntryFilms:{'echo-swarm':'complication'},
   actionPhase:4,finalPhase:5,finalObject:'remembrance',beaconAt:[0,-4.5,-38],
   skyline:[0,0,10],skylineShot:1
  },
  captions:{briefing:'The Lantern    /    A missing memory',arrival:'Meridian Square    /    After sunrise',complication:'Night register    /    Restless echoes',finale:'Remembrance    /    The city wakes'},
  films:{
   briefing:[
    [4.7,[11.9,1.6,6.25],[11.15,1.55,8.1],[11.86,1.56,11.63],'vale','The sunrise returned, but the city can’t remember who stayed awake to print the morning paper.'],
    [4.2,[12.95,1.48,9.3],[12.49,1.59,10.1],[11.75,1.46,12.32],'lumen','Every memory leaves an impression. Follow the last tram, then restore the night register.']
   ],
   arrival:[
    [4.5,[-5,3.6,12],[3,2.2,14],[0,2.25,1.7],'vale','Two rooms, one trail. I’m waiting by the doors.']
   ],
   complication:[
    [3.9,[2.55,-2.3,-36.3],[1.38,-2.48,-37.66],[0,-2.68,-42.2],'rook','The register is awake. Wren, the echoes are coming!']
   ],
   finale:[
    [4,[2.8,-2.88,-37.4],[1.8,-2.31,-38.5],[0,-2.28,-42.3],'sable','A name for every window, a window for every name.'],
    [5,[-22,51,-14],[-19,57,-11],[28,63,43],'vale','Listen. The printers are laughing again. Meridian remembers them all.']
   ]
  },
  radio:{
   proof:['sable','The west print room is beneath the WEST / PRINT ROOM sign. Read the proof inside.'],
   tram:['lumen','Find EAST / TRAM 07. Examine the records, choose a conclusion and pin two pieces of supporting evidence.'],
   entrance:['vale','Back to the square and through the glass doors.'],
   'register-rings':['lumen','Open the register with the conclusion you already established. No second puzzle.'],
   descent:['rook','Follow the restored register one floor down.'],
   plate:['sable','The name plate is on the left side of the gallery.'],
   register:['lumen','Carry the plate to the register at the far end.'],
   remembrance:['rook','Stand on the seal and let the names return.']
  }
 }
}
