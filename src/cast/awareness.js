// Fictional social reaction state, independent of the renderer. Only the
// existing theatrical steward cues feed it; it does not lock exploration,
// change checkpoints, or represent real security procedures.
export function createAwareness(){
 const s={state:'calm',value:0,hold:0}
 function reset(){s.state='calm';s.value=s.hold=0}
 function update(dt,cue){
   s.hold=Math.max(0,s.hold-dt)
   // Preserve the original jump reaction and its three-second settling cue.
   if(cue==='startled'){s.hold=3;s.value=1}
   const curious=cue==='curious'
   const target=s.hold>1.7?1:
     Math.max(curious ? .38 : 0,s.hold>0 ? .20+.80*s.hold/1.7 : 0)
   const delta=target-s.value
   // Frame-time-based bounded progress, without overshoot or render/LOD dependence.
   s.value+=Math.sign(delta)*Math.min(Math.abs(delta),dt*(delta>0?1.8:.9))
   if(target===0&&s.value<.015)s.value=0
   s.state=s.hold>1.7?'alert':s.hold>0?'returning':
     curious?'curious':s.value>0?'returning':'calm'
 }
 return Object.assign(s,{update,reset})
}
