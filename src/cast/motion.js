// Visual-only civilian gait and seated/idle poses. All distances refer to the
// original rig (metres before actor scaling). Navigation and collisions are
// deliberately outside this controller.
import * as T from 'three'

const {clamp,lerp,damp,smoothstep}=T.MathUtils
const L1=.416,L2=.398,MAX_REACH=L1+L2-.003,DUTY=.62
const sides=[['L',-1],['R',1]]

// Sagittal two-link solve: foot target is measured down and forward from hip.
// Positive shin flexion bends the knee; the sole receives a counter-rotation.
function leg(down,forward){
 const length=Math.min(MAX_REACH,Math.max(.16,Math.hypot(down,forward)))
 const knee=Math.acos(clamp((length*length-L1*L1-L2*L2)/(2*L1*L2),-1,1))
 const hip=-Math.atan2(forward,down)-Math.atan2(L2*Math.sin(knee),L1+L2*Math.cos(knee))
 return [hip,knee]
}

export function civilianMotion(root,pose,d){
 let time=d.seed*.9,phase=(d.seed*.173)%1,walk=0,stride=.36
 let seat=['sit','work'].includes(d.action)?1:0
 let work=d.action==='work'?1:0,talk=0
 const height=Math.max(.65,d.height||1),width=Math.max(.65,d.width||1)
 const uniform=d.kind==='guard',dominant=d.style%2===0?1:-1
 return function animate(dt,speed,action,travel){
   if(dt<=0)return
   time+=dt
   // Keep authored seated/desk locations seated even during a talk cue.
   const posture=action==='talk'&&['sit','work'].includes(d.action)?d.action:action
   const sitting=posture==='sit'||posture==='work'
   const moving=!sitting&&speed>.035
   walk=damp(walk,moving?1:0,moving?9:12,dt)
   stride=damp(stride,.34+.2*clamp(speed/1.3,0,1),8,dt)
   seat=damp(seat,sitting?1:0,14,dt)
   work=damp(work,posture==='work'?1:0,9,dt)
   talk=damp(talk,action==='talk'&&!sitting?1:0,8,dt)
   // For a visible civilian advance by actual accumulated path distance, not
   // time spent off-screen or a commanded velocity. Fallback for other callers.
   const walked=Number.isFinite(travel)?Math.max(0,travel):Math.max(0,speed)*dt
   if(!sitting)phase=(phase+walked/(2*stride*width))%1
   const cycle=phase*Math.PI*2,lead=stride*DUTY
   // Keep both supporting feet within the original leg reach at heel strike,
   // then rise slightly through mid-stance; scale only the visual root.
   const drop=L1+L2-Math.sqrt(Math.max(.1,MAX_REACH*MAX_REACH-lead*lead))+.006
   const rootY=(-drop+.012*Math.sin(cycle)**2)*walk+.0016*Math.sin(time*2)*(1-walk)
   root.position.y=lerp(rootY*height,-.333,seat)
   const breathing=.012*Math.sin(time*1.9)
   const sway=.018*Math.sin(time*.83)*(1-walk)
   const gaze=.095*Math.sin(time*.71+d.seed)
   const phrase=Math.pow(Math.max(0,Math.sin(time*1.6+d.seed)),2)
   const emph=.32*phrase*talk*(1-walk)*(1-seat)
   pose('spine',lerp(.018+.06*walk+breathing,.046+.14*work+breathing,seat),
      -.095*walk*Math.cos(cycle)+sway, .018*walk*Math.sin(cycle)+.015*sway)
   pose('head',lerp(-.035-.035*walk+.018*Math.sin(time*1.44),-.023+.18*work,seat),
     gaze*(1-walk)+.033*Math.sin(cycle)*walk,.012*Math.sin(time*.87)*(1-walk))
   for(const [n,s] of sides){
     const q=(phase+(s===1?.5:0))%1
     let z,lift=0,pitch
     if(q<DUTY){
       const u=q/DUTY
       // Support foot travels linearly against the actor's forward travel.
       z=lead*(1-2*u)
       pitch=-.095*(1-smoothstep(u,0,.24))+.12*smoothstep(u,.76,1)
     }else{
       const u=(q-DUTY)/(1-DUTY),smooth=u*u*(3-2*u)
       z=lead*(2*smooth-1)
       lift=(.105+.025*clamp(speed/1.3,0,1))*Math.sin(Math.PI*u)**1.35
       pitch=lerp(.12,-.095,smooth)
     }
     z*=walk;lift*=walk;pitch*=walk
     // The small sole-roll offset avoids forcing the visual shoe through the floor.
     const [hip,knee]=leg(L1+L2+rootY-lift-Math.abs(pitch)*.045,z)
     const seatedHip=-1.52+s*.018*Math.sin(time*.84)
     const seatedKnee=1.59-(seatedHip+1.52)
     pose('thigh'+n,lerp(hip,seatedHip,seat),0,s*lerp(.018,.027,seat))
     pose('shin'+n,lerp(knee,seatedKnee,seat))
     pose('foot'+n,lerp(pitch-hip-knee,-.07,seat))
     // Counter-swing, occasional restrained speech gesture, and low-amplitude
     // alternating desk motions. Preserve the prior seated arm envelope.
     const swing=lead>.001?z/lead:0
     const gest=emph*(s===dominant?1:.28)
     const tap=work*.065*Math.sin(time*7.2+s*1.3)
     const standingArm=(uniform?.045:.085)+.34*swing-.035*walk-gest+
        .014*Math.sin(time*1.3+s)*(1-walk)
     const seatedArm=lerp(-.24,-.51,work)+tap*.36
     pose('arm'+n,lerp(standingArm,seatedArm,seat),0,s*(.025+gest*.26))
     pose('fore'+n,lerp(-.21-.09*walk-.63*gest-.07*Math.max(0,-swing),-1.07+tap,seat))
   }
 }
}
