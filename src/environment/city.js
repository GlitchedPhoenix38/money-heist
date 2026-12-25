import {arcades} from './arcades.js'
import {citySideBoundary} from './city-limits.js'
import {highStreet,streetDetails} from './streets.js'
import * as T from 'three'
import {skyline} from './skyline.js'
import {canvas,rand} from '../rendering/materials.js'
export function city(b){
 const {zone,m,put,box,solid,round,cyl,ball,shadow,emblem,sign,physics}=b
 const tower=skyline(b)
 zone('city')
 solid(m.asphalt,0,-.27,14,110,.52,50)
 physics.box(0,-.26,-32,34,.5,4)
 for(let s of [-1,1])physics.box(s*16.5,-.26,-20.5,1,.5,19)
 solid(m.asphalt,-37,-.27,-22,40,.52,50);solid(m.asphalt,37,-.27,-22,40,.52,50)
 for(const a of [-1,1]){
  citySideBoundary(physics,a)
  physics.box(0,2,a===1?34:-33,84,5,.25)
  for(let i=-7;i<=7;i++){
   let w=7+rand()*11,h=14+rand()*52,z=a*(40+rand()*14)
   tower(i*11,z,w,h,13,i+11*a)
   // Move only the distant towers behind the two new districts. Keep all random draws.
   const sideX=a*(49+rand()*8)
   tower(a===-1&&(i===-2||i===-1||i===0||i===1)?sideX-17:a===1&&(i===-2||i===-1||i===0||i===1)?sideX+17:sideX,i*12,16,h*.9,12,i+9*a)
   tower(16*i,a*73,14,h*1.64,17,i+7*a,false)
  }
 }
 highStreet(b)
 streetDetails(b)
 arcades(b)
 // Plinth and surrounding pavement
 for(let i=-12;i<12;i++)for(let j=-16;j<7;j++){
   if(Math.abs(i+.5)<8&&j<0&&j>=-15)continue
   box(m.stone,i*2+1,-.058,j*2+1,1.985,.116,1.985)
 }
 for(let i=-22;i<=22;i++){
  box(m.ivory,i*2,0,14,.0+1.98,.075,.28)
  box(m.paint,i*2,.004,15,2,.014,.11)
  if(i%3===0)box(m.paint,i*2,.004,22,3,.014,.14)
  if(Math.abs(i)<=4)box(m.paint,i,.004,21,.5,.016,10)
  for(let a of [-1,1])if(i%3===0)box(m.paint,a*30,.003,i*2,.13,.015,3)
 }
 for(let a of [-1,1]){
  for(let z of [-28,-15,-2,10])tree(a*21,z)
  for(let x of [6,18]){
   put(cyl,m.black,a*x,.464,8.26,.474,.928,.474)
   for(let h of [.12,.75,.915])put(cyl,m.steel,a*x,h,8.26,.481,.032,.481)
   physics.box(a*x,.464,8.26,.47,.92,.47)
   shadow(a*x,0,8.26,1.4,1.4)
  }
  for(let x of [6.9,12.88]){
   box(m.onyx,a*x,2.37,.235,1.69,3.4,.112)
   box(m.bronze,a*x,2.37,.306,1.603,3.303,.044)
   box(m.black,a*x,2.37,.343,1.55,3.25,.047)
   emblem(a*x,2.96,.401,.865)
   sign('G O L D',a*x,2.1,.394,1.19,.325)
   sign('THE COLLECTION',a*x,1.777,.394,1.25,.156)
   sign('GALLERY    /    B1',a*x,1.15,.394,1.25,.128)
  }
  for(let x of [8,16]){
   tree(a*x,10)
   const l=a===1&&x===16?18.25:a*(x-3)
   put(cyl,m.black,l,2.64,13,.118,5.28,.118);put(cyl,m.black,l,.35,13,.29,.7,.29)
   box(m.black,l,5.27,13.68,.18,.15,1.6);box(m.white,l,5.18,14,.17,.045,.92)
   physics.box(l,2.5,13,.22,5,.22)
   for(let i=0;i<7;i++)box(m.wood,a*x,.47,7+i*.085,2.65,.078,.076)
   for(let i=0;i<4;i++)box(m.wood,a*x,.62+i*.125,6.96,2.65,.106,.08)
   for(let j of [-1,1])box(m.black,a*x+j,.45,7.25,.09,.9,.61)
   physics.box(a*x,.5,7.25,2.65,1,.65);shadow(a*x,0,7.25,4,1.7)
  }
  for(let x=3;x<21;x+=2.4){
   put(cyl,m.black,a*x,.43,4.4,.225,.86,.225)
   put(cyl,m.bronze,a*x,.79,4.4,.23,.042,.23)
   physics.box(a*x,.43,4.4,.225,.86,.225);shadow(a*x,0,4.4,.98,.7)
  }
 }
 function tree(x,z){
  physics.box(x,1.5,z,.52,3,.52)
  shadow(x,0,z,6,5)
  box(m.black,x,.01,z,1.67,.035,1.67)
  put(cyl,m.bark,x,1.87,z,.28,3.74,.28)
  for(let i=0;i<8;i++)put(cyl,m.bark,x+.56*Math.cos(i),3.43,z+.56*Math.sin(i),.101,2,.101,-i,0,-.65)
  for(let i=0;i<160;i++){
   let a=i*2.4,r=rand()**.5*2
   put(b.plane,leaves[i%3],x+Math.sin(a)*r,(x>6&&z===10?5.68:4.45)+rand()*2-r*.59,z+Math.cos(a)*r,1.19+rand()*.64,1.21+rand()*.61,1,a,i*.28,i*.67)
  }
 }
 function car(x,z,side,color){
   const paint=m.p(color,.18,.64)
   paint.envMapIntensity=1.36
   physics.box(x,.71,z,4.62,1.42,1.96);shadow(x,0,z,7.5,3.4)
   put(round,paint,x,.596,z,4.64,.68,1.94)
   put(round,m.black,x,.265,z,4.37,.11,1.91)
   for(let d of [-1,1]){
    box(m.black,x-.18*side,1.169,z+d*.879,.036,.49,.022)
    box(m.black,x-.18*side,.608,z+d*.975,.015,.53,.01)
    box(m.steel,x,.374,z+d*.966,2.21,.026,.022)
    box(m.ivory,x+d*2.344,.491,z,.017,.118,.421)
    for(let j=0;j<5;j++)box(m.steel,x+d*2.339,.462+j*.043,z,.012,.008,1.01)
    for(let s of [-1,1]){
     box(paint,x+s*1.119-.18*side,1.155,z+d*.852,.083,.557,.048,0,0,s*.291)
     put(cyl,m.black,x+s*1.51,.367,z+d*1.126,.168,.018,.168,0,Math.PI/2)
    }
   }
   put(round,m.facade,x-.18*side,1.018,z,2.94,.83,1.747)
   put(round,paint,x-.18*side,1.415,z,2.34,.114,1.57)
   for(let a of [-1,1]){
    box(m.black,x+a*2.315,.543,z,.029,.25,1.14)
    put(round,paint,x+1.71*side,.891,z+a*.42,1.02,.115,.711)
    put(round,m.black,x+side*2.314,.31,z+a*.756,.089,.12,.395)
    box(m.steel,x+.84*side,1.103,z+a*1.12,.179,.075,.028)
    box(m.black,x,.781,z+a*.971,4.35,.016,.018)
    for(let j=-2;j<=2;j++)box(m.steel,x+side*2.334,.707+j*.029,z+a*.65,.023,.014,.35)
    box(m.steel,x,.89,z+a*.966,4.16,.034,.03)
    box(paint,x-.21*side,1.14,z+a*.87,.113,.525,.03)
    put(round,paint,x+.96*side,1.091,z+a, .27,.14,.24)
    for(let d of [-1,1]){
     let X=x+1.51*d,Z=z+a*.959
     put(cyl,m.black,X,.367,Z,.741,.237,.741,0,Math.PI/2)
     put(cyl,m.steel,X,.367,Z+a*.127,.494,.03,.494,0,Math.PI/2)
     put(cyl,m.black,X,.367,Z+a*.15,.426,.028,.426,0,Math.PI/2)
     put(cyl,m.steel,X,.367,Z+a*.17,.123,.018,.123,0,Math.PI/2)
     for(let i=0;i<5;i++)box(m.steel,X,.367,Z+a*.166,.032,.462,.016,0,0,i*.628)
     put(round,d===side?m.white:m.red,x+d*2.296,.732,z+a*.619,.058,.144,.503)
     box(m.steel,x+d*.64,.824,z+a*.98,.208,.028,.024)
    }
   }
 }
 for(let [x,z,c] of [[-10,16.9,0x9aa5a8],[9,16.9,0x183040],[18,16.9,0x6e1519],[-17,27,0x25303c],[10,27,0xd9d4ba],[23,27,0x313945]])car(x,z,z>20?-1:1,c)
 zone('tower')
 box(m.facade,0,16.1,-15,32,18,30)
 for(let i=0;i<6;i++){
  for(let j=0;j<4;j++){
   let y=7.2+i*3+j*.17
   box(j===0?m.bronze:m.black,0,y,-15,32.7,.119,30.7)
  }
 }
 for(let a of [-1,1]){
  for(let i=0;i<16;i++){
   box(m.steel,a*(i+.5),16,.044,.078,18,.16)
   box(m.black,a*16.09,16,-i*2,.19,18,.15)
   if(i%3===0)box(m.bronze,a*(i+.5),16,.26,.124,18,.47)
  }
  for(let x of [4.4,10,15.65]){
   solid(m.onyx,a*x,3.55,.32,1.12,7.1,1.58)
   for(let j=-3;j<=3;j++)box(m.bronze,a*x+j*.127,3.55,1.14,.052,7.1,.082)
   box(m.warm,a*x,3.48,1.19,.043,5.84,.032)
  }
 }
 solid(m.black,0,5.83,1.1,12,1.812,3.9)
 box(m.bronze,0,4.9,1.1,12.2,.125,4.12)
 box(m.warm,0,4.82,2.93,11.9,.047,.066)
 for(let x=-5;x<6;x++)box(m.warm,x,4.81,1.43,.038,.042,2.66)
 sign('M E R I D I A N     •     B A N K',0,5.84,3.063,10.21,.91)
 emblem(0,9,.52,2.16)
 // Two distant bands fill the sunrise shot. Separate batches stay culled on the street.
 zone('horizon')
 for(let layer=0;layer<2;layer++){
   for(let i=-15;i<=15;i++){
     const a=i*.066+.67+layer*.027,r=105+layer*24
     const x=Math.sin(a)*r-19,z=Math.cos(a)*r-12
     const h=41+13*Math.sin(71*a)**2+10*Math.cos(13*a)**2+layer*6
     tower(x,z,9.8,h,10,i+layer*13,false)
   }
 }

}
const leaves=[]
export function vegetation(){
 const map=canvas(256,256,c=>{
  for(let i=0;i<480;i++){
   let a=rand()*Math.PI*2,r=rand()**.67*117,x=128+r*Math.sin(a),y=128+r*Math.cos(a)
   c.fillStyle='hsl('+(51+rand()*41)+',38%,'+(23+rand()*42)+'%)'
   c.beginPath();c.ellipse(x,y,3+rand()*4,7+rand()*8,a+rand(),0,Math.PI*2);c.fill()
  }
 })
 for(let color of [0xb4c477,0xe8b862,0x6c9f7e])leaves.push(new T.MeshStandardMaterial({map,color,alphaTest:.47,side:T.DoubleSide,roughness:.84}))
}