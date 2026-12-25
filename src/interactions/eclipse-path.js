// Two alternate original artwork trails. The floor is physically safe in
// either light: only following the continuous lit ribbon restores memory.
const floor=-4.5
export const eclipseRoutes=Object.freeze([
 Object.freeze([Object.freeze([[-31.4,floor,-37.5],[-31.4,floor,-34],[-28,floor,-34]]),Object.freeze([[-31.4,floor,-37.5],[-28,floor,-37.5],[-28,floor,-34]])]),
 Object.freeze([Object.freeze([[-28,floor,-34],[-30,floor,-34],[-30,floor,-37.5]]),Object.freeze([[-28,floor,-34],[-28,floor,-37.5],[-30,floor,-37.5]])])
])
const dist=(p,v)=>Math.hypot(p.x-v[0],p.z-v[2])
function segmentDistance(p,a,b){
 const dx=b[0]-a[0],dz=b[2]-a[2],t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[2])*dz)/(dx*dx+dz*dz)))
 return Math.hypot(p.x-a[0]-t*dx,p.z-a[2]-t*dz)
}
export function eclipsePath(level,promise){
 if(![0,1,2].includes(level)||!['light','memory'].includes(promise))throw Error('Invalid eclipse route')
 let stage=0,lane=promise==='light'?0:1,next=1,armed=false,done=false
 const path=()=>eclipseRoutes[Math.min(stage,1)][lane]
 const groundOk=(p,ground)=>ground&&Math.abs(p.y-floor)<.35
 const canSwitch=(p,ground)=>!done&&next===1&&groundOk(p,ground)&&dist(p,path()[0])<.83
 const state=()=>({stage,lane,next,armed,done,name:lane===0?'Light ribbon':'Shadow ribbon',route:path().map(v=>v.slice()),at:(armed?path()[next]??path().at(-1):path()[next-1]).slice()})
 return {state,canSwitch,toggle(p,ground){if(!canSwitch(p,ground))return false;lane=1-lane;return true},tick(p,ground){
   if(done)return state()
   const points=path(),r=[1.2,1.05,.9][level]
   if(!groundOk(p,ground))return state()
   if(!armed){if(dist(p,points[next-1])<.83)armed=true;return state()}
   if(segmentDistance(p,points[next-1],points[next])>r){armed=false;return state()}
   if(dist(p,points[next])<.75){
     if(++next===points.length){stage++;next=1;armed=false;if(stage===2)done=true;else lane=1-lane}
   }
   return state()
 }}
}
