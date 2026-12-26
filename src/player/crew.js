import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {canvas} from '../rendering/materials.js'
import {attachCrewDetails} from './crew-detail.js'
import {civilianMotion} from '../cast/motion.js'

export async function crew(){
 const root=(await new GLTFLoader().loadAsync('./assets/models/wren.glb')).scene
 // Repeatable twill with a coarser cross-weave for the harness.
 function weave(webbing){
   const texture=canvas(128,128,c=>{
     const image=c.createImageData(128,128),pixels=image.data
     for(let y=0;y<128;y++)for(let x=0;x<128;x++){
       const offset=(y*128+x)*4
       const thread=webbing?((x>>2)+(y>>1))&1:((x+y)&7)<4
       const grain=((x*37+y*59+x*y*7)&15)-8
       const value=(webbing?187:204)+(thread?17:-10)+grain
       pixels[offset]=pixels[offset+1]=pixels[offset+2]=value
       pixels[offset+3]=255
     }
     c.putImageData(image,0,0)
   })
   texture.colorSpace=T.NoColorSpace
   return texture
 }
 const fabric=weave(false),webbing=weave(true)
 root.traverse(o=>{
  if(!o.isMesh)return
  o.frustumCulled=false;o.castShadow=true;o.material.side=T.DoubleSide
  if(['Crimson','Cordura','Piping'].includes(o.material.name)){
   const p=o.geometry.attributes.position,uv=[]
   for(let i=0;i<p.count;i++)uv.push((p.getX(i)+p.getZ(i)*.48)*3.8,p.getY(i)*3.8)
   o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   const cloth=o.material.name==='Cordura'?webbing:fabric
   Object.assign(o.material,{map:cloth,roughnessMap:cloth,bumpMap:cloth,bumpScale:o.material.name==='Cordura' ? .0028 : .0015,roughness:o.material.name==='Cordura' ? .88 : .79})
  }else if(o.material.name==='Mask'){o.material.roughness=.29;o.material.metalness=.62;o.material.envMapIntensity=.88}
 })
 attachCrewDetails(root)
 return skeleton(root,0,true)
}

