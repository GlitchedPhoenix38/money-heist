import * as T from 'three'
import {canvas} from '../rendering/materials.js'

// Ceramic fan tiles. Draw the edge repeats explicitly so the courses interlock.
export function terraceFloor(m){
 const map=canvas(512,512,c=>{
   c.fillStyle='#332932';c.fillRect(0,0,512,512)
   const colors=['#543238','#653838','#402c36','#4c3036']
   for(let row=-1;row<=8;row++)for(let col=-1;col<=4;col++){
     c.save();c.translate(128*col+(row&1)*64,row*64)
     c.beginPath();c.arc(0,0,64,Math.PI,2*Math.PI);c.closePath()
     c.fillStyle=colors[(row*3+col)&3];c.fill()
     for(const r of [17,56,63]){
       c.beginPath();c.arc(0,0,r,Math.PI,2*Math.PI)
       c.strokeStyle=r===63?'#201c25':'#98644a';c.lineWidth=r===63?3:1.5;c.stroke()
     }
     for(let j=1;j<8;j++){
       const angle=j*Math.PI/8
       c.beginPath();c.moveTo(Math.cos(angle)*17,-Math.sin(angle)*17)
       c.lineTo(Math.cos(angle)*56,-Math.sin(angle)*56);c.stroke()
     }
     c.restore()
   }
 })
 map.repeat.set(3.26,2.66)
 return new T.MeshStandardMaterial({map,roughness:.53,metalness:.08})
}

export function terraceDetails(b,garnet){
 const {m,box,put,cyl,plane}=b
 // A shallow coffee shelf sits against the existing rear wall, behind the crew.
 const brass=m.bronze
 for(const side of [-1,1]){
   box(brass,12+side*2.06,2.54,13.37,.038,1.04,.056)
   box(brass,12,2.54+side*.51,13.37,4.16,.035,.056)
   box(brass,12+side*2.95,1.1,13.46,.052,2.2,.068)
 }
 box(m.onyx,12,.52,13.42,5.6,1.01,.19)
 box(brass,12,.14,13.31,5.59,.046,.042)
 box(m.wood,12,1.06,13.34,5.74,.092,.37)
 box(brass,12,1.064,13.148,5.76,.05,.022)
 for(let j=-5;j<=5;j++)box(brass,12+j*.5,.57,13.31,.019,.76,.021)
 for(const side of [-1,1]){
   for(let j=0;j<4;j++){
     const x=12+side*(1.24+j*.32),h=.28+.055*(j%3)
     put(cyl,j%2?garnet:m.black,x,1.106+h*.5,13.34,.213,h,.213)
     put(cyl,brass,x,1.106+h,13.34,.222,.038,.222)
     put(cyl,m.ivory,x,1.22,13.34,.215,.057,.215)
   }
   for(let j=0;j<3;j++){
     const x=12+side*(.35+j*.21)
     for(let k=0;k<=j;k++)put(cyl,m.ivory,x,1.164+k*.081,13.31,.146,.116,.146)
   }
 }
 // The striped valance is above the entry. Its centre is open below the sign.
 for(let j=-9;j<=9;j++){
   const x=12+j*.354
   box(j%2?garnet:m.wood,x,3.49,8.075,.354,.31,.086)
   box(brass,x,3.316,8.074,.354,.036,.092)
 }
 for(const side of [-1,1]){
   for(let i=0;i<3;i++){
     const x=12+side*(2.18+.28*i),h=2.5+.22*Math.sin(i*3.8)
     for(const y of [-.14,.14])put(cyl,brass,x,h+y,12.81,.23,.019,.23)
     put(cyl,m.white,x,h-.26,12.81,.134,.035,.134)
   }
 }
 // Coffee, saucers and a folded local paper share the existing tabletop.
 for(let i=0;i<4;i++){
   const angle=i*Math.PI/2
   const x=12+.51*Math.cos(angle),z=10.62+.51*Math.sin(angle)
   put(cyl,m.ivory,x,1.008,z,.219,.014,.219)
   put(cyl,brass,x,1.016,z,.167,.006,.167)
   put(cyl,m.wood,x,1.155,z,.083,.006,.083)
 }
 const paper=canvas(384,224,c=>{
   c.fillStyle='#e0cba5';c.fillRect(0,0,384,224)
   c.fillStyle='#312931';c.font='bold 32px Georgia, serif'
   c.fillText('MERIDIAN',16,39)
   c.fillRect(16,48,351,4)
   c.fillStyle='#934b35';c.fillRect(16,66,160,126)
   c.fillStyle='#eabf80';c.beginPath();c.arc(91,122,36,0,Math.PI*2);c.fill()
   c.fillStyle='#433443'
   for(let i=0;i<10;i++)c.fillRect(16+i*16,174-5*(i%4),16,18+5*(i%4))
   for(let col=0;col<2;col++)for(let i=0;i<15;i++)
     c.fillRect(191+col*92,67+i*9,i%5===4?53:81,3)
 })
 const print=new T.MeshStandardMaterial({map:paper,roughness:.87})
 print.userData.minQuality=1
 put(plane,print,12,1.021,10.62,.361,.209,1,.54,-Math.PI/2)
}
