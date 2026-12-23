// Architectural decoration only. All meshes share the existing zone batches.
// The floor inlays sit above tile joints and below the mission's hovering rings.
import * as T from 'three'
import {canvas} from '../rendering/materials.js'

function solarInlay(){
 const map=canvas(768,768,c=>{
   const tau=2*Math.PI
   c.translate(384,384)
   const gilding=c.createLinearGradient(-320,-260,300,330)
   for(const [at,color] of [[0,'#98612c'],[.28,'#f9df9e'],[.49,'#bd8547'],[.74,'#ffebbb'],[1,'#9d652e']])
     gilding.addColorStop(at,color)
   function ring(r,width,color){
     c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=color;c.lineWidth=width;c.stroke()
   }
   function facet(points,color){
     c.beginPath()
     for(const [x,y] of points)c.lineTo(x,y)
     c.closePath();c.fillStyle=color;c.fill()
   }
   ring(332,56,'#162f38')
   ring(360,6,gilding);ring(346,2,gilding);ring(311,4,gilding)
   for(let i=0;i<96;i++){
     c.save();c.rotate(tau*i/96)
     c.fillStyle=gilding;c.fillRect(i%4?-1.5:-3,-341,i%4?3:6,i%4?12:24)
     c.restore()
   }
   for(let i=0;i<24;i++){
     c.save();c.rotate(tau*i/24)
     const length=i%2?202:i%6?265:297
     facet([[-17,-78],[0,-length],[17,-78]],'#18323a')
     facet([[0,-81],[0,-length+8],[13,-81]],gilding)
     c.restore()
   }
   ring(78,14,gilding);ring(61,6,'#18323a');ring(28,54,'#18323a')
   // Echo the three pairs of chevrons on the Meridian facade.
   for(let side of [-1,1])for(let i=0;i<3;i++){
     c.save();c.translate(side*(10+i*10),i*7);c.rotate(-side*.53)
     c.fillStyle=gilding;c.fillRect(-2.7,-21,5.4,42);c.restore()
   }
 })
 return new T.MeshStandardMaterial({map,alphaTest:.45,metalness:.42,roughness:.32})
}

function spill(){
 const map=canvas(128,128,c=>{
   const fade=c.createRadialGradient(64,64,0,64,64,64)
   fade.addColorStop(0,'rgba(255,255,255,.52)')
   fade.addColorStop(.33,'rgba(255,255,255,.23)')
   fade.addColorStop(1,'rgba(255,255,255,0)')
   c.fillStyle=fade;c.fillRect(0,0,128,128)
 })
 return new T.MeshBasicMaterial({map,color:0xffb45c,transparent:true,
   depthWrite:false,blending:T.AdditiveBlending})
}

