import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {canvas} from '../rendering/materials.js'

export async function crew(){
 const root=(await new GLTFLoader().loadAsync('./assets/models/wren.glb')).scene
 const fabric=canvas(128,128,c=>{
   for(let i=0;i<128;i++)for(let j=0;j<128;j++){
    const b=178+Math.random()*45+((i+j)%3===0?32:0)
    c.fillStyle='rgb('+b+','+b+','+b+')';c.fillRect(i,j,1,1)
   }
 })
 fabric.colorSpace=T.NoColorSpace
 root.traverse(o=>{
  if(!o.isMesh)return
  o.frustumCulled=false;o.castShadow=true;o.material.side=T.DoubleSide
  if(['Crimson','Cordura','Piping'].includes(o.material.name)){
   const p=o.geometry.attributes.position,uv=[]
   for(let i=0;i<p.count;i++)uv.push((p.getX(i)+p.getZ(i)*.48)*3.8,p.getY(i)*3.8)
   o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   Object.assign(o.material,{map:fabric,roughnessMap:fabric,bumpMap:fabric,bumpScale:.003,roughness:.83})
  }
 })
 return skeleton(root)
}

// Apply rotations in the character's rest space, independent of glTF bone axes.
export function skeleton(root,seed=0){
 const bones={},rot=new T.Quaternion(),e=new T.Euler()
 root.updateMatrixWorld()
 root.traverse(o=>{
   if(o.isBone){
    const world=o.getWorldQuaternion(new T.Quaternion())
    bones[o.name]={o,q:o.quaternion.clone().multiply(world.clone().invert()),world}
   }
 })
 function pose(name,x,y=0,z=0){
  const {o,q,world}=bones[name]
  o.quaternion.copy(q).multiply(rot.setFromEuler(e.set(x,y,z))).multiply(world)
 }
 let ready=0,tilt=0,phase=0,t=seed,duck=0,air=0,pace=0,impact=0,turn=0,run=0,wasAir=false
 function animate(dt,speed,crouch,ground,vy,spin,menu,action=''){
   const mix=(a,b)=>T.MathUtils.damp(a,b,14,dt)
   t+=dt;duck=mix(duck,Number(crouch));air=mix(air,ground?0:1)
   turn=mix(turn,T.MathUtils.clamp(spin,-1,1))
   pace=mix(pace,Math.min(1,speed*.93)*(1-air))
   run=mix(run,T.MathUtils.clamp((speed-1.9)/4,0,1))
   // One phase per stride, integrated from actual displacement after collision.
   phase+=dt*speed*Math.PI/(.67+.93*run-.21*duck)
   if(wasAir&&ground&&vy<-2)impact=1
   impact=T.MathUtils.damp(impact,0,9,dt);wasAir=!ground
   const sit=action==='sit'||action==='work',work=action==='work',talk=action==='talk'
   const kit=action?.kit,down=kit&&!action.hp?Math.min(1,action.fade*1.6):0
   const charge=kit?Math.sin(Math.PI*action.charge/kit.charge):0
   const hit=kit?action.hurt:0
   ready=mix(ready,kit&&(action.aim||action.ready||action.trigger||action.tap)?1:0)
   tilt=mix(tilt,kit?T.MathUtils.clamp(action.pitch,-.54,.74):0)
   const bend=duck*(1-down)+impact*.53+down*1.36
   const lean=.025+run*.248+bend*.57+.013*Math.sin(t*2.1)+(work?.18:0)-hit*.51+down*.32
   root.position.y=(sit?-.333:-.374*bend)+pace*(.023*Math.cos(phase*2)-.021)+.003*Math.sin(t*2)
   pose('spine',lean,(-.126*pace*Math.sin(phase)+turn*.18)*(1-ready)+ready*.04*(action?.sideSign||1),turn*.065+.019*pace*Math.sin(phase))
   pose('head',-.038-run*.18-bend*.34+ready*tilt*.61+down*.44+.026*Math.sin(t*1.73)+(talk?.058*Math.sin(t*6):0)+(work?.185:0),menu?-.059+.132*Math.sin(t*.61):turn*.26+.17*Math.sin(t*.91)*(1-pace)*(1-ready))
   for(let [n,s] of [['L',-1],['R',1]]){
    const sway=s*Math.sin(phase)*pace,swing=sway*(kit?action.forward:1),lift=Math.max(0,s*Math.cos(phase))*pace
    const stride=.42+run*.47-duck*.12
    const shin=.068+lift*(.66+run*.78)+bend*1.91+air*.81
    pose('thigh'+n,sit?-1.52:-stride*swing-.24*lift-1.076*bend-air*(s===1?1.03:.12),0,s*(.027+.13*duck+.069*ready)+(kit?action.side*sway*.4:0))
    pose('shin'+n,sit?1.59:shin)
    pose('foot'+n,sit?-.07:-.068-lift*.42-bend*.834+swing*stride*.83)
    if(kit){
      const right=s===-action.sideSign,hold=right?1:action.slot===2?.93:action.slot===1?.54:.19
      const raise=ready*hold
      const swap=Math.sin(action.swap*Math.PI/.37)
      const idle=stride*swing*.47-.15-.12*run
      const weight=action.slot*.09
      const flex=right?.52+weight:.39+weight
      const upper=T.MathUtils.lerp(idle,-1.18+weight+tilt*.59-lean,raise)
      pose('arm'+n,upper+swap*.83+charge*.54+down*.47,-s*charge*.31,
        s*(.055+.12*run+.15*down-.034*raise)-(!right?raise*.55*action.sideSign:0))
      pose('fore'+n,-flex-.52*run*(1-ready)-charge*1.06+raise*(.13+tilt*.41-action.kick*.37)+down*.43)
      continue
    }
    const gesture=talk&&s===1?.48+.22*Math.sin(t*4.2):0
    pose('arm'+n,sit?(work?-.51:-.24):stride*swing+.089-.29*bend+air*s*.44-gesture,0,s*(.025+air*.44+.08*duck+gesture*.22))
    pose('fore'+n,sit?-1.07+(work?.078*Math.sin(8*t+s):0):-.21-run*.91-.42*bend-air*.51-gesture)
   }
 }
 return {root,animate}
}