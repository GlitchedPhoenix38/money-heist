import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
export async function crew(){
 const root=(await new GLTFLoader().loadAsync('./assets/models/wren.glb')).scene
 const bones={}
 root.updateMatrixWorld()
 root.traverse(o=>{
   if(o.isBone)bones[o.name]={o,q:o.quaternion.clone(),world:o.getWorldQuaternion(new T.Quaternion())}
   if(o.isMesh){
    o.frustumCulled=false;o.castShadow=true
    o.material.side=T.DoubleSide
    if(o.material.name==='Crimson'){o.material.roughness=.73}
   }
 })
 const rot=new T.Quaternion(),e=new T.Euler()
 function pose(name,x,y=0,z=0){
  const {o,q,world}=bones[name]
  rot.setFromEuler(e.set(x,y,z))
  o.quaternion.copy(q).multiply(world.clone().invert()).multiply(rot).multiply(world)
 }
 let phase=0,t=0,duck=0,air=0,pace=0,impact=0,turn=0
 function animate(dt,speed,crouch,ground,vy,spin,menu){
   const mix=(a,b)=>T.MathUtils.damp(a,b,13,dt)
   t+=dt;duck=mix(duck,crouch?1:0);air=mix(air,ground?0:1)
   turn=mix(turn,Math.max(-1,Math.min(1,spin)))
   pace=mix(pace,Math.min(1,speed*.58)*(1-air))
   const run=Math.min(1,Math.max(0,(speed-2)/4))
   phase+=dt*(6.4+speed*1.21)
   impact=mix(impact,ground&&vy<-2?1:0)
   const bend=duck*.98+impact*.83
   root.position.y=-.211*bend+.033*pace*Math.cos(2*phase)+.005*Math.sin(t*2)
   pose('spine',.032+run*.21+bend*.39+.012*Math.sin(t*2.1),-.117*pace*Math.sin(phase)+turn*.19,turn*.048)
   pose('head',-.054-run*.16-bend*.28+.023*Math.sin(t*1.6),menu?-.065+.129*Math.sin(t*.61):turn*.28)
   for(let [n,s] of [['L',-1],['R',1]]){
    let swing=s*Math.sin(phase)*pace,lift=Math.max(0,s*Math.cos(phase))*pace
    let stride=.43+run*.37
    pose('thigh'+n,-stride*swing-.24*lift-.81*bend-air*(s===1?.89:.09),0,s*.043)
    pose('shin'+n,.085+lift*(.72+run*.76)+bend*1.49+air*.7)
    pose('foot'+n,-.06-lift*.32-bend*.68)
    pose('arm'+n,stride*swing+.114-.13*bend+air*s*.4,0,s*(.015+air*.47))
    pose('fore'+n,-.218-run*.87-.28*bend-air*.4)
   }
 }
 return {root,animate}
}