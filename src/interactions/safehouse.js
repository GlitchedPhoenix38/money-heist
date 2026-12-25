import {latticeGame} from './lattice.js'
// The Lantern is a safe exploration hub. Preparation is a session-only
// briefing preference, not a reward, bypass, purchase or save mutation.
export const preparations=Object.freeze([
 Object.freeze({id:'archive',title:'Archive notes',text:'Sable · Read the exhibits and their original symbols. The story can be understood without collecting every optional note.'}),
 Object.freeze({id:'crew',title:'Crew check-in',text:'Vale · Talk to each crew member and use their separate perspectives. Return to Wren before entering an operation.'}),
 Object.freeze({id:'foundry',title:'Foundry practice',text:'Lumen · Practice the fictional energy equipment at the Foundry and use the existing accessibility settings.'})
])
export const lanternSpawns=Object.freeze([[12.9,.032,12.85],[9.02,.032,11.42],[14.95,.032,11.52],[14.86,.032,9.36]].map(p=>Object.freeze(p)))
export function lanternNear(hero,enabled){
 const p=hero?.p
 return !!(enabled&&hero?.ground&&!hero.crouch&&p&&Math.abs(p.y)<.25&&p.x>8.2&&p.x<15.6&&p.z>8&&p.z<13.45)
}
export function safehouse(story=null,trail=null,rewards=null){
 let chosen=null
 const lattice=latticeGame()
 return {story,trail,rewards,lattice,get choice(){return chosen},choose(id){const next=preparations.find(p=>p.id===id);if(!next)return false;chosen=next;return true},reset(){chosen=null;lattice.reset()}}
}
