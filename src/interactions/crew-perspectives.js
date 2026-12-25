// Original playable perspective notes. These short responses are transient;
// persistent consequential commitment remains the existing promise choice.
const scenes={
 rook:{role:'rook',at:[14.1,0,10.65],prompt:'Read Rook’s private note',choicePrompt:'As Rook, you remember the people behind the workshop art. What do you want Wren to understand?',
   options:['protect','hope'],choiceLabels:{protect:'Tell Wren that nobody should lose a personal story.',hope:'Explain why the artists’ memories matter to you.'},
   responses:{protect:'Rook shared a promise to protect personal stories.',hope:'Rook shared his hope that every artist will be remembered.'}},
 sable:{role:'sable',at:[13.5,0,8.55],prompt:'Review Sable’s restoration sketch',choicePrompt:'As Sable, you can imagine restoring the shared art without erasing anyone’s own work. What would you say to Wren?',
   options:['consent','credit'],choiceLabels:{consent:'Explain that restoration needs the artists’ consent.',credit:'Explain why every artist’s attribution should survive.'},
   responses:{consent:'Sable shared her plan to ask before restoring the exhibit.',credit:'Sable shared her plan to preserve every artist’s credit.'}}
}
export function perspectiveScene(id){return scenes[id]??null}
export function perspectiveReady(id,role,p,ground){
 const s=perspectiveScene(id)
 return !!s&&role===s.role&&ground&&Math.abs(p.y-s.at[1])<.3&&Math.hypot(p.x-s.at[0],p.z-s.at[2])<1.15
}
export function workshopBranch(choice){
 if(choice==='collaborate')return {at:[-50.8,0,-2],text:'Restore the shared art at the study',prompt:'Assemble the approved print',line:['sable','The shared study is ready to return with the artists’ permission.']}
 if(choice==='reflect')return {at:[-48.1,0,-2],text:'Restore the personal memory at the print sculpture',prompt:'Return the private remembrance',line:['rook','The personal remembrance is ready to go back to its owner.']}
 return null
}
