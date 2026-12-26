// Pure original-game locomotion math: no DOM, physics scene, input bindings
// or persistence. Distances are fictional game meters; noise is an abstract
// presentation cue, not a model of real-world stealth.
const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
const speeds=Object.freeze({walk:3.28,run:6.42,crouch:1.54,quiet:1.75,focus:2.35,carry:2,stagger:.85})
const cues=Object.freeze({idle:.42,walk:.42,run:.92,crouch:.15,quiet:.2,focus:.4,carry:.48,stagger:.52,traverse:.32,disabled:0})
export function createLocomotion(){
 let vx=0,vz=0,stamina=1,tired=false,state='idle',noise=0,sprinting=false
 const snapshot=()=>({vx,vz,stamina,tired,state,noise,sprinting})
 function interrupt(){vx=vz=noise=0;sprinting=false;state='idle';return snapshot()}
 function reset({keepStamina=false}={}){
   interrupt();if(!keepStamina){stamina=1;tired=false}
   return snapshot()
 }
 function step(dt,input={}){
   dt=clamp(finite(dt),0,.1)
   if(input.disabled){interrupt();state='disabled';return snapshot()}
   if(!dt)return snapshot()
   const {grounded=true,crouched=false,run=false,slow=false,focus=false,carry=false,stagger=false,traverse=false}=input
   let x=finite(input.x),z=finite(input.z)
   const magnitude=Math.hypot(x,z)
   if(magnitude>1){x/=magnitude;z/=magnitude}
   const moving=magnitude>1e-6
   sprinting=!!(run&&moving&&!crouched&&!focus&&!carry&&!stagger&&!tired)
   stamina=clamp(stamina+dt*(sprinting?-.142:.19),0,1)
   tired=stamina<=0||tired&&stamina<.32
   const gait=stagger?'stagger':crouched?'crouch':carry?'carry':focus?'focus':sprinting?'run':slow?'quiet':'walk'
   state=stagger?'stagger':traverse||!grounded?'traverse':crouched?'crouch':carry?'carry':focus?'focus':moving?gait:'idle'
   const max=speeds[gait],blend=1-Math.exp(-(grounded?12:5)*dt)
   vx+=(x*max-vx)*blend;vz+=(z*max-vz)*blend
   noise=clamp(cues[state]*Math.hypot(vx,vz)/Math.max(.01,max),0,1)
   return snapshot()
 }
 return {step,interrupt,reset}
}
