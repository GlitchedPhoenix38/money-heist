import {belowMeridian,gallerySideWall} from './below-meridian-layout.js'
import {architect} from './architect-layout.js'
import {interiors,stackHeight} from './interiors.js'
import * as T from 'three'
export function bank(b){
 const {m,put,box,solid,round,cyl,shadow,emblem,sign,plant,zone,physics,scene}=b
 zone('lobby')
 // The atrium
 solid(m.ivory,0,7,-15,32,.32,30)
 solid(m.marble,0,-.16,-8,32,.32,16)
 for(let s of [-1,1]){
   solid(m.marble,9*s,-.16,-23,14,.32,14)
   solid(m.ivory,s*16,3.5,-15,.32,7,30)
   solid(m.glass,s*9,3.5,0,14,7,.18)
   box(m.onyx,s*9,.18,0,14,.36,.36)
   for(let i=2;i<=16;i+=2)box(m.black,s*i,3.5,0,.11,7,.29)
   for(let z of [-5,-13,-24]){
    let x=s*6
    put(cyl,m.onyx,x,3.5,z,1.18,7,1.18)
    physics.box(x,3.5,z,1.06,7,1.06)
    shadow(x,0,z,3,3)
    for(let i=0;i<20;i++)box(m.bronze,x+.59*Math.cos(i*.314),3.5,z+.59*Math.sin(i*.314),.032,7,.032)
    for(let y of [.16,.36,6.37,6.59])put(cyl,m.bronze,x,y,z,1.4,.14,1.4)
   }
   for(let i=1;i<=15;i++){
    let x=s*i
    box(m.wood,x,6.76,-15,.91,.15,30)
    if(i%3===0)box(m.warm,x,6.66,-15,.057,.069,29)
   }
   for(let x of [2.24,2.41,7.86,14.99])box(m.bronze,x*s,.005,-15,.048,.008,30)
   box(m.onyx,s*2.32,.003,-15,.13,.005,30)
   // Waiting areas
   for(let z of [-4,-9]){
    let x=s*11
    shadow(x,0,z,5,2.66)
    physics.box(x,.52,z,3.61,1.04,1.11)
    put(round,m.sofa,x,.37,z,3.58,.47,1.08)
    for(let j of [-1,0,1]){
     put(round,m.sofa,x+j*1.04,.78,z+(z===-4?.43:-.43),1.03,.76,.28)
     for(let u of [-1,1]){
       put(cyl,m.bronze,x+j*1.04+.21*u,.844,z+(z===-4?.286:-.286),.029,.018,.029,0,Math.PI/2)
       box(m.wood,x+j*1.04,.574,z+u*.43,.967,.013,.018)
     }
     put(round,m.sofa,x+j*1.04,.587,z,1.02,.23,.87)
    }
    for(let a of [-1,1]){
      put(round,m.sofa,x+a*1.67,.65,z,.28,.61,1.055)
      box(m.bronze,x+a*1.48,.11,z,.086,.22,.8)
    }
   }
   table(s*11,-6.5,.465,2.5,1.22);plant(s*14.37,0,-5,1.4);plant(s*3.22,0,-2)
   let x=s*4.2
   solid(m.wood,x,.54,-11,3.81,1.08,1.58)
   box(m.onyx,x,1.11,-11,4.07,.14,1.81)
   for(let i=-16;i<=16;i++)box(m.bronze,x+i*.112,.56,-10.196,.032,.89,.063)
   box(m.warm,x,.135,-10.149,3.75,.042,.053)
   monitor(x,-11,1.18)
   box(m.onyx,x,.623,-10.115,2.02,.38,.038)
   sign('R E C E P T I O N',x,.62,-10.084,1.74,.162)
   for(let k=0;k<3;k++){
    box(m.ivory,x+1.19,1.208+k*.052,-10.94,.43,.048,.29,k*.12)
    box(m.black,x+1.19,1.229+k*.052,-10.94,.44,.009,.309,k*.12)
   }
   put(cyl,m.bronze,x-1.23,1.27,-10.97,.118,.19,.118)
   for(let k=0;k<4;k++)put(cyl,m.black,x-1.26+k*.02,1.396,-10.966,.012,.133,.012,0,k*.088)
   for(let z of [-4,-9]){
    for(let k of [-1,1])put(round,m.wood,s*11+k*1.15,.836,z,.438,.439,.162,0,z===-4?.19:-.19,k*.29)
   }
   shadow(x,0,-11,6.7,3.55)
   // Glass partitions and corridors
   solid(m.glass,s*11.9,2.3,-14,8.2,4.6,.1)
   for(let z of [-15,-20,-24,-29])solid(m.glass,s*7.8,2.3,z,.1,4.6,z===-15||z===-29?2:4)
   solid(m.wood,s*11.9,2.3,-22,8.2,4.6,.18)
   solid(m.wood,s*12,5.7,-22,8.4,2.2,16)
   for(let z of [-14,-16,-18,-20,-22,-24,-26,-28,-30])box(m.black,s*7.8,2.31,z,.15,4.62,.143)
   for(let i=0;i<5;i++)box(m.black,s*(7.8+2*i),2.31,-14,.134,4.62,.152)
   for(let y of [.08,1.29,4.48]){
    box(m.bronze,s*11.93,y,-14,8.22,.069,.132)
    for(let z of [-15,-20,-24,-29])box(m.bronze,s*7.8,y,z,.139,.069,z===-15||z===-29?2:4)
   }
   sign(s===1?'BOARDROOM':'PRIVATE OFFICES',s*11.9,5.37,-13.95,4.4,.53)
   table(s*12,-18,.793,2.01,4.54)
   // Presentation display and recessed lighting
   box(m.bronze,s*12,2.39,-21.83,5.39,2.79,.11)
   box(m.black,s*12,2.39,-21.75,5.32,2.72,.11)
   sign('M E R I D I A N     /     Q 4',s*12,3.24,-21.67,3.38,.24)
   for(let j=0;j<31;j++){
    const h=.23+.039*j+.23*Math.sin(j*.77)+.09*Math.cos(j*5)
    box(j%4?m.bronze:m.warm,s*12-2.241+j*.15,1.34+h/2,-21.672,.091,h,.01)
   }
   for(let j of [-1,1]){
    box(m.warm,s*12+j*2.37,4.56,-18,.06,.04,7.32)
    box(m.bronze,s*12+j*.84,3.99,-18,.023,1.22,.023)
   }
   box(m.black,s*12,3.38,-18,2.43,.17,.41)
   box(m.warm,s*12,3.28,-18,2.385,.035,.38)
   plant(s*14.96,0,-20.78)
   for(let k=-1;k<=1;k++){
    box(m.onyx,s*12+.51,.876,-18+k*1.32,.41,.041,.31)
    put(cyl,m.ivory,s*12+.48,.989,-18.34+k*1.32,.094,.234,.094)
   }
   for(let j=-1;j<=1;j++)for(let a of [-1,1]){
    chair(s*12+a*1.54,-18+j*1.32,a)
    if(s<0)monitor(s*12,-18+j*1.32,.86)
   }
   for(let i=0;i<4;i++){
    let x=s*(9.24+1.67*i)
    solid(m.black,x,1.23,-28,1.59,2.46,.7)
    for(let j=0;j<5;j++){
     box(m.steel,x,j*.45+.27,-27.62,1.54,.41,.064)
     box(m.black,x,j*.45+.26,-27.566,.28,.051,.074)
    }
   }
   sign(s>0?'STORAGE':'MAINTENANCE',s*11.99,3.09,-29.68,4,.46)
   solid(m.onyx,s*2.12,.54,-23,.21,1.08,14)
   box(m.bronze,s*2.12,1.1,-23,.23,.08,14)
   box(m.warm,s*2.12,1,-23,.249,.025,14)
   box(m.steel,s*4.82,1.73,-29.73,3.76,3.46,.34)
   box(m.black,s*4.82,1.73,-29.52,.041,3.46,.12)
   sign('▲   01   ▼',s*4.82,3.94,-29.74,1.41,.4)
 }
 solid(m.onyx,0,3.5,-30,32,7,.42)
 solid(m.onyx,0,4.76,-20,4.25,4.1,.32)
 emblem(0,5.24,-19.757,1.34)
 sign('G O L D    G A L L E R Y',0,3.77,-19.79,3.49,.395)
 sign('↓   B 1   ↓',0,3.24,-19.79,1.83,.329)
 for(let x=-15;x<=15;x+=1.5)box(m.stone,x,.008,x===0?-8:-15,.009,.004,x===0?16:30)
 for(let z=-1.5;z>-30;z-=1.5){
   for(let s of [-1,1])box(m.stone,9*s,.008,z,14,.004,.012)
   if(z>-16)box(m.stone,0,.008,z,4,.004,.012)
 }
 for(let i=0;i<5;i++){
   let ring=new T.Mesh(new T.TorusGeometry(1.38+i*.275,.047,8,72),i%2?m.bronze:m.warm)
   ring.rotation.x=Math.PI/2;ring.position.set(0,4.19+i*.46,-8);scene.add(ring)
 }
 function monitor(x,z,y){
   box(m.steel,x,y+.2,z,.088,.4,.11)
   box(m.black,x,y+.44,z,.835,.483,.075)
   box(m.facade,x,y+.44,z-.044,.78,.43,.012)
   for(let i=0;i<6;i++)box(i===0?m.warm:m.steel,x-.13+i*.013,y+.58-i*.041,z-.053,.339+i*.031,.012,.005)
   for(let i=0;i<3;i++)box(m.steel,x,y+.044,z-.31-i*.053,.56,.009,.013)
   put(round,m.black,x+.47,y+.035,z-.369,.089,.048,.142)
   box(m.black,x,y+.02,z-.367,.62,.04,.232)
 }
 function table(x,z,y,w,d){
  solid(m.wood,x,y,z,w,.119,d)
  shadow(x,0,z,w*1.58,d*1.76)
  for(let a of [-1,1])box(m.bronze,x+a*w*.39,y/2,z,.085,y,d*.86)
  box(m.marble,x,y+.075,z,.39,.04,.27)
 }
 function chair(x,z,a){
  put(round,m.sofa,x,.54,z,.724,.21,.69)
  put(round,m.sofa,x+a*.322,.84,z,.171,.74,.69)
  put(cyl,m.steel,x,.26,z,.117,.52,.117)
  put(cyl,m.black,x,.053,z,.61,.072,.61)
  put(cyl,m.bronze,x,.098,z,.49,.026,.49)
  for(let s of [-1,1]){
    box(m.bronze,x+.09*a,.649,z+s*.326,.041,.31,.038)
    put(round,m.sofa,x,.795,z+s*.326,.527,.068,.071)
  }
  physics.box(x,.54,z,.674,1.08,.64)
 }
 solid(m.glass,0,5.14,0,4,3.72,.146)
 box(m.bronze,0,3.33,0,4,.145,.318)
 const panels=[]
 for(let s of [-1,1]){
  let g=new T.Group();scene.add(g)
  function part(mat,x,y,w,h,d){
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,0);g.add(mesh)
  }
  part(m.glass,0,1.65,2,3.3,.125)
  for(let a of [-1,1])part(m.bronze,a*.957,1.65,.085,3.3,.193)
  part(m.bronze,0,.14,2,.28,.192)
  part(m.bronze,0,1.27,2,.061,.193)
  part(m.bronze,-s*.79,1.48,.055,.87,.35)
  panels.push({s,g,c:physics.box(s,1.65,0,2,3.3,.19)})
  g.position.x=s
 }
 zone('gallery')
 // Inlaid ribs and suspended gallery luminaires
 for(const z of [-27.6,-32.5,-37.5,-42.3]){
   for(const s of [-1,1]){
     if(s<0?(z<architect.gateFar||z>architect.gateNear):(z<belowMeridian.gateFar||z>belowMeridian.gateNear)){box(m.bronze,s*9.67,-2.33,z,.24,4.33,.16)
     box(m.warm,s*9.53,-2.33,z,.03,3.96,.066)}
     box(m.bronze,s*5,-.42,z,9.87,.084,.09)
     box(m.warm,s*4.8,-.497,z,3.7,.041,.042)
     for(let i=0;i<5;i++)box(m.bronze,s*(2.25-i*.1),-4.484,z,.037,.009,.49,Math.PI/4*s)
   }
 }
 // Steps share a smooth ramp collider
 const bottom=-4.5
 physics.box(0,-2.395,-20.92,4.04,.33,11.04,-Math.atan(.45))
 for(let i=0;i<25;i++){
  let z=-16.2-i*.4,y=-(i+.5)*.18
  box(m.onyx,0,y-.11,z,4,.22,.4)
  box(m.bronze,0,y,z+.195,4,.023,.021)
  for(let a of [-1,1])box(m.warm,a*1.84,y+.004,z,.17,.014,.027)
 }
 for(let s of [-1,1]){
  solid(m.wood,s*2.17,-2.25,-20.97,.32,4.5,10.06)
  gallerySideWall(s,(...args)=>solid(m.onyx,...args))
  solid(m.onyx,s*6,-2.25,-26,8,.32+4.2,.25)
  for(let i=0;i<30;i++){const z=-26.6-i*.58;if(s<0?(z<architect.gateFar||z>architect.gateNear):(z<belowMeridian.gateFar||z>belowMeridian.gateNear))box(m.bronze,s*9.81,-2.25,z,.2,4.48,.066)}
  for(let z of [-30,-35,-40]){
   let x=s*5
   solid(m.onyx,x,-3.94,z,3.69,1.12,2.18)
   box(m.warm,x,-3.37,z,3.74,.04,2.21)
   for(let a of [-1,1])for(let q of [-1,1])box(m.bronze,x+a*1.84,-2.86,z+q*1.09,.024,1,.024)
   box(m.bronze,x,-2.355,z,3.74,.015,2.22)
   box(m.onyx,x,-2.34,z,3.69,.022,2.16)
   for(const a of [-1,1])box(m.bronze,x+a*1.78,-3.92,z+1.095,.043,1.02,.018)
   sign(s>0?'AU   /   MERIDIAN RESERVE':'ARCHIVES   /   FIRST SERIES',x,-3.83,z+1.105,2.51,.193)
   solid(m.glass,x,-2.86,z,3.7,.98,2.2)
   for(let i=-4;i<=4;i++)for(let j=-2;j<=2;j++)for(let k=0;k<stackHeight(i);k++){
     put(round,s===1?m.gold:m.ivory,x+i*.377,-3.276+k*.148,z+j*.355,.33,.144,.25)
     if(s===-1)box(m.bronze,x+i*.377,-3.201+k*.148,z+j*.355,.07,.01,.25)
   }
  }
 }
 for(let s of [-1,1]){
  box(m.bronze,s*2.54,-4.49,-35,.051,.017,18)
  for(let i=0;i<7;i++)box(m.bronze,s*(2.68+i*.97),-2.25,-43.71,.1,4.48,.15)
 }
 for(let i=0;i<10;i++)box(m.bronze,0,-2.39,-43.037,.039,3.2,.053,0,0,i*Math.PI/10)
 put(cyl,m.black,0,-2.39,-42.966,1.55,.157,1.55,0,Math.PI/2)
 solid(m.onyx,0,-4.66,-35,20,.32,18)
 solid(m.onyx,0,-2.25,-44,20,4.5,.32)
 solid(m.black,0,-.16,-35,20,.32,18)
 for(let x=-9;x<=9;x+=3)box(m.warm,x,-.34,-35,.059,.052,17.9)
 for(let i=0;i<7;i++)put(cyl,[m.steel,m.black,m.bronze,m.onyx,m.steel,m.black,m.bronze][i],0,-2.39,-43.72+i*.076,3.99-i*.35,.17,3.99-i*.35,0,Math.PI/2)
 for(let i=0;i<32;i++){
  let t=i*Math.PI/16
  put(cyl,m.bronze,Math.sin(t)*1.86,-2.39+Math.cos(t)*1.86,-43.59,.103,.18,.103,0,Math.PI/2)
 }
 emblem(0,-2.39,-42.855,1.016)
 physics.box(0,-2.39,-43.56,4,4,.91)
 interiors(b)
 return panels
}