export function meridian(b){
 const {zone,box,put,m,cyl,plane,shadow}=b
 const inlay=solarInlay(),amber=spill()
 const flat=(mat,x,y,z,w,d)=>put(plane,mat,x,y,z,w,d,1,0,-Math.PI/2)
 amber.userData.minQuality=1
 const brass=m.bronze
 zone('city')
 // Dark stone bands lead from the bollards to the two moving doors.
 flat(inlay,0,.016,5.8,4.74,4.74)
 for(const side of [-1,1]){
   const x=side*2.34
   box(m.onyx,x,.005,6.94,.24,.009,13.76)
   for(const edge of [-1,1])box(brass,x+edge*.09,.011,6.94,.021,.006,13.76)
   for(let z=1;z<14;z+=2)box(brass,x,.012,z,.12,.005,.12,Math.PI/4)
   for(const column of [4.4,10,15.65]){
     const u=side*column
     shadow(u,.001,1.02,2.8,1.55)
     flat(amber,u,.017,1.28,1.6,2.4)
     for(const y of [.18,.33,4.62,4.72]){
       box(brass,u,y,1.17,1.13,.048,.1)
     }
   }
 }
 // Make the frame of the marquee visible from the player camera.
 zone('tower')
 for(const side of [-1,1]){
   for(let j=0;j<3;j++){
     const x=side*(5.34+j*.21),h=1.23-.27*j
     box(brass,x,5.83,3.075,.075,h,.06)
     box(brass,x,5.83+h*.5,3.075,.17,.04,.06)
     box(brass,x,5.83-h*.5,3.075,.17,.04,.06)
   }
   for(let i=0;i<5;i++){
     const x=side*(1.7+i*.47),h=3.8-i*.46
     box(brass,x,7.1+h/2,.55,.09,h,.14)
   }
 }
 box(brass,0,6.63,3.067,11.98,.061,.065)
 // Shallow downlights below the canopy, sharing the existing light material.
 for(const side of [-1,1])for(let i=0;i<3;i++){
   const x=side*(1.5+1.5*i)
   put(cyl,m.black,x,4.78,2.54,.36,.095,.36)
   put(cyl,m.white,x,4.726,2.54,.25,.022,.25)
 }

 zone('lobby')
 flat(inlay,0,.016,-8,4.42,4.42)
 // Slender suspension wires and staggered cut-glass pendants on the existing rings.
 for(let i=0;i<24;i++){
   const angle=i*Math.PI/12,x=Math.sin(angle)*1.93,z=-8+Math.cos(angle)*1.93
   const drop=.38+.48*(.5+.5*Math.cos(6*angle))
   box(brass,x,5.87,z,.017,1.53,.017)
   box(brass,x,5.1-drop/2,z,.031,drop,.031)
   box(m.white,x,5.05-drop,z,.07,.21,.07,angle)
   box(brass,x,4.93-drop,z,.084,.034,.084,angle)
 }
 for(const s of [-1,1]){
   for(const z of [-5,-13,-24]){
     const x=s*6
     put(cyl,m.onyx,x,.07,z,1.56,.14,1.56)
     put(cyl,m.warm,x,.25,z,1.212,.025,1.212)
     flat(amber,x,.018,z,3.7,3.7)
   }
   flat(amber,s*4.2,.017,-10.14,5.8,1.44)
   // Dark walnut wall panels with a fan of champagne metal ribs behind the seats.
   for(const z of [-3.4,-9.7]){
     box(m.wood,s*15.80,3.25,z,.064,5.85,5.95)
     for(const y of [.43,1.34,5.95])box(brass,s*15.74,y,z,.057,.049,5.9)
     for(let j=-4;j<=4;j++){
       const angle=j*.145
       const len=3.87-.06*Math.abs(j)
       box(brass,s*15.725,1.35+Math.cos(angle)*len/2,z+Math.sin(angle)*len/2,.047,len,.039,0,angle)
     }
     box(m.warm,s*15.708,1.45,z,.036,.039,4.8)
   }
 }
 zone('gallery')
 // Concealed amber strips and soft pools at the foot of the six cases.
 for(const s of [-1,1]){
   for(const z of [-30,-35,-40]){
     const x=s*5
     shadow(x,-4.5,z,5.65,3.9)
     box(brass,x,-4.39,z,3.735,.094,2.23)
     box(m.warm,x,-4.445,z,3.71,.022,2.206)
     flat(amber,s*3.16,-4.478,z,1.88,3.55)
     for(const end of [-1,1])flat(amber,x,-4.478,z+end*1.1,4.32,1.24)
   }
   for(let j=0;j<3;j++){
     const x=s*(2.77+j*.094)
     box(j===1?m.black:brass,x,-4.491,-35,.031,.012,17.7)
   }
   // Recessed wall washers frame the seal. Keep the centre clear for the core.
   for(const x of [3.13,6.04,8.95]){
     box(m.warm,s*x,-2.22,-43.69,.035,3.8,.033)
     put(plane,amber,s*x,-2.22,-43.57,1.68,4.17,1)
   }
 }
 // A graduated instrument dial around the original vault mechanism.
 for(let j=0;j<60;j++){
   const a=j*Math.PI/30,major=j%5===0
   box(major?m.warm:brass,Math.sin(a)*1.485,-2.39+Math.cos(a)*1.485,-43.375,
     major?.048:.023,major?.21:.097,.031,0,0,-a)
 }
}