// Apply rotations in the character's rest space, independent of glTF bone axes.
export function skeleton(root,seed=0,player=false,civilian=null){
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
 const npc=!player&&civilian?civilianMotion(root,pose,civilian):null
 let ready=0,tilt=0,phase=0,t=seed,duck=0,air=0,pace=0,impact=0,turn=0,run=0,wasAir=false,carryPose=0,staggerPose=0
 function animate(dt,speed,crouch,ground,vy,spin,menu,action='',travel){
   // Opt-in only for unmasked civilian world actors. Player, crew, portraits
   // and any equipment-driven pose continue through the existing animation.
   if(npc&&!menu&&!action?.kit){npc(dt,speed,action,travel);return}
   const mix=(a,b)=>T.MathUtils.damp(a,b,14,dt)
   t+=dt;duck=mix(duck,Number(crouch));air=mix(air,ground?0:1)
   turn=mix(turn,T.MathUtils.clamp(spin,-1,1))
   pace=mix(pace,Math.min(1,speed*.93)*(1-air))
   run=mix(run,T.MathUtils.clamp((speed-1.9)/4,0,1))
   // One phase per stride, integrated from actual displacement after collision.
   // Only the player receives every physics step. Crowd poses are updated
   // at variable intervals, so retain their independent animation cycle.
   if(!player||ground||action?.kit)phase+=dt*speed*Math.PI/(.67+.93*run-.21*duck)
   if(wasAir&&ground&&vy<-2)impact=1
   impact=T.MathUtils.damp(impact,0,9,dt);wasAir=!ground
   const sit=action==='sit'||action==='work',work=action==='work',talk=action==='talk'
   const kit=action?.kit,down=kit&&!action.hp?Math.min(1,action.fade*1.6):0
   carryPose=mix(carryPose,Number(!kit&&action==='carry'));staggerPose=mix(staggerPose,Number(!kit&&action==='stagger'))
   const charge=kit?Math.sin(Math.PI*action.charge/kit.charge):0
   const hit=kit?action.hurt:0
   ready=mix(ready,kit&&(action.aim||action.ready||action.trigger||action.tap)?1:0)
   tilt=mix(tilt,kit?T.MathUtils.clamp(action.pitch,-.54,.74):0)
   const bend=duck*(1-down)+impact*.53+down*1.36
   const groundedTurn=player&&!kit&&!sit&&!menu&&ground?turn*pace:0
   const lean=.025+run*.248+bend*.57+carryPose*.075+staggerPose*.16+.013*Math.sin(t*2.1)+(work?.18:0)-hit*.51+down*.32
   root.position.y=(sit?-.333:-.374*bend)+pace*(.023*Math.cos(phase*2)-.021)+.003*Math.sin(t*2)
   pose('spine',lean,(-.126*pace*Math.sin(phase)+turn*.18)*(1-ready)+ready*.04*(action?.sideSign||1),turn*.065+.036*groundedTurn+.019*pace*Math.sin(phase))
   pose('head',-.038-run*.18-bend*.34+ready*tilt*.61+down*.44+.026*Math.sin(t*1.73)+(talk?.058*Math.sin(t*6):0)+(work?.185:0),menu?-.059+.132*Math.sin(t*.61):turn*.26-.08*groundedTurn+.17*Math.sin(t*.91)*(1-pace)*(1-ready))
   // Blend toward linear stance travel to limit sinusoidal foot drift.
   // Blend out for jumping, crouching and combat to retain authored poses.
   const plant=player&&!kit&&!menu&&ground?pace*(1-duck)*(1-air)*(1-run):0
   const wave=Math.sin(phase),cycle=Math.cos(phase)
   const linear=plant?2*Math.asin(T.MathUtils.clamp(wave,-1,1))/Math.PI:wave
   for(let [n,s] of [['L',-1],['R',1]]){
    const sway=s*wave*pace,swing=sway*(kit?action.forward:1),lift=Math.max(0,s*cycle)*pace
    const stance=plant*T.MathUtils.smoothstep(-s*cycle,0,.28)
    const legSwing=T.MathUtils.lerp(swing,s*linear*pace,stance)
    const stride=.42+run*.47-duck*.12
    const shin=.068+lift*(.66+run*.78)+bend*1.91+air*.81
    pose('thigh'+n,sit?-1.52:-stride*legSwing-.24*lift-1.076*bend-air*(s===1?1.03:.12),0,s*(.027+.13*duck+.069*ready)+(kit?action.side*sway*.4:0))
    pose('shin'+n,sit?1.59:shin)
    // Settle the sole as weight transfers and lift the toe during recovery.
    const ankle=-.068-lift*.42-bend*.834+legSwing*stride*(.83+.17*stance)
    pose('foot'+n,sit?-.07:ankle-plant*lift*.085)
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
    const armSettle=player&&!kit&&!sit&&!menu&&ground ? .015*Math.sin(t*2.1+s*.8)*(1-pace) : 0
    pose('arm'+n,sit?(work?-.51:-.24):T.MathUtils.lerp(stride*swing+.089-.29*bend+air*s*.44-gesture+armSettle,-.68,carryPose)+staggerPose*.24,0,s*(.025+air*.44+.08*duck+gesture*.22+carryPose*.12+staggerPose*.2))
    pose('fore'+n,sit?-1.07+(work?.078*Math.sin(8*t+s):0):T.MathUtils.lerp(-.21-run*.91-.42*bend-air*.51-gesture,-1.03,carryPose)-staggerPose*.2)
   }
 }
 function resetLocomotion(crouched=false,grounded=true){
   ready=tilt=pace=impact=turn=run=carryPose=staggerPose=0
   duck=Number(crouched);air=grounded?0:1;wasAir=!grounded
   animate(0,0,crouched,grounded,0,0,false,null)
 }
 return {root,animate,resetLocomotion,setPlayer(active){if(!civilian)player=!!active}}
}