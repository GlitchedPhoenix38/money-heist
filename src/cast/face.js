// Civilian-only facial controls. The exported rig uses vertical local Y,
// horizontal X and forward Z. All offsets are relative to the asset rest pose.
import * as T from 'three'

const profiles=[
 // head width, height, depth; jaw width; nose width, projection
 [.96,1.018,1.01,.93,.91,1.05],
 [1.045,.987,.99,1.08,1.09,.94],
 [1.00,1.00,1.035,1.02,.97,1.13],
 [.975,.995,.975,1.05,1.13,.96],
 [1.03,1.008,1.015,.97,.95,1.00]
]
export function civilianFace(root,d){
 const bones={}
 root.traverse(o=>{if(o.isBone)bones[o.name]=o})
 // Graceful fallback for any older civilian GLB; never touch the masked rig.
 if(!bones.face||!bones.jaw||!bones.nose||!['L','R'].every(n=>
    ['eye','pupil','brow','corner'].every(k=>bones[k+n])))return null
 const [w,h,depth,jawWidth,noseWidth,noseDepth]=profiles[d.style%profiles.length]
 bones.face.scale.set(w,h,depth)
 bones.jaw.scale.x=jawWidth
 bones.nose.scale.set(noseWidth,1,noseDepth)
 const rest={}
 for(const key of ['jaw','eyeL','eyeR','pupilL','pupilR','browL','browR','cornerL','cornerR']){
   const o=bones[key];rest[key]={p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()}
 }
 const tilt=new T.Quaternion(),axisX=new T.Vector3(1,0,0),axisZ=new T.Vector3(0,0,1)
 let t=d.seed*.79,opened=0,raised=0,smile=0,focused=0,gaze=0,lookDown=0,blink=0,wasDistant=false
 const period=3.25+(d.style%7)*.31
 function update(dt,state='idle',detailed=true){
   if(!detailed&&wasDistant)return
   wasDistant=!detailed
   t+=dt
   const portrait=state==='portrait',speaking=state==='speaking'
   const ambient=state==='ambient'&&((t+d.style*.7)%4.8<1.75)
   const alert=state==='alert',curious=state==='curious',work=state==='work'
   const chatting=speaking||ambient
   const animate=detailed&&!portrait
   const damp=(a,b,k=16)=>T.MathUtils.damp(a,b,k,dt)
   const phase=(t+d.style*.27)%period
   const shut=animate?Math.max(0,1-Math.abs(phase-.085)/.085):0
   blink=animate?Math.max(shut,blink*Math.exp(-35*dt)):0
   // Non-lip-synced articulation; pauses and irregular moving syllables.
   const syllable=.38+.62*Math.pow(Math.max(0,Math.sin(t*18+d.seed)),.7)
   opened=damp(opened,animate&&chatting?.018+.087*syllable*(.5+.5*Math.sin(t*7)**2):0,22)
   raised=damp(raised,animate?(alert?.0055:curious?.003:chatting?.0017:0):0)
   focused=damp(focused,animate&&(work||alert)?1:0)
   smile=damp(smile,detailed&&(chatting||state==='listening'||portrait)&&d.kind!=='guard'?.0022:0)
   gaze=damp(gaze,animate&&!alert?.0015*Math.sin(t*1.14+d.seed):0,9)
   lookDown=damp(lookDown,animate&&work?-.0022:0,10)
   if(!detailed){opened=raised=focused=smile=gaze=lookDown=blink=0}
   bones.jaw.quaternion.copy(rest.jaw.q).multiply(tilt.setFromAxisAngle(axisX,opened))
   for(const [n,s] of [['L',-1],['R',1]]){
     const eye=bones['eye'+n],e=rest['eye'+n]
     eye.scale.copy(e.s);eye.scale.y*=Math.max(.065,1-blink*.935)
     const pupil=bones['pupil'+n],p=rest['pupil'+n]
     pupil.position.copy(p.p);pupil.position.x+=gaze;pupil.position.y+=lookDown
     const brow=bones['brow'+n],b=rest['brow'+n]
     brow.position.copy(b.p);brow.position.y+=raised-focused*.0018+(curious&&n==='R'&&animate?.0024:0)
     brow.quaternion.copy(b.q).multiply(tilt.setFromAxisAngle(axisZ,s*(focused*.085-(curious&&animate?.045:0))))
     const corner=bones['corner'+n],c=rest['corner'+n]
     corner.position.copy(c.p);corner.position.y+=smile;corner.position.x+=s*smile*.27
   }
 }
 return {update}
}
