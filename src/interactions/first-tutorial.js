// A first-play guide has independent persistence. It never changes campaign,
// rewards, choices or saved checkpoints, even on skip/replay/exit.
export const tutorialKey='meridian.first-tutorial.v1'
export const tutorialSpawn=Object.freeze([0,.032,10])
export const tutorialPoint=Object.freeze([0,0,7.1])
export function tutorialPreference(storage=()=>globalThis.localStorage){
 let complete=false
 try{complete=storage().getItem(tutorialKey)==='complete'}catch{}
 return {get complete(){return complete},finish(){complete=true;try{storage().setItem(tutorialKey,'complete')}catch{}},
   shouldStart(story,hasResume=false){return !complete&&!hasResume&&story?.completed===0&&story.next?.def.id==='crimson-dawn'&&!story.next.saved}}
}
const near=(p,ground)=>ground&&Math.abs(p.y)<.32&&Math.hypot(p.x-tutorialPoint[0],p.z-tutorialPoint[2])<1.05
export function tutorialLesson(yaw,pitch){
 let step=0,airborne=false,done=false
 const names=['Look around','Walk to the practice light','Activate the light','Practice a jump','Begin the story']
 const state=()=>({step,name:names[step],done})
 return {state,near,
   look(nowYaw,nowPitch){if(step===0&&(Math.abs(nowYaw-yaw)>.16||Math.abs(nowPitch-pitch)>.1))step=1;return state()},
   tick(p,ground){
     if(step===1&&near(p,ground))step=2
     if(step===3){
       if(p.y>.22&&!ground)airborne=true
       if(airborne&&ground&&Math.abs(p.y)<.32)step=4
     }
     return state()
   },
   use(p,ground){
     if(!near(p,ground)||done)return false
     if(step===2){step=3;return true}
     if(step===4){done=true;return true}
     return false
   }
 }
}
export function tutorialInstruction(step,touch){
 return (touch?[
   'Drag the scene to look around.',
   'Hold the arrows and approach the gold light.',
   'Tap Use near the light.',
   'Tap Jump, then land safely.',
   'Return to the light and tap Use.'
 ]:[
   'Move your mouse to look around. Or use the left/right arrow keys.',
   'Use W A S D to approach the gold light.',
   'Press E near the light.',
   'Press Space to jump, then land safely.',
   'Return to the light and press E.'
 ])[step]??''
}
