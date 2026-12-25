import * as T from 'three'
// A fictional memory carriage is a visual prop, not a vehicle simulator.
// Its checked arrival is an ordinary on-foot checkpoint after the interactive ride;
// no player rides a moving physics collider or interacts with real rail controls.
export function transitPlan(def,route){
 const raw=def.runtime?.transit
 if(raw===undefined)return null
 const fail=()=>{throw Error('Invalid fictional transit plan')}
 if(!raw||typeof raw!=='object')fail()
 const {boarding,film,start,end,arrival,yaw}=raw,i=route.findIndex(o=>o.id===boarding),next=route[i+1]
 const vector=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)
 if(typeof film!=='string'||!film||i<0||route[i].type!=='interact'||!next||next.phase===route[i].phase||!vector(start)||!vector(end)||!vector(arrival)||!Number.isFinite(yaw)||
    def.runtime.phaseEntryFilms?.[def.phaseIds[next.phase]]!==film||!Array.isArray(def.films?.[film])||!def.films[film].length||
    !def.films[film].every(shot=>Array.isArray(shot)&&Number.isFinite(shot[0])&&shot[0]>0)||Math.hypot(end[0]-start[0],end[2]-start[2])<.1)fail()
 const duration=def.films[film].reduce((n,s)=>n+s[0],0)
 if(!Number.isFinite(duration)||duration>60)fail()
 return Object.freeze({boarding,film,start:Object.freeze([...start]),end:Object.freeze([...end]),arrival:Object.freeze([...arrival]),yaw,duration})
}
export function memoryTram(scene){
 const root=new T.Group(),geometry=new T.BoxGeometry(1,1,1),wheel=new T.CylinderGeometry(1,1,1,16)
 const materials={body:new T.MeshStandardMaterial({color:0x2b5260,transparent:true,opacity:.9}),
    trim:new T.MeshStandardMaterial({color:0xcaa26b,metalness:.3,roughness:.45}),
    glass:new T.MeshStandardMaterial({color:0x9fc7bd,emissive:0x557b76,emissiveIntensity:.45,transparent:true,opacity:.62}),
    frame:new T.MeshStandardMaterial({color:0x172837}),light:new T.MeshBasicMaterial({color:0xffe0a1})}
 function box(key,x,y,z,w,h,d){const m=new T.Mesh(geometry,materials[key]);m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);return m}
 box('frame',0,.35,0,5.5,.35,1.7);box('body',0,1.18,0,5.2,1.45,1.75);box('trim',0,.72,0,5.31,.09,1.81);box('trim',0,1.92,0,5.55,.14,1.92);box('frame',0,2.06,0,4.9,.17,1.5)
 for(const z of [-.89,.89]){
   for(const x of [-1.8,-.9,0,.9,1.8]){box('frame',x,1.46,z,.74,.65,.06);box('glass',x,1.46,z*1.04,.6,.5,.04)}
   box('trim',0,1.02,z,4.9,.045,.065)
 }
 for(const x of [-2.64,2.64]){box('frame',x,1.46,0,.08,.68,1.23);box('glass',x*1.012,1.46,0,.045,.55,1.06);for(const z of [-.55,.55])box('light',x,0.83,z,.1,.19,.19)}
 for(const x of [-1.72,1.72])for(const z of [-.8,.8]){const m=new T.Mesh(wheel,materials.frame);m.rotation.x=Math.PI/2;m.position.set(x,.28,z);m.scale.set(.31,.12,.31);root.add(m)}
 scene.add(root);root.visible=false
 const a=new T.Vector3(),b=new T.Vector3();let elapsed=0,duration=1,still=false
 function stop(){root.visible=false;elapsed=0}
 function start(plan,reduced=false){a.fromArray(plan.start);b.fromArray(plan.end);duration=plan.duration;elapsed=0;still=!!reduced;root.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x);root.visible=true;root.position.copy(a).lerp(b,still?.5:0)}
 function tick(dt){if(!root.visible||!Number.isFinite(dt)||dt<=0)return;elapsed=Math.min(duration,elapsed+dt);const u=still?.5:elapsed/duration;root.position.copy(a).lerp(b,u*u*(3-2*u))}
 function seek(progress,reduced=still){if(!root.visible||!Number.isFinite(progress))return;still=!!reduced;const u=still?.5:Math.max(0,Math.min(1,progress));root.position.copy(a).lerp(b,u*u*(3-2*u))}
 function dispose(){stop();root.removeFromParent();geometry.dispose();wheel.dispose();Object.values(materials).forEach(m=>m.dispose())}
 return {start,tick,seek,stop,dispose,get active(){return root.visible},root,subject:{p:root.position,rig:{visible:true}}}
}